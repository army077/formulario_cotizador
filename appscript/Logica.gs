var ss = SpreadsheetApp.getActiveSpreadsheet();
var ssActive = ss.getActiveSheet();
var cotizadorss = ss.getSheetByName("Cotizador");
var financiass = ss.getSheetByName("Financiamiento");
var pedidoss = ss.getSheetByName("Pedido");
var compartirss = ss.getSheetByName("VtaCompartida");
var plantillaID = ss.getId();
var EquipoCot = cotizadorss.getRange('A9').getValue();
var combinationsss = ss.getSheetByName("Combinations"); //HOJA DE VALIDACION DE COMBINACIONES MÁQUINA - ACCS
var modeloInicio = cotizadorss.getRange('A9').getValue();
var banderas = ss.getSheetByName("Banderas");
var sizeXYss = ss.getSheetByName("SizeXY"); //HOJA DE VALIDACION DE COMBINACIONES MÁQUINA - TAMAÑO
var usuario = banderas.getRange('B5').getValue();
var estatus = cotizadorss.getRange('A45').getValue();
var pagosss = ss.getSheetByName('Pagos');
var equiposss = ss.getSheetByName('Equipos');
var permisosss = ss.getSheetByName('Permisos protecciones');
var comisioness = ss.getSheetByName('Calculo comisiones');
var asesorComss = ss.getSheetByName('AsesorCom');
var tcss = ss.getSheetByName('TC USD/MXN');
var pagaress = ss.getSheetByName('Pagare');
var arrendamientoss = ss.getSheetByName('Arrendamiento Corey');
var revision = ss.getSheetByName('Revisión');

var precioss = ss.getSheetByName('Precios');



var buscarSedeTecnico = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Busca el estado");

function menuSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('page')
    .setTitle('Menu');
  SpreadsheetApp.getUi() // Or DocumentApp or SlidesApp or FormApp.
    .showSidebar(html);
}

function activarPermisos() {
  var ui = SpreadsheetApp.getUi();
  ui.alert('Cotizador activado', 'Fue activado exitosamente', ui.ButtonSet.OK);
}

function notificarPlanner() {
  var ui = SpreadsheetApp.getUi();
  var result = ui.prompt(
    'Ingrese el Plazo de entrega (número de semanas)',
    ui.ButtonSet.OK_CANCEL);
  var button = result.getSelectedButton();
  if (button == ui.Button.CANCEL) {
    ui.alert('Solicitud Cancelada');
    return;
  } else if (button == ui.Button.OK) {
    // User clicked "OK".
    var semanas = result.getResponseText();

    var plazoEstandar = equiposss.getRange('S2').getValue();

    semanas = parseInt(semanas);

    if (semanas >= 1 && semanas < plazoEstandar) {
      var data = permisosss.getDataRange().getValues();
      for (var i = data.length - 1; i >= 0; i--) {
        if (data[i][0] != 'Planner' && data[i][0] != 'Gerencia') {
          data.splice(i, 1);
        } else {
          data[i] = data[i][1];
        }
      }
      data.forEach((account) => {
        DriveApp.getFileById(ss.getId()).addEditor(account);
      });
      console.log(data);
      var equipo = cotizadorss.getRange('A9').getValue();
      var nombreVendedor = pedidoss.getRange('E4').getValue();
      var urlEdicion = ss.getUrl();

      var bodyMail = "Buen día, \n\n" +
        "El propósito de este correo es pedir la autorización para modificar el plazo de entrega del equipo. \n\n " +
        "Nombre del equipo: " + equipo + ".\n\n" +
        "Plazo de entrega (semanas): " + semanas + ".\n\n" +
        "A continuación se deja el acceso a la documentación del pedido: \n" +
        "\t 1. Archivo de edición: " + urlEdicion + "\n\n" +
        "Les agreadeceré mucho si me pudieran ayudar con lo siguiente por favor: \n" +
        "\t 1.Actualizar el plazo de entrega \n" +
        "\t 2.Notificarme de algún inconveniente o actualización \n\n" +
        "De antemano muchas gracias, \n" +
        nombreVendedor;
      console.log(data.join());
      MailApp.sendEmail(data.join(','), 'Autorización de pagos para nueva venta', bodyMail)
    } else {
      ui.alert('Error en el número de semanas, favor de poner un número correcto, solicitud Cancelada');
      return;
    }
  }

}


function darPermisosAlArchivoDrive() {
  var datos = cotizadorss.getRange("R3").getFormula();
  var datosValor = cotizadorss.getRange("R3").getValue();
  if (datos !== "" || datosValor != "") {
    var linkFormula = cotizadorss.getRange("R3").getFormula();
    var urlPattern = /"(https:\/\/drive\.google\.com\/file\/[^"]+)"/;
    var matches = linkFormula.match(urlPattern);
    var link = matches[1];
    console.log(link);

    var id = link.match(/\/d\/(.+?)\//)[1];
    console.log(id);

    // Configurar permisos para que cualquier persona pueda ver
    var file = DriveApp.getFileById(id);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } else {
    Logger.log("No hay PDF generado");
  }
}


function quitar() {
  var datos = cotizadorss.getRange("R3").getFormula();
  var datosValor = cotizadorss.getRange("R3").getValue();
  if (datos !== "" || datosValor != "") {
    var linkFormula = cotizadorss.getRange("R3").getFormula();
    var urlPattern = /"(https:\/\/drive\.google\.com\/file\/[^"]+)"/;
    var matches = linkFormula.match(urlPattern);
    var link = matches[1];
    console.log(link);

    var id = link.match(/\/d\/(.+?)\//)[1];
    console.log(id);

    var file = DriveApp.getFileById(id);

    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.NONE);
  } else {
    Logger.log("No hay PDF generado");
  }

}

function modificarPlazo() {
  var ui = SpreadsheetApp.getUi();
  var result = ui.prompt(
    'Ingrese el Plazo de entrega (número de semanas)',
    ui.ButtonSet.OK_CANCEL);
  var button = result.getSelectedButton();
  if (button == ui.Button.CANCEL) {
    ui.alert('Solicitud Cancelada');
    return;
  } else if (button == ui.Button.OK) {
    // User clicked "OK".
    var semanas = result.getResponseText();

    var plazoEstandar = equiposss.getRange('S2').getValue();

    semanas = parseInt(semanas);

    if (semanas >= 1 && semanas < plazoEstandar) {
      equiposss.getRange('S2').setValue(semanas);
      equiposss.getRange('U2').setValue(`Máx. ${semanas} semanas`);
      cotizadorss.getRange('D37').setFontColor("#000");
    } else {
      ui.alert('Error en el número de semanas, favor de poner un número correcto, solicitud Cancelada');
      return;
    }
  }

}

function mostrarTCPedido() {
  var ui = SpreadsheetApp.getUi();
  var response = ui.alert('Deseas mostrar el TC en el Pedido?, solo si aplica', ui.ButtonSet.YES_NO);

  // Process the user's response.
  if (response == ui.Button.YES) {
    pedidoss.getRange('J33').setFormula(`=Cotizador!O3`);
  } else {

  }
}

/**
 * CALENDARIO 
 */
function agregarCalendario() {
  var url = 'https://script.google.com/macros/s/AKfycbxHIQ4TjC1sOFvxx0V-yGHf6T3Cpw1Wyt-U0IwC-4628K9zd1tvdU_HYBC5rmjb1dj0/exec';
  //DOS SEMANAS ANTES
  var semanas = equiposss.getRange('S2').getValue() - 2;
  var fecha = new Date();
  var dias = 7 * semanas;

  var noDia = fecha.getDay();
  if (noDia === 0) {
    fecha.setDate(fecha.getDate() + 1); // Número de días a agregar
  } else if (noDia === 6) {
    fecha.setDate(fecha.getDate() + 2);
  } else {
    fecha.setDate(fecha.getDate() + dias);
  }

  console.log(fecha);

  var idCoti = SpreadsheetApp.getActive().getId();
  var nombreCoti = SpreadsheetApp.openById(idCoti).getName();
  var data = permisosss.getDataRange().getValues();
  for (var i = data.length - 1; i >= 0; i--) {
    if (data[i][0] != 'Planner' && data[i][0] != 'Gerencia' && data[i][0] != 'admindatos') {
      data.splice(i, 1);
    } else {
      data[i] = data[i][1];
    }
  }
  data.forEach((account) => {
    DriveApp.getFileById(ss.getId()).addEditor(account);
  });
  var correoVende = banderas.getRange('B5').getValue();
  data = data.concat(correoVende);
  var invitados = data.join(',');
  var params = `evento=true&fecha=${fecha.getFullYear()}-${parseInt(fecha.getMonth() + +1)}-${fecha.getDate()}&nombreEvento=${nombreCoti}&invitados=${invitados}&idPedido=${idCoti}`;
  console.log(params);
  UrlFetchApp.fetch(url + "?" + params);
}

/**
 * en el menú agregar la opción de modificar el status a conciencia
 */
function showDialog() {
  var html = HtmlService.createHtmlOutputFromFile('status')
    .setWidth(400)
    .setHeight(400);
  SpreadsheetApp.getUi() // Or DocumentApp or SlidesApp or FormApp.
    .showModalDialog(html, 'Actualizar Status');
}

function cambioStatus(datos) {
  var ui = SpreadsheetApp.getUi();
  mensaje = ui.alert('Se actualizo correctamente el status a:' + ' ' + datos);
  if (datos == 'Nueva') {
    cotizadorss.getRange('A45').setValue("Nueva");
    mensaje;
  } else if (datos == 'Modificada') {
    cotizadorss.getRange('A45').setValue("Modificada");
    mensaje;
  } else if (datos == 'Emitida') {
    cotizadorss.getRange('A45').setValue("Emitida");
    mensaje;
  } else if (datos == 'Enviada') {
    cotizadorss.getRange('A45').setValue("Enviada");
    mensaje;
  } else if (datos == 'FirmaPedido') {
    cotizadorss.getRange('A45').setValue("FirmaPedido");
    mensaje;
  } else if (datos == 'BoletinEnviado') {
    cotizadorss.getRange('A45').setValue("BoletinEnviado");
    mensaje;
  } else if (datos == 'reCotizar') {
    cotizadorss.getRange('A45').setValue("reCotizar");
    mensaje;
  } else if (datos == 'EditaPedido') {
    cotizadorss.getRange('A45').setValue("EditaPedido");
    mensaje;
  } else if (datos == 'BoletinEnviado') {
    cotizadorss.getRange('A45').setValue("BoletinEnviado");
    mensaje;
  }
}

/**
 * en el menú agregar la opción de modificar el TC a conciencia
 */

function showCambioTC() {
  var html = HtmlService.createHtmlOutputFromFile('cambioTC')
    .setWidth(400)
    .setHeight(400);
  SpreadsheetApp.getUi()
    .showModalDialog(html, 'Cambiar TC');
}

function cambioTCs(datos) {
  var ui = SpreadsheetApp.getUi();
  var response = ui.alert('Deseas mostrar la fecha??', ui.ButtonSet.YES_NO);

  // Process the user's response.
  if (response == ui.Button.YES) {
    cotizadorss.getRange('J10').setFormula(`="T.C.=$"&TEXT(ROUND(TipoCamb,2),"0.00")&CHAR(10)&TEXT(DATEVALUE("${datos}"),"dd-mmm-yy")`);
  } else {
    cotizadorss.getRange('J10').setFormula(`="T.C.=$"&TEXT(ROUND(TipoCamb,2),"0.00")`);
  }
  ui.alert('Se actualizo correctamente el TC del día:' + ' ' + datos);
  cotizadorss.getRange('O4').setFormula(`=IF(Banderas!B19 = TRUE(),VLOOKUP(DATEVALUE("${datos}"),'TC USD/MXN'!A:B,2,0),"ACTIVA TC")`);

  banderas.getRange('B20').setValue(true);
}

function descongelarTcCotizacion() {
  var ui = SpreadsheetApp.getUi();
  var response = ui.alert('Deseas descongelar el TC?', ui.ButtonSet.YES_NO);

  // Process the user's response.
  if (response == ui.Button.YES) {
    cotizadorss.getRange('J10').setFormula(`="T.C.=$"&TEXT(ROUND(TipoCamb,2),"0.00")&CHAR(10)&TEXT(TODAY(),"dd-mmm-yy")`);
  } else {
    return
  }
  ui.alert('Se actualizo correctamente el TC del día');
  cotizadorss.getRange('O4').setFormula(`=IF(Banderas!B19 = TRUE(),VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),"ACTIVA TC")`);

  banderas.getRange('B20').setValue(false);
}

function showCambioEsquema() {
  var html = HtmlService.createHtmlOutputFromFile('cambioEsquema')
    .setWidth(400)
    .setHeight(400);
  SpreadsheetApp.getUi()
    .showModalDialog(html, 'Cambiar Esquema de Pagos');
}

function cambioEsquemas(datos) {
  var ui = SpreadsheetApp.getUi();
  cotizadorss.getRange('D40').setValue(`1er pago - 
Anticipo de equipo`);
  cotizadorss.getRange('J40').setFormula(`=$F40*J$25`);
  cotizadorss.getRange('F40').setFormula(`=IFERROR(VLOOKUP($A$9,Equipos!A:G,6,0),"")`);
  cotizadorss.getRange('J41').setFormula(`=$F41*J$25+J33`);
  cotizadorss.getRange('F41').setFormula(`=IFERROR(VLOOKUP($A$9,Equipos!A:G,7,0)-F40,"")`);
  cotizadorss.getRange('J42').setFormula(`=$F$42*J25`);
  cotizadorss.getRange('F42').setFormula(`=1-SUM(F40:F41)`);
  cotizadorss.getRange("D40:J42").setFontColor("#000");

  pedidoss.getRange('A38').setFormula(`=IF(OR(B37="Contado",B37="Por Definir"),"1er Pago","1er Enganche")`);
  pedidoss.getRange('B38').setFormula(`=IF(B37="Financiamiento",IF(Financiamiento!P10,Financiamiento!B15+Financiamiento!B17 ,Financiamiento!B15), IF(Cotizador!$O$3="USD",Cotizador!I40,Cotizador!J40))`);
  pedidoss.getRange('D38').setFormula(`Al ordenar su equipo.		`);
  pedidoss.getRange('A39').setFormula(`=IF(OR(B37="Contado",B37="Por Definir"),"2do Pago","2do Enganche")`);
  pedidoss.getRange('B39').setFormula(`=IF(B37="Financiamiento",IF(Financiamiento!P10, "",Financiamiento!B16+Financiamiento!B17), IF(Cotizador!$O$3="USD",Cotizador!I41,Cotizador!J41))`);
  pedidoss.getRange('D39').setFormula(`10 días hábiles previo a la entrega (incluye los gastos logísticos).`);
  pedidoss.getRange('A40').setFormula(`=IF(OR(B37="Contado",B37="Por Definir"),"Pago Final",TEXT(Financiamiento!F10,"0")&" mensualidades de")`);
  pedidoss.getRange('B40').setFormula(`=IF(B37="Financiamiento",Financiamiento!E21, IF(Cotizador!$O$3="USD",Cotizador!I42,Cotizador!J42))`);
  pedidoss.getRange('D40').setFormula(`=IF(B37="Financiamiento","La primera mensualidad transcurrido 1 mes de haber recibido su equipo (montos aplican en pagos puntuales).","1 semana después de haber recibido su equipo.")`);
  pedidoss.getRange("A39:D40").setFontColor("#000");
  SpreadsheetApp.flush;

  var response = ui.alert('Estas seguro de modificar el esquema de pagos?', ui.ButtonSet.YES_NO);
  console.log(datos);
  // Process the user's response.
  if (response == ui.Button.YES) {
    if (datos[1] > 0) {
      if (datos[0] > 0) {
        var response = ui.alert('El número de pagos será de: ' + datos[0] + ' , es correcto?', ui.ButtonSet.YES_NO);
        if (response == ui.Button.YES) {
          if (datos[0] == 1) {
            var granTotal = cotizadorss.getRange('J36').getValue();
            cotizadorss.getRange('J40').setValue(granTotal);
            cotizadorss.getRange('F40').setValue(1);
            cotizadorss.getRange('D40').setValue(`1er pago - 
Total Equipo + Logísticos`);
            cotizadorss.getRange('D41:J42').setFontColor("white");


            pedidoss.getRange('A38').setValue(`1er Pago`);
            pedidoss.getRange('B38').setValue(granTotal);
            pedidoss.getRange('D38').setValue(`Total Equipo + Logísticos.		`);
            pedidoss.getRange("A39:D40").setFontColor("white");

          } else if (datos[0] == 2) {
            var granTotal = cotizadorss.getRange('J36').getValue();
            cotizadorss.getRange('J40').setValue(datos[1]);
            cotizadorss.getRange('F40').setFormula(`=${datos[1]}/J25`);
            cotizadorss.getRange('J41').setValue(granTotal - datos[1]);
            cotizadorss.getRange('F41').setFormula(`=1-(${datos[1]}/J25)`);
            cotizadorss.getRange('D42:J42').setFontColor("white");

            pedidoss.getRange('A38').setValue(`1er Pago`);
            pedidoss.getRange('B38').setFormula(`=Cotizador!J40`);
            pedidoss.getRange('D38').setValue(`Al ordenar su equipo.		`);
            pedidoss.getRange('A39').setValue(`2do Pago`);
            pedidoss.getRange('B39').setFormula(`=Cotizador!J41`);
            pedidoss.getRange('D39').setValue(`10 días hábiles previo a la entrega (incluye los gastos logísticos).`);
            pedidoss.getRange('A40:D40').setFontColor("white");

          } else if (datos[0] == 3) {

          }

        } else {
          ui.alert('Cancelado');
          return
        }
      }

      var response = ui.alert('El enganche seria de $ ' + datos[1] + ' , es correcto?', ui.ButtonSet.YES_NO);
      if (response == ui.Button.YES) {
        cotizadorss.getRange('J40').setValue(datos[1]);
        cotizadorss.getRange('F40').setFormula(`=${datos[1]}/J25`);

        pedidoss.getRange('A38').setValue(`1er Pago`);
        pedidoss.getRange('B38').setFormula(`=Cotizador!J40`);
        pedidoss.getRange('D38').setValue(`Al ordenar su equipo.		`);

        ui.alert('Modificado');
      } else {
        ui.alert('Cancelado');
        return
      }

    } else {
      if (datos[0] > 0) {
        var response = ui.alert('El número de pagos será de: ' + datos[0] + ' , es correcto?', ui.ButtonSet.YES_NO);
        if (response == ui.Button.YES) {
          if (datos[0] == 1) {
            var granTotal = cotizadorss.getRange('J36').getValue();
            cotizadorss.getRange('J40').setValue(granTotal);
            cotizadorss.getRange('F40').setValue(1);
            cotizadorss.getRange('D41:J42').setFontColor("white");

            pedidoss.getRange('A38').setValue(`1er Pago`);
            pedidoss.getRange('B38').setFormula(`=Cotizador!J40`);
            pedidoss.getRange('D38').setValue(`Al ordenar su equipo.		`);
            pedidoss.getRange("A39:D40").setFontColor("white");

            ui.alert('Modificado');
          }

        } else {
          ui.alert('Cancelado');
          return
        }
      }
    }

    cotizadorss.getRange('L40').setValue("Esquema de Pagos Modificado");

  } else {
    ui.alert('Cancelado');
    return
  }

}

function getMinEnganche() {
  // var porcentajeMin = equiposss.getRange('F2').getValue();
  var porcentajeMin = cotizadorss.getRange('F39').getValue();
  var subtotal = cotizadorss.getRange('J25').getValue();
  var montoMin = subtotal * porcentajeMin;
  montoMin = parseFloat(montoMin).toFixed(2);
  console.log(montoMin);
  return montoMin;
}

function mostrarMensualidadesTC() {
  let flagActive = cotizadorss.getRange('Q6').getValue();
  let moneda = cotizadorss.getRange('O3').getValue();
  let tipoPago = cotizadorss.getRange('K6').getValue();
  let parts = tipoPago.split(' ');
  let result = [];

  if (parts[parts.length - 1] == 'MSI' && flagActive) {
    let leyenda = parts[parts.length - 2] + ' Mensualidades de: '
    let mxnFormula = '=(L6*J25)/' + parts[parts.length - 2];
    let dllFormula = '=(L6*I25)/' + parts[parts.length - 2];
    switch (moneda) {
      case 'MXN':
        result.push(['', leyenda, '', mxnFormula]);
        break;
      case 'USD':
        result.push([leyenda, '', dllFormula, '']);
        break;
      case 'USD->MXN':
        result.push(['', leyenda, '', mxnFormula]);
        break;
      case 'ALL':
        result.push(['', leyenda, dllFormula, mxnFormula]);
        break;
    }
  } else {
    result = [['', '', '', '']];
  }
  cotizadorss.getRange('G46:J46').setValues(result);

}

//MODO VALIDACIÓN PARA SELECCIONA EQUIPO (SOLAMENTE PARA ADMINISTRADOR)
function SeleccionaEquipo() {
  banderas.getRange('B4').setValue(true);
  cotizadorss.getRange('A9').setBackground('yellow');
  cotizadorss.getRange('A9').activateAsCurrentCell();
  var listaEquipos = combinationsss.getRange(1, 1, 1, combinationsss.getLastColumn());
  var validaEquipos = SpreadsheetApp.newDataValidation().requireValueInRange(listaEquipos).build();
  cotizadorss.getRange("A9").setDataValidation(validaEquipos); //APLICAR REGLA DE VALIDACION A CELDA 
}

//MODO VALIDACIÓN PARA SELECCIONA EQUIPO (SOLAMENTE PARA ADMINISTRADOR) 
function desSeleccionaEquipo() {
  banderas.getRange('B4').setValue(false);
  cotizadorss.getRange('A9').setBackground('#fff');
  cotizadorss.getRange("A9").clearDataValidations();
}

function logoCorrecto() {
  if (banderas.getRange('B2').getValue() === true) {
    cotizadorss.showRows(2);
    cotizadorss.hideRows(1);
    financiass.showRows(2);
    financiass.hideRows(1);

    SpreadsheetApp.getActive().getSheetByName('Lista Entrega').showRows(2);
    SpreadsheetApp.getActive().getSheetByName('Lista Entrega').hideRows(1);
  }
  else {
    cotizadorss.showRows(1);
    cotizadorss.hideRows(2);
    financiass.showRows(1);
    financiass.hideRows(2);

    SpreadsheetApp.getActive().getSheetByName('Lista Entrega').showRows(1);
    SpreadsheetApp.getActive().getSheetByName('Lista Entrega').hideRows(2);
  }
}

function tamanoDefault() {
  cotizadorss.getRange("B9").setFormula("=HLOOKUP(A9,SizeXY!1:2,2,0)"); //INSERTAR FORMULA PARA ENCONTRAR TAMAÑO POR DEFAULT DESDE VALIDACIONES
  var defaultX = cotizadorss.getRange("B9").getValue(); //OBTENER VALOR DE TAMAÑO POR DEFAULT
  defaultX = "'" + defaultX; //CONVERTIR VALOR A TEXTO (PARA YA NO DEPENDER DE FÓRMULA)
  cotizadorss.getRange("B9").setValue(defaultX); //VOLVER A PEGAR VALOR
  cotizadorss.getRange("C9").setFormula("=HLOOKUP(A9,SizeXY!1:6,6,0)"); //INSERTAR FORMULA PARA ENCONTRAR TAMAÑO POR DEFAULT DESDE VALIDACIONES
  var defaultY = cotizadorss.getRange("C9").getValue(); //OBTENER VALOR DE TAMAÑO POR DEFAULT
  defaultY = "'" + defaultY; //CONVERTIR VALOR A TEXTO (PARA YA NO DEPENDER DE FÓRMULA)
  cotizadorss.getRange("C9").setValue(defaultY); //VOLVER A PEGAR VALOR
}

function validaAccs() {
  var modelosCombinations = combinationsss.getRange(1, 1, 1, combinationsss.getLastColumn()).getValues(); //ARREGLO DE MODELOS DISPONIBLES (POR EQUIPO)
  var indiceModelosCombinations = modelosCombinations[0].indexOf(cotizadorss.getRange('A9').getValue()) + 1; //AVERIGUAR EL INDICE DE COLUMNA DEL MODELO QUE SE VA A COTIZAR
  var rangoCombinations = combinationsss.getRange(2, indiceModelosCombinations, combinationsss.getLastRow()); //CREAR ARREGLO CON LAS COMBINACIONES DISPONIBLES PARA EL MODELO EN CUESTION
  var reglaCombinations = SpreadsheetApp.newDataValidation().requireValueInRange(rangoCombinations).build(); //GENERAR LA LISTA DE VALIDACION PARA ACCESORIOS COMPATIBLES
  cotizadorss.getRange("A14:A19").setDataValidation(reglaCombinations); //APLICAR LA VALIDACION DE ACCESORIOS COMPATIBLES A CELDAS DE ACCESORIOS
}

function validaTamanos() {
  //AGREGAR VALIDACIONES DE TAMAÑOS DISPONIBLES (EN X) POR MODELO DE EQUIPO
  var modelosSizeX = sizeXYss.getRange(1, 1, 1, sizeXYss.getLastColumn()).getValues(); //ARREGLO DE MODELOS DISPONIBLES (POR EQUIPO) PARA TAMAÑOS
  var indiceModelosSizeX = modelosSizeX[0].indexOf(cotizadorss.getRange('A9').getValue()) + 1; //AVERIGUAR EL INDICE DE COLUMNA DEL MODELO QUE SE VA A COTIZAR
  var rangoSizeX = sizeXYss.getRange(2, indiceModelosSizeX, 4); //CREAR ARREGLO CON LAS COMBINACIONES DISPONIBLES PARA EL TAMAÑO EN CUESTION
  var reglaSizeX = SpreadsheetApp.newDataValidation().setAllowInvalid(false).requireValueInRange(rangoSizeX).build(); //GENERAR LA LISTA DE VALIDACION PARA TAMAÑOS COMPATIBLES
  cotizadorss.getRange("B9").setDataValidation(reglaSizeX); //APLICAR LA VALIDACION CORRESPONDIENTE

  //AGREGAR VALIDACIONES DE TAMAÑOS DISPONIBLES (EN Y) POR MODELO DE EQUIPO - TODO IGUAL A X ARRIBA
  var modelosSizeY = sizeXYss.getRange(1, 1, 1, sizeXYss.getLastColumn()).getValues();
  var indiceModelosSizeY = modelosSizeY[0].indexOf(cotizadorss.getRange('A9').getValue()) + 1;
  var rangoSizeY = sizeXYss.getRange(6, indiceModelosSizeY, 6);
  var reglaSizeY = SpreadsheetApp.newDataValidation().setAllowInvalid(false).requireValueInRange(rangoSizeY).build();
  cotizadorss.getRange("C9").setDataValidation(reglaSizeY);
}

function QuotePDF2drive() {
  var ui = SpreadsheetApp.getUi(); //PARA PONER UN "PROMPT"
  var status = cotizadorss.getRange("A45").getValue();
  if (banderas.getRange('B28').getValue()) {
    ui.alert('Necesita Buscar vuelo', ui.ButtonSet.OK);
    ui.alert('El archivo en PDF NO fue creado');
    return;
  }
  if (status == "Emitida" || status == "Enviada" || status == 'FirmaPedido' || status == 'BoletinEnviado') {
    ui.alert('La cotización ya fué Emitida (y/o Enviada) y no ha sido modificada, no es necesario volver a Emitirla.', ui.ButtonSet.OK);
    ui.alert('El archivo en PDF NO fue creado');
    return;
  }
  if (status == 'reCotizar' || status == 'EditaPedido') {
    ui.alert('Por favor publique el pedido para que se actualice la cotización desde ahí', ui.ButtonSet.OK);
    return;
  }
  var promptQuotePDF = ui.alert('Notificación', 'Será grabada la cotización en PDF', ui.ButtonSet.OK_CANCEL);
  if (promptQuotePDF != 'OK') {
    ui.alert('El archivo en PDF NO fue creado');
    return;
  }
  Quote2PDF('save', status);
}

function QuotePDF2email() {
  var ui = SpreadsheetApp.getUi(); //PARA PONER UN "PROMPT"
  var status = cotizadorss.getRange("A45").getValue();
  if (banderas.getRange('B28').getValue()) {
    ui.alert('Necesita Buscar vuelo', ui.ButtonSet.OK);
    ui.alert('El archivo en PDF NO fue creado');
    return;
  }
  if (status == "Enviada" || status == 'BoletinEnviado') {
    ui.alert('La cotización ya fué Enviada y no ha sido modificada, no es necesario volver a Enviarla (la puede mandar mediante su software de e-mail)', ui.ButtonSet.OK);
    ui.alert('El archivo en PDF NO fue enviado.');
    return;
  }
  if (status == 'Nueva') {
    var promptQuotePDF = ui.alert('Confirmación', 'La cotización será emitida y posteriormente enviada, ¿Estás seguro de continuar?', ui.ButtonSet.OK_CANCEL);
    if (promptQuotePDF != 'OK') {
      ui.alert('El archivo en PDF NO fue creado ni enviado');
      return;
    }
    Quote2PDF('save', status); //ENVIAR PROPUESTA POR CORREO ELECTRONICO A PROSPECTO
    status = 'Emitida';
  }

  if (status == 'Emitida') {
    var promptQuotePDF = ui.alert('Confirmación', 'La cotización ya fue  Emitida y ahora será enviada por e-mail.', ui.ButtonSet.OK_CANCEL);
    if (promptQuotePDF != 'OK') {
      ui.alert('El archivo en PDF NO fue creado');
      return;
    }
  }
  if (status == 'reCotizar' || status == 'EditaPedido') {
    ui.alert('Por favor publique el pedido para que se actualice la cotización desde ahí', ui.ButtonSet.OK);
    return;
  }
  if (status == 'FirmaPedido') {
    var promptQuotePDF = ui.alert('Confirmación', 'Será enviado el pedido que ya fué publicado por e-mail al cliente.', ui.ButtonSet.OK_CANCEL);
    if (promptQuotePDF != 'OK') {
      ui.alert('El archivo en PDF NO fue creado');
      return;
    }
  }
  Quote2PDF('email', status); //ENVIAR PROPUESTA POR CORREO ELECTRONICO A PROSPECTO
}

//Función para mostrar hoja de Pedido
function showPedido() {
  var ui = SpreadsheetApp.getUi(); //PARA PONER UN "PROMPT"
  if (banderas.getRange('B28').getValue()) {
    ui.alert('Necesita Buscar vuelo', ui.ButtonSet.OK);
    ui.alert('El archivo en PDF NO fue creado');
    return;
  }
  if (estatus == 'Nueva' || estatus == 'Modificada' || estatus == 'Vencida') {
    ui.alert('Alerta', 'No es posible generar un pedido de una cotización en status de Nueva, Modificada o Vencida, primero "Emita" o "Envie" la cotización para poder editar el pedido.', ui.ButtonSet.OK);
    return;
  }
  if (estatus == 'EditaPedido') {
    ui.alert('Alerta', 'La hoja de pedido ya está activa.', ui.ButtonSet.OK);
    return;
  }
  if (estatus == 'FirmaPedido') {
    ui.alert('Alerta', 'El pedido ya fué publicado para firma de cliente y no puede ser editado.', ui.ButtonSet.OK);
    return;
  }
  if (estatus == 'Boletin') {
    ui.alert('Alerta', 'El estatus ya es de venta exitosa y "Boletín" enviado.', ui.ButtonSet.OK);
    return;
  }

  if (estatus == 'Perdida') {
    ui.alert('Alerta', 'El estatus es de venta perdida, cambia el estátus a "EditaPedido" para poder publicar el pedido.', ui.ButtonSet.OK);
    return;
  }

  if (estatus == 'reCotizar') {
    ui.alert('Alerta', 'La hoja de pedido ya está activa, debido a cambios que hizo en la cotización, al Publicar el PDF se creará una nueva revisión de la cotización', ui.ButtonSet.OK);
    return;
  }
  var hojaLista = SpreadsheetApp.getActive().getSheetByName('Lista Entrega');
  //Muestra el logo correcto
  if (banderas.getRange('B2').getValue() == true) {
    pedidoss.hideRows(1);
    pedidoss.showRows(2);

    hojaLista.hideRows(1);
    hojaLista.showRows(2);
  }
  else {
    pedidoss.hideRows(2);
    pedidoss.showRows(1);

    hojaLista.hideRows(2);
    hojaLista.showRows(1);
  }

  if (cotizadorss.getRange('L7').getValue() == 1) {
    SpreadsheetApp.flush();
    //Esconder filas
    pedidoss.hideRows(1, 2);

    //Esconder
    pedidoss.getRange('A4').setFontColor('white');

    //Esconder filas
    pedidoss.hideRows(54, 8);

    //Esconder
    pedidoss.getRange('A66').setFontColor('white');
  }

  //Activa la hoja de pedido y carga datos iniciales  
  var SSvendedores = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('AsesorCom');  //ABRE EL ARCHIVO DONDE VIENE LA LISTA DE ASESORES COMERCIALES
  var vendedores = getVendedoresActivosAPI(); //OBTIENE VENDEDORES ACTIVOS DESDE api19 (reemplaza la hoja obsoleta 'Archivos vendedores')
  // SSvendedores.getRange('A1:E20').setValues(vendedores);  //PEGA TABLA DE VENDEDORES ACTIVOS
  var vendedoresValidos = SSvendedores.getRange('A2:A23');
  var validaVendedores = SpreadsheetApp.newDataValidation().requireValueInRange(vendedoresValidos).build(); //Crear regla de validación de vendedores
  pedidoss.getRange('E4').setDataValidation(validaVendedores); //Aplicar regla de validación para vendedores en pedidos
  pedidoss.showSheet();
  ss.setActiveSheet(pedidoss);
  var TC = cotizadorss.getRange('O4').getValue();
  var monedaVta = cotizadorss.getRange('O4').getValue();
  var datosVta = cotizadorss.getRange('D4:D7').getValues();
  var datosVta = flatten(datosVta);
  datosVta.push(cotizadorss.getRange('A28').getValue());
  datosVta.push(cotizadorss.getRange('A29').getValue());
  datosVta.push(cotizadorss.getRange('A9').getValue() + cotizadorss.getRange('B9').getValue() + cotizadorss.getRange('C9').getValue());
  datosVta.push(cotizadorss.getRange('D9').getValue() + cotizadorss.getRange('D10').getValue());
  datosVta.push(cotizadorss.getRange('E9').getValue());
  datosVta.push(cotizadorss.getRange('G9').getValue());
  datosVta.push(cotizadorss.getRange('H10').getValue());
  pedidoss.getRange('I4').setValue(new Date());
  pedidoss.getRange('B10').setValue(datosVta[1]);
  pedidoss.getRange('C15').setValue(datosVta[0]);
  pedidoss.getRange('B14').setValue(datosVta[3]);
  pedidoss.getRange('B16').setValue(datosVta[2]);
  pedidoss.getRange('E12').setValue(datosVta[5]);
  pedidoss.getRange('B13').setValue(datosVta[4]);
  cotizadorss.getRange('A45').setValue('EditaPedido');

  var flagTCfrozen = banderas.getRange('B20:C20').getValues();
  if (flagTCfrozen[0][0]) {
    pedidoss.getRange('I52').setValue(flagTCfrozen[0][1]);
  } else {
    let fechaVencimiento = getDueDate(2);
    let fechaVencimientoStr = Utilities.formatDate(fechaVencimiento, 'GMT-5', "dd/MM/yyyy");
    pedidoss.getRange('I52').setValue(fechaVencimientoStr);
  }

  var response = ui.alert('Deseas mostrar el TC en el Pedido??', ui.ButtonSet.YES_NO);

  // Process the user's response.
  if (response == ui.Button.YES) {
    pedidoss.getRange('J33').setFormula(`=Cotizador!O3`);
  } else {
    pedidoss.getRange('J33').setValue('ESCONDER');
  }

  //Se crea la lista de entrega (lonchera)
  listar();

}


//FUNCION PARA GENERAR EL PDF DE UN PEDIDO Y GRABARLO EN EL DRIVE
function publishPedido() {
  var formaPago = pedidoss.getRange('B37').getValue();
  var casillaa = cotizadorss.getRange('M5').getValue();
  var ui = SpreadsheetApp.getUi(); //PARA PONER UN "PROMPT"
  var status = cotizadorss.getRange('A45').getValue();
  var modificoCotizacion = banderas.getRange('B13').getValue();

  if (formaPago) {
    if (formaPago == 'Contado' && casillaa == true) {
      ui.alert('Alerta', 'Usted esta cotizando con financiamiento, el pedido se modificara en los terminos comerciales, favor de revisarlo', ui.ButtonSet.OK);
      pedidoss.showRows(42, 8);
      pedidoss.getRange('B37').setValue('Financiamiento');
    } else if (formaPago == 'Financiamiento' && casillaa == false) {
      ui.alert('Alerta', 'Usted esta cotizando con monto de contado, el pedido se modificara en los terminos comerciales, favor de revisarlo', ui.ButtonSet.OK);
      pedidoss.getRange('B37').setValue('Contado');
      pedidoss.hideRows(42, 8);
    } else {
      if (banderas.getRange('B28').getValue()) {
        ui.alert('Necesita Buscar vuelo', ui.ButtonSet.OK);
        ui.alert('El archivo en PDF NO fue creado');
        return;
      }
      if (status == 'EditaPedido' || status == 'reCotizar') {
        ss.setActiveSheet(pedidoss);
        var continue1 = ui.alert('Notificación', 'El pedido será publicado.', ui.ButtonSet.OK_CANCEL);
        if (continue1 != 'OK') {
          ui.alert('El pedido NO fué publicado');
          return;
        }
        if (!banderas.getRange('B31').getValue()) {
          createAlAbrirTrigger();
          banderas.getRange('B31').setValue(true);
        }
        if (modificoCotizacion == false) { //Valida si hubo modificaciones en la cotización antes de crear el pedido
          Quote2PDF('save', 'EditaPedido'); //Va a la función para publicar el PDF del pedido (ya no se precupa por la emitir PDF de la cotización)
          return;
        }
        if (modificoCotizacion == true) {
          Quote2PDF('save', 'reCotizar'); //Primero publica un PDF de la cotización (avanzando 1 a la revisión)
          Quote2PDF('save', 'EditaPedido'); //Después publica el PDF del pedido
        }
      } else {
        ui.alert('Alerta', 'Para publicar el pedido, el estátus de la cotización deberá ser "EditaPedido" o de "reCotizar".', ui.ButtonSet.OK);
        return;
      }
    }

  }
}

function Quote2PDF(action, status, boleto = false) {
  var ui = SpreadsheetApp.getUi(); //Para permitir usar recuadros de diálogo
  var nombreVendedor = banderas.getRange('C5').getValue();

  cotizadorss.getRange('E4').setFontColor("white");
  cotizadorss.getRange('F4').setFontColor("white");

  Logger.log("Action: " + action);
  Logger.log("Status: " + status);
  var financiamiento = cotizadorss.getRange('M5').getValue(); //Valida si aplica financiamiento en la propuesta
  var arrendamiento = cotizadorss.getRange('L4').getValue(); //Valida si aplica arrendamiento en la propuesta
  var modificoPedido = banderas.getRange('B13').getValue();

  //Prepara la vista para crear el PDF de la cotización
  cotizadorss.hideColumns(11, 18);
  cotizadorss.hideColumns(2, 2);
  financiass.hideColumns(9, 17);
  //A CONTINUACION LOS CRITERIOS DEPENDIENDO DEL STATUS DE LA COTIZACION

  //Esconder hojas dependiendo del status

  if (financiamiento == true && ((status == 'Nueva' || status == 'Modificada') || status == 'reCotizar')) {
    if (arrendamiento) {
      var wantedSheets = ['Cotizador', 'Financiamiento', 'Arrendamiento Corey'];
    } else {
      var wantedSheets = ['Cotizador', 'Financiamiento'];
    }

    var arr = hideSheets(wantedSheets);
  }

  if (financiamiento == false && ((status == 'Nueva' || status == 'Modificada') || status == 'reCotizar')) {
    if (arrendamiento) {
      var wantedSheets = ['Cotizador', 'Arrendamiento Corey'];
    } else {
      var wantedSheets = ['Cotizador'];
    }
    var arr = hideSheets(wantedSheets);
  }

  //Para emitir pedido en estátus de "FirmaPedido"
  if (status == 'EditaPedido') {
    var wantedSheets = ['Pedido'];
    var arr = hideSheets(wantedSheets);
  }

  hideRowEmptyCellRange(cotizadorss, cotizadorss.getRange('A14:D20'), 14); //Esta función esconde celdas vacías de un rango

  var aumentoVersion = 0;

  // Esta condición es importante para determinar si actualizar algo de la base de datos proximamente
  if (status == 'EditaPedido' || status == 'Emitida' || status == 'FirmaPedido' || status == 'reCotizar') {
    aumentoVersion = cotizadorss.getRange('A49').getValue(); //Una cotización Emitida (sin modificar) o en estátus de EditaPedido no requiere aumento de versión
  }
  if (status == 'Nueva' || status == 'Modificada') {
    aumentoVersion = cotizadorss.getRange('A49').getValue() + +1; //Para cotizaciones nuevas o donde hubo modificaciones
  }

  //Dependiendo del estatus actual y de la opción seleccionada en el menu del cotizador a continuación los cambios de estatus
  var statusPosterior = '';
  //Para cotizaciones en estatus de Nueva o Modificada y que sólamente se desea grabar un PDF (sin enviar)
  if (action == 'save' && (status == 'Nueva' || status == 'Modificada')) {
    statusPosterior = 'Emitida' //Actualiza el array para base de datos con el status "Emitida"
    cotizadorss.getRange('A49').setValue(aumentoVersion); //Actualiza la revisión de la cotización antes de crear el PDF
    cotizadorss.getRange('D45').setValue(new Date()); //Actualiza la fecha al momento en que se graba la cotización "Emitida"
  }

  //Para cotizaciones en estatus de Nueva o Modificada y que se desea grabar el PDF y además enviar por e-mail al prospecto
  if (action == 'email' && (status == 'Nueva' || status == 'Modificada')) {
    statusPosterior = 'Enviada'; //Actualiza el array para base de datos con el status "Enviada"
    cotizadorss.getRange('A49').setValue(aumentoVersion); //Actualiza la revisión de la cotización antes de crear el PDF
    cotizadorss.getRange('D45').setValue(new Date()); //Actualiza la fecha al momento en que se graba la cotización "Emitida"
  }

  //En la fase de pedido donde ya se encuentra en estatus de EditaPedido o reCotizar y que sólamente se desea grabar el PDF (del Pedido) 
  if (action == 'save' && status == 'EditaPedido') {
    if (boleto) {
      statusPosterior = 'BoletinEnviado'; //Actualiza el array para base de datos con el status "Enviada"
    } else {
      statusPosterior = 'FirmaPedido'; //Actualiza el array para base de datos con el status "FirmaPedido" (donde el prospecto en teoría ya aceptó el pedido)
    }

    cotizadorss.getRange('A49').setValue(aumentoVersion); //Actualiza la revisión de la cotización antes de crear el PDF
  }

  if (action == 'save' && status == 'reCotizar') {
    statusPosterior = 'FirmaPedido'; //Actualiza el array para base de datos con el status "FirmaPedido" (donde el prospecto en teoría ya aceptó el pedido)
    cotizadorss.getRange('A49').setValue(aumentoVersion); //Actualiza la revisión de la cotización antes de crear el PDF
  }

  if (action == 'email' && status == 'Emitida') {
    statusPosterior = 'Enviada'; //Actualiza el array para base de datos con el status "Enviada"
  }

  if (action == 'email' && status == 'FirmaPedido') {
    statusPosterior = 'FirmaPedido'; //Actualiza el array para base de datos con el status "Enviada"
  }

  //AHORA VAMOS A CREAR LOS PDF (Y/O ENVIAR LOS E-MAILS)

  var cotPDFfileName = ss.getName() + ' ' + aumentoVersion + '.pdf'
  var pedidoPDFfileName = ss.getName() + ' ' + aumentoVersion + ' Pedido.pdf'

  //SE GENERO EL PEDIDO Y NO SE MODIFICO (DE LA COTIZACION VIGENTE) Y SE DESEA GRABAR EL MISMO
  if (action == 'save' && status == 'EditaPedido' && modificoPedido == false) {
    //Se verifica si es el primer pedido para crear su respectiva carpeta
    let primerPedido = banderas.getRange('B25').getValue();
    if (!primerPedido) {
      let newFolderId = createFirstFolder();
      banderas.getRange('B25').setValue(true);
    }

    var flagTCfrozen = banderas.getRange('B20:C20').getValues();

    if (!flagTCfrozen[0][0]) {
      var dueDatePedido = CongelaTC(2, true);
      var recordatorioVencimiento = '. Recuerda que el pedido tendrá validez únicamente por las 48 horas próximas, si una vez pasadas las 48 horas ' +
        'no se ha registrado el pago por el mínimo anticipo, el tipo de cambio se actualizará al del día en curso.'
      pedidoss.getRange('I52').setValue(Utilities.formatDate(dueDatePedido, 'GMT-6', "dd/MM/yyyy"));
    } else {
      var recordatorioVencimiento = 'Ya que el tipo de cambio está congelado, el pedido que estás generando tiene la misma validez que el tiempo por' +
        ' el que se encuentre congelado el tipo de cambio';
    }
    var PDF_Url = sendPDF(null, null, ss.getId(), 'Pedido', pedidoPDFfileName, null, null, null, status);
    ui.alert('Se grabó el pedido "' + ss.getName() + ' ' + aumentoVersion + ' Pedido.pdf"' + recordatorioVencimiento, ui.ButtonSet.OK);
    let today = Utilities.formatDate(new Date(), 'GMT-6', "dd/MM/yyyy");
    let TC = cotizadorss.getRange('O4').getValue();
    let lastPedidoData = [[today, TC]]
    banderas.getRange('C23:D23').setValues(lastPedidoData);
    cotizadorss.getRange('D45').setValue(new Date());
  }

  // SI LA COTIZACIÓN ES NUEVA Y VA A SER EMITIDA O ESTA MODIFICADA Y REQUIERE VOLVER A SER EMITIDA O SI SE MODIFICÓ LA COTIZACION YA CON PEDIDO
  if (action == 'save' && (status == 'Nueva' || status == 'Modificada') || (status == 'reCotizar' && modificoPedido == true)) {
    var PDF_Url = sendPDF(null, null, ss.getId(), 'Cotizador', cotPDFfileName, null, null, null, status);
    ui.alert('Se grabó la cotización "' + ss.getName() + ' ' + aumentoVersion + '.pdf"', ui.ButtonSet.OK);
    banderas.getRange('B13').setValue(false);
  }

  //CUANDO SE DESEAN ENVIAR POR E-MAIL PDFs CREADOS (O GRABADOS EN EL FOLDER DEL VENDEDOR)
  if (action == 'email') {
    var email = cotizadorss.getRange('D6').getValue();  //Obtener el e-mail del cliente en la cotización
    var emailEmpresa = banderas.getRange('B6').getValue(); //Obtener el e-mail de la marca (Blade o Asia Robotica) de donde será enviado el correo
    var celVendedor = banderas.getRange('D5').getValue();
    // Mensaje por default en cotización
    var emailContenido = "Estimado(a),\r\n\r\nAnexo la cotización solicitada y quedo a sus órdenes para cualquier pregunta o comentario.";
    var result = ui.prompt(
      'Agregue breve mensaje al cliente si lo considera necesario',
      'Texto en cuerpo de e-mail:',
      ui.ButtonSet.OK_CANCEL);
    var button = result.getSelectedButton();
    if (button == ui.Button.CANCEL) {
      // El usuario seleccionó "CANCEL"
      var confirma = ui.alert("Confirmación", 'EL CORREO SERÁ ENVIADO CON EL TEXTO:\r\n\r\"Estimado(a),\r\n\r\nAnexo la cotización solicitada y quedo a sus órdenes para cualquier pregunta o comentario."', ui.ButtonSet.OK_CANCEL);
      if (confirma == ui.Button.CANCEL) {
        ui.alert('Cotización NO enviada');
        return;
      }
    }
    else if (button == ui.Button.OK) {
      // User clicked "OK".
      emailContenido = result.getResponseText();
      confirma = ui.alert('Confirmación', 'EL CORREO SERÁ ENVIADO CON EL TEXTO: \r\n' + emailContenido, ui.ButtonSet.OK_CANCEL);
      if (confirma == ui.Button.CANCEL) {
        ui.alert('Cotización NO enviada');
        return;
      }
    }

    var resultA = ui.alert(
      '¿Desea Agregar el link del video?',
      ui.ButtonSet.OK_CANCEL);
    if (resultA == ui.Button.OK) {
      var equipoCotizador = cotizadorss.getRange('A9').getValue();
      Logger.log(equipoCotizador);
      var linkVideo = buscaVideo(equipoCotizador);
      emailContenido = emailContenido + linkVideo;
    } else {
      emailContenido = emailContenido;
    }

    if (status == 'Nueva' || status == 'Modificada') {
      var PDF_Url = sendPDF(email, emailEmpresa, ss.getId(), 'Cotizador', cotPDFfileName, celVendedor, nombreVendedor, emailContenido, status);
      ui.alert('Se grabó la cotización "' + ss.getName() + ' ' + aumentoVersion + '.pdf"', ui.ButtonSet.OK);
    }

    if (status == 'Enviada' || status == 'FirmaPedido' || status == 'Emitida') {
      if (status == 'Enviada' || status == 'Emitida') {
        var PDFfiles = DriveApp.getFilesByName(cotPDFfileName); //Obtiene el último archivo PDF de cotización creada
        while (PDFfiles.hasNext()) {
          var toSendFile = PDFfiles.next();
          Logger.log(toSendFile.getName());
        }
      }
      if (status == 'FirmaPedido') {
        var PDFfiles = DriveApp.getFilesByName(pedidoPDFfileName); //Obtiene el último archivo PDF de cotización creada
        while (PDFfiles.hasNext()) {
          var toSendFile = PDFfiles.next();
          Logger.log(toSendFile.getName());
        }
      }
      var mailReplyTo = banderas.getRange('B6').getValue();
      var mailOptions = {
        from: mailReplyTo,
        bcc: mailReplyTo,
        replyTo: mailReplyTo,
        //inlineImage: leLogoBlob,
        attachments: [toSendFile.getAs(MimeType.PDF)]
      }


      var datos = cotizadorss.getRange("R3").getFormula();
      var datosValor = cotizadorss.getRange("R3").getValue();
      if (datos !== "" || datosValor != "") {
        var linkFormula = cotizadorss.getRange("R3").getFormula();
        var urlPattern = /"(https:\/\/drive\.google\.com\/file\/[^"]+)"/;
        var matches = linkFormula.match(urlPattern);
        var link = matches[1];
        console.log(link);

        var id = link.match(/\/d\/(.+?)\//)[1];
        console.log(id);

        // Configurar permisos para que cualquier persona pueda ver
        // var file = DriveApp.getFileById(id);
        // file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } else {
        Logger.log("No hay PDF generado");
      }

      var nombreVendedor = banderas.getRange('C5').getValue();
      Logger.log("Datos Correo: " + nombreVendedor + ", " + mailReplyTo);
      Logger.log("El Correo: " + mailReplyTo + " es igual a jose.sanchez@bladecsi.com? " + (mailReplyTo == 'jose.sanchez@bladecsi.com'));
      if (nombreVendedor === 'Armando de la Rosa Garcia') {
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + nombreVendedor + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-0000 \r\n" + "Cel: " + celVendedor);
      } else if (mailReplyTo == 'jose.sanchez@asiarobotica.com' || mailReplyTo == 'jose.sanchez@bladecsi.com') {
        var mailOptions = {
          from: mailReplyTo,
          bcc: "jose.sanchez@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + "José Sánchez Padilla" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: 5549843398 \r\n" + "Cel: " + celVendedor, mailOptions);
      } else if (mailReplyTo == 'daniela.coronado@asiarobotica.com' || mailReplyTo == 'daniela.coronado@bladecsi.com') {
        var mailOptions = {
          from: mailReplyTo,
          bcc: mailReplyTo
        }
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + "Daniela Coronado - JSP" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (55) 4117-5474 \r\n" + celVendedor, mailOptions);
      } else if (mailReplyTo == 'erik.razo@asiarobotica.com' || mailReplyTo == 'erik.razo@bladecsi.com') {
        var mailOptions = {
          from: mailReplyTo,
          // bcc: "danielsg@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + "Erik Del Razo" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: +52 33 3783 6900",
          mailOptions);
      } else if (mailReplyTo == 'joseluis.gomora@asiarobotica.com' || mailReplyTo == 'joseluis.gomora@bladecsi.com') {
        var mailOptions = {
          from: mailReplyTo,
          bcc: "armando.castelan@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + "José Luis Gomora" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: " + celVendedor,
          mailOptions);
      } else if (mailReplyTo == 'joseluis.moya@asiarobotica.com' || mailReplyTo == 'joseluis.moya@bladecsi.com') {
        var mailOptions = {
          from: mailReplyTo,
          bcc: "fernando.ocotlan@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + "Jose Luis Rodriguez Moya" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: +52 33 1709 2286",
          mailOptions);
      } else {
        GmailApp.sendEmail(email, "Adjunto archivo: " + ss.getName() + " " + aumentoVersion,
          emailContenido + "\r\n \r\n" + "Link Cotizacion: " + link + "\r\n \r\n" + "Saludos, \r\n" + nombreVendedor + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: " + celVendedor);
      }
    }
  }

  //Podre necesitar el PDF_Url ??

  showSheets(arr);  //Vuelve a mostrar hojas que se escondieron para generar el PDF

  //Volver a mostrar filas y columnas que se escondieron en PDF
  cotizadorss.showColumns(11, 8);
  cotizadorss.showColumns(2, 2);
  cotizadorss.showRows(14, 6);
  financiass.showColumns(9, 17);

  //Para cotizaciones en estatus de Nueva o Modificada y que sólamente se desea grabar un PDF (sin enviar)
  if (action == 'save' && (status == 'Nueva' || status == 'Modificada')) {
    cotizadorss.getRange('A45').setValue(statusPosterior); //La cotización cambia de estatus a "Emitida"
  }

  //Para cotizaciones en estatus de Nueva o Modificada y que se desea grabar el PDF y además enviar por e-mail al prospecto
  if (action == 'email' && (status == 'Nueva' || status == 'Modificada')) {
    cotizadorss.getRange('A45').setValue(statusPosterior); //La cotización cambia de estatus a "Enviada"
  }

  //En la fase de pedido donde ya se encuentra en estatus de EditaPedido o reCotizar y que sólamente se desea grabar el PDF (del Pedido) 
  if (action == 'save' && (status == 'EditaPedido' || status == 'reCotizar')) {
    cotizadorss.getRange('A45').setValue(statusPosterior); //La cotización cambia de estatus a "FirmaPedido"
  }
  if (action == 'email' && status == 'Emitida') {
    cotizadorss.getRange('A45').setValue(statusPosterior); //La cotización cambia de estatus a "Enviada"
  } else {
    try {
      var urlToId = PDF_Url.substring(PDF_Url.indexOf('/d/') + +3, PDF_Url.lastIndexOf('/'));
      Logger.log(urlToId);
      var urlDescarga = DriveApp.getFileById(urlToId).getDownloadUrl();
      var value = `=HYPERLINK("${PDF_Url}", "URL PDF")`;
      cotizadorss.getRange('R3').setFormula(value);
      value = `=HYPERLINK("${urlDescarga}", "💾 PDF")`;
      cotizadorss.getRange('R4').setFormula(value);
      console.log("EJECUTO AQUIIIII LA FUNCION darPermisosAlArchivoDrive");
      darPermisosAlArchivoDrive();
    } catch (err) {
      console.log(err);
    }
  }
  pedidoss.getRange('A53').setFontColor("#FFF");

  var folio = cotizadorss.getRange('A47').getValue();
  var itemMaquinaId = cotizadorss.getRange('C12').getValue();

  if (folio != "" && itemMaquinaId != "") {

    // 1. SIEMPRE actualizar máquina
    if (itemMaquinaId) {
      var maquina = String(cotizadorss.getRange('A9').getValue()).trim();

      var dimensionX = Number(cotizadorss.getRange('B9').getValue()) || null;
      var dimensionY = Number(cotizadorss.getRange('C9').getValue()) || null;

      if (maquina === 'Creator0704') {
        dimensionX = 7;
        dimensionY = 4;
      }

      if (maquina === 'Creator1309') {
        dimensionX = 13;
        dimensionY = 9;
      }

      apiActualizarItemMaquina(folio, itemMaquinaId, {
        cantidad: Number(cotizadorss.getRange('E9').getValue()) || 1,
        precio_unitario: Number(cotizadorss.getRange('J9').getValue()) || 0,
        descuento: Number(cotizadorss.getRange('J11').getValue()) || 0,
        dimension_x: dimensionX,
        dimension_y: dimensionY,
        nomenclatura: cotizadorss.getRange('P10').getValue()
      });

      guardarDeadlineEnAPI(folio);
    }

    sincronizarAccesoriosCotizacion(folio);

    var payload = {
      status_actual: statusPosterior,
      ciudad: cotizadorss.getRange('A28').getValue(),
      estado: cotizadorss.getRange('A29').getValue(),
      pais: "México",
      moneda: cotizadorss.getRange('O3').getValue(),
      tipo_cambio: Number(cotizadorss.getRange('O4').getValue()) || null, // ajusta índice si aplica

      subtotal_equipo: cotizadorss.getRange('J9').getValue(),
      subtotal_accesorios: cotizadorss.getRange('P8').getValue(),
      subtotal_logistica: cotizadorss.getRange('J31').getValue(),
      descuento_total: cotizadorss.getRange('P9').getValue(),
      iva: cotizadorss.getRange('J24').getValue(),
      total: cotizadorss.getRange('J36').getValue(),
      monto_nd_mxn: Number(cotizadorss.getRange('M7').getValue()) || null,
      rev: aumentoVersion
    };

    if (status == 'Nueva' || status == 'Modificada' || status == 'reCotizar') {
      payload.url_ultima_cotizacion = urlToId;
    } else if (status == 'EditaPedido') {
      payload.url_ultimo_pedido = urlToId;
    }

    // Opcional: solo si tu PUT ya acepta este campo
    payload.fecha_ultima_emision = new Date();

    if (statusPosterior == 'FirmaPedido') {
      var datoTel = pedidoss.getRange('B14').getValue();
      var tipoTel = datoTel.split(":")[0];
      var cel = datoTel.split(":")[1];
      var cel = cel.trim();
      payload.contacto_nombre = pedidoss.getRange('C15').getValue();
      payload.contacto_email = pedidoss.getRange('B16').getValue();
      payload.telefono = cel;
      payload.tipo_tel = tipoTel;
      payload.empresa = pedidoss.getRange('B10').getValue();
    }

    apiActualizarCotizacion(folio, payload);

    // 2. Guardar historial de estatus
    registrarHistorialCotizacion(
      folio,
      status,        // status final real
      statusPosterior, // comentario automático
      usuario                      // email del vendedor
    );

    //Compartir corroborar los cambios
    if (compartirss.isSheetHidden()) {
      // no compartir porque ni la hoja esta activa
    } else if (status == 'reCotizar' && modificoPedido == true) {
      // no compartir doble
    } else {
      Compartir();
    }

  }

  if (folio && PDF_Url && itemMaquinaId) {

    // 1. Guardar archivo en historial de archivos
    registrarArchivoCotizacion(
      folio,
      (status == 'EditaPedido' || status == 'FirmaPedido')
        ? pedidoPDFfileName
        : cotPDFfileName,
      PDF_Url,
      urlToId
    );

    // Notificar por WhatsApp al vendedor justo cuando el archivo ya quedó registrado en la BD
    try {
      enviarWhatsAppPdfVendedor(usuario, nombreVendedor, DriveApp.getFileById(urlToId), folio);
    } catch (err) {
      Logger.log('enviarWhatsAppPdfVendedor (Quote2PDF) error: ' + err);
    }
  }

}

//sincronizar accesorios al generar PDF
function sincronizarAccesoriosCotizacion(folio) {
  const sheet = cotizadorss;

  for (let row = 14; row <= 19; row++) {

    const codigo = sheet.getRange(row, 1).getValue();
    const descripcion = sheet.getRange(row, 4).getValue();
    const itemIdCell = sheet.getRange(row, 3);
    const itemId = itemIdCell.getValue();
    const colorId = itemIdCell.getFontColor();
    const cantidad = sheet.getRange(row, 5).getValue() || 1;
    const precio = sheet.getRange(row, 10).getValue() || 0;
    const descuento = 0;
    const nomenclatura = sheet.getRange(row, 15).getValue() || "";

    // REMOVER accesorio
    if (!codigo && itemId) {
      desactivarAccesorio(folio, itemId);
      itemIdCell.clearContent().clearFormat();
      continue;
    }

    // AGREGAR accesorio
    if (codigo && !itemId) {
      const nuevoId = agregarAccesorio(
        folio,
        codigo,
        descripcion,
        cantidad,
        precio,
        descuento,
        nomenclatura
      );
      if (nuevoId) itemIdCell.setValue(nuevoId);
      continue;
    }

    // REEMPLAZAR accesorio
    if (codigo && itemId && colorId == "#ff0000") {
      const nuevoId = reemplazarAccesorio(
        folio,
        itemId,
        codigo,
        descripcion,
        cantidad,
        precio,
        descuento,
        nomenclatura
      );
      if (nuevoId) itemIdCell.setValue(nuevoId).clearFormat();
      continue;
    }

    // ACTUALIZAR
    if (codigo && itemId && colorId != "#ff0000") {
      apiActualizarItemCotizacion(
        folio,
        itemId,
        {
          cantidad: Number(cantidad) || 1,
          precio: Number(precio) || 0,
          descuento,
          nomenclatura
        }
      );
    }
  }
}

function testColor() {
  var color = cotizadorss.getRange("C14").getFontColor();
  Logger.log(color);
}

function showCompartido() {
  compartirss.showSheet();
  compartirss.activate();
}

function Compartir() {
  const ui = SpreadsheetApp.getUi();
  const sh = compartirss;

  const folio = cotizadorss.getRange('A47').getValue(); // AJUSTA: dónde tengas el folio
  const data = sh.getRange('A2:G4').getValues(); // incluye F y G
  const total = sh.getRange('C5').getValue();   // 100%

  Logger.log("Total: " + total);

  // 1️⃣ Validar suma
  if (Number(total) !== 1) {
    ui.alert(
      'El % total de comisión no es igual a 100%, corrígalo para continuar',
      ui.ButtonSet.OK
    );
    return;
  }

  const fileId = ss.getId();

  var dataStatus = sh.getRange(2, 5, 3).getValues();

  var arrayStatus = dataStatus.map(fila => fila[0]);

  var hayCambios =
    arrayStatus[0] !== 'sin_cambios' ||
    arrayStatus[1] !== 'sin_cambios' ||
    arrayStatus[2] !== 'sin_cambios';

  if (!hayCambios) {
    return;
  }

  // 2️⃣ Recorrer filas
  data.forEach((row, idx) => {
    const persona = row[1]; // B
    const porcentaje = Number(row[2]); // C
    const idSql = row[3]; // D (NO lo usamos para la API)
    const status = row[4]; // E
    const codigo = row[5]; // F → vendedor_codigo
    const correo = row[6]; // G → vendedor_email
    const rowIndex = idx + 2;

    if (!status || status === 'sin_cambios') return;

    switch (status) {

      case 'nuevo':
        const resp = enviarVentaCompartidaAPI(
          folio,
          codigo,
          correo,
          porcentaje
        );
        DriveApp.getFileById(fileId).addViewer(correo);
        // Guardar id_sql
        sh.getRange(rowIndex, 4).setValue(resp.id); // Columna D = id_sql
        break;

      case 'cambio_persona':
        eliminarVentaCompartidaAPI(folio, codigo);
        const resp1 = enviarVentaCompartidaAPI(
          folio,
          codigo,
          correo,
          porcentaje
        );
        DriveApp.getFileById(fileId).addViewer(correo);
        sh.getRange(rowIndex, 4).setValue(resp1.id); // Columna D = id_sql
        break;

      case 'cambio_porcentaje':
        actualizarPorcentajeAPI(
          folio,
          codigo,
          porcentaje
        );
        break;

      case 'eliminar': {
        eliminarVentaCompartidaPorIdAPI(idSql);
        sh.getRange(rowIndex, 4).setValue(''); // limpiar id_sql
        break;
      }
    }

    // Reset status
    sh.getRange(rowIndex, 5).setValue('sin_cambios');
  });

  ui.alert('Venta compartida correctamente');
}

function countRepeatArray(array, value) {
  array.forEach(function (value) { counts[value] = (counts[value] || 0) + 1; });
  return (array);
}

function flatten(arrayOfArrays) {
  return [].concat.apply([], arrayOfArrays);
}

function grabaListado() {
  var rev = cotizadorss.getRange('A47').getValue();
  rev = rev + 1;
  //var datosCotPDF = ([[rev,cotizadorss.getRange('B38').getValue(), cotizadorss.getRange('A40').getValue(), ,
}

// Función para esconder filas donde no hay mensualidades de financiamiento
function escondeFilasFinanciamiento() {
  financiass.showRows(21, 24);
  var meses = financiass.getRange('F10').getValue();
  financiass.hideRows(21 + meses, 24 - meses);
}

//LAS TRES FUNCIONES ABAJO VALIDAN SI ESTA HABILITADA LA CELDA DE DESCUENTOS
function descEquipo() {
  if (cotizadorss.getRange('M8').getValue() == true) {
    return true;
  }
  else {
    return false;
  }
}
function descAccesorios() {
  if (cotizadorss.getRange('M13').getValue() == true) {
    return true;
  }
  else {
    return false;
  }
}
function descLogisticos() {
  if (cotizadorss.getRange('M27').getValue() == true) {
    return true;
  }
  else {
    return false;
  }
}

//FUNCION PARA MOSTRAR Y ESCONDER HOJAS
function hideSheets(wantedSheets) {
  var sheets = ss.getSheets();
  var arr = [];
  //Hide All sheets except one from wantedsheets (you can't hide all sheets)
  for (var j in sheets) {
    if (!sheets[j].isSheetHidden()) {
      arr.push(sheets[j].getSheetName());
      if (sheets[j].getSheetName() != wantedSheets[0]) {
        sheets[j].hideSheet();
      }
    }
  }

  //Show Wanted sheets
  for (var k in wantedSheets) {
    ss.getSheetByName(wantedSheets[k]).showSheet();
  }
  return arr;
}

function showSheets(arr) {
  var sheets = ss.getSheets();
  //Rehide default sheets    
  for (var y in arr) {
    for (var i = 0; i < sheets.length; i++) {
      if (arr[y] == sheets[i].getName() && sheets[i].isSheetHidden()) {
        sheets[i].showSheet();
        i = sheets.length;
      }
    }
  }
}

function hideRowEmptyCellRange(ss, rangehide, firstrow) {
  var hideArray = rangehide.getValues();
  for (i = 0; i < hideArray.length; i++) {
    if (hideArray[i][0] == '' && hideArray[i][0] == '') {
      ss.hideRows(firstrow + i);
    }
  }
}

function CongelaTC(cantidad, pedidoEmitido) {
  var ui = SpreadsheetApp.getUi();
  var flagTCcongelado = banderas.getRange('B20').getValue();
  if ((!flagTCcongelado || cantidad != undefined) && !pedidoEmitido) {
    if (cantidad == undefined) {
      var answer = ui.alert('¿Estás seguro que quieres congelar el Tipo de cambio al día de hoy?', ui.ButtonSet.YES_NO)
    }
    if (answer == 'YES' || cantidad != undefined) {
      var response = ui.prompt('¿Por cuántos días naturales deseas congelar el Tipo de Cambio?');
      if (response.getSelectedButton() == ui.Button.OK) {
        var regExpNumbers = new RegExp('^(\\(?\\+?[0-9]*\\)?)?[0-9_\\- \\(\\)]*$', 'g');
        //EL SIGUIENTE DO WHILE ES PARA ASEGURAR QUE EL NÚMERO QUE SE ESTÁ INTRODUCIENDO POR EL USUARIO ES CORRECTO, SI NO, VUELVE A PEDIRLO 
        do {
          var respuesta = response.getResponseText()
          var tryRegExp = respuesta.match(regExpNumbers);
          var numDias = parseInt(response.getResponseText());
          if (tryRegExp != null && numDias > 0 && numDias <= 60) {
            var validNumber = true;
          } else {
            var response = ui.prompt('Número inválido, por favor introduzca un número válido');
            if (response.getSelectedButton() == ui.Button.OK) {
              var validNumber = false;
            }
            else {
              ui.alert('El Tipo de Cambio no fue congelado');
              return
            }
          }
        } while (!validNumber)
        var answer = ui.alert('¿Deseas activar el seguro por tipo de cambio congelado?', ui.ButtonSet.YES_NO)
        if (answer == 'YES') {
          var costoSeguro = 0;
          if (numDias <= 15) costoSeguro = 0.006;
          if (numDias > 15 && numDias <= 30) costoSeguro = 0.012;
          if (numDias > 30 && numDias <= 45) costoSeguro = 0.017;
          if (numDias > 45 && numDias <= 60) costoSeguro = 0.022;
          var formula = '=SUM(J9:J18)*' + costoSeguro
          var descSeguro = 'Seguro T. Cambio congelado - ' + numDias + ' días'
          cotizadorss.getRange('D20:H20').setValues([[descSeguro, 1, '', '', formula]]);
          cotizadorss.showRows(20);
          pedidoss.showRows(31);
        }
        var date = Utilities.formatDate(new Date(), 'GMT-6', 'dd-MMM-yy')
        var tempTC = cotizadorss.getRange('N4:O4').getValues();
        var fechaVencimiento = getDueDate(numDias);

        if (cantidad == undefined) {
          var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&\"" + date + "\"";
          cotizadorss.getRange('N4:O4').setValues(tempTC);
        } else {
          var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&\"PERSONALIZADO\"";
          cotizadorss.getRange('N4:O4').setValues([['TC MXN/USD - PERSONALIZADO', cantidad]]);
        }
        cotizadorss.getRange('D47:D49').setValues([[numDias], ['Vigencia hasta'], [fechaVencimiento]])
        banderas.getRange('B20:C20').setValues([[true, fechaVencimiento]]);
        cotizadorss.getRange('J10').setFormula(tipoCambioTexto)
      }
      else {
        ui.alert('El Tipo de Cambio no fue congelado');
      }
    }
  }
  else {
    ui.alert('El Tipo de Cambio ya fue congelado previamente');
  }
  if (pedidoEmitido === true) {
    var date = Utilities.formatDate(new Date(), 'GMT-6', 'dd-MMM-yy')
    var tempTC = cotizadorss.getRange('N4:O4').getValues();
    var fechaVencimiento = getDueDate(cantidad);
    var tipoCambioTexto = cotizadorss.getRange('J10').getValue();

    cotizadorss.getRange('N4:O4').setValues(tempTC);
    cotizadorss.getRange('D47:D49').setValues([[numDias], ['Vigencia hasta'], [fechaVencimiento]])
    banderas.getRange('B20:C20').setValues([[true, fechaVencimiento]]);
    banderas.getRange('B23:C23').setValues([[true, fechaVencimiento]]);
    cotizadorss.getRange('J10').setValue(tipoCambioTexto.substr(0, tipoCambioTexto.length - 1)).setWrap(true);
    return fechaVencimiento;
  }
}

function ModificaTC() {
  var ui = SpreadsheetApp.getUi();
  var tcActual = cotizadorss.getRange('O4').getValue();
  var answer = ui.alert('Confirmación', 'El tipo de cambio actual es: ' + tcActual + ' ¿Estás seguro que deseas modificarlo?', ui.ButtonSet.YES_NO);
  if (answer == 'YES') {
    var tc = ui.prompt('¿En cuánto deseas fijar el tipo de cambio?');
    var cantidad = parseFloat(tc.getResponseText());
    var respuestaOK = false;
    do {
      var condicion = cantidad.toString();
      if (condicion != 'NaN') {
        var respuesta = ui.alert('Confirmación', '¿Estás seguro de fijar el tipo de cambio a ' + cantidad + ' ?', ui.ButtonSet.YES_NO);
        if (respuesta == 'YES') {
          CongelaTC(cantidad);
          respuestaOK = true;
          return
        } else {
          ui.alert('Atención', 'El tipo de cambio no fue modificado', ui.ButtonSet.OK);
          return;
        }
      } else {
        var correccionError = ui.prompt('Error', 'El valor ingresado fue incorrecto, por favor ingresa uno válido', ui.ButtonSet.OK_CANCEL);
        if (correccionError.getSelectedButton() != ui.Button.OK) {
          ui.alert('Atención', 'El tipo de cambio no fue modificado', ui.ButtonSet.OK);
          return;
        }
        cantidad = parseFloat(correccionError.getResponseText());
      }
    } while (!respuestaOK);
  }
  let status = cotizadorss.getRange('A45').getValue();
  if (status == 'Enviada' || 'Emitida') {
    cotizadorss.getRange('A45').setValue('Modificada');
  }
  if (status == 'FirmaPedido' || 'BoletinEnviado') {
    cotizadorss.getRange('A45').setValue('EditaPedido');
  }
}

function getDueDate(days, currDate) {
  let result;
  if (currDate === undefined) {
    result = new Date();
  } else {
    result = currDate;
  }
  result.setDate(result.getDate() + days);
  console.log(result);
  return result;
}

function openPagos() {
  if (pagosss.isSheetHidden()) {
    pagosss.showSheet();
  }
  pagosss.activate();
}

function solicitarPedidoOC() {
  var ui = SpreadsheetApp.getUi();
  var answer = ui.alert('Confirmación', '¿Estás seguro de que quieres solicitar una liberación de pedido por orden de compra/sin minimo anticipo cubierto?', ui.ButtonSet.YES_NO);
  if (answer == 'YES') {
    var dataPermisos = permisosss.getDataRange().getValues();
    var mailsGerencia = [];
    for (var i = 1; i < dataPermisos.length; i++) {
      if (dataPermisos[i][0] == 'Gerencia') {
        mailsGerencia.push(dataPermisos[i][1])
      }
    }
    var nombreVendedor = pedidoss.getRange('E4').getValue();
    var subject = 'Solicitud liberación de pedido: ' + nombreVendedor;
    var body = 'Buen día, \n\n' +
      'por medio de este correo quisiera solicitar la liberación del pedido ' + ss.getName() + '.\n' +
      '\tLink: ' + ss.getUrl() + '\n\n' +
      'De antemano muchas gracias por la atención.'

    var mailReplyTo = banderas.getRange('B6').getValue();
    var mailOptions = {
      from: mailReplyTo,
      bcc: mailReplyTo,
      replyTo: mailReplyTo,
    }
    MailApp.sendEmail(mailsGerencia.join(','), subject, body);
  }
}


function liberarPedidoOC() {
  var ui = SpreadsheetApp.getUi();
  var status = cotizadorss.getRange('A45').getValue();
  if (status != 'FirmaPedido') {
    ui.alert('ERROR', 'El pedido no puede ser liberado ya que la última versión en PDF difiere de la información con el pedido actual, por favor publica el nuevo pedido antes de liberarlo', ui.ButtonSet.OK);
  }

  //LIBERAR PEDIDO SIN ANCTICIPO SÓLO CON PREVIA AUTORIZACIÓN
  var flagAutorizado = banderas.getRange('K2').getValue();
  var flagBoletin = banderas.getRange('B21').getValue();
  if (flagAutorizado) {
    var respuesta = ui.alert('Enviar Boletín', 'Estas a punto de enviar el boletín \n\n ¿Requieres compartir la venta con algún vendedor?', ui.ButtonSet.YES_NO);
    if (respuesta == ui.Button.YES) {
      compartirss.showSheet();
      ss.setActiveSheet(ss.getSheetByName('VtaCompartida'), true);
      ui.alert('Boletín NO enviado', 'Una vez que hayas compartido tu venta, envia el boletín.', ui.ButtonSet.OK);
      return;
    }

    if (!flagBoletin) {
      enviarBoletin(false);
      cotizadorss.getRange('A45').setValue('BoletinEnviado');
      //link del API
      // https://script.google.com/home/projects/1nesO0OPUerUOZsVXWfMENsYNhFd24vPxZSInkRgZQXGaXG3qTHoTe-8d/edit
      var hojaDeCalculo = SpreadsheetApp.getActive();
      var idHojaDeCalculo = hojaDeCalculo.getId();
      var datosValor = hojaDeCalculo.getRange("A45").getValue();

      var url = "https://script.google.com/macros/s/AKfycbw_89un7uzjwOOQUideEZMvIGMQm6E22AMm891FbXkqyhO4ynJLTlah7DWMNsQBoSFs/exec?id=" + idHojaDeCalculo + "&datosValor=" + datosValor;

      var response = UrlFetchApp.fetch(url);
      console.log("Boletin enviado")
      return;
    } else {
      var answer = ui.alert('Atención', 'El boletín ya había sido enviado, ¿Deseas enviarlo nuevamente?', ui.ButtonSet.YES_NO);
      if (answer == 'YES') {
        enviarBoletin(true);
        cotizadorss.getRange('A45').setValue('BoletinEnviado');
        //link del API
        // https://script.google.com/home/projects/1nesO0OPUerUOZsVXWfMENsYNhFd24vPxZSInkRgZQXGaXG3qTHoTe-8d/edit
        var hojaDeCalculo = SpreadsheetApp.getActive();
        var idHojaDeCalculo = hojaDeCalculo.getId();
        var datosValor = hojaDeCalculo.getRange("A45").getValue();

        var url = "https://script.google.com/macros/s/AKfycbw_89un7uzjwOOQUideEZMvIGMQm6E22AMm891FbXkqyhO4ynJLTlah7DWMNsQBoSFs/exec?id=" + idHojaDeCalculo + "&datosValor=" + datosValor;

        var response = UrlFetchApp.fetch(url);
        console.log("Boletin enviado")
      }
      return
    }
  }
  ui.alert('ERROR', 'La liberación no está autorizada, por favor envía la solicitud de liberación de pedido', ui.ButtonSet.OK);
}

function notificarCobranza() {
  var data = permisosss.getDataRange().getValues();
  for (var i = data.length - 1; i >= 0; i--) {
    if (data[i][0] != 'Cobranza') {
      data.splice(i, 1);
    } else {
      data[i] = data[i][1];
    }
  }
  data.forEach((account) => {
    DriveApp.getFileById(ss.getId()).addEditor(account);
  });
  var cliente = pedidoss.getRange('B10').getValue();
  var nombreVendedor = pedidoss.getRange('E4').getValue();
  var urlEdicion = ss.getUrl();

  var bodyMail = "Buen día, \n\n" +
    "El propósito de este correo es pedir la autorización para liberar una nueva máquina. \n\n " +
    "El cliente facturará a nombre de: " + cliente + ".\n\n" +
    "A continuación se deja el acceso a la documentación del pedido: \n" +
    "\t 1. Archivo de edición: " + urlEdicion + "\n\n" +
    "Les agreadeceré mucho si me pudieran ayudar con lo siguiente por favor: \n" +
    "\t 1.Validación del pedido \n" +
    "\t 2.Notificarme de algún inconveniente o actualización \n\n" +
    "De antemano muchas gracias, \n" +
    nombreVendedor;
  console.log(data.join());
  MailApp.sendEmail(data.join(','), 'Autorización de pagos para nueva venta', bodyMail)

  //correo nd a cobranza
  const revision = ss.getSheetByName('Revisión');
  let valorA2 = revision.getRange('A2').getValue().toString().replace('%', '');
  let porcentajeNum = parseFloat(valorA2);
  if (porcentajeNum > 0) {
    enviarCorreoNDCobranza();
    revision.hideSheet();
    SpreadsheetApp.getUi().alert("Se detectó ND y se notificó a Cobranza.");
  }

}

function liberarPedidoAM() {
  var ui = SpreadsheetApp.getUi();
  var status = cotizadorss.getRange('A45').getValue();
  if (status != 'FirmaPedido') {
    ui.alert('ERROR', 'El pedido no puede ser liberado ya que la última versión en PDF difiere de la información con el pedido actual, por favor publica el nuevo pedido antes de liberarlo', ui.ButtonSet.OK);
    return;
  }

  var respuesta = ui.alert('Enviar Boletín', 'Estas a punto de enviar el boletín \n\n ¿Requieres compartir la venta con algún vendedor?', ui.ButtonSet.YES_NO);
  if (respuesta == ui.Button.YES) {
    compartirss.showSheet();
    ss.setActiveSheet(ss.getSheetByName('VtaCompartida'), true);
    ui.alert('Boletín NO enviado', 'Una vez que hayas compartido tu venta, envia el boletín.', ui.ButtonSet.OK);
    return;
  }

  var flagBoletin = banderas.getRange('B21').getValue();
  var sendBoletin = false;
  var enviadoPreviamente = false;
  if (!flagBoletin) {
    sendBoletin = true;
    let tipoMoneda = cotizadorss.getRange('O3').getValue();
    let statusAnticipo = comprobarAnticipo(tipoMoneda);
    switch (statusAnticipo) {
      case 'Arrendadora': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo y el pago es a través de una arrendadora, por favor solicite la autorización para liberar el pedido', ui.ButtonSet.OK);
        break;
      case 'Liberar': enviarBoletin(enviadoPreviamente);
        banderas.getRange('B21').setValue(true);
        cotizadorss.getRange('A45').setValue('BoletinEnviado');
        ui.alert('Envío exitoso', 'El boletín fue enviado exitosamente', ui.ButtonSet.OK);
        //link del API
        // https://script.google.com/home/projects/1nesO0OPUerUOZsVXWfMENsYNhFd24vPxZSInkRgZQXGaXG3qTHoTe-8d/edit
        var hojaDeCalculo = SpreadsheetApp.getActive();
        var idHojaDeCalculo = hojaDeCalculo.getId();
        var datosValor = hojaDeCalculo.getRange("A45").getValue();

        var url = "https://script.google.com/macros/s/AKfycbw_89un7uzjwOOQUideEZMvIGMQm6E22AMm891FbXkqyhO4ynJLTlah7DWMNsQBoSFs/exec?id=" + idHojaDeCalculo + "&datosValor=" + datosValor;

        var response = UrlFetchApp.fetch(url);
        console.log("Boletin enviado")
        break;
      case 'Prohibido': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo', ui.ButtonSet.OK_CANCEL);
    }
  } else {
    var answer = ui.alert('Atención', 'El boletín ya había sido enviado, ¿Deseas enviarlo nuevamente?', ui.ButtonSet.YES_NO);
    if (answer == 'YES') {
      enviadoPreviamente = true;
      let tipoMoneda = cotizadorss.getRange('O3').getValue();
      let statusAnticipo = comprobarAnticipo(tipoMoneda);
      switch (statusAnticipo) {
        case 'Arrendadora': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo y el pago es a través de una arrendadora, por favor solicite la autorización para liberar el pedido', ui.ButtonSet.OK);
          break;
        case 'Liberar': enviarBoletin(enviadoPreviamente);
          banderas.getRange('B21').setValue(true);
          cotizadorss.getRange('A45').setValue('BoletinEnviado');
          ui.alert('Envío exitoso', 'El boletín fue enviado exitosamente', ui.ButtonSet.OK);
          //link del API
          // https://script.google.com/home/projects/1nesO0OPUerUOZsVXWfMENsYNhFd24vPxZSInkRgZQXGaXG3qTHoTe-8d/edit
          var hojaDeCalculo = SpreadsheetApp.getActive();
          var idHojaDeCalculo = hojaDeCalculo.getId();
          var datosValor = hojaDeCalculo.getRange("A45").getValue();

          var url = "https://script.google.com/macros/s/AKfycbw_89un7uzjwOOQUideEZMvIGMQm6E22AMm891FbXkqyhO4ynJLTlah7DWMNsQBoSFs/exec?id=" + idHojaDeCalculo + "&datosValor=" + datosValor;

          var response = UrlFetchApp.fetch(url);
          console.log("Boletin enviado")
          break;
        case 'Prohibido': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo', ui.ButtonSet.OK_CANCEL);
      }
    }
  }
}

function comprobarAnticipo() {
  var maquina = cotizadorss.getRange('A9').getValue();
  var dataPagos = pagosss.getDataRange().getValues();
  var colMontos = dataPagos[0].indexOf('Monto');
  var colMoneda = dataPagos[0].indexOf('Moneda');
  var colTC = dataPagos[0].indexOf('TC pago');
  var colCheck = dataPagos[0].indexOf('Pago correcto? (Cobranza)');

  let porcentajePagado = pagosss.getRange('P4').getValue();
  var dataEquipos = equiposss.getDataRange().getValues();
  var colPagoMinimo = dataEquipos[0].indexOf('ANTICIPO mín');
  for (var l = 0; l < dataEquipos.length; l++) { //En este for se busca el equipo en la lista de equipos y se obtiene el porcentaje de anticipo mínimo
    if (maquina == dataEquipos[l][0]) {
      var pagoMinimo = dataEquipos[l][colPagoMinimo] - 0.01;
      l = dataEquipos.length;
    }
  }
  var minAutorizado = banderas.getRange('K3').getValue() - 0.01;
  console.log(porcentajePagado, minAutorizado);

  if (porcentajePagado < pagoMinimo && pedidoss.getRange('B37').getValue() == 'Arrendadora') {
    return 'Arrendadora';
  }
  if (porcentajePagado >= pagoMinimo) {
    return 'Liberar'
  } else if (porcentajePagado >= minAutorizado) {
    return 'Liberar'
  } else {
    return 'Prohibido'
  }
}
/* onEdit  */
function protegerValor() {
  //var celdaActiva = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet().getActiveCell();
  var celdaActiva = ssActive.getActiveCell();
  var filaActiva = celdaActiva.getRow();
  var hojaActiva = celdaActiva.getSheet();
  var colDeseada = 8;
  var filaNoDeseada = 1;
  var nombreHoja = "Pagos";

  var ssPermisos = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Permisos protecciones');
  var permisos = ssPermisos.getRange(2, 2, ssPermisos.getLastRow() - 1, 1).getValues();
  var permisos = permisos.map(function (fila) { return fila[0] });
  console.log(permisos);

  if (celdaActiva.getColumn() == colDeseada && filaActiva != filaNoDeseada && celdaActiva.getSheet().getName() == nombreHoja && celdaActiva.getValue() === true) {
    var protectionss = hojaActiva.getRange(filaActiva, 1, 1, 5);
    var protection = protectionss.protect().setDescription('Se bloqueo la fila ' + filaActiva);
    protection.removeEditors(protection.getEditors());
    protection.addEditors(permisos);
  } else {
    var protections = pagosss.getProtections(SpreadsheetApp.ProtectionType.RANGE);
    for (var i = 0; i < protections.length; i++) {
      var protection = protections[i];
      if (protection.canEdit() && (protection.getRange().getRow() === filaActiva)) {
        protection.remove();
      }
    }
  }
}

function enviarBoletin(enviadoPreviamente) {
  //ENCONTRAR EL PDF PEDIDO A PARTIR DEL NUMERO DE PEDIDO EN LA HOJA DE BASE DE DATOS
  var activeSS = SpreadsheetApp.getActiveSpreadsheet();
  var numPedido = parseInt(activeSS.getName());

  var inicialesVendedor = compartirss.getRange('F2').getValue(); //Obtiene las iniciales de vendedor

  var data = obtenerInformacionCotizacion(numPedido);
  var pedidoId = data["url_ultimo_pedido"];

  var pdfPedidoBlob = DriveApp.getFileById(pedidoId).getAs('application/pdf');

  banderas.getRange('B21').setValue(true);

  //COPIAR CARPETA A PEDIDOS CONSOLIDADOS
  var activeSSID = activeSS.getId();
  var folderPedidos = DriveApp.getFolderById('1omxr4vRhqkQEr-PGDkpYSXwvFWh5zxqp');
  let razonSocial = pedidoss.getRange('B10').getValue();
  let name = numPedido + ' ' + razonSocial + ' ' + inicialesVendedor;
  var folder;
  var folderURL;
  if (folderPedidos.getFoldersByName(name).hasNext()) {
    folder = folderPedidos.getFoldersByName(name).next();
    folderURL = folderPedidos.getFoldersByName(name).next().getUrl();
  }
  if (folder == undefined) {
    let folderToCopy = DriveApp.getFileById(activeSSID).getParents().next();
    let folderToCopyId = folderToCopy.getId();
    let folderId = copyFolderTo(folderToCopyId, folderPedidos.getId(), name); //Se mueven todos los archivos y folders de un lugar a otro
    folderToCopy.createShortcut(folderId); //Se crea un acceso directo al folder donde se movieron las cosas
    folder = DriveApp.getFolderById(folderId);
    folderURL = folder.getUrl();
  }
  if (!enviadoPreviamente) {
    folder.createFile(pdfPedidoBlob);
  }

  //ENVIAR BOLETIN
  var urlEdicion = activeSS.getUrl();
  var maquina = cotizadorss.getRange('A9').getValue();
  var cliente = pedidoss.getRange('B10').getValue();
  var datosEntrega = pedidoss.getRange('G13:I13').getValues();
  var nombreVendedor = pedidoss.getRange('E4').getValue();
  var dataBanderas = banderas.getDataRange().getValues();
  var colCorreosBoletin = dataBanderas[0].indexOf('Correos para enviar boletín');
  var correosBoletin = [];

  for (var i = 1; i < dataBanderas.length; i++) {
    var correoTemp = dataBanderas[i][colCorreosBoletin]
    if (dataBanderas[i][colCorreosBoletin] != '') {
      correosBoletin.push(dataBanderas[i][colCorreosBoletin]);
    }
  }

  var mailBody = `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>

<body>
    <div class="">
        <div class="aHl"></div>
        <div id=":2ak" tabindex="-1"></div>
        <div id=":2ah" class="ii gt" jslog="20277; u014N:xr6bB; 4:W251bGwsbnVsbCxbXV0.">
            <div id=":29f" class="a3s aiL msg-1772531720489621380"><u></u>
                <div style="word-spacing:normal;background-color:#393838">
                    <div style="background-color:#e0dcdc">
                        <div style="background:#000000;background-color:#393838;margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="background:#000000;background-color:#393838;width:100%">
                                <tbody>
                                    <tr>
                                        <td
                                            style="direction:ltr;font-size:0px;padding:0px 0px 0px 0px;padding-bottom:0px;padding-left:0px;padding-right:0px;padding-top:0px;text-align:center">
                                            <div class="m_-1772531720489621380mj-column-per-100"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:middle;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:middle" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="center"
                                                                style="font-size:0px;padding:10px 25px 10px 25px;padding-right:25px;padding-left:25px;word-break:break-word">
                                                                <table border="0" cellpadding="0" cellspacing="0"
                                                                    role="presentation"
                                                                    style="border-collapse:collapse;border-spacing:0px">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td style="width:550px"><img alt=""
                                                                                    height="auto"
                                                                                    src="https://ci4.googleusercontent.com/proxy/3GnHzNAIpdRYt7mePgAKbHpIJ-SKr714neMC1iVFk9I1mVaS42X6_seNhCmtW-OgJoz84o4OOF_7htY8RzORog=s0-d-e1-ft#https://061m1.mjt.lu/img/061m1/b/iir/mnq5.png"
                                                                                    style="border:none;border-radius:25px;display:block;outline:none;text-decoration:none;height:auto;width:100%;font-size:13px"
                                                                                    width="550" class="CToWUd"
                                                                                    data-bit="iit"></td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div style="background:#000000;background-color:#393838;margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="background:#000000;background-color:#393838;width:100%">
                                <tbody>
                                    <tr>
                                        <td
                                            style="direction:ltr;font-size:0px;padding:0px 0px 0px 0px;padding-bottom:0px;padding-left:0px;padding-right:0px;padding-top:0px;text-align:center">
                                            <div class="m_-1772531720489621380mj-column-per-100"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div
                                                                    style="font-family:Arial,sans-serif;font-size:18px;letter-spacing:normal;line-height:1;text-align:left;color:#000000">
                                                                    <p
                                                                        style="text-align:center;margin:10px 0;margin-top:10px;margin-bottom:10px">
                                                                        <span
                                                                            style="background-color:transparent;color:#ffffff;font-family:Arial;font-size:18px"><b>El
                                                                                propósito de este correo es comunicar
                                                                                que se llevó a cabo una nueva
                                                                                venta.</b></span>
                                                                    </p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div style="margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="width:100%">
                                <tbody>
                                    <tr>
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center; background-color:#393838">
                                            <div class="m_-1772531720489621380mj-column-per-100"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div
                                                                    style="font-family:Arial,sans-serif;font-size:19px;letter-spacing:normal;line-height:1;text-align:left;color:#ffffff">
                                                                    <p style="margin:10px 0;margin-top:10px"><span
                                                                            style="color:#ffffff;font-family:Arial;font-size:19px">Al cliente se le facturará a nombre de: ${cliente}</span></p>
                                                                    <p style="text-align:center;margin:10px 0"><span
                                                                            style="color:#ffffff;font-family:Arial;font-size:19px"></span>
                                                                    </p>
                                                                    <p style="margin:10px 0;margin-bottom:10px"><span
                                                                            style="font-family:Arial">A continuación se
                                                                            dejan los accesos a la documentación del
                                                                            pedido:</span></p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div
                                                                    style="font-family:Arial,sans-serif;font-size:17px;letter-spacing:normal;line-height:1;text-align:left;color:#000000">
                                                                    <p
                                                                        style="margin:10px 0;margin-top:10px;margin-bottom:10px">
                                                                        <span
                                                                            style="color:#f8f8f8;font-family:Arial;font-size:17px">A
                                                                            continuación se dejan los accesos a la
                                                                            documentación del pedido:</span>
                                                                    </p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div style="margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="width:100%">
                                <tbody>
                                    <tr>
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center; background-color:#393838">
                                            <div class="m_-1772531720489621380mj-column-per-33-333333333333336"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="center"
                                                                style="font-size:0px;padding:10px 25px 10px 25px;padding-right:25px;padding-left:25px;word-break:break-word">
                                                                <table border="0" cellpadding="0" cellspacing="0"
                                                                    role="presentation"
                                                                    style="border-collapse:separate;line-height:100%">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td align="center" bgcolor="#414141"
                                                                                role="presentation"
                                                                                style="border:none;border-radius:20px;background:#ffb71b"
                                                                                valign="middle"><a
                                                                                    href="${folderURL}"
                                                                                    style="display:inline-block;background:#ffb71b;color:#000000;font-family:Arial,sans-serif;font-size:13px;font-weight:normal;line-height:120%;margin:0;text-decoration:none;text-transform:none;padding:10px 25px 10px 25px;border-radius:20px"
                                                                                    target="_blank"
                                                                                    data-saferedirecturl="https://www.google.com/url?q=${folderURL}&amp;source=gmail&amp;ust=1672340829663000&amp;usg=AOvVaw0kg0T9MlEZGcTJkucej3h0"><span
                                                                                        style="font-size:14px">Carpeta
                                                                                        del pedido</span></a></td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                            <div class="m_-1772531720489621380mj-column-per-33-333333333333336"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div
                                                                    style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:normal;line-height:1;text-align:left;color:#000000">
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                            <div class="m_-1772531720489621380mj-column-per-33-333333333333336"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="center"
                                                                style="font-size:0px;padding:10px 25px 10px 25px;padding-right:25px;padding-left:25px;word-break:break-word">
                                                                <table border="0" cellpadding="0" cellspacing="0"
                                                                    role="presentation"
                                                                    style="border-collapse:separate;line-height:100%">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td align="center" bgcolor="#414141"
                                                                                role="presentation"
                                                                                style="border:none;border-radius:20px;background:#ffb71b"
                                                                                valign="middle"><a
                                                                                    href="${urlEdicion}"
                                                                                    style="display:inline-block;background:#ffb71b;color:#000000;font-family:Arial,sans-serif;font-size:13px;font-weight:normal;line-height:120%;margin:0;text-decoration:none;text-transform:none;padding:10px 25px 10px 25px;border-radius:20px"
                                                                                    target="_blank"
                                                                                    data-saferedirecturl="https://www.google.com/url?q=${urlEdicion}&amp;source=gmail&amp;ust=1672340829663000&amp;usg=AOvVaw1aeR71V_XjC-Ogzwac4AMx"><span
                                                                                        style="font-size:14px">Archivo
                                                                                        de edición</span></a></td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div style="margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="width:100%">
                                <tbody>
                                    <tr>
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center; background-color:#393838">
                                            <div class="m_-1772531720489621380mj-column-per-100"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div style="font-family:Arial,sans-serif;font-size:19px;letter-spacing:normal;line-height:1;text-align:left;color:#000000">
                                                                    <p style="margin:10px 0;margin-top:10px"><span
                                                                        style="color:#f8f8f8;font-family:Arial;font-size:19px">Les
                                                                        agreadecceré mucho si me pudieran ayudar con
                                                                        lo siguiente por favor:</span></p><br>

                                                                    <ul style=" color:#f8f8f8;font-family:Arial;font-size:19px">
                                                                        <li style="margin:10px 0; padding: 0.5rem ">Esmeralda: Validación del pedido</li>
                                                                        <li style="margin:10px 0; padding: 0.5rem ">Gabriela/Esmeralda: Elaboración de factura
                                                                        </li>
                                                                        <li style="margin:10px 0; padding: 0.5rem">Luis/Rosy/Omar: El modelo del equipo es un
                                                                            ${maquina} y se entregará en ${datosEntrega[0][0]} , ${datosEntrega[0][2]}</li>
                                                                    </ul>

                                                                    <p style="margin:10px 0; ">&nbsp;</p>
                                                                    <p style="margin:10px 0"><span
                                                                            style="color:#f8f8f8;font-family:Arial;font-size:19px">Quedo
                                                                            a sus órdenes para cualquier duda o
                                                                            aclaración,</span></p>
                                                                    <p style="margin:10px 0;margin-bottom:10px"><span
                                                                            style="color:#f8f8f8;font-family:Arial;font-size:19px">${nombreVendedor}</span></p>
                                                                </div>


                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            </div>
            <div id=":26i" class="ii gt" style="display:none">
                <div id=":26j" class="a3s aiL "></div>
            </div>
            <div class="hi"></div>
        </div>
</body>

</html>
  `;

  var mailReplyTo = banderas.getRange('B6').getValue();

  var options = {
    attachments: pdfPedidoBlob,
    cc: correosBoletin.join(','),
    from: mailReplyTo,
    htmlBody: mailBody,
    replyTo: mailReplyTo,
  }

  GmailApp.sendEmail(mailReplyTo, "BOLETIN NUEVA VENTA", '', options);

  cotizadorss.getRange('A45').setValue('BoletinEnviado');

  //correo nd a cobranza
  const revision = ss.getSheetByName('Revisión');
  let valorA2 = revision.getRange('A2').getValue().toString().replace('%', '');
  let porcentajeNum = parseFloat(valorA2);
  if (porcentajeNum > 0) {
    enviarCorreoNDCobranza();
    revision.hideSheet();
    SpreadsheetApp.getUi().alert("Se detectó ND y se notificó a Cobranza.");
  }


  var pago25 = cotizadorss.getRange('F39').getValue();
  if (pago25 == 0.25) {
    var fecha = new Date();
    fecha.setDate(fecha.getDate() + 26); // Sumar 26 días
    var fechaRecordatorio = `${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}-${fecha.getDate().toString().padStart(2, '0')}T08:00:00`; // Formato ISO

    // Formatear `fechaRecordatorioString` dinámicamente
    var opcionesFormato = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
      timeZone: 'America/Mexico_City'
    };
    var fechaRecordatorioString = new Intl.DateTimeFormat('es-MX', opcionesFormato).format(fecha);
    fechaRecordatorioString += " (hora de México)";

    try {
      // Obtener valores de la hoja de cálculo
      var nombreVendedor = pedidoss.getRange('E4').getValue(); // Nombre del vendedor
      var telefonoVendedor = banderas.getRange('D5').getValue();
      var correoVendedor = banderas.getRange('B5').getValue();
      var numeroPedido = cotizadorss.getRange('A47').getValue(); // Número de pedido
      var cliente = pedidoss.getRange('B10').getValue();
      var equipo = cotizadorss.getRange('A9').getValue();
      var linkPedido = "https://docs.google.com/spreadsheets/d/" + SpreadsheetApp.getActiveSpreadsheet().getId(); // Link del pedido (ID del Spreadsheet)
      // Formatear el monto como moneda
      var montoValor = parseFloat(pedidoss.getRange('B38').getValue());
      var monto = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(montoValor);

      // Construir la URL con parámetros codificados
      var url = `https://script.google.com/macros/s/AKfycbx3N1DXbOG-wmBZKI4SgWzQgVdcwZiDSbcVgHt1a2Pq2LX1esdCqKX4q2PGzg1OT-Lf/exec?fechaRecordatorio=${encodeURIComponent(fechaRecordatorio)}&nombreVendedor=${encodeURIComponent(nombreVendedor)}&numeroPedido=${encodeURIComponent(numeroPedido)}&linkPedido=${encodeURIComponent(linkPedido)}&monto=${encodeURIComponent(monto)}&fechaRecordatorioString=${encodeURIComponent(fechaRecordatorioString)}&correoVendedor=${correoVendedor}&telefonoVendedor=${telefonoVendedor}&cliente=${cliente}&equipo=${equipo}`;

      // Llamada a la API
      var response = UrlFetchApp.fetch(url);
      Logger.log(`Evento creado: ${response.getContentText()}`);
    } catch (err) {
      console.error(`Error al crear el evento: ${err.message}`);
    }
  }

  agregarCalendario();

  banderas.getRange('B21').setValue(true);

  generarBoletin(cotizadorss.getRange("A47").getValue(), mailReplyTo);

}

function makePagares() {
  var ui = SpreadsheetApp.getUi();
  var pedidoLiberado = banderas.getRange('B21').getValue();
  if (!pedidoLiberado) return ui.alert('El pedido no ha sido liberado, no puedes crear los pagarés hasta que no sea liberado');
  var answer = ui.alert('Confirmación', '¿Seguro que deseas crear el pdf con los pagarés?', ui.ButtonSet.YES_NO);
  if (answer == 'NO') return ui.alert('No se creó el PDF');

  //Crear un archivo de sheets nuevo
  var tempSS = SpreadsheetApp.create('Pagarés')

  var ssPagare = ss.getSheetByName('Pagare');

  //Inicia el ciclo
  var numPagares = ssPagare.getRange('O3').getValue();
  for (var i = 0; i < numPagares; i++) {
    currency2Text();
    SpreadsheetApp.flush();
    //Copiar hoja de pagaré en el nuevo archivo
    ssPagare.copyTo(tempSS);
    var values = ssPagare.getRange('A1:L33').getValues();
    if (i > 0) {  //Modificar hoja copiada
      var indicePagares = values[2][4]; //Se obtiene el contador de Pagares
      var numIndice = parseInt(indicePagares.split('/')[0]) + i;
      var denIndice = indicePagares.split('/')[1];
      var fechaPagare = values[2][6]; //Se obtiene la fecha que debe ir cambiando entre cada pagaré
      var newDate = new Date(fechaPagare.setMonth(fechaPagare.getMonth() + i));
      values[2][4] = numIndice + '/' + denIndice;
      values[2][6] = newDate;
    }
    //Se usa +1 para referirse a las nuevas hojas pegadas, ya que la hoja 0 es la hoja default en el nuevo archivo creado
    var tempSheet = tempSS.getSheets()[i + 1];
    tempSheet.deleteColumns(13, 19);
    tempSheet.setHiddenGridlines(true);
    tempSheet.getRange('A1:L33').setValues(values);
    tempSheet.getDrawings().forEach((drawing) => {
      drawing.remove();
    })

  }//Se cierra el ciclo

  //Eliminar Hoja 1
  tempSS.deleteSheet(tempSS.getSheets()[0]);
  //Elminar botones

  //Crear PDF del sheets temporal
  var tempBlob = tempSS.getAs('application/pdf');
  //Obtner la carpeta del archivo 
  //Guardar el PDF final en la carpeta correspondiente
  var parents = DriveApp.getFileById(ss.getId()).getParents();
  parents.next().createFile(tempBlob);

  //Eliminar el archivo de sheets que se utilizó previamente
  DriveApp.getRootFolder().removeFile(DriveApp.getFileById(tempSS.getId()));
}

function currency2Text() {
  let monto = pagaress.getRange('J3').getValue();
  let moneda = cotizadorss.getRange('O3').getValue();
  var enteros = monto.toString().split('.')[0];
  var decimales = monto.toString().split('.')[1];
  decimales == undefined ? decimales = '0' : decimales = decimales;
  decimales.length > 2 ? decimales = parseFloat('0.' + decimales).toFixed(2).toString().split('.')[1] : decimales = decimales;
  var conectores = ['mil', 'con'];
  var unidades = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']
  var decenas = ['', 'diez', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
  var centenas = ['', 'ciento ', 'doscientos ', 'trescientos ', 'cuatrocientos ', 'quinientos ', 'seiscientos ', 'setecientos ', 'ochocientos ', 'novencientos ']
  var prefijosDecenas = ['', 'dieci', 'veinti', 'treinta y ', 'cuarenta y ', 'cincuenta y ', 'sesenta y ', 'setenta y ', 'ochenta y ', 'noventa y ']
  var excepciones = ['', 'once', 'doce', 'trece', 'catorce', 'quince']
  var iterations = Math.floor(((enteros.length) / 3.5));

  var resultado = '';

  for (var i = 0; i <= iterations; i++) {
    var enteros = monto.toString().split('.')[0];
    if (i == 1) resultado = ' mil ' + resultado;
    var enterosTemp = parseInt(enteros) % 1000;
    var enterosString = enterosTemp.toString();
    var longitud = enterosString.length;
    var casoEspecial = false;
    var lessThanSix = false;
    var decenasEmpty = false;
    if (i == 2 && enterosTemp % 10 == 1) {
      resultado = ' millón ' + resultado
    } else if (i == 2 && enterosTemp % 10 != 1) { resultado = ' millones ' + resultado }

    for (var j = longitud - 1; j >= 0; j--) {
      if (j == (longitud - 1)) {
        var tempUnidad = enterosTemp % 10;
        if (tempUnidad < 6 && tempUnidad > 0 && longitud > 1) {
          lessThanSix = true;
          continue;
        }
        else if (tempUnidad == 0 && longitud > 1) {
          casoEspecial = true;
          continue;
        }
        else {
          resultado = unidades[parseInt(enterosString[j])] + resultado
        }
      }
      if (j == (longitud - 2)) {
        if (enterosString[j] == '0' && enterosString[j + 1] == '0') continue
        if (lessThanSix) {
          if (enterosString[j] == '1') {
            resultado = excepciones[tempUnidad] + resultado
          } else {
            resultado = prefijosDecenas[parseInt(enterosString[j])] + unidades[tempUnidad] + resultado;
          }
          lessThanSix = false;
        }
        else if (casoEspecial) {
          resultado = decenas[parseInt(enterosString[j])] + resultado;
          casoEspecial = false;
        }
        else {
          resultado = prefijosDecenas[parseInt(enterosString[j])] + resultado;
        }
      }
      if (j == (longitud - 3)) {
        if (enterosString[j] == '0') {
          continue;
        } else {
          resultado = centenas[parseInt(enterosString[j])] + resultado
        }
      }
    }
    monto = Math.floor(monto / 1000);
  }
  if (resultado == '') return '';

  decimales == undefined ? decimales = 0 : decimales = decimales;
  if (moneda == 'USD') {
    moneda = 'Dólares'
    var ending = '';
  } else {
    moneda = 'Pesos'
    var ending = 'M.N.'
  }
  resultado = resultado + ' ' + moneda + ' ' + decimales + '/100 ' + ending;
  var palabras = resultado.split(' ');
  for (var k = 0; k < palabras.length; k++) {
    if (palabras[k] === '') continue;
    var letraInicial = palabras[k][0];
    palabras[k] = letraInicial.toUpperCase() + palabras[k].slice(1, palabras[k].length);
  }
  resultado = '--------' + palabras.join(' ') + '--------'
  Logger.log(resultado)
  pagaress.getRange('B7').setValue(resultado);
}

function comprobarUsuario() { //Esta función es llamada por alguien del equipo de cobranza o gerencia únicamente
  let currUser = Session.getEffectiveUser().getEmail();
  let authorizedUsers = permisosss.getDataRange().getValues();
  for (let i = 0; i < authorizedUsers.length; i++) {
    if (currUser == authorizedUsers[i][1]) {
      generarContrato();
      break;
    }
  }
}

function createFirstFolder() {
  let SSID = ss.getId();
  let currFolder = DriveApp.getFileById(SSID).getParents().next();
  let name = ss.getName();
  let newFolder = currFolder.createFolder(name);
  let invoiceFile = DriveApp.getFileById(SSID);
  invoiceFile.moveTo(newFolder);
  currFolder.removeFile(DriveApp.getFileById(SSID));
  console.log(newFolder.getId());
  return newFolder.getId();
}

function copyFolderTo(folderToCopyId, targetId, nameRootFolder) {
  let folderToCopy = DriveApp.getFolderById(folderToCopyId);
  let targetFolder = DriveApp.getFolderById(targetId);
  let folders = folderToCopy.getFolders();
  let files = folderToCopy.getFiles();
  let newFolder;
  if (nameRootFolder !== undefined) {
    newFolder = targetFolder.createFolder(nameRootFolder);
  } else {
    newFolder = targetFolder.createFolder(folderToCopy.getName());
  }

  while (folders.hasNext()) {
    let thisFolder = folders.next();
    copyFolderTo(thisFolder.getId(), newFolder.getId());
  }
  while (files.hasNext()) {
    let thisFile = files.next();
    thisFile.moveTo(newFolder);
    //newFolder.addFile(thisFile);
  }
  return newFolder.getId();
}

function agregarUsuarioATodasLasProtecciones() {
  var email = "esteban@asiarobotica.com";
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // Rangos protegidos
  var rangos = ss.getProtections(SpreadsheetApp.ProtectionType.RANGE);
  rangos.forEach(function (protection) {
    protection.addEditor(email);
  });

  // Hojas protegidas
  var hojas = ss.getProtections(SpreadsheetApp.ProtectionType.SHEET);
  hojas.forEach(function (protection) {
    protection.addEditor(email);
  });
}

//para machote 

function ModificaND() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!cotizadorss || !revision) {
    SpreadsheetApp.getUi().alert("Error: No se encuentran las hojas necesarias.");
    return;
  }
  const valorND = cotizadorss.getRange('L7').getValue();

  revision.showSheet();
  SpreadsheetApp.flush();
  revision.getRange('A2').setValue(valorND);
  ss.setActiveSheet(revision);
  console.log("Valor ND: " + valorND);
}


/**
 * Resetea el simulador: limpia A2, oculta la hoja de Revisión y regresa al Cotizador.
 */
function regresarND0_Simulador() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();;

  if (!cotizadorss || !revision) {
    return;
  }

  revision.getRange('A2').clearContent();
  revision.hideSheet();

  ss.setActiveSheet(cotizadorss);
  console.log("Simulador reseteado: Hoja oculta y A2 limpio.");
}

function solicitarND_Boton() {
  const ui = SpreadsheetApp.getUi();

  const valor = revision.getRange('A2').getValue();
  const porcentajeEntero = Math.round(valor * 100);
  if (valor > 0.30) {

    const respuesta = ui.alert("Confirmación",
      "¿Enviar solicitud de autorización por el " + porcentajeEntero + "%?",
      ui.ButtonSet.YES_NO);

    if (respuesta == ui.Button.YES) {
      enviarCorreoND(porcentajeEntero);
      enviarWhatsAppAutorizacion();
      ui.alert("✅ Solicitud enviada.");
      revision.getRange('A8').setValue(true);
    }

  } else {
    ui.alert("Aviso", "Esta función es solo para ND de 30% o más.", ui.ButtonSet.OK);
  }

  Logger.log(valor, porcentajeEntero);
}


function enviarWhatsAppAutorizacion() {
  //AGREGAR MONTO ND Y DESTINO
  const idCopia = ss.getId();

  const destinatarios = [
    { nombre: "Ma del Refugio", telefono: " 3314030352" },
    { nombre: "Andrea", telefono: "3318456408" },
    { nombre: "Esteban", telefono: " 3317816659" },
    { nombre: "Hugo", telefono: "  3315992276" },
  ];

  const numPedido = cotizadorss.getRange('A47').getDisplayValue();
  const vendedor = banderas.getRange('C5').getValue();
  const cliente = cotizadorss.getRange('D4').getValue();
  const porcentaje = (parseFloat(revision.getRange('A2').getValue().toString().replace('%', '')) / (revision.getRange('A2').getValue().toString().includes('%') || revision.getRange('A2').getValue() > 1 ? 100 : 1)).toString(); const montoTotal = revision.getRange('B4').getDisplayValue();
  const montoND = revision.getRange('B2').getDisplayValue();
  const destino = revision.getRange('F3').getDisplayValue();

  // 2. Configurar la llamada POST
  const urlApi = "https://desarrollotecnologicoar.com/api5/enviar_autorizacion_pedido";

  destinatarios.forEach(admin => {

    const payload = {
      "telefono": admin.telefono,
      "nombre": admin.nombre,
      "numPedido": numPedido,
      "vendedor": vendedor,
      "cliente": cliente,
      "destino": destino,
      "porcentaje": porcentaje,
      "montoEf": montoND,
      "montoTotal": montoTotal,
      "sheetId": idCopia,
      "tipo": "Autorizar"
    };

    const opciones = {
      "method": "post",
      "contentType": "application/json",
      "payload": JSON.stringify(payload),
      "muteHttpExceptions": true
    };

    try {
      const respuesta = UrlFetchApp.fetch(urlApi, opciones);
      const resCode = respuesta.getResponseCode();

      if (resCode === 200 || resCode === 201) {
        console.log(`✅ WhatsApp enviado a ${admin.nombre}`);
        Logger.log(idCopia, porcentaje);
      } else {
        console.error(`❌ Error enviando a ${admin.nombre}: ${respuesta.getContentText()}`);
      }
    } catch (e) {
      console.error(`❌ Fallo de conexión para ${admin.nombre}: ${e.message}`);
    }
  });
}


function enviarCorreoND(numeroEntero) {
  const linkArchivo = ss.getUrl();
  const idCopia = ss.getId();
  const porcentajeParaUrl = revision.getRange('A2').getValue();
  const urlCerebroCentral = "https://script.google.com/a/macros/asiarobotica.com/s/AKfycbxjI94EVuR7B7KzrSmBaMKCKc317PV-ku3MnRAGIFSk2qYCeW_2GoqDT_RNHmhBN0Vw9A/exec";
  //https://script.google.com/home/projects/1IpTjJDMpNU2nQD7O2o6TDSDRtzKn3tCyRDcTZ_H_wpxSXO9y93PuzzQN/edit
  const linkAutorizar = urlCerebroCentral + "?id=" + idCopia + "&p=" + porcentajeParaUrl;
  Logger.log(linkAutorizar);
  // --- DATOS DE REVISIÓN ---
  const subtotal = revision.getRange('B1').getDisplayValue();
  const porcentaje = revision.getRange('A2').getDisplayValue();
  const montoND = revision.getRange('B2').getDisplayValue();
  const totalGral = revision.getRange('B4').getDisplayValue();

  // --- DATOS DE COTIZADOR ---
  const numPedido = cotizadorss.getRange('A47').getDisplayValue();
  const equipo = cotizadorss.getRange('A9').getValue();
  const cliente = cotizadorss.getRange('D4').getValue();
  const destino = revision.getRange('F3').getDisplayValue();

  const solicitante = banderas.getRange('C5').getValue();
  const emailAdmin = "andrea.godoy@asiarobotica.com, esteban@asiarobotica.com, hugo.guzman@asiarobotica.com,marada@asiarobotica.com";
  const logoUrl = "https://firebasestorage.googleapis.com/v0/b/asia-robotica.appspot.com/o/Logos%2Flogo.png?alt=media&token=c17399f6-64e5-4111-813b-f85b0e499e2d";

  const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; color: #444; max-width: 500px; margin: auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #333333; padding: 25px; text-align: center;">
          <img src="${logoUrl}" alt="Asia Robótica" style="width: 140px;">
        </div>
        
        <div style="padding: 30px;">
          <h2 style="color: #333333; margin-top: 0; font-size: 20px;">Nueva Solicitud de ND</h2>
          
          <p style="font-size: 14px; line-height: 1.6;">
              <strong>Pedido:</strong> ${numPedido}<br>
            <strong>Vendedor:</strong> ${solicitante}<br>
            <strong>Cliente:</strong> ${cliente}<br>
            <strong>Equipo:</strong> ${equipo}<br>
            <strong>Destino:</strong> ${destino}
          </p>

          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          
          <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
          <tr><td style="padding: 5px 0;"><strong>Porcentaje:</strong></td><td style="text-align: right; color: #d9534f; font-weight: bold;">${porcentaje}</td></tr>
            <tr><td style="padding: 5px 0;"><strong>Subtotal:</strong></td><td style="text-align: right;">${subtotal}</td></tr> 
            <tr><td style="padding: 5px 0;"><strong>Monto ND:</strong></td><td style="text-align: right;">${montoND}</td></tr>
            <tr style="border-top: 2px solid #eee;"><td style="padding: 10px 0;"><strong>TOTAL:</strong></td><td style="text-align: right; font-size: 18px; font-weight: bold;">${totalGral}</td></tr>
          </table>

          <div style="text-align: center; margin-top: 25px;">
          <a href="${linkAutorizar}" 
             style="background-color: #28a745; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
             AUTORIZAR DESDE AQUÍ
          </a>
        </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <a href="${linkArchivo}" style="background-color: #d9534f; color: white; padding: 14px 30px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">REVISAR COTIZACIÓN</a>
          </div>
        </div>
      </div>
    `;

  MailApp.sendEmail({
    to: emailAdmin,
    subject: `${numPedido}- ND Solicitud [${numeroEntero}%] - ${cliente}`,
    htmlBody: htmlBody
  });
}

function atenderSolicitud() {

  var porcentajeActual = revision.getRange('A2').getValue();
  var totalActual = revision.getRange('B4').getValue();

  revision.getRange('H2').setValue(true);
  revision.getRange('I2').setValue(porcentajeActual);
  revision.getRange('I3').setValue(totalActual);
  revision.getRange('H3').setValue(new Date());
  revision.getRange('H4').setValue(Session.getEffectiveUser().getEmail());

  // Limpiamos rastro de ediciones previas
  revision.getRange('H7').setValue(false);
  revision.getRange('H8').clearContent();

  SpreadsheetApp.getUi().alert("✅ Autorización Registrada.");
}


function enviarCorreoNDCobranza() {
  // 1. OBTENER VALORES PARA VALIDACIÓN
  const porcentajeNum = revision.getRange('A2').getValue(); // Porcentaje actual en la hoja
  const autorizado = revision.getRange('H2').getValue();    // Checkbox de autorizado
  const pFirmadoOriginal = revision.getRange('I2').getValue(); // El % que grabó el "Cerebro" al firmar
  const firmado = revision.getRange('H4').getValue();

  // 2. LÓGICA DE BLOQUEO DE ENVÍO
  if (porcentajeNum > 0.30 && autorizado !== true) {
    const ui = SpreadsheetApp.getUi();
    ui.alert(
      'NO se notificó a Cobranza %ND',
      'ND no autorizado',
      ui.ButtonSet.OK
    );
    console.log("ND: Requiere autorización de dirección.");
    return;
  }

  // 3. LÓGICA DE ALERTA DE SEGURIDAD (DISCREPANCIA DE FIRMA)
  let alertaSeguridad = "";

  // Si es mayor al 30% y el valor actual no coincide con lo que se firmó en I2
  if (porcentajeNum > 0.30 && Math.abs(porcentajeNum - pFirmadoOriginal) > 0.0001) {
    alertaSeguridad = `
      <div style="background-color: #fff2f2; border: 2px solid #d9534f; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
        <h3 style="color: #d9534f; margin: 0 0 10px 0;">🚨 ALERTA DE DISCREPANCIA</h3>
        <p style="margin: 0; font-size: 14px; color: #333;">
          <b>¡Atención Cobranza!</b> El porcentaje actual (<b>${(porcentajeNum * 100).toFixed(2)}%</b>) 
          NO coincide con el porcentaje que fue autorizado originalmente (<b>${(pFirmadoOriginal * 100).toFixed(2)}% por ${firmado}</b>).
          <br><br>
        </p>
      </div>
    `;
  }

  // --- RESTO DE LA CONFIGURACIÓN ---
  const autorizoTexto = (porcentajeNum <= 0.30) ? "No requiere (Venta ND<= 30%)" : revision.getRange('H4').getDisplayValue();
  const linkArchivo = ss.getUrl();
  const subtotal = revision.getRange('B1').getDisplayValue();
  const porcentajeActualDisplay = revision.getRange('A2').getDisplayValue();
  const montoND = revision.getRange('B2').getDisplayValue();
  const totalActualDisplay = revision.getRange('B4').getDisplayValue();

  // Datos del Pedido
  const vendedor = banderas.getRange('C5').getValue();
  const cliente = cotizadorss.getRange('D4').getValue();
  const numPedido = cotizadorss.getRange('A47').getDisplayValue();

  const emailCobranza = "andrea.godoy@asiarobotica.com, esmeralda.ramirez@asiarobotica.com";
  const logoUrl = "https://firebasestorage.googleapis.com/v0/b/asia-robotica.appspot.com/o/Logos%2Flogo.png?alt=media&token=c17399f6-64e5-4111-813b-f85b0e499e2d";

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #444; max-width: 550px; margin: auto; border: 1px solid #eee; border-radius: 8px;">
      <div style="background-color: #333; padding: 20px; text-align: center;">
        <img src="${logoUrl}" style="width: 120px;">
      </div>
      
      <div style="padding: 30px;">
        
        <h2 style="color: #333; margin-top: 0;">Notificación de Venta con ND</h2>
        
        <table style="width: 100%; font-size: 13px; background: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
          <tr><td><strong>Pedido:</strong></td><td>${numPedido}</td></tr>
          <tr><td><strong>Cliente:</strong></td><td>${cliente}</td></tr>
          <tr><td><strong>Vendedor:</strong></td><td>${vendedor}</td></tr>
          <tr><td><strong>Autorizó:</strong></td><td>${autorizoTexto}</td></tr>
        </table>

        <table style="width: 100%; font-size: 14px;">
          <tr><td>Porcentaje Actual:</td><td style="text-align: right; font-weight: bold;">${porcentajeActualDisplay}</td></tr>
          <tr><td>Subtotal:</td><td style="text-align: right;">${subtotal}</td></tr>
          <tr><td>MontoND:</td><td style="text-align: right;">${montoND}</td></tr>
          <tr style="border-top: 2px solid #333;"><td style="padding: 10px 0;"><strong>TOTAL FINAL:</strong></td><td style="text-align: right; font-size: 18px; font-weight: bold;">${totalActualDisplay}</td></tr>
        </table>
      </div>

       ${alertaSeguridad}

      <div style="text-align: center; padding-bottom: 30px;">
        <a href="${linkArchivo}" style="background-color: #333; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          ABRIR ARCHIVO
        </a>
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to: emailCobranza,
    subject: `ND - ${numPedido} - ${cliente}`,
    htmlBody: htmlBody
  });
}


function cambiarTE() {
  const ui = SpreadsheetApp.getUi();
  const usuarioActual = Session.getActiveUser().getEmail();

  // --- 1. VALIDACIÓN DE USUARIOS AUTORIZADOS ---
  const autorizados = [
    "developer@asiarobotica.com",
    "esteban@asiarobotica.com",
    "luis.martinez@asiarobotica.com",
    "angel.torres@asiarobotica.com",
    "marada@asiarobotica.com",
    "hugo.guzman@asiarobotica.com"
  ];

  if (autorizados.indexOf(usuarioActual) === -1) {
    ui.alert("Acceso Denegado", "Tu usuario (" + usuarioActual + ") no tiene permisos para modificar tiempos de entrega.", ui.ButtonSet.OK);
    return;
  }

  // --- 2. SOLICITAR NUEVO PLAZO ---
  const respuestaPlazo = ui.prompt('Modificar Entrega', 'Ingresa el nuevo PLAZO (semanas) (ej: 8):', ui.ButtonSet.OK_CANCEL);
  if (respuestaPlazo.getSelectedButton() !== ui.Button.OK) return;
  const nuevoPlazo = respuestaPlazo.getResponseText();

  // --- 3. SOLICITAR NUEVO TIEMPO MÁXIMO ---
  const respuestaSemanas = ui.prompt('Modificar Entrega', 'Ingresa las SEMANAS (ej: De 06 a 08 semanas):', ui.ButtonSet.OK_CANCEL);
  if (respuestaSemanas.getSelectedButton() !== ui.Button.OK) return;
  const nuevasSemanas = respuestaSemanas.getResponseText();

  // --- 4. APLICAR CAMBIOS EN LA HOJA 'EQUIPOS' ---
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hojaEquipos = ss.getSheetByName('Equipos');

    if (!hojaEquipos) {
      ui.alert("Error", "No se encontró la hoja llamada 'Equipos'.", ui.ButtonSet.OK);
      return;
    }

    // Escribir en las celdas S2 y U2
    hojaEquipos.getRange('S2').setValue(nuevoPlazo);
    hojaEquipos.getRange('U2').setValue(nuevasSemanas);

    SpreadsheetApp.flush();
    ui.alert("✅ Éxito", "Se actualizó el plazo a '" + nuevoPlazo + "' y la entrega a '" + nuevasSemanas + "'.", ui.ButtonSet.OK);

  } catch (e) {
    ui.alert("Error de Sistema", e.toString(), ui.ButtonSet.OK);
  }
}

