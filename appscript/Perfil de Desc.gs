function aplicaPromoEquipo(equipo = 'ShopPro') {
  var lastCol = equiposss.getLastColumn();
  var lastRow = equiposss.getLastRow();
  var tablaBusqueda = equiposss.getRange(2, 1, lastRow - 1, lastCol).getValues();  //Se obtienen los arreglos de busqueda
  var listaBusqueda = tablaBusqueda.map(function (fila) { return fila[0] });  //El objeto de arreglos, se convierte a una lista de strings
  Logger.log(listaBusqueda);
  var indice = listaBusqueda.indexOf(equipo);  //Se busca la coincidencia con el nombre del estado, se guarda la posicion de la fila
  Logger.log(indice);
  if (indice >= 0) {
    if (tablaBusqueda[indice][lastCol - 4]) {
      Logger.log(tablaBusqueda[indice][lastCol - 4]);
      return tablaBusqueda[indice][lastCol - 4];
    } else {
      return false;
    }
  } else {
    return false;
  }
}

function buscarPromo() {
  var vigente = banderas.getRange(3, 17, 3, 1).getValues();
  var tablaVigentes = vigente.map(function (fila) { return fila[0] });
  Logger.log("Tabla Vigentes: " + tablaVigentes);
  Logger.log("Largo Tab:" + tablaVigentes.length);
  var fila = null;
  for (var i = 0; i < tablaVigentes.length; i++) {
    if (tablaVigentes[i]) {
      fila = i + +3;
    }
  }
  return fila;
}

function promocionTC(tcPersonalizado, texto, numDias) {
  var cantidad = parseFloat(tcPersonalizado);
  fijarTC(cantidad, texto, numDias);
}

function fijarTC(cantidad, texto, numDias) {
  if (cantidad != undefined) {
    var tipoCambioTexto = "=" + texto;
    var fechaVencimiento = getDueDate(numDias);
    cotizadorss.getRange('N4:O4').setValues([['TC MXN/USD - PERSONALIZADO', cantidad]]);
    cotizadorss.getRange('D47:D49').setValues([[numDias], ['Vigencia hasta'], [fechaVencimiento]])
    banderas.getRange('B20:C20').setValues([[true, fechaVencimiento]]);
    cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(10);
  }
}

function descuentoEquipo() {
  cotizadorss.getRange('F11').setValue(" ").setNumberFormat('0\%');
  cotizadorss.getRange('K11').setValue(0);
  //2130 promo hardoce
  var modeloA9 = cotizadorss.getRange('A9').getValue();
  var valorB9 = cotizadorss.getRange('B9').getValue();
  var valorC9 = cotizadorss.getRange('C9').getValue();

  // --- LÓGICA HARDCODED PARA FÓRMULA ESPECIAL ---
  var formulaEspecial = "=IF(M9=FALSE, -IF(L9*1000 - Equipos!AM2 > 0,   L9*1000 - Equipos!AM2, 0), Equipos!AN2) + IF(M4=TRUE,Equipos!AO2, 0)";

  if (modeloA9 == "ShopPro" && valorB9 == 21 && valorC9 == 30) {
    // Fórmula base para ShopPro
    formulaEspecial = "=IF(M9=FALSE, -IF(L9*1000 - Equipos!AM2 > 0, L9*1000 - Equipos!AM2, 0), Equipos!AN2) + IF(M4=TRUE, Equipos!AO2, 0) - 400";
  }
  else if (modeloA9 == "WorksATC" && valorB9 == 221 && valorC9 == 30) {
    // Misma fórmula pero sumando otros 400 (Total + 800 si comparamos con la base)
    // O si te referías a que el resultado final es + 400 igual que la anterior, dejar el 400.
    // Aquí la pongo con el ajuste de 400 adicionales según tu instrucción:
    formulaEspecial = "=IF(M9=FALSE, -IF(L9*1000 - Equipos!AM2 > 0, L9*1000 - Equipos!AM2, 0), Equipos!AN2) + IF(M4=TRUE, Equipos!AO2, 0) - 400";
  }
  cotizadorss.getRange('I11').setFormula(formulaEspecial);
  //
  cotizadorss.getRange('J11').setFormula("=I11*TipoCamb");
  //cotizadorss.getRange('I11').clearContent();
  //cotizadorss.getRange('J11').clearContent();
  cotizadorss.showRows(11); //MOSTRAR FILA DE DESCUENTO EN EQUIPO
  financiass.showRows(12, 2);
  financiass.showColumns(4);
  var monedaCot = cotizadorss.getRange('O3').getValue();
  financiass.showRows(12);
  financiass.showColumns(4);
}

function descuentoAccs() {
  var TC = cotizadorss.getRange('O4').getValue();

  // Limpiamos formatos previos por si el usuario tenía configuraciones manuales
  cotizadorss.getRange("F21").setValue(" ").setNumberFormat('0%');
  cotizadorss.getRange('K21').setValue(0);

  // Tu lógica de fórmulas
  cotizadorss.getRange('I21').setFormula(`=SUM(S14:S19)`);
  cotizadorss.getRange("J21").setFormula("=I21*TipoCamb"); // Usar setFormula es más seguro que setValue para strings con "="

  cotizadorss.showRows(21);
}

//USD->MXN
function setTipoMonedaPromocionUSDMXN() {
  financiass.getRange('K4:K5').clearContent();
  financiass.getRange('P8:P10').clearContent();
  cotizadorss.hideColumns(9);
  cotizadorss.showColumns(7);
  cotizadorss.showColumns(8);
  cotizadorss.showColumns(10);
  cotizadorss.getRange('G25').clearContent();
  cotizadorss.getRange('H25').setValue("Total Equipo y Accs (NETO)");
  cotizadorss.getRange('G33').clearContent();
  cotizadorss.getRange('H33').setValue("Total Logísticos (NETO)");
  cotizadorss.getRange('G36').clearContent();
  cotizadorss.getRange('H36').setValue("Grán Total (NETO)");
  cotizadorss.getRange('O3').setValue("USD->MXN");
}

//MXN
function setTipoMonedaPromocionMXN() {
  financiass.getRange('K4:K5').clearContent();
  financiass.getRange('P8:P10').clearContent();
  cotizadorss.hideColumns(7);
  cotizadorss.hideColumns(9);
  cotizadorss.showColumns(8);
  cotizadorss.showColumns(10);
  cotizadorss.getRange('G25').clearContent();
  cotizadorss.getRange('H25').setValue("Total Equipo y Accs (NETO)");
  cotizadorss.getRange('G33').clearContent();
  cotizadorss.getRange('H33').setValue("Total Logísticos (NETO)");
  cotizadorss.getRange('G36').clearContent();
  cotizadorss.getRange('H36').setValue("Grán Total (NETO)");
  cotizadorss.getRange('D47').setValue(3);
  cotizadorss.getRange('O3').setValue("MXN");
}

function resetTipoMonedaPromo() {
  financiass.getRange('K4:K5').clearContent();
  financiass.getRange('P8:P10').clearContent();
  cotizadorss.hideColumns(9);
  cotizadorss.showColumns(7);
  cotizadorss.showColumns(8);
  cotizadorss.showColumns(10);
  cotizadorss.getRange('G25').clearContent();
  cotizadorss.getRange('H25').setValue("Total Equipo y Accs (NETO)");
  cotizadorss.getRange('G33').clearContent();
  cotizadorss.getRange('H33').setValue("Total Logísticos (NETO)");
  cotizadorss.getRange('G36').clearContent();
  cotizadorss.getRange('H36').setValue("Grán Total (NETO)");
  cotizadorss.getRange('O3').setValue("USD->MXN");
}