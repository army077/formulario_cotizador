/*
  En la función onOpen se crea el menú para mostrar al usuario además de revisar que las celdas "clave" no tengan datos basura que pudieran haber sido heredados de l versión "Alpha"
*/
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  //CREAR MENU EN COTIZADOR
  ui.createMenu('Cotización')
    .addItem('Otorgar permisos al cotizador', 'activarPermisos')
    .addItem('Recargar Precios y Datos del Equipo', 'resetPrecios')
    .addItem('Grabar PDF de Cotización', 'QuotePDF2drive')
    .addItem('Enviar PDF de Cotización', 'QuotePDF2email')
    .addItem('Modificar esquema de pagos', 'showCambioEsquema')
    .addItem('Generar Lista de Envio', 'listar')
    .addSubMenu(ui.createMenu('Parametros')
      .addItem("Modificar tiempo Entrega", 'cambiarTE')
      .addItem('Congelar TC', 'CongelaTC')
      .addItem('Modificar TC', 'ModificaTC')
      .addItem('Abrir %ND', 'ModificaND')
      .addItem('Descongelar TC', 'descongelarTcCotizacion')
      .addItem('TC a fecha específica', 'showCambioTC'))
    .addSubMenu(ui.createMenu('Otros')
      .addItem('Mostrar hoja de comisiones', 'Comichas'))
    .addSubMenu(ui.createMenu('Costo x avion')
      .addItem('Buscar vuelos', 'flightAPI'))
    .addSubMenu(ui.createMenu('Cotiza paquetería')
      .addItem('Paquetería', 'paquetexpressAPI'))
    .addToUi();
  ui.createMenu('Pedido / contrato')
    .addItem('Generar Pedido', 'showPedido')
    .addItem('Publicar PDF Pedido', 'publishPedido')
    .addItem('Mostrar TC en el Pedido', 'mostrarTCPedido')
    .addItem('Compartir pedido', 'showCompartido')
    .addItem('Enviar PDF pedido c/pre-contrato', 'QuotePDF2email')
    .addItem('Abrir hoja de Pagos', 'openPagos')
    .addSubMenu(ui.createMenu('Liberar pedido')
      .addItem('Solicitar autorización liberación de pedido Arrendadora/ con OC/Sin anticipo', 'solicitarPedidoOC')
      .addItem('Liberar pedido (PREVIA AUTORIZACIÓN)', 'liberarPedidoOC')
      .addItem('Liberar pedido por mínimo anticipo', 'liberarPedidoAM')
      .addItem('Re-enviar boletín', 'reEnviarBoletin'))
    .addToUi();

  //AGREGAR CONFIGURACIONES X DEFAULT AL ABRIR ARCHIVO POR PRIMERA VEZ (CUANDO APLIQUE)
  var primeraVez = banderas.getRange('B3').getValue();
  banderas.getRange('C4').setValue(EquipoCot);
  if (primeraVez == true) {
    var equipo = cotizadorss.getRange('A9').getValue();

    cotizadorss.showRows(11);
    cotizadorss.getRange('M8').setValue("TRUE");
    // Fórmulas
    descuentoEquipo();

    // if (equipo == 'ShopProATC') {
    //   cotizadorss.showRows(11);
    //   cotizadorss.getRange('J11').setFormula('=-((J9+J14)-299500)');
    //   cotizadorss.getRange('E11').setValue('¡Descuento lanzamiento pre-venta!').setFontColor("red").setFontSize(12);
    // } else {
    //   //descuentos incrementos
    //   cotizadorss.showRows(11);
    //   cotizadorss.getRange('M8').setValue("TRUE");
    //   // Fórmulas
    //   descuentoEquipo();
    //   //resetPrecios();
    // }

    var accDefault = flatten(sizeXYss.getRange("B29:C29").getValues());
    cotizadorss.getRange('O3').setValue('USD->MXN');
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
    tamanoDefault(); // PONER TAMAÑOS POR DEFAULT EN CELDAS B9 Y C9
    if (accDefault != "") {
      cotizadorss.getRange("A14").setValue(accDefault[0]);
      cotizadorss.getRange("E14:E18").setValue(1);
      //cotizadorss.showRows(15);
    }
    if (accDefault[1] === 2) {
      cotizadorss.getRange("E14").setValue(2);
    }
    //else {   //¿CODIGO INNECESARIO?
    //cotizadorss.hideRows(15);
    //}
    if (cotizadorss.getRange('A14').getValue().toString().trim() === "") {
      cotizadorss.hideRows(21);
      cotizadorss.getRange('M13').setValue("FALSE");
    } else {
      var equipo = cotizadorss.getRange('A9').getValue();
      if (equipo == 'ShopProATC') {
        cotizadorss.hideRows(21);
        cotizadorss.getRange('M13').setValue("FALSE");
      } else {
        cotizadorss.getRange('M13').setValue("TRUE");
        descuentoAccs();
      }
    }
    primeraVez = banderas.getRange('B3').setValue(false);
    financiass.hideSheet();
  }

  logoCorrecto();  //DESPLEGAR LOGOTIPO QUE LE CORRESPONDE AL EQUIPO SELECCIONADO
  validaAccs();  //VALIDAR OPCIONES DE COMBINACIONES CON ACCESORIOS DEPENDIENDO DEL MODELO DE EQUIPO
  validaTamanos(); //VALIDACION DE TAMAÑOS DISPONIBLES DE ACUERDO AL MODELO SELECCIONADO

  //BORRAR TODOS LOS DATOS EN PLANTILLA EN CASO DE QUE HUBIERE
  if (plantillaID == '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
    financiass.hideRows(2);
    financiass.hideRows(12);
    financiass.hideColumns(4);
    cotizadorss.hideRows(2);
    cotizadorss.hideRows(11);
    cotizadorss.hideRows(20, 2);
    cotizadorss.hideRows(31, 2);
    cotizadorss.hideColumns(9);
    cotizadorss.getRange('O3').setValue('');
    cotizadorss.getRange('M5').setValue(false);
    cotizadorss.getRange('M6').setValue(false);
    cotizadorss.getRange('M8').setValue(false);
    cotizadorss.getRange('M13').setValue(false);
    cotizadorss.getRange('M27').setValue(false);
    cotizadorss.getRange("F11:J11").clearContent(); // BORRA DESCUENTO PRODUCTO
    cotizadorss.getRange("F21:J21").clearContent(); // BORRA DESCUENTO ACCESORIOS
    cotizadorss.getRange("F32:J32").clearContent(); // BORRA DESCUENTO LOGISTICOS
    cotizadorss.getRange("A9:C9").clearContent(); // BORRA PRODUCTO CARGADO PREVIAMENTE (ESTA LINEA NO DEBERA APLICAR CUANDO SE CREE UNA COTIZACION ESPECIFICA)
    cotizadorss.getRange("A14:A19").clearDataValidations(); //ELIMINA LAS VALIDACIONES PARA ACCESORIOS EN NUEVA COTIZACION
    cotizadorss.getRange("A14:A19").clearContent(); //BORRA CUALQUIER ACCESORIO PREVIAMENTE SELECCIONADO   
    cotizadorss.getRange("A28").clearContent(); //BORRA CUALQUIER ESTADO SELECCIONADO
    cotizadorss.getRange("A29").clearContent(); //BORRA CUALQUIER CIUDAD SELECCIONADA
    cotizadorss.getRange("A29").clearDataValidations(); //ELIMINA LAS VALIDACIONES DEL ESTADO SELECCIONADO
    cotizadorss.getRange("O4").setValue("=IF(ISBLANK('Calculo comisiones'!B2), VLOOKUP(TEXT(TODAY(),\"dd/m/yyyy\"),'TC USD/MXN'!A:B,2,0),'Calculo comisiones'!B2)");
    //cotizadorss.getRange("P4").setValue(true);
    cotizadorss.getRange('E9').setValue(1); //DEJA LA CANTIDAD DE EQUIPOS EN 1 (POR DEFAULT)
    cotizadorss.getRange('E14:E19').setValues([[1], [1], [1], [1], [1], [1]]); //DEJA LAS CANTIDADES EN LOS ACCESORIOS EN 1 (POR DEFAULT)
  }
  /**FUNCION PARA ADMINISTRADORES, SI ERES UNO DE LOS CORREOS AGREGADOS SE MOSTRARA UN NUEVO MENU CON LAS OPCIONES AÑADIDAS */
  var email = Session.getEffectiveUser().getEmail();
  var arrayAdmins = permisosss.getRange(2, 1, permisosss.getLastRow() - 1, permisosss.getLastColumn()).getValues();
  var tipo = arrayAdmins.map(function (fila) { return fila[0] });
  var correos = arrayAdmins.map(function (fila) { return fila[1] });
  for (let i = 0; i < tipo.length; i++) {
    if (correos[i] === email && (tipo[i] === 'Gerencia' || tipo[i] === 'Desarrollador' || tipo[i] === 'Planner')) {
      ui.createMenu('Eres Admin')
        .addItem('Liberar pedido por previa autorización', 'activarCasilla')
        .addItem('Cambiar el Plazo de Entrega', 'cambiarTE')
        .addItem('Editar Status cotización ', 'showDialog')
        .addSubMenu(ui.createMenu('ND')
          .addItem('Atender solicitud', 'atenderSolicitud'))
        //.addItem('Modificar ND 100%', 'modificarND100')
        //.addItem('Regresar ND 0%', 'regresarND0'))
        .addSubMenu(ui.createMenu('Modificar enganche')
          .addItem('Modificar Enganche 1', 'enganche1')
          .addItem('Modificar Enganche 2', 'enganche2'))
        .addToUi();
    }
  }
}


//Modificar enganche
function enganche1() {
  modificarPorcentaje('Enganche 1', 'Q2');
}

function enganche2() {
  modificarPorcentaje('Enganche 2', 'R2');
}

function modificarPorcentaje(nombre, celda) {
  const ui = SpreadsheetApp.getUi();
  const equiposss = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Equipos');

  const valorQ2 = equiposss.getRange('Q2').getValue();
  const valorR2 = equiposss.getRange('R2').getValue();
  const valorO2 = equiposss.getRange('P2').getValue();


  const mensaje =
    `Enganche 1 (Q2): ${(valorQ2 * 100).toFixed(0)}%\n` +
    `Enganche 2 (R2): ${(valorR2 * 100).toFixed(0)}%\n` +
    `Enganche Total (P2): ${(valorO2 * 100).toFixed(0)}%\n` +
    `Ingresa el nuevo porcentaje para ${nombre} (solo número, sin %):`;

  const response = ui.prompt(`Modificar ${nombre}`, mensaje, ui.ButtonSet.OK_CANCEL);

  if (response.getSelectedButton() === ui.Button.OK) {
    const valor = parseFloat(response.getResponseText());

    if (!isNaN(valor)) {
      equiposss.getRange(celda).setValue(valor / 100);  // Guarda como decimal
      ui.alert(`${nombre} actualizado a ${valor}% en Equipos ${celda}`);
    } else {
      ui.alert('⚠️ Entrada no válida. Por favor, ingresa un número.');
    }
  }
}


/** Se modifica el ND a 100%  */

/** Se modifica el ND a 100%  */
function modificarND100() {
  var ui = SpreadsheetApp.getUi();
  var celdaNd = cotizadorss.getRange("L7").clearDataValidations(); //Elimina las validaciones que tiene en la celda L7 de cotizador
  var celdaMontoNd = cotizadorss.getRange("M7").clearDataValidations().clearContent(); //Elimina las validaciones que tiene en la celda M7 de cotizador y limpia el contenido
  celdaMontoNd.setFormula("=J23*L7"); //En la celda M7 se ingresa la formula porque se elimina
  celdaNd.setValue("100%"); // y en la celda L7 se ingresa el valor de 100%
  var reglaMontoNd = SpreadsheetApp.newDataValidation().requireNumberBetween(0, 1).setHelpText("Valor no puede ser mayor a 100%").setAllowInvalid(false).build(); //Se agrega de nuevo la condicion de que si es mayor a 100% marque error y no deje ingresar ningun valor 
  celdaNd.setDataValidation(reglaMontoNd); // Se agrega la condicion 

  var wantND = cotizadorss.getRange('L7').getValue();
  if (wantND == 1) {
    ui.alert("Alerta", 'Solicitar autorización con gerencia', ui.ButtonSet.OK);
    cotizadorss.hideRows(23, 2);
    pedidoss.getRange('H36:I36').clearContent();
    var celdaOrigen = pedidoss.getRange('H2'); // Cambia 'H2' por la celda de origen que desees
    var celdaDestino = pedidoss.getRange('H3'); // Cambia 'H3' por la celda de destino que desees

    // Copia el valor y el formato de la celda de origen a la celda de destino
    celdaOrigen.copyTo(celdaDestino);

    var celdaOrigen = pedidoss.getRange('I2'); // Cambia 'I2' por la celda de origen que desees
    var celdaDestino = pedidoss.getRange('I3'); // Cambia 'I3' por la celda de destino que desees

    // Copia el valor y el formato de la celda de origen a la celda de destino
    celdaOrigen.copyTo(celdaDestino);

    //Esconder filas
    pedidoss.hideRows(1, 2);

    //Esconder
    pedidoss.getRange('A4').setFontColor('white');

    //Esconder filas
    pedidoss.hideRows(54, 8);

    //Esconder
    pedidoss.getRange('A66').setFontColor('white');
  }
}
/** Se modifica el ND a 0%  */
function regresarND0() {
  var ui = SpreadsheetApp.getUi();
  var celdaNd = cotizadorss.getRange("L7").clearContent(); //Limpía lo que tenga en la celda L7
  celdaNd = cotizadorss.getRange("L7").setFormula("=M7/J23") //Se ingresa la formula en la celda L7
  var reglaNd = SpreadsheetApp.newDataValidation().requireNumberBetween(0, 0.3).setHelpText("Valor no puede ser mayor a 30%").setAllowInvalid(false).build(); //Se agrega de nuevo la condicion de que si es mayor a 30% marque error y no deje ingresar ningun valor 
  celdaNd.setDataValidation(reglaNd);// Se agrega la condicion  en la celda L7

  var celdaMontoNd = cotizadorss.getRange("M7").clearContent();//Limpía lo que tenga en la celda M7
  celdaMontoNd = cotizadorss.getRange("M7").setValue("0"); //Se ingresa el valor de 0
  var reglaMontoNd = SpreadsheetApp.newDataValidation().requireFormulaSatisfied("=M7<=0.3*J23").setHelpText("Valor no puede superar el 30% de la transacción").setAllowInvalid(false).build();//Se agrega de nuevo la condicion de que si es mayor a 30% marque error y no deje ingresar ningun valor 
  celdaMontoNd.setDataValidation(reglaMontoNd);// Se agrega la condicion  en la celda M7

  var wantND = cotizadorss.getRange('L7').getValue();
  var maxND = cotizadorss.getRange('O10').getValue();
  if (wantND <= maxND) {
    cotizadorss.showRows(23, 2);
    pedidoss.getRange('H36').setValue('IVA (Eq. y Accs.)');
    pedidoss.getRange('I36').setValue('=Cotizador!J24');
  }
  if (wantND <= maxND && cotizadorss.getRange('M7').getValue() == cotizadorss.getRange('J23').getValue()) {
    cotizadorss.showRows(23, 2);
    pedidoss.getRange('H36').setValue('IVA (Eq. y Accs.)');
    pedidoss.getRange('I36').setValue('=Cotizador!J24');
  }
  cotizadorss.showRows(23, 2);
  pedidoss.getRange('H36:I36').clearContent();

  pedidoss.getRange('H3').clearContent(); // Cambia 'H3' por la celda de destino que desees
  pedidoss.getRange('I3').clearContent(); // Cambia 'I3' por la celda de destino que desees

  //Esconder filas
  var esBlade = banderas.getRange('B2').getValue();
  if (esBlade) {
    pedidoss.showRows(2);
  } else {
    pedidoss.showRows(1);
  }

  //Esconder
  pedidoss.getRange('A4').setFontColor('black');

  //Esconder filas
  pedidoss.showRows(54, 8);

  //Esconder
  pedidoss.getRange('A66').setFontColor('black');

}




/**SE ACTIVA LA CASILLA DE BANDERAS CELDA K2  */
function activarCasilla() {
  var ui = SpreadsheetApp.getUi();
  banderas.getRange('K2').setValue('TRUE');
  ui.alert('Casilla Activada', 'La Casilla Se Activo Correctamente', ui.ButtonSet.OK_CANCEL);

}

function resetPrecios() {
  var ui = SpreadsheetApp.getUi();
  precioss.getRange('A2').clearContent();
  tcss.getRange('A1').clearContent();
  SpreadsheetApp.flush();
  precioss.getRange('A2').setFormula(`=QUERY(IMPORTRANGE(Banderas!$B$30, "Precios!A2:AN104"),"where Col1 = '"&Cotizador!$A$9&"'",0)`);
  tcss.getRange('A1').setFormula(`=IMPORTRANGE("1PW53fWv7Z7VsyicOrtNZQvQW6guAvruWNkzzNZaAsQU", "TC USD/MXN!A1:B3100")`);
  ui.alert('Actualizado', 'Precios re-cargados correctamente', ui.ButtonSet.OK_CANCEL);
}

function createAlAbrirTrigger() {
  ScriptApp.newTrigger('alAbrir')
    .forSpreadsheet(ss)
    .onOpen()
    .create();
}

function listar() {
  var ss = SpreadsheetApp.openById('11H1cA1tXwFCLok0vqJEv_e0SjdHZYaigbV3hpkNDyAo');
  var hojaBusqueda = ss.getSheetByName('Busqueda');
  SpreadsheetApp.getActive().getSheetByName('Lista Entrega').showSheet();
  var modelo = cotizadorss.getRange('A9').getValue();
  var accs = cotizadorss.getRange('A14:A18').getValues();
  var arrayAccs = accs.map(function (fila) { return fila[0] });
  hojaBusqueda.getRange('B2').setValue(modelo);
  var noFilas = hojaBusqueda.getRange('B4').getValue();
  if (noFilas > 0) {
    var piezasStandar = hojaBusqueda.getRange(3, 4, noFilas, 4).getValues();
    var arrayNoParte = piezasStandar.map(function (fila) { return fila[0] });
    var arrayCantidad = piezasStandar.map(function (fila) { return fila[1] });
    var arrayTipo = piezasStandar.map(function (fila) { return fila[2] });
    var arrayDesc = piezasStandar.map(function (fila) { return fila[3] });
    var arrayNoParteAccs = [];
    var arrayCantidadAccs = [];
    var arrayTipoAccs = [];
    var arrayDescAccs = [];
    for (let i = 0; i < arrayAccs.length; i++) {
      if (arrayAccs[i] !== "") {
        hojaBusqueda.getRange('L2').setValue(modelo);
        hojaBusqueda.getRange('L3').setValue(arrayAccs[i]);
        var noFilasAccs = hojaBusqueda.getRange('L5').getValue();
        if (noFilasAccs > 0) {
          var piezasStandarAccs = hojaBusqueda.getRange(3, 14, noFilasAccs, 4).getValues();
          var noParteAccs = piezasStandarAccs.map(function (fila) { return fila[0] });
          var cantidadAccs = piezasStandarAccs.map(function (fila) { return fila[1] });
          var tipoAccs = piezasStandarAccs.map(function (fila) { return fila[2] });
          var descAccs = piezasStandarAccs.map(function (fila) { return fila[3] });
          arrayNoParteAccs = arrayNoParteAccs.concat(noParteAccs);
          arrayCantidadAccs = arrayCantidadAccs.concat(cantidadAccs);
          arrayTipoAccs = arrayTipoAccs.concat(tipoAccs);
          arrayDescAccs = arrayDescAccs.concat(descAccs);
        }
      }
    }
    console.log(arrayNoParte, arrayCantidad, arrayTipo, arrayDesc, arrayNoParteAccs, arrayCantidadAccs, arrayTipoAccs, arrayDescAccs);
    arrayNoParte = arrayNoParte.concat(arrayNoParteAccs);
    arrayCantidad = arrayCantidad.concat(arrayCantidadAccs);
    arrayTipo = arrayTipo.concat(arrayTipoAccs);
    arrayDesc = arrayDesc.concat(arrayDescAccs);
    agregarFilas(arrayNoParte.length, arrayNoParte, arrayCantidad, arrayTipo, arrayDesc);
  }

}

function agregarFilas(largoDatos = 7, noParte = [], cant = [], tipo = [], desc = []) {
  var posicionInicial = 27;
  for (let i = 0; i < largoDatos; i++) {
    if (i === 0) {
      var hoja = SpreadsheetApp.getActive().getSheetByName('Lista Entrega');
      hoja.getRange(`B${posicionInicial}:E${posicionInicial}`).setValues([[noParte[i], cant[i], tipo[i], desc[i]]])
    } else if (i > 0) {
      agregarFila(parseInt(posicionInicial + +i), noParte[i], cant[i], tipo[i], desc[i]);
    }
  }
}

function agregarFila(posicion, noParte, cant, tipo, desc) {
  var hoja = SpreadsheetApp.getActive().getSheetByName('Lista Entrega');
  hoja.insertRowAfter(posicion);

  console.log(noParte, cant, tipo, desc);

  var range = hoja.getRange(posicion, 2, 1, 6);
  range.clear();
  hoja.getRange(`E${posicion}:G${posicion}`).mergeAcross();
  hoja.getRange(`B${posicion}:E${posicion}`).setValues([[noParte, cant, tipo, desc]]);
  range.setBorder(true, true, true, true, true, true);

  var range = hoja.getRange(posicion, 9, 1, 2);
  range.clear();
  range.setBorder(true, true, true, true, true, true);

  var enforceCheckbox = SpreadsheetApp.newDataValidation();
  enforceCheckbox.requireCheckbox();
  enforceCheckbox.setAllowInvalid(false);
  enforceCheckbox.build();
  range.setDataValidation(enforceCheckbox);

  var range = hoja.getRange(posicion, 12, 1, 2);
  range.clear();
  range.setBorder(true, true, true, true, true, true);


  var enforceCheckbox = SpreadsheetApp.newDataValidation();
  enforceCheckbox.requireCheckbox();
  enforceCheckbox.setAllowInvalid(false);
  enforceCheckbox.build();
  range.setDataValidation(enforceCheckbox);

}

function alAbrir() {
  var ui = SpreadsheetApp.getUi();
  var status = cotizadorss.getRange('A45').getValue();
  var tcDataBanderas = banderas.getRange('B20:C20').getValues();
  if (tcDataBanderas[0][0] && tcDataBanderas[0][1] != '' && status !== "BoletinEnviado") {
    var today = new Date();
    if (today.getTime() > tcDataBanderas[0][1].getTime() && !cotizadorss.getRange('M4').getValue()) {
      SpreadsheetApp.flush();
      ui.alert('La fecha de plazo máximo del tipo de cambio congelado ya expiró, si desea congelarlo de nuevo, deberá de ser con el tipo de cambio a la fecha');
      cotizadorss.getRange('A45').setValue("reCotizar");
      banderas.getRange('B13').setValue(true);
      cotizadorss.getRange('D20:H20').setValue([['', 1, '', '', '']]);
      cotizadorss.hideRows(20);
      var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
      var textoN4 = "=\"TC MXN/USD - \"&TEXT(TODAY(),\"dd/mmm\")";
      var formO4 = "=IF(Banderas!B19 = TRUE,VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),\"ACTIVA TC\")";
      banderas.getRange('B20:C20').setValues([[false, '']]);
      cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(11);
      cotizadorss.getRange('N4:O4').setValues([[textoN4, formO4]]);
      cotizadorss.getRange('D36').setFormula(`=VLOOKUP(A9,Equipos!A:U,21,0)`);
      equiposss.getRange('S2').setFormula(`=Precios!S2`);
      equiposss.getRange('U2').setFormula(`=Precios!U2`);
      cotizadorss.getRange('D37').setFontColor("#FFF");
      SpreadsheetApp.flush();
    }
  }
}

function onEdit(e) {
  var ui = SpreadsheetApp.getUi();
  var cellA1Not = e.range.getA1Notation();
  var ssActive = ss.getActiveSheet();
  var financiass = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Financiamiento");
  var aplicaFin = banderas.getRange('B9').getValue();
  var aplicaPaq = banderas.getRange('C9').getValue();

  var activeCell = ss.getActiveCell(); //VARIABLE PARA CELDA ACTIVA
  var equiposss = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Equipos"); //HOJA CON LISTA DE EQUIPOS Y PRECIOS
  var cellChRow = cotizadorss.getActiveCell().getRow(); //VARIABLE PARA TRIGGERS DE FILA
  var cellChCol = cotizadorss.getActiveCell().getColumn(); //VARIALBLE PARA TRIGGERS DE COLUMNA

  var activeName = ssActive.getName();
  var cellRow = e.range.getRow();
  var cellCol = e.range.getColumn();
  var cellValue = e.range.getValue();
  var status = cotizadorss.getRange('A45').getValue();


  // VARIABLES PARA CÁLCULOS
  var TC = cotizadorss.getRange('O4').getValue(); //VARIABLE CON TIPO DE CAMBIO ACTUALIZADO
  var monedaCot = cotizadorss.getRange('O3').getValue();

  //FUNCIONES DE HOJA COTIZADOR
  if (activeName == 'Cotizador') {

    if (cellA1Not == "B9" || cellA1Not == "C9" && cotizadorss.getRange('M4').getValue()) {
      var hojaPerfilDesc = ss.getSheetByName("Perfil de Descuento");
      var c1 = banderas.getRange('C7').getValue();
      var c2 = banderas.getRange('C8').getValue();
      var prom = (c1 + c2) / 2;
      var desUSD = hojaPerfilDesc.getRange('C4').getValue();
      var desMXN = hojaPerfilDesc.getRange('E4').getValue();
      desUSD = desUSD * prom;
      desMXN = desMXN * prom;
      cotizadorss.getRange('I11').setValue(desUSD);
      cotizadorss.getRange('J11').setValue(desMXN);
    }

    if (cotizadorss.getRange('L40').getValue() == "Esquema de Pagos Modificado") {
      var answer = ui.alert('Alerta', 'El esquema de pagos fue modificado, ¿Estás seguro de continuar?', ui.ButtonSet.YES_NO);
      if (answer == 'YES') {
        cotizadorss.getRange('L40').setValue('');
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
        pedidoss.getRange('D38').setValue(`Al ordenar su equipo.		`);
        pedidoss.getRange('A39').setFormula(`=IF(OR(B37="Contado",B37="Por Definir"),"2do Pago","2do Enganche")`);
        pedidoss.getRange('B39').setFormula(`=IF(B37="Financiamiento",IF(Financiamiento!P10, "",Financiamiento!B16+Financiamiento!B17), IF(Cotizador!$O$3="USD",Cotizador!I41,Cotizador!J41))`);
        pedidoss.getRange('D39').setValue(`10 días hábiles previo a la entrega (incluye los gastos logísticos).`);
        pedidoss.getRange('A40').setFormula(`=IF(OR(B37="Contado",B37="Por Definir"),"Pago Final",TEXT(Financiamiento!F10,"0")&" mensualidades de")`);
        pedidoss.getRange('B40').setFormula(`=IF(B37="Financiamiento",Financiamiento!E21, IF(Cotizador!$O$3="USD",Cotizador!I42,Cotizador!J42))`);
        pedidoss.getRange('D40').setFormula(`=IF(B37="Financiamiento","La primera mensualidad transcurrido 1 mes de haber recibido su equipo (montos aplican en pagos puntuales).","1 semana después de haber recibido su equipo.")`);
        pedidoss.getRange("A39:D40").setFontColor("#000");

        SpreadsheetApp.flush;

      } else {
        e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
        return;
      }
    }

    if (cellA1Not == "M40" && cotizadorss.getRange("M40").getValue() == true) {
      var hojaPerfilDesc = ss.getSheetByName("Perfil de Descuento");
      var descuentoTexto = "=" + hojaPerfilDesc.getRange('N2').getValue();
      cotizadorss.getRange('E11').setFormula(descuentoTexto).setFontColor("red").setFontSize(12);
      cotizadorss.showRows(11, 1);
      cotizadorss.getRange('M8').setValue(true);

      cotizadorss.getRange('E21').setFormula(descuentoTexto).setFontColor("red").setFontSize(12);
      cotizadorss.showRows(21, 1);
      cotizadorss.getRange('M13').setValue(true);

      cotizadorss.getRange("A10").setValue(`=IMAGE("https://firebasestorage.googleapis.com/v0/b/asia-robotica.appspot.com/o/Logos%2Ftecnomueblevertical.png?alt=media&token=9a6dc941-9cc1-4804-89a8-b451ce741f70", 4, 190, 190)`);
      //Se acomoda el ancho 137 minimo
      cotizadorss.autoResizeRows(10, 1);
      SpreadsheetApp.flush();
      var ancho = cotizadorss.getRowHeight(10);
      console.log("Ancho: " + ancho);
      if (ancho <= 190) {
        console.log("Ancho: " + ancho);
        cotizadorss.setRowHeight(10, 190);
      }
    }

    if (cellA1Not == "M40" && cotizadorss.getRange("M40").getValue() == false) {
      cotizadorss.getRange("A10").clearContent();
      cotizadorss.autoResizeRows(10, 1);
      var ancho = cotizadorss.getRowHeight(10);
      console.log(ancho);
      //137 minimo
      if (ancho <= 60) {
        cotizadorss.setRowHeight(10, 60);
      }
    }

    if (cellA1Not == "M26" || cellA1Not == "L26" || cellA1Not == "L27" || cellA1Not == "L28" || cellA1Not == "L29" || cellA1Not == "L30") {
      ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
      return;
    }

    //ESTA FUNCION ES PARA EVITAR QUE MODIFIQUEN LOS STATUS
    if (cellRow >= 44 && cellRow < 50 && cellCol < 5 && plantillaID != '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
      ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
      return;
    }

    if (cellRow == 9 && cellCol < 11 && cellCol > 5 && plantillaID != '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
      ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
      return;
    }

    if (cellA1Not == "I24") {
      ui.alert('Error', 'No se puede borrar el IVA', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setFormula('=IF(L26, 0, I23*0.16*(1-$L$7))') : cotizadorss.getRange(cellA1Not).setFormula(`=IF(L26, 0, I23*0.16*(1-$L$7))`);
      return;
    }

    if (cellA1Not == "J24") {
      ui.alert('Error', 'No se puede borrar el IVA', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setFormula('=IF(L26, 0, J23*0.16*(1-$L$7))') : cotizadorss.getRange(cellA1Not).setFormula(`=IF(L26, 0, J23*0.16*(1-$L$7))`);
      return;
    }

    //ESTA ES UNA FUNCIÓN PARA EVITAR QUE SE MODIFIQUEN LOS DATOS DE COTIZACIÓN CUANDO YA HAY FIRMAPEDIDO/PEDIDOENVIADO
    if (status == 'BoletinEnviado' || status == 'FirmaPedido') {
      var answer = ui.alert('Alerta', 'El pedido ya fue previamente generado, y estás tratando de modificar la cotización, ¿Estás seguro de continuar?', ui.ButtonSet.YES_NO);
      if (answer == 'YES') {
        cotizadorss.getRange('A45').setValue('reCotizar');
        var newRevision = cotizadorss.getRange('A49').getValue() + 1;
        cotizadorss.getRange('A49').setValue(newRevision);
        cotizadorss.getRange('B21').setValue(false);
        banderas.getRange('B13').setValue(true);
        var frozenTC = banderas.getRange('B20').getValue();
        if (!frozenTC) {//Este if es para verificar si el TC está congelado, en caso que sí, no hace nada, si no lo está, necesita actualizar al tipo de cambio de hoy
          comisioness.getRange('B2').setValue('');
        }
      } else {
        e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
        return;
      }
    }

    // EJECUTAR EN CASO DE QUE SE CAMBIEN LAS CANTIDADES DE EQUIPOS EN LA PROPUESTA
    if (cellA1Not == "E9") { //EJECUTAR CUANDO EXISTA UN CAMBIO EN LA CANTIDAD DE EQUIPOS A COTIZAR
      ui.alert("Notificación", 'También se modificarán las cantidades de los accesorios, verifica que sean las correctas.', ui.ButtonSet.OK);
      var cantEquip = cotizadorss.getRange('E9').getValue();
      cotizadorss.getRange('E14:E19').setValues([[cantEquip], [cantEquip], [cantEquip], [cantEquip], [cantEquip], [cantEquip]]);
    }

    // AGREGAR BOMBA DE VACIO PARA ROUTERS CON MESA GRANDE
    var tipoBomba = sizeXYss.getRange("B29").getValue();
    if (cellChRow == 9 && (cellChCol > 1 && cellChCol < 4) && (tipoBomba == "B-VAC7" || tipoBomba == "B-VACM")) { //SI SE HACE ALGUN CAMBIO EN EL TAMAÑO EN UN ROUTER CNC QUE UTILIZA BOMBA DE VACIO Y QUE AMERITE UNA 2DA BOMBA
      if (banderas.getRange("B24").getValue() == true) {  //REVISAR SI EN ESTE TAMAÑO APLICA BOMBA EXTRA
        cotizadorss.getRange("A14").setValue(tipoBomba); //PONER BOMBA DE VACIO PRIMERO EN LISTA DE ACCESORIOS (POR SI NO HABIA UNA YA)
        cotizadorss.getRange("E14").setValue(2); //AGREGAR UNA BOMBA MÁS (2 EN TOTAL) PARA EQUIPO DE CAMA GRANDE      
        cotizadorss.showRows(15); //MOSTRAR SIGUIENTE FILA DE ACCESORIOS (POR SI SE DESEAN AGREGAR MAS)
        ui.alert('Se agregó 1 bomba de vacío adicional (2 en total) para soportar el aumento de área de vacío del tamaño cotizado');
      }
      else {
        cotizadorss.getRange("E14").setValue(1); //PONER 1 SOLA BOMBA DE VACIO
        ui.alert('Se dejó´sólamente 1 bomba de vacío.');
      }
    }

    if (cellChRow >= 14 && cellChRow <= 19 && cellChCol == 1 && cotizadorss.getRange('C' + cellChRow).getValue()) {
      cotizadorss.getRange('C' + cellChRow).setFontColor("#FF0000");
    }
    //ESCONDER FILAS DE SUBTOTAL+ EN CASO DE QUE CELDA "M7" = 100%
    if (cellA1Not == "L7") {


      var wantND = cotizadorss.getRange('L7').getValue();
      var maxND = cotizadorss.getRange('O10').getValue();
      if (wantND == 1) {
        ui.alert("Alerta", 'Solicitar autorización con gerencia', ui.ButtonSet.OK);
        cotizadorss.hideRows(23, 2);
        pedidoss.getRange('H36:I36').clearContent();
        var celdaOrigen = pedidoss.getRange('H2'); // Cambia 'H2' por la celda de origen que desees
        var celdaDestino = pedidoss.getRange('H3'); // Cambia 'H3' por la celda de destino que desees

        // Copia el valor y el formato de la celda de origen a la celda de destino
        celdaOrigen.copyTo(celdaDestino);

        var celdaOrigen = pedidoss.getRange('I2'); // Cambia 'I2' por la celda de origen que desees
        var celdaDestino = pedidoss.getRange('I3'); // Cambia 'I3' por la celda de destino que desees

        // Copia el valor y el formato de la celda de origen a la celda de destino
        celdaOrigen.copyTo(celdaDestino);

        //Esconder filas
        pedidoss.hideRows(1, 2);

        //Esconder
        pedidoss.getRange('A4').setFontColor('white');

        //Esconder filas
        pedidoss.hideRows(54, 8);

        //Esconder
        pedidoss.getRange('A66').setFontColor('white');

      } else {
        cotizadorss.showRows(23, 2);
        pedidoss.getRange('H36:I36').clearContent();

        pedidoss.getRange('H3').clearContent(); // Cambia 'H3' por la celda de destino que desees
        pedidoss.getRange('I3').clearContent(); // Cambia 'I3' por la celda de destino que desees

        //Esconder filas
        var esBlade = banderas.getRange('B2').getValue();
        if (esBlade) {
          pedidoss.showRows(2);
        } else {
          pedidoss.showRows(1);
        }

        //Esconder
        pedidoss.getRange('A4').setFontColor('black');

        //Esconder filas
        pedidoss.showRows(54, 8);

        //Esconder
        pedidoss.getRange('A66').setFontColor('black');
      }
      if (wantND <= maxND) {
        cotizadorss.showRows(23, 2);
        pedidoss.getRange('H36').setValue('IVA (Eq. y Accs.)');
        pedidoss.getRange('I36').setValue('=Cotizador!J24');
      }
      if (wantND <= maxND && cotizadorss.getRange('M7').getValue() == cotizadorss.getRange('J23').getValue()) {
        cotizadorss.showRows(23, 2);
        pedidoss.getRange('H36').setValue('IVA (Eq. y Accs.)');
        pedidoss.getRange('I36').setValue('=Cotizador!J24');
      }
      //CALCULAR MONTO ND EN BASE A % PORCENTAJE
      cotizadorss.getRange('M7').setValue('=J23*L7');

      var valorNumerico = parseFloat(wantND);

      if (valorNumerico > 0 && valorNumerico <= 0.30) {
        Logger.log("entra a función");
        // Ejecutamos la función que abre Revisión y pega el valor en C1
        ModificaND();
      }

      if (wantND === "" || valorNumerico === 0) {
        banderas.getRange('N12').setValue(false);
        regresarND0_Simulador(); // Función que limpia y esconde Revisión
        return;
      }

      /*var valorNumerico = parseFloat(cellValue);

     // CASO 1: Si es 0 o vacío -> Reset y Ocultar Revisión
     if (cellValue === "" || valorNumerico === 0) {
       banderas.getRange('N12').setValue(false);
       regresarND0_Simulador(); // Función que limpia y esconde Revisión
       return;
     }

     // CASO 2: Menor o igual al 30% -> Ejecutar ModificaND (Simulación Directa)
     if (valorNumerico > 0 && valorNumerico <= 0.30) {
       Logger.log("entra a función");
       // Ejecutamos la función que abre Revisión y pega el valor en C1
       ModificaND();
     }*/

      /*const ui = SpreadsheetApp.getUi();
      ui.alert(
        "🚫 Celda Bloqueada",
        "El porcentaje de ND no se puede editar aquí.\n\n" +
        "Por favor, selecciona 'Abrir %ND' desde el menú (Cotizador -> Parametros -> Abrir %ND)",
        ui.ButtonSet.OK
      );

      cotizadorss.getRange('L7').setValue(0);

      // Detenemos la ejecución aquí para evitar que corra lógica antigua de Pedidos
      return;*/
    }


    //CALCULAR MONTO ND EN BASE A $ MONTO
    if (cellA1Not == 'M7') {
      //CALCULAR MONTO ND EN BASE A $ MONTO
      cotizadorss.getRange('L7').setValue('=M7/J23');
      /*const ui = SpreadsheetApp.getUi();
      ui.alert(
        "🚫 Celda Bloqueada",
        "El porcentaje de ND no se puede editar aquí.\n\n" +
        "Por favor, selecciona 'Abrir %ND' desde el menú (Cotizador -> Parametros -> Abrir %ND)",
        ui.ButtonSet.OK
      );

      cotizadorss.getRange('M7').setValue(0);*/

    }

    //ESCONDER O MOSTRAR HOJA DE FINANCIAMIENTO AL SELECCIONAR LA CASILLA CORRESPONDIENTE (CELDA M5)
    if (cellA1Not == "M5") {
      if (cotizadorss.getRange('M5').getValue() == true && aplicaFin == true) {
        financiass.showSheet();
        escondeFilasFinanciamiento();
      }
      if (cotizadorss.getRange('M5').getValue() == false) {
        financiass.hideSheet();
      }
      if (cotizadorss.getRange('M5').getValue() == true && aplicaFin == false) {
        ui.alert('Este producto NO cuenta con la opción de financiamiento directo', ui.ButtonSet.OK);
        cotizadorss.getRange('M5').setValue(false);
      }
    }

    //ESCONDER O MOSTRAR HOJA DE ARRENDAMIENTO AL SELECCIONAR LA CASILLA CORRESPONDIENTE (CELDA M5)
    if (cellA1Not == "L4") {
      if (cotizadorss.getRange('L4').getValue() == true) {
        arrendamientoss.showSheet();
        ui.alert('Tabla de Arrendamiento Habilitada', ui.ButtonSet.OK);

        /** var montoEq = cotizadorss.getRange('I23').getValue();
        var descEq = cotizadorss.getRange('I11').getValue();
        var descEq2 = cotizadorss.getRange('I21').getValue();
        var sumaEq = montoEq + descEq + descEq2;
        console.log(sumaEq);
        if (sumaEq < 30000) {
          ui.alert('Alerta, monto menor a $30,000 USD, arrendamiento no permitido', ui.ButtonSet.OK);
          cotizadorss.getRange('L4').setValue(false);
          return
        } else {
          arrendamientoss.showSheet();
          ui.alert('Tabla de Arrendamiento Habilitada', ui.ButtonSet.OK);
        } */
      }
      if (cotizadorss.getRange('L4').getValue() == false) {
        arrendamientoss.hideSheet();
      }
    }

    // CALCULAR DESCUENTOS A PARTIR DE % EN EQUIPOS
    if (cellA1Not == "F11") { //
      var maxDiscount = cotizadorss.getRange('K9').getValue();
      cotizadorss.getRange('F11').setFontColor("red");
      cotizadorss.getRange('E11').setFormula("=Banderas!L2").setFontColor("red").setFontSize(12);
      cotizadorss.getRange('E21').setFormula("=Banderas!L2 & \" - ACCS\"").setFontColor("red").setFontSize(12);
      if (Math.abs(cellValue) > maxDiscount) {
        var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
        if (response != 'YES') {
          e.oldValue == undefined ? cotizadorss.getRange('F11').setValue('') : cotizadorss.getRange('F11').setValue(e.oldValue);
          return;
        }
      }
      cotizadorss.getRange("I11").setValue('=-$F$11*$I$9*$E$9'); //CALCULAR DESCUENTO DE EQUIPO DESDE % Y PONER EN CELDA CORRESPONDIENTE
      cotizadorss.getRange("J11").setValue('=-$F$11*$J$9*$E$9'); //CALCULAR DESCUENTO DE EQUIPO DESDE % Y PONER EN CELDA CORRESPONDIENTE
    }

    // CALCULAR DESCUENTO EN PESOS A PARTIR DE MONTO A DESCONTAR DESDE USD EQUIPOS
    if (cellA1Not == "I11") {
      var maxValues = cotizadorss.getRange('I9:K9').getValues();
      var maxDiscount = maxValues[0][0] * maxValues[0][2];
      if (Math.abs(cellValue) > maxDiscount) {
        var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
        if (response != 'YES') {
          e.oldValue == undefined ? cotizadorss.getRange('I11').setValue('') : cotizadorss.getRange('I11').setValue(e.oldValue);
          return;
        }
      }
      cotizadorss.getRange("J11").setValue(cotizadorss.getRange("I11").getValue() * TC); //
      cotizadorss.getRange("F11").clearContent();
    }

    // CALCULAR DESCUENTO EN USD A PARTIR DE MONTO A DESCONTAR DESDE MXN EN EQUIPOS
    if (cellA1Not == "J11") {
      var maxValues = cotizadorss.getRange('J9:K9').getValues();
      var maxDiscount = maxValues[0][0] * maxValues[0][1];
      if (Math.abs(cellValue) > maxDiscount) {
        var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
        if (response != 'YES') {
          e.oldValue == undefined ? cotizadorss.getRange('J11').setValue('') : cotizadorss.getRange('J11').setValue(e.oldValue);
          return;
        }
      }
      cotizadorss.getRange("I11").setValue(cotizadorss.getRange("J11").getValue() / TC);
      cotizadorss.getRange("F11").clearContent();
    }

    // CALCULAR DESCUENTOS A PARTIR DE % EN ACCESORIOS
    if (cellA1Not == 'F21' || ((cellChRow > 13 && cellChRow < 19) && cellChCol == 1) && cotizadorss.getRange("F21").getValue() > 0) {
      cotizadorss.showRows(21);  //Se muestra la fila 21
      cotizadorss.getRange("F21").setFontColor('red').setFontFamily('Work Sans').setFontWeight('bold');
      cotizadorss.getRange('F21').setNumberFormat('0\%');
      if (cotizadorss.getRange('M21').getValue() && cotizadorss.getRange('M13').getValue()) cotizadorss.showRows(21);
      if (cotizadorss.getRange('F21').getValue() > 0 || cotizadorss.getRange('I21').getValue() < 0 || cotizadorss.getRange('J21').getValue() < 0) cotizadorss.showRows(21);
      if (cotizadorss.getRange('M4').getValue()) {

        var hojaPerfilDesc = ss.getSheetByName("Perfil de Descuento");
        var descEq = hojaPerfilDesc.getRange('E4').getValue() * -1;
        var descAccs = hojaPerfilDesc.getRange('F4').getValue() * -1;
        var descEqUSD = hojaPerfilDesc.getRange('C4').getValue();
        var descAccsUSD = hojaPerfilDesc.getRange('D4').getValue();
        var descAct = cotizadorss.getRange('J11').getValue();
        if (descAct < 0) {
          cotizadorss.getRange("I21").setValue(descAccsUSD);
          cotizadorss.getRange('J21').setValue(descAccs);
          Logger.log("descAccs: " + descAccs);
          if (parseInt(descAccs) === 0) {
            cotizadorss.hideRows(21);
          } else {
            cotizadorss.showRows(21);
          }
        } else {
          cotizadorss.getRange('J11').clearContent();
          cotizadorss.getRange("I11").clearContent();
          cotizadorss.getRange('H11').clearContent();
          cotizadorss.getRange("I21").clearContent();
          cotizadorss.getRange('J21').clearContent();
          cotizadorss.getRange('H21').clearContent();
        }
        cotizadorss.getRange('F21').clearContent();
        cotizadorss.getRange('F11').clearContent();



        // var total = cotizadorss.getRange('P18').getValue();
        // var tc = cotizadorss.getRange('O4').getValue();
        // var sum = parseFloat(total / tc);
        // cotizadorss.getRange("J21").setValue(sum * -1);
        // cotizadorss.getRange("I21").setFormula(`=J21/O4`);
      } else {
        Logger.log("No hay promo vigente");
        if (cotizadorss.getRange('F21').getValue() > 0) {
          var maxValues = cotizadorss.getRange('N14:N18').getValues();
          var cantidadActiva = 0;
          if (maxValues[0][0] > 0) cantidadActiva = cantidadActiva + +1;
          if (maxValues[1][0] > 0) cantidadActiva = cantidadActiva + +1;
          if (maxValues[2][0] > 0) cantidadActiva = cantidadActiva + +1;
          if (maxValues[3][0] > 0) cantidadActiva = cantidadActiva + +1;
          if (maxValues[4][0] > 0) cantidadActiva = cantidadActiva + +1;
          Logger.log(cantidadActiva);
          if (cantidadActiva > 0) var maxDiscount = ((maxValues[0][0] + maxValues[1][0] + maxValues[2][0] + maxValues[3][0] + maxValues[4][0]) / parseInt(cantidadActiva));
          else {
            cotizadorss.getRange('K21').setValue(cotizadorss.getRange('F21').getValue());
            cotizadorss.getRange("I21").setValue('=(J21/TipoCamb)'); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE USD
            cotizadorss.getRange("J21").setValue(cotizadorss.getRange("R19").getValue()); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE MXN
            return;
          }
          Logger.log("Máximo desc: " + maxDiscount);
          var porcentajeDescontando = cotizadorss.getRange('F21').getValue();
          Logger.log("Porcentaje descontado: " + porcentajeDescontando);
          if (porcentajeDescontando > maxDiscount) {
            var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
            if (response != 'YES') {
              e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
              return;
            }
          }
          cotizadorss.getRange('K21').setValue(cotizadorss.getRange('F21').getValue());
          cotizadorss.getRange("I21").setValue('=(J21/TipoCamb)'); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE USD
          cotizadorss.getRange("J21").setValue(cotizadorss.getRange("R19").getValue()); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE MXN          
        } else if (cotizadorss.getRange('F21').getValue() <= 0 && cellA1Not == 'F21') {
          Logger.log("Cero");
          cotizadorss.getRange('F21:K21').clearContent();
        } else if (cotizadorss.getRange('J21').getValue() < 0) {
          if (cotizadorss.getRange('K21').getValue() > 0) {
            cotizadorss.showRows(21);
            cotizadorss.getRange("I21").setValue('=(J21/TipoCamb)'); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE USD
            cotizadorss.getRange("J21").setValue(cotizadorss.getRange("R19").getValue()); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE MXN
            cotizadorss.getRange('F21').setValue(' ').setFontColor('white').setNumberFormat('0\%');
          } else {
            cotizadorss.showRows(21);
            cotizadorss.getRange(21, 9, 1, 2).setValues([["=J21/TipoCamb", "=-sum($Q$14:$Q$18)"]]);
            cotizadorss.getRange('F21').setValue(' ').setFontColor('white').setNumberFormat('0\%');
          }
        } else {
          Logger.log("Cero");
          cotizadorss.getRange('F21:K21').clearContent();
        }

      }

    }

    // CALCULAR DESCUENTO EN PESOS A PARTIR DE MONTO A DESCONTAR - USD EN ACCS
    if (cellA1Not == "I21") {
      if (cotizadorss.getRange("I21").getValue()) {
        if (parseInt(cotizadorss.getRange("I21").getValue()) > 0) {
          var descValue = parseInt(cotizadorss.getRange("I21").getValue()) * -1;
        } else {
          var descValue = parseInt(cotizadorss.getRange("I21").getValue())
        }
        var maxValues = cotizadorss.getRange('N14:N18').getValues();
        var cantidadActiva = 0;
        if (maxValues[0][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[1][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[2][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[3][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[4][0] > 0) cantidadActiva = cantidadActiva + +1;
        Logger.log(cantidadActiva);
        if (cantidadActiva > 0) var maxDiscount = ((maxValues[0][0] + maxValues[1][0] + maxValues[2][0] + maxValues[3][0] + maxValues[4][0]) / parseInt(cantidadActiva));
        else {
          cotizadorss.getRange("I21").setValue(descValue);
          cotizadorss.getRange("J21").setValue(cotizadorss.getRange("I21").getValue() * TC); //
          cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
          cotizadorss.getRange("K21").setValue(`=IFERROR(-J21/SUM(J14:J18),0)`);
          return;
        }
        Logger.log(maxDiscount);
        var totalMonto = 0;
        totalMonto = parseInt(cotizadorss.getRange("I14").getValue());
        totalMonto += parseInt(cotizadorss.getRange("I15").getValue());
        totalMonto += parseInt(cotizadorss.getRange("I16").getValue());
        totalMonto += parseInt(cotizadorss.getRange("I17").getValue());
        totalMonto += parseInt(cotizadorss.getRange("I18").getValue());
        totalMonto += parseInt(cotizadorss.getRange("I19").getValue());
        var porcentajeDescontando = parseInt(Math.abs(descValue)) / parseInt(totalMonto);

        if (porcentajeDescontando > maxDiscount) {
          var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
          if (response != 'YES') {
            e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
            return;
          }
        }
        cotizadorss.getRange("J21").setValue(descValue * TC);
        cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
        cotizadorss.getRange("I21").setValue(descValue);
        cotizadorss.getRange("K21").setValue(porcentajeDescontando);
      } else {
        cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
        cotizadorss.getRange("I21").setValue('');
        cotizadorss.getRange("J21").setValue(0);
      }
    }

    // CALCULAR DESCUENTO EN USD A PARTIR DE MONTO A DESCONTAR - MXN EN ACCS
    if (cellA1Not == "J21") {
      if (cotizadorss.getRange("J21").getValue()) {
        if (parseInt(cotizadorss.getRange("J21").getValue()) > 0) {
          var descValue = parseInt(cotizadorss.getRange("J21").getValue()) * -1;
        } else {
          var descValue = parseInt(cotizadorss.getRange("J21").getValue())
        }
        var maxValues = cotizadorss.getRange('N14:N18').getValues();
        var cantidadActiva = 0;
        if (maxValues[0][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[1][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[2][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[3][0] > 0) cantidadActiva = cantidadActiva + +1;
        if (maxValues[4][0] > 0) cantidadActiva = cantidadActiva + +1;
        Logger.log(cantidadActiva);
        if (cantidadActiva > 0) var maxDiscount = ((maxValues[0][0] + maxValues[1][0] + maxValues[2][0] + maxValues[3][0] + maxValues[4][0]) / parseInt(cantidadActiva));
        else {
          cotizadorss.getRange("I21").setValue(cotizadorss.getRange("J21").getValue() / TC);
          cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
          cotizadorss.getRange("J21").setValue(descValue);
          cotizadorss.getRange("K21").setValue(`=IFERROR(-J21/SUM(J14:J18),0)`);
          return;
        }
        Logger.log(maxDiscount);
        var totalMonto = 0;
        totalMonto = parseInt(cotizadorss.getRange("J14").getValue());
        totalMonto += parseInt(cotizadorss.getRange("J15").getValue());
        totalMonto += parseInt(cotizadorss.getRange("J16").getValue());
        totalMonto += parseInt(cotizadorss.getRange("J17").getValue());
        totalMonto += parseInt(cotizadorss.getRange("J18").getValue());
        totalMonto += parseInt(cotizadorss.getRange("J19").getValue());
        var porcentajeDescontando = parseInt(Math.abs(descValue)) / parseInt(totalMonto);

        if (porcentajeDescontando > maxDiscount) {
          var response = ui.alert('Alerta', 'El descuento, agregado, excede el máximo, ¿Estás seguro que quieres aplicarlo?', ui.ButtonSet.YES_NO);
          if (response != 'YES') {
            e.oldValue == undefined ? cotizadorss.getRange(cellA1Not).setValue('') : cotizadorss.getRange(cellA1Not).setValue(e.oldValue);
            return;
          }
        }
        cotizadorss.getRange("I21").setValue(descValue / TC);
        cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
        cotizadorss.getRange("J21").setValue(descValue);
        cotizadorss.getRange("K21").setValue(porcentajeDescontando);
      } else {
        cotizadorss.getRange("F21").setValue('').setNumberFormat('0\%');
        cotizadorss.getRange("I21").setValue('');
        cotizadorss.getRange("J21").setValue(0);
      }

    }

    // CALCULAR DESCUENTOS A PARTIR DE % EN LOGISTICOS
    if (cellA1Not == "F32") { //
      cotizadorss.getRange("I32").setValue('=-SUM(I28:I30)*$F$32'); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE USD
      cotizadorss.getRange("J32").setValue('=-SUM(J28:J30)*$F$32'); //CALCULAR DESCUENTO DE ACCS DESDE % Y PONER EN CELDA CORRESPONDIENTE MXN
    }

    // CALCULAR DESCUENTO EN PESOS A PARTIR DE MONTO A DESCONTAR - USD EN LOGISTICOS
    if (cellA1Not == "I32") {
      cotizadorss.getRange("J32").setValue(cotizadorss.getRange("I32").getValue() * TC); //
      cotizadorss.getRange("F32").clearContent();
    }

    // CALCULAR DESCUENTO EN USD A PARTIR DE MONTO A DESCONTAR - MXN EN LOGISTICOS
    if (cellA1Not == "J32") {
      cotizadorss.getRange("I32").setValue(cotizadorss.getRange("J32").getValue() / TC);
      cotizadorss.getRange("F32").clearContent();
    }

    //CALCULAR MONTO A PAGAR CON TARJETA EN BASE A % PORCENTAJE
    if (cellA1Not == 'L6') {
      cotizadorss.getRange('M6').setValue('=J23*L6');
    }
    //PROMOCION ACTIVA ---------------------------------------------------------
    if (cellA1Not == "M4") {
      if (cotizadorss.getRange('M4').getValue()) {
        var aplica = aplicaPromoEquipo(cotizadorss.getRange('A9').getValue());
        var equipo = cotizadorss.getRange('A9').getValue();
        // if (equipo == 'ShopProATC') {
        //   ui.alert("Promoción no válida para este equipo");
        //   cotizadorss.getRange('M4').setValue(false);
        //   cotizadorss.getRange('J11').setFormula('=-((J9+J14)-299500)');
        //   cotizadorss.getRange('E11').setValue('¡Descuento lanzamiento pre-venta!').setFontColor("red").setFontSize(12);
        //   return;
        // }
        if (aplica) {
          var destino = cotizadorss.getRange('A28').getValue();
          if (destino == "") {
            ui.alert("Favor de ingresar destino para activar la promoción");
            cotizadorss.getRange('M4').setValue(false);
            return;
          } else {

          }
          var hojaPerfilDesc = ss.getSheetByName("Perfil de Descuento");
          var lc = hojaPerfilDesc.getLastColumn();
          var activo = hojaPerfilDesc.getRange(2, lc).getValue();
          if (!activo) {
            ui.alert('No hay Promoción vigente por el momento');
            cotizadorss.getRange('M4').setValue(false);
          } else {
            var aplicaTC = hojaPerfilDesc.getRange('H2').getValue();
            if (aplicaTC) {
              hojaPerfilDesc.getRange('F2').setValue(new Date());
              var numDias = hojaPerfilDesc.getRange('G2').getValue();
              if (numDias < 0) {
                ui.alert('La promoción se ha vencido');
                cotizadorss.getRange('M4').setValue(false);
                return;
              }
              promocionTC(hojaPerfilDesc.getRange('B2').getValue(), hojaPerfilDesc.getRange('D2').getValue(), 3);
            }
            var aplicaDescEq = hojaPerfilDesc.getRange('M2').getValue();

            cotizadorss.showRows(11);
            // sin descuentos en accesorios promo open
            // --- LÓGICA DE ACCESORIOS EN PROMOCIÓN ---
            var aplicaDescAccs = hojaPerfilDesc.getRange('R2').getValue(); // ¿La promo incluye accesorios?

            if (aplicaDescAccs) {
              // 1. Ejecutamos tu función para preparar los montos y mostrar la fila
              descuentoAccs();

              // 2. Activamos el permiso de descuento
              cotizadorss.getRange('M13').setValue(true);

              // 3. Aplicamos el texto y formato de la promoción
              var descuentoTextoAccs = "=" + hojaPerfilDesc.getRange('S2').getValue();
              cotizadorss.getRange('E21')
                .setFormula(descuentoTextoAccs)
                .setFontColor("red")
                .setFontSize(12);

              console.log("Fila 21 activada por promoción");
            } else {
              // Si la promo NO aplica para accesorios, mantenemos oculto y en 0
              cotizadorss.hideRows(21);
              cotizadorss.getRange('F21:J21').clearContent();
              cotizadorss.getRange('J21').setValue(0);
              cotizadorss.getRange('M13').setValue(false);
            }

            var modeloA9 = cotizadorss.getRange('A9').getValue();
            var valorB9 = cotizadorss.getRange('B9').getValue();
            var valorC9 = cotizadorss.getRange('C9').getValue();

            /*if ((modeloA9 == "ShopPro" || modeloA9 == "WorksATC") && valorB9 == 21 && valorC9 == 30) {         
              equiposss.getRange("AO2").setFormula("=VLOOKUP($A2,'Perfil de Descuento'!A10:F113,6,0)");
              console.log("Fórmula en Equipos!AO2 actualizada por condición especial M4");
            }else{
              equiposss.getRange("AO2").setFormula("=VLOOKUP($A2,'Perfil de Descuento'!A10:E113,5,0)");
            }*/

            if (aplicaDescEq) {
              var tipoDesc = hojaPerfilDesc.getRange('L2').getValue();
              if (tipoDesc == 'monto') {
                descuentoEquipo();
              }
              if (cotizadorss.getRange('A9').getValue() == 'Maker DiY') {
                var descuentoTexto = "=" + hojaPerfilDesc.getRange('N2').getValue();
              } else {
                var descuentoTexto = "=" + hojaPerfilDesc.getRange('N2').getValue();
              }
              cotizadorss.getRange('E11').setFormula(descuentoTexto).setFontColor("red").setFontSize(12);
              cotizadorss.getRange("A10").setValue(`=IMAGE("https://firebasestorage.googleapis.com/v0/b/asia-robotica.appspot.com/o/Logos%2Ftecnomueblevertical.png?alt=media&token=9a6dc941-9cc1-4804-89a8-b451ce741f70", 4, 190, 190)`); //http:imagen - aqui dentro del setValue se pone el URL de la imagen que va en la promoción

              //Se acomoda el ancho 137 minimo
              cotizadorss.autoResizeRows(10, 1);
              SpreadsheetApp.flush();
              var ancho = cotizadorss.getRowHeight(10);
              console.log("Ancho: " + ancho);
              if (ancho <= 190) {
                console.log("Ancho: " + ancho);
                cotizadorss.setRowHeight(10, 190);
              }

            }
            var aplicaDescAccs = hojaPerfilDesc.getRange('R2').getValue();
            if (aplicaDescAccs) {
              var tipoDescAccs = hojaPerfilDesc.getRange('Q2').getValue();
              if (tipoDescAccs == 'monto') {
                if (cotizadorss.getRange('A14').getValue().toString().trim() === "") {
                  cotizadorss.hideRows(21);
                  cotizadorss.getRange('M13').setValue("FALSE");
                } else {
                  cotizadorss.getRange('M13').setValue("TRUE");
                  descuentoAccs();
                }
              }
              var descuentoTexto = "=" + hojaPerfilDesc.getRange('S2').getValue();

            }

            var tipoEscogido = cotizadorss.getRange('O3').getValue();
            var tcActivo = hojaPerfilDesc.getRange('H2').getValue();

            if (tipoEscogido == 'USD->MXN') {
              if (tcActivo) {
                setTipoMonedaPromocionUSDMXN();
                var tcTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
                cotizadorss.getRange('J10').setFormula(tcTexto);
              } else {
                setTipoMonedaPromocionUSDMXN();
                //Lo regresa a como estaba antes
                var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
                var textoN4 = "=\"TC MXN/USD - \"&TEXT(TODAY(),\"dd/mmm\")";
                var formO4 = "=IF(Banderas!B19 = TRUE,VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),\"ACTIVA TC\")";
                banderas.getRange('B20:C20').setValues([[false, '']]);
                cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(11);
                cotizadorss.getRange('N4:O4').setValues([[textoN4, formO4]]);
              }
            } else if (tipoEscogido == 'MXN') {

              if (tcActivo) {
                setTipoMonedaPromocionMXN();
                var tcTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
                cotizadorss.getRange('J10').setFormula(tcTexto);
                //CONGELAR TC
                banderas.getRange('B20:C20').setValues([[true, hojaPerfilDesc.getRange('E2').getValue()]]);
              } else {
                setTipoMonedaPromocionMXN();
                //Lo regresa a como estaba antes
                var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
                var textoN4 = "=\"TC MXN/USD - \"&TEXT(TODAY(),\"dd/mmm\")";
                var formO4 = "=IF(Banderas!B19 = TRUE,VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),\"ACTIVA TC\")";
                banderas.getRange('B20:C20').setValues([[false, '']]);
                cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(11);
                cotizadorss.getRange('N4:O4').setValues([[textoN4, formO4]]);
              }
            } else {

            }

            //descuento en logisticos
            SpreadsheetApp.flush();

          }
        } else {
          ui.alert('No hay Promoción vigente para esta maquina');
          cotizadorss.getRange('M4').setValue(false);
        }
      } else {
        // Resetearlo
        cotizadorss.getRange('J32').setValue(0);
        cotizadorss.getRange('Q29').setValue(" - LOGISTICOS");
        cotizadorss.hideRows(32);

        cotizadorss.getRange('D20:H20').setValue([['', 1, '', '', '']]);
        cotizadorss.hideRows(20);
        var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
        var textoN4 = "=\"TC MXN/USD - \"&TEXT(TODAY(),\"dd/mmm\")";
        var formO4 = "=IF(Banderas!B19 = TRUE,VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),\"ACTIVA TC\")";
        banderas.getRange('B20:C20').setValues([[false, '']]);
        cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(11);
        cotizadorss.getRange('N4:O4').setValues([[textoN4, formO4]]);
        cotizadorss.getRange('D47').setValue(3);
        cotizadorss.getRange('D49').setFormula("=IF(ISBLANK(D45),\"\",D45+D47)");
        cotizadorss.getRange('E11').setFormula("=Banderas!L2").setFontColor("red").setFontSize(12);
        cotizadorss.getRange('E21').setFormula("=Banderas!L2 & \" - ACCS\"").setFontColor("red").setFontSize(12);
        resetTipoMonedaPromo();
        cotizadorss.getRange("A10").setValue(" ");

        cotizadorss.autoResizeRows(10, 1);
        var ancho = cotizadorss.getRowHeight(10);
        console.log(ancho);
        //137 minimo
        if (ancho <= 60) {
          cotizadorss.setRowHeight(10, 60);
        }
        var leyendaPrimerPago = `1er pago - 
Anticipo de equipo`;
        cotizadorss.getRange('D40').setValue(leyendaPrimerPago);
        var leyendaPrimerPago = `Al ordenar su equipo.		`;
        pedidoss.getRange('D38').setValue(leyendaPrimerPago);

      }
    }

    //CALCULAR MONTO A PAGAR CON TARJETA EN BASE A MONTO
    if (cellA1Not == 'M6') {
      cotizadorss.getRange('L6').setValue('=M6/J23');
    }

    // 1. Detectamos en qué celda ocurrió el cambio
    var row = e.range.getRow();
    var col = e.range.getColumn();

    // 2. Validamos si el cambio fue en la Columna A (1) y entre las filas 14 y 19
    if (col === 1 && row >= 14 && row <= 19) {

      // Obtenemos los valores de todo el bloque para decidir qué hacer
      var rangoValidacion = cotizadorss.getRange("A14:A19").getValues();

      // Revisamos si todo el rango está vacío
      var todoVacio = rangoValidacion.flat().every(function (c) {
        return c.toString().trim() === "";
      });

      var promoActiva = cotizadorss.getRange("M4").getValue();

      if (todoVacio) {
        // Sin accesorios: no hay nada que descontar, se oculta y se limpia el monto para que no quede un descuento fantasma en el subtotal
        cotizadorss.hideRows(21);
        cotizadorss.getRange('F21:J21').clearContent();
        cotizadorss.getRange('J21').setValue(0);
        cotizadorss.getRange('M13').setValue("FALSE");
      } else if (promoActiva === true) {
        // Con promo activa, recalcular en vez de solo ocultar: si no, el descuento previo queda oculto pero sigue restando en el subtotal
        var hojaPerfilDescAccs = ss.getSheetByName("Perfil de Descuento");
        var aplicaDescAccsPromo = hojaPerfilDescAccs.getRange('R2').getValue();
        if (aplicaDescAccsPromo) {
          cotizadorss.showRows(21);
          cotizadorss.getRange('M13').setValue("TRUE");
          descuentoAccs();
        } else {
          cotizadorss.hideRows(21);
          cotizadorss.getRange('F21:J21').clearContent();
          cotizadorss.getRange('J21').setValue(0);
          cotizadorss.getRange('M13').setValue("FALSE");
        }
      } else {
        // Es importante mostrar la fila si hay contenido
        cotizadorss.showRows(21);
        cotizadorss.getRange('M13').setValue("TRUE");
        descuentoAccs();
      }
    }


    //VALIDAR ESTADO Y CIUDAD
    if (cellA1Not == "A28") {

      cotizadorss.getRange("A30").clearContent();
      cotizadorss.getRange("O25").clearContent();
      cotizadorss.getRange("O27").clearContent();
      cotizadorss.getRange("O27").setValue(cotizadorss.getRange("J1").getValue());
      cotizadorss.getRange("N26").clear();
      cotizadorss.getRange("N27").clearContent();
      cotizadorss.getRange("O28").clearContent();
      cotizadorss.getRange("O29").clearContent();
      cotizadorss.getRange("L27").clearContent();
      cotizadorss.getRange("L28").clearContent();
      cotizadorss.getRange("L29").clearContent();
      cotizadorss.getRange("N28").clearContent();
      //resetear paqueteria 
      if (cotizadorss.getRange("K27").getValue() == true) {
        cotizadorss.getRange("K27").setValue(false);
        const h28 = cotizadorss.getRange("H28");
        h28.clearContent();
        h28.setComment("");
        // Fórmula normal de flete terrestre/local
        h28.setNumberFormat('_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)');
        h28.setFormula(
          `=IF(
            ISBLANK(A28),
            "#VALUE!",
            IF(
              K28=TRUE,
              0,
              IF( 
                OR(O26<32, M26),
                0,
                IF(
                  L26,
                  O26*'Busca el estado'!J6*2*$O$13,
                  O26*'Busca el estado'!J6*2*$O$13
                )
              ) + P24
            )
          )` );
        const h29 = cotizadorss.getRange("H29");
        h29.clearContent();
        h29.setComment("");
        // Fórmula normal de flete terrestre/local
        h29.setNumberFormat('_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)');
        h29.setFormula('=IF(ISBLANK(A28), "#VALUE!", IF(O26<50, 0, O9*J23))');
        ui.alert(
          'Cotizar paquetería al nuevo destino',
          ui.ButtonSet.OK
        );
      }
      //
      var dataDestino = cotizadorss.getRange("A28").getValue();
      if (dataDestino == 'Local.') {
        buscarSedeTecnico.getRange('D37').setValue(false);
        buscarSedeTecnico.getRange('G6').setValue(false);
        cotizadorss.getRange('A28').clearDataValidations();
        cotizadorss.getRange('A28').clearContent();
        cotizadorss.getRange('A29').clearContent();
        cotizadorss.getRange('L26').setValue(false);
        cotizadorss.getRange('L28').setValue(false);
        cotizadorss.getRange('O25').clearContent();
      }
      if (dataDestino === 'Extranjero.') {
        buscarSedeTecnico.getRange('D37').setValue(true);
        buscarSedeTecnico.getRange('G6').setValue(false);
        cotizadorss.getRange('A29').clearContent();
        cotizadorss.getRange('A30').clearContent();
        banderas.getRange('B28').setValue(false);
        destinoExtranjero();
      }
      if (!buscarSedeTecnico.getRange('D37').getValue()) {
        cotizadorss.getRange('D28').setFormula('="Envío a "&A28');
        banderas.getRange('B28').setValue(false);
        if (typeof (dataDestino) === 'string') {
          var indicePunto = dataDestino.lastIndexOf(".");
        }
        if (cellChCol === 1 && indicePunto >= 1) {
          var dest = cotizadorss.getRange(`A${cellChRow}`).getValue();
          if (dest == 'Cancun.' || dest == 'cancun.' || dest == 'Cancún.' || dest == 'cancún.') {
            dest = 'Boulevard Kukulcan mz. 48, LT. ZC1 - F1 Y 6A, Punta Cancun, Zona Hotelera, 77500 Cancún, Q.R.';
          }
          else if (dest == 'Chihuahua.' || dest == 'chihuahua.' || dest == 'CHIHUAHUA.' || dest == 'Chihuahua, Chih.' || dest == 'chihuahua, chih.') {
            dest = 'Calle Guadalupe Victoria S/N, Zona Centro, 31000 Chihuahua, Chih.';
          } else if (dest == 'Durango.' || dest == 'durango.' || dest == 'DURANGO.') {
            dest = 'Av Cuauhtemoc Nte 225, Zona Centro, 34000 Durango, Dgo.';
          } else if (dest == 'saltillo.' || dest == 'Saltillo.' || dest == 'SALTILLO.') {
            dest = 'saltillo, mex.';
          } else if (dest == 'Oaxaca.' || dest == 'oaxaca.' || dest == 'OAXACA.' || dest == 'Oaxaca, Mex.' || dest == 'oaxaca, mex.' || dest == 'Oaxaca, Oax.' || dest == 'oaxaca, oax.') {
            dest = 'C. Macedonio Alcalá s/n, RUTA INDEPENDENCIA, Centro, 68000 Oaxaca de Juárez, Oax.';
          } else if (dest == 'Los Cabos.' || dest == 'los cabos.' || dest == 'cabos.' || dest == 'LOS CABOS.') {
            dest = 'Carretera a Todos Santos Km. 1.5 S/N entre San Antonio Calle El Chamizal y, Arcos del Sol I, 23474 Cabo San Lucas, B.C.S.';
          } else if (dest == 'Puebla.' || dest == 'PUEBLA.' || dest == 'puebla.' || dest == 'Heroica Puebla de Zaragoza, Pue.' || dest == 'Puebla, PUE.' || dest == 'Puebla, Pue.' || dest == 'puebla, pue.') {
            dest = 'Calle 3 Ote. 627, Centro, 72000 Heroica Puebla de Zaragoza, Pue.';
          }
          else if (dest == 'San José del Cabo.' || dest == 'San Jose del Cabo.' || dest == 'SJD.' || dest == 'SAN JOSÉ DEL CABO.' || dest == 'san josé del cabo.' || dest == 'SAN JOSE DEL CABO.' || dest == 'san jose del cabo.') {
            dest = 'Calle Colina Sta. Inés, Colinas San José, 23444 San José del Cabo, B.C.S.';
          }
          else if (dest == 'Monterrey.' || dest == 'Mty.' || dest == 'MONTERREY.' || dest == 'MTY.' || dest == 'mty.' || dest == 'monterrey.' || dest == 'Monterrey, N.L.') {
            dest = '5 de Mayo 891-809, Centro, 64000 Monterrey, N.L.';
          }
          var distanciaAlPunto = GOOGLEMAPS_DISTANCE("Calle Luis Molina 2505, Echeverría, 44970 Guadalajara, Jal.", dest.toString(), "driving");
          var distanciaKmString = distanciaAlPunto.toString();
          var indiceKm = distanciaKmString.indexOf("km");
          var distanciaNum = distanciaKmString.substring(0, indiceKm - 1);
          cotizadorss.getRange(`A${cellChRow + +2}`).setValue(distanciaKmString);
          cotizadorss.getRange("O26").setValue(distanciaNum);

          var coordenates = GOOGLEMAPS_LATLONG(dest.toString());
          var lat = coordenates.split(',')[0];
          var lon = coordenates.split(',')[1];
          var googleMapsAddress = latlngAdress(lat, lon);
          console.log("Adress: ", googleMapsAddress);

          cotizadorss.getRange("N26").setValue(googleMapsAddress[0] + ".");
          buscaEstado(googleMapsAddress[1]);
          var destinoCompleto = googleMapsAddress[0] + ", " + googleMapsAddress[1];
          cotizadorss.getRange("A28").setValue(destinoCompleto);
          if (destinoCompleto === 'Poncitlán, Jal.' || destinoCompleto === 'Ocotlán, Jal.') {
            cotizadorss.getRange("M26").setValue(true);
          } else {
            cotizadorss.getRange("M26").setValue(false);
          }
        }
        Logger.log("Itinerario");
        itinerarioSeguir();
      }

      if (cotizadorss.getRange('L26').getValue()) {
        var desti = cotizadorss.getRange('A28').getValue();
        var datosExtranjero = buscarDestinoExtranjero(desti);
        cotizadorss.getRange('O25').setValue('N/A');
        cotizadorss.getRange('N27').setValue('Tecnico de: GDL');
        cotizadorss.getRange('O28').setValue(datosExtranjero[0]);
        cotizadorss.getRange('A30').setValue(datosExtranjero[1]);
        cotizadorss.getRange('D28').setValue(datosExtranjero[2]);
        cotizadorss.getRange('O26').setValue(datosExtranjero[3]);
        cotizadorss.getRange('A29').setValue(datosExtranjero[4]);
        cotizadorss.hideRows(24);
      } else if (cotizadorss.getRange('L7').getValue() == 1) {
        cotizadorss.hideRows(24);
      } else {
        cotizadorss.showRows(24);
      }

    }

    //ESCONDER Y MOSTRAR FILAS DE DESCUENTOS CONFORME SE ACTIVAN O DESACTIVAN LOS CHECKBOXES DE DESCUENTO
    //DESCUENTO DE EQUIPO
    if (cellA1Not == "M8") {
      if (descEquipo() == true) {
        cotizadorss.showRows(11); //MOSTRAR FILA DE DESCUENTO EN EQUIPO
        descuentoEquipo();
        financiass.showRows(12, 2);
        financiass.showColumns(4);
      }

      if (descEquipo() == false) {
        cotizadorss.hideRows(11);
        cotizadorss.getRange('F11:J11').clearContent();
        cotizadorss.getRange('J11').setValue(0);
        financiass.hideRows(12, 2);
        financiass.hideColumns(4);
      }//ESCONDER FILA DE DESCUENTO EN EQUIPO
    }

    //APLICAR DESCUENTO PREDEFINIDO DESDE TABLA DE DESCUENTOS
    //Para máquina
    if (cellA1Not == "M11") {
      var descPredefEqActive = cotizadorss.getRange("M11").getValue();
      if (descPredefEqActive == true) {
        cotizadorss.getRange(11, 9, 1, 2).setValues([["=J11/TipoCamb", "=-vlookup($A$9,Equipos!$A$2:$W$50,23,0)"]]);
        cotizadorss.getRange('F11').setValue('=-I11/I9');
      }
      else {
        cotizadorss.getRange(11, 9, 1, 2).setValue([[0, 0]]);
        cotizadorss.getRange('F11').setValue('');
        cotizadorss.getRange('J11').setValue('');
        cotizadorss.getRange('I11').setValue('');
      }
    }

    //Para Accesorios
    if (cellA1Not == "M21") {
      var descPredefAccActive = cotizadorss.getRange("M21").getValue();
      if (descPredefAccActive == true) {
        cotizadorss.getRange(21, 9, 1, 2).setValues([["=J21/TipoCamb", "=-sum($Q$14:$Q$18)"]]);
        cotizadorss.getRange('F21').setValue('=-I21/sum(I14:I18)');
      }
      else {
        cotizadorss.getRange(21, 9, 1, 2).setValues([[0, 0]]);
        cotizadorss.getRange('F21').setValue('');
        cotizadorss.getRange('J21').setValue('');
        cotizadorss.getRange('I21').setValue('');
      }
    }

    //DESCUENTO DE ACCS
    if (cellA1Not == "M13") {
      var promoActiva = cotizadorss.getRange('M4').getValue();
      if (descAccesorios() == true) {
        cotizadorss.showRows(21); //MOSTRAR FILA DE DESCUENTO EN ACCS
        descuentoAccs();
        if (promoActiva == true) {
          cotizadorss.getRange('I21').setValue(0);
        }
        financiass.showRows(12);
        financiass.showColumns(4);
      }
      if (descAccesorios() == false) {
        cotizadorss.hideRows(21);
        cotizadorss.getRange('F21:J21').clearContent();
        cotizadorss.getRange('J21').setValue(0);
        financiass.hideRows(12);
        financiass.hideColumns(4);
      } //ESCONDER FILA DE DESCUENTO EN ACCS
    }

    //DESCUENTO DE LOGISTICOS
    if (cellA1Not == "M27") {
      if (descLogisticos() == true) {
        cotizadorss.showRows(32); //MOSTRAR FILA DE DESCUENTO EN LOGISTICOS
      }
      if (descLogisticos() == false) { //Esconder fila de descuento en logísticos
        cotizadorss.hideRows(31, 2);
        cotizadorss.getRange('F32:J32').clearContent();
        cotizadorss.getRange('J32').setValue(0);
      }
    }

    if (cellA1Not == "K28") {
      if (!cotizadorss.getRange('M28').getValue()) {
        cotizadorss.getRange('K28').setValue(false);
      } else {
        if (cotizadorss.getRange('K28').getValue()) {
          var result = ui.prompt(
            'No. Cotización del otro pedido del mismo cliente',
            'El equipo viajará junto con el pedido:',
            ui.ButtonSet.OK_CANCEL);
          var button = result.getSelectedButton();
          if (button == ui.Button.CANCEL) {
            return
          } else {
            var antContenido = pedidoss.getRange('A51').getValue();
            if (antContenido) contenido = antContenido + '\n\r' + 'El equipo viajará junto con el pedido ' + result.getResponseText() + ", No se cobra flete y se hace descuento de un 33% del costo de viáticos del técnico";
            else contenido = 'El equipo viajará junto con el pedido ' + result.getResponseText() + ", No se cobra flete y se hace descuento de un 33% del costo de viáticos del técnico";
            pedidoss.getRange('A51').setValue(contenido);
          }
        }
      }
    }

    //AGREGAR MARK-UP DESDE CATALOGO DE EQUIPOS Y ACCESORIOS AL EQUIPO O ACCESORIO SELECCIONADO
    //Para Equipos
    if (cellA1Not == "M9") {
      var MUPequipo = cotizadorss.getRange("M9").getValue();
      if (MUPequipo == true) {
        cotizadorss.getRange(9, 11, 1, 2).setValues([["=vlookup($A$9,Equipos!$A$2:$AC$100,29,0)", "=iferror(vlookup($A$9,Equipos!A:Z,26,0)/1000,0)"]]);
      }
      else {
        cotizadorss.getRange(9, 11, 1, 2).setValues([["=vlookup($A$9,Equipos!$A$2:$AC$100,9,0)", 0]]);
      }
    }
    //Para Accesorios
    if (cellRow > 13 && cellRow < 22 && cellCol == 13) {
      var MUPaccs = activeCell.getValue();
      if (MUPaccs == true) {
        cotizadorss.getRange(cellRow, 12).setValue("=iferror(vlookup(A" + cellRow + ",Accesorios!A:N,14,0)/1000,0)");
      }
      else {
        cotizadorss.getRange(cellRow, 12).setValue(0);
      }
    }

    //MANEJO DE MONEDAS (ESCONDER O MOSTRAR COLUMNAS CORRESPONDIENTES)
    if (cellA1Not == "O3") { //REVISAR QUE MONEDA SE SELECCIONA PARA COTIZAR

      //Si hay promoción, desactivarla
      if (cotizadorss.getRange('M4').getValue() == true) {
        cotizadorss.hideRows(11);
        cotizadorss.getRange('F11:J11').clearContent();
        cotizadorss.getRange('J11').setValue(0);
        financiass.hideRows(12, 2);
        financiass.hideColumns(4);

        cotizadorss.hideRows(21);
        cotizadorss.getRange('F21:J21').setValue('').setFontColor('red');
        cotizadorss.getRange('J21').setValue(0);
        financiass.hideRows(12);
        financiass.hideColumns(4);

        cotizadorss.getRange('D20:H20').setValue([['', 1, '', '', '']]);
        cotizadorss.hideRows(20);
        var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&TEXT(TODAY(),\"dd-mmm-yy\")";
        var textoN4 = "=\"TC MXN/USD - \"&TEXT(TODAY(),\"dd/mmm\")";
        var formO4 = "=IF(Banderas!B19 = TRUE,VLOOKUP(TODAY(),'TC USD/MXN'!A:B,2,0),\"ACTIVA TC\")";
        banderas.getRange('B20:C20').setValues([[false, '']]);
        cotizadorss.getRange('J10').setFormula(tipoCambioTexto).setFontSize(11);
        cotizadorss.getRange('N4:O4').setValues([[textoN4, formO4]]);
        cotizadorss.getRange('D47').setValue(3);
        cotizadorss.getRange('D49').setFormula("=IF(ISBLANK(D45),\"\",D45+D47)");
        cotizadorss.getRange('E11').setFormula("=Banderas!L2").setFontColor("red").setFontSize(12);
        cotizadorss.getRange('E21').setFormula("=Banderas!L2 & \" - ACCS\"").setFontColor("red").setFontSize(12);
        resetTipoMonedaPromo();
        cotizadorss.getRange("A10").setValue(" ");

        cotizadorss.autoResizeRows(10, 1);
        var ancho = cotizadorss.getRowHeight(10);
        console.log(ancho);
        //137 minimo
        if (ancho <= 60) {
          cotizadorss.setRowHeight(10, 60);
        }
        var leyendaPrimerPago = `1er pago - 
Anticipo de equipo`;
        cotizadorss.getRange('D40').setValue(leyendaPrimerPago);
        var leyendaPrimerPago = `Al ordenar su equipo.		`;
        pedidoss.getRange('D38').setValue(leyendaPrimerPago);
        cotizadorss.getRange('M4').setValue(false);
      }

      var moneda = cotizadorss.getActiveCell().getValue();  //ASIGNAR VALOR A VARIABLE (moneda)
      if (moneda == "USD") {
        financiass.getRange('K4:K5').clearContent();
        financiass.getRange('P8:P10').clearContent();
        cotizadorss.hideColumns(8);
        cotizadorss.hideColumns(10);
        cotizadorss.showColumns(7);
        cotizadorss.showColumns(9);
        cotizadorss.getRange('H25').clearContent();
        cotizadorss.getRange('G25').setValue("Total Equipo y Accs (NETO)");
        cotizadorss.getRange('H33').clearContent();
        cotizadorss.getRange('G33').setValue("Total Logísticos (NETO)");
        cotizadorss.getRange('H36').clearContent();
        cotizadorss.getRange('G36').setValue("Grán Total (NETO)");
      }
      if (moneda == "MXN") {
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
      }
      if (moneda == "USD->MXN") {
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
      }
      if (moneda == "ALL") {
        financiass.getRange('K4:K5').clearContent();
        financiass.getRange('P8:P10').clearContent();
        cotizadorss.showColumns(7, 4);
        cotizadorss.getRange('G25').clearContent();
        cotizadorss.getRange('H25').setValue("Total Equipo y Accs (NETO)");
        cotizadorss.getRange('G33').clearContent();
        cotizadorss.getRange('H33').setValue("Total Logísticos (NETO)");
        cotizadorss.getRange('G36').clearContent();
        cotizadorss.getRange('H36').setValue("Grán Total (NETO)");
      }
      if (cotizadorss.getRange('M5').getValue()) {
        ui.alert('Notificación', 'El financiamiento se ha restablecido a valores por defecto', ui.ButtonSet.OK);
      }
    }

    //APLICA EN CASO DE QUE SE DESEE MODIFICAR UNA COTIZACIÓN QUE YA FUE EMITIDA O ENVIADA
    if (cellChRow > 2 && cellChRow < 50 && cellChCol > 0 && cellChCol < 17 && (status == 'Emitida' || status == 'Enviada')) {
      //RECUADRO DE AVISO DE QUE LA COTIZACION CAMBIARÁ DE STATUS A "Modificada"
      ui.alert('Notificación', 'El estátus de la cotización será cambiado a "Modificada", deberá volver a "Emitirla" o "Enviarla" para generar un pedido', ui.ButtonSet.OK);

      //MODIFICAR STATUS DE COTIZACION AL GRABARLA Y/O ENVIARLA POR E-MAIL Y ACTUALIZA A LA SIGUIENTE REVISION
      cotizadorss.getRange('A45').setValue('Modificada'); //ACTUALIZA STATUS DE LA COTIZACION (EN COTIZACION) A "Modificada"
      banderas.getRange('B13').setValue(true);
    }

    //CÁLCULO DE TARJETA DE CRÉDITO Y CARGO POR ND
    if (activeName == 'Cotizador' && (cellA1Not == 'Q6' || cellA1Not == 'Q7' || cellA1Not == 'P6' || cellA1Not == 'P7')) {
      var colAcotizador = cotizadorss.getRange(1, 1, cotizadorss.getLastRow(), 1).getValues();
      var tableFlags = cotizadorss.getRange('L6:Q7').getValues();
      var tarjC = tableFlags[0][tableFlags[0].length - 1];
      var ND = tableFlags[1][tableFlags[0].length - 1];
      var TC = cotizadorss.getRange('O4').getValue();
      var showRow = false;
      var rowTC_ND = 19;
      var showPayments = false;
      if (tarjC && ND) {
        var unitMXN = (tableFlags[0][1] * tableFlags[0][tableFlags[0].length - 2]) + (tableFlags[1][1] * tableFlags[1][tableFlags[0].length - 2]);
        var unitDLL = (tableFlags[0][1] * tableFlags[0][tableFlags[0].length - 2] / TC) + (tableFlags[1][1] * tableFlags[1][tableFlags[0].length - 2] / TC);
        var datos2Sheet = [['CostoIncr', true]]
        var precUnit = [[1, '', unitDLL, unitMXN]];
        showRow = true;
        mostrarMensualidadesTC();
      }
      else if (tarjC && !ND) {
        var unitMXN = (tableFlags[0][1] * tableFlags[0][tableFlags[0].length - 2]);
        var unitDLL = (tableFlags[0][1] * tableFlags[0][tableFlags[0].length - 2] / TC);
        var datos2Sheet = [['CostoIncr', true]]
        var precUnit = [[1, '', unitDLL, unitMXN]];
        showRow = true;
        mostrarMensualidadesTC();
      }
      else if (!tarjC && ND) {
        var unitMXN = (tableFlags[1][1] * tableFlags[1][tableFlags[0].length - 2]);
        var unitDLL = (tableFlags[1][1] * tableFlags[1][tableFlags[0].length - 2] / TC);
        var datos2Sheet = [['CostoIncr', true]]
        var precUnit = [[1, '', unitDLL, unitMXN]];
        showRow = true;
        mostrarMensualidadesTC();
      }
      else {
        var datos2Sheet = [['', false]]
        var precUnit = [['', '', 0, 0]];
        showRow = false;
        mostrarMensualidadesTC();
      }
      cotizadorss.getRange(rowTC_ND, 1, 1, datos2Sheet[0].length).setValues(datos2Sheet);
      cotizadorss.getRange(rowTC_ND, 5, 1, precUnit[0].length).setValues(precUnit);
      showRow ? cotizadorss.showRows(rowTC_ND) : cotizadorss.hideRows(rowTC_ND);
      showRow ? pedidoss.showRows(30) : pedidoss.hideRows(30);
    }

    //MOSTRAR U OCULTAR COLUMNA DE DESCUENTO EN FINANCIAMIENTO
    if (cellA1Not == 'K5') {
      if (cellValue) {
        financiass.showColumns(4);
      } else {
        financiass.hideColumns(4);
      }
    }

    //MOSTRAR LAS MENSUALIDADES EN CASO DE QUE SE ESCOJAN MESES SIN INTERESES
    if (cellA1Not == 'K6') {
      mostrarMensualidadesTC();
    }

    //MOSTRAR LA TABLA DE ARRENDAMIENTO
    if (cellA1Not == 'M50') {
      if (cellValue) {
        ssActive.showRows(51, 3);
      } else {
        ssActive.hideRows(51, 3);
      }
    }
  }

  if (activeName == 'VtaCompartida') {
    const COL_PERSONA = 2; // B
    const COL_PORCENTAJE = 3; // C
    const COL_IDSQL = 4; // D
    const COL_STATUS = 5; // E

    const persona = ssActive.getRange(cellRow, COL_PERSONA).getValue();
    const porcentaje = ssActive.getRange(cellRow, COL_PORCENTAJE).getValue();
    const idSql = ssActive.getRange(cellRow, COL_IDSQL).getValue();

    // Si editan status manualmente, no hacer nada
    if (cellCol === COL_IDSQL) return;

    if (cellCol === COL_STATUS) return;

    let nuevoStatus = 'sin_cambios';

    // --- CAMBIO DE PERSONA ---
    if (cellCol === COL_PERSONA) {
      Logger.log("--- CAMBIO DE PERSONA ---");

      if (!persona && idSql) {
        // Quitó a alguien que ya estaba guardado
        nuevoStatus = 'eliminar';

      } else if (!persona && !idSql) {
        // Fila vacía que nunca existió
        nuevoStatus = '';

      } else if (persona && idSql) {
        // Cambió persona existente
        nuevoStatus = 'cambio_persona';

      } else if (persona && !idSql) {
        // Persona nueva
        nuevoStatus = 'nuevo';
      }

      ssActive.getRange(cellRow, COL_STATUS).setValue(nuevoStatus);
    }

    // --- CAMBIO DE PORCENTAJE ---
    if (cellCol === COL_PORCENTAJE) {
      Logger.log("--- CAMBIO DE PORCENTAJE ---");
      if (idSql && porcentaje > 0) {
        nuevoStatus = 'cambio_porcentaje';
      }

      if (idSql && Number(porcentaje) === 0) {
        nuevoStatus = 'eliminar';
      }

      if (!idSql && porcentaje > 0) {
        nuevoStatus = 'nuevo';
      }

      ssActive.getRange(cellRow, COL_STATUS).setValue(nuevoStatus);
    }
  }

  if (activeName == 'Precios') {
    if (cellA1Not == 'A2') {
      ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? precioss.getRange('A2').setFormula(`=QUERY(IMPORTRANGE(Banderas!$B$30, "Precios!A2:AN104"),"where Col1 = '"&Cotizador!$A$9&"'",0)`) : precioss.getRange('A2').setFormula(`=QUERY(IMPORTRANGE(Banderas!$B$30, "Precios!A2:AN104"),"where Col1 = '"&Cotizador!$A$9&"'",0)`);
      return;
    }
  }

  if (activeName == 'Revisión') {
    if (cellA1Not == 'A2') {
      var range = e.range;
      const valor = range.getValue();
      const ui = SpreadsheetApp.getUi();
      if (valor > 0.30) {
        ui.alert(
          "⚠️ REQUIERE SOLICITAR AUTORIZACIÓN",
          "Porcentaje mayor al 30% (" + (valor * 100).toFixed(0) + "%).\n\n" +
          "Por favor, enviar la solicitud por el botón 'Solicitar' ",
          ui.ButtonSet.OK
        );
        // Aquí podrías cambiar el color de la celda a rojo para resaltar que es especial
        range.setBackground("#f4cccc");
      }
      else if (valor > 0) {
        // Si está en el rango normal (0 a 30%), ponemos color verde o blanco
        range.setBackground("#d9ead3");
      }
    }
  }

  if (activeName == 'Equipos') {
    if (cellA1Not == 'U2') {
      cotizadorss.getRange("D37").setFontColor("black");
    }
  }

  if (activeName == 'Pedido') {
    //ESTA ES UNA FUNCIÓN PARA EVITAR QUE SE MODIFIQUEN LOS DATOS DEL PEDIDO CUANDO YA HAY FIRMAPEDIDO/PEDIDOENVIADO
    if ((status == 'BoletinEnviado' || status == 'FirmaPedido')) {
      var answer = ui.alert('Alerta', 'El pedido ya fue previamente generado, y estás tratando de modificarlo, ¿Estás seguro de continuar?', ui.ButtonSet.YES_NO);
      if (answer == 'YES') {
        cotizadorss.getRange('A45').setValue('EditaPedido');
        var newRevision = cotizadorss.getRange('A49').getValue() + 1;
        cotizadorss.getRange('A49').setValue(newRevision)
        var frozenTC = banderas.getRange('B20').getValue();
        if (!frozenTC) {//Este if es para verificar si el TC está congelado, en caso que sí, no hace nada, si no lo está, necesita actualizar al tipo de cambio de hoy
          comisioness.getRange('B2').setValue('');
        }
      } else {
        e.oldValue == undefined ? pedidoss.getRange(cellA1Not).setValue('') : pedidoss.getRange(cellA1Not).setValue(e.oldValue);
        return;
      }
    }

    if (cellA1Not == "B37") {
      if (pedidoss.getRange('B37').getValue() == 'Contado') {
        pedidoss.hideRows(42, 8);
      }
      else {
        pedidoss.showRows(42, 8);
      }
    }
  }

  if (activeName == 'Pagos') {
    //PARA GENERAR LISTAS DEPENDIENTES EN LA HOJA DE PAGOS Y PONER EL TIPO DE CAMBIO

    protegerValor();

    if ((cellCol == '2' && cellRow != 1)) {
      pagosss.getRange(cellRow, 7).setValue(false);
    }

    if ((cellCol == '3' && cellRow != 1)) {
      var headers = pagosss.getRange(1, 1, 1, pagosss.getLastColumn()).getValues();
      var selectedCol = headers[0].indexOf(cellValue) + 1;
      var ruleRange = pagosss.getRange(2, selectedCol, pagosss.getLastRow(), 1)
      var rule = SpreadsheetApp.newDataValidation().requireValueInRange(ruleRange)
      var ruleCell = pagosss.getRange(cellRow, cellCol + 1, 1, 1).setDataValidation(rule.build());
    }

    //PARA CONGELAR EL TIPO DE CAMBIO AUTOMÁTICAMENTE DESPUÉS DE CUMPLIR CON EL MÍNIMO DE ANTICIPO
    if (cellCol == '7') {
      if (cellValue) {
        var minEnganche = getMinEnganche();
        console.log("minEnganche: " + minEnganche);
        var rangoMontos = pagosss.getRange('B2:B20').getValues();
        var suma = 0;
        rangoMontos.forEach((fila) => {
          suma = suma + + fila;
        });
        console.log("suma: " + suma);
        if (suma >= minEnganche) {
          var response = ui.alert('¿Deseas cambiar el porcentaje del primer pago, en la cotización y pedido?', ui.ButtonSet.YES_NO);

          if (response == ui.Button.YES) {
            var esquema = cotizadorss.getRange('K39').getValue();

            if (esquema == "Esquema clásico") {
              cotizadorss.getRange("U39").setValue(pagosss.getRange("L4").getValue());
            } else if (esquema == "Entregas más de 45 días") {
              cotizadorss.getRange("Y39").setValue(pagosss.getRange("L4").getValue());
            } else if (esquema == "Entregas menos de 45 días") {
              cotizadorss.getRange("AA39").setValue(pagosss.getRange("L4").getValue());
            }
          } else {
            // Si el usuario responde "No", se establecen valores predeterminados
            cotizadorss.getRange("U39").setValue(0.4);
            cotizadorss.getRange("Y39").setValue(0.25);
            cotizadorss.getRange("AA39").setValue(0.25);
          }
        } else {
          var response = ui.alert('No cumple con el minimo anticipo aún', ui.ButtonSet.OK_CANCEL);
        }

      }
      if (banderas.getRange('B20').getValue() == false) {
        var maquina = cotizadorss.getRange('A9').getValue();
        var dataEquipos = equiposss.getDataRange().getValues();
        var colPagoMinimo = dataEquipos[0].indexOf('ANTICIPO mín');
        var porcentajePagado = pagosss.getRange('L4').getValue();
        for (var l = 0; l < dataEquipos.length; l++) { //En este for se busca el equipo en la lista de equipos y se obtiene el porcentaje de anticipo mínimo
          if (maquina == dataEquipos[l][0]) {
            var porcentajeMinimo = dataEquipos[l][colPagoMinimo];
            l = dataEquipos.length;
          }
        }
        if (porcentajePagado >= porcentajeMinimo - 0.01) {
          var response = ui.alert('El Tipo de Cambio fue congelado porque se alcanzó el mínimo requerido para el equipo');
          var date = Utilities.formatDate(new Date(), 'GMT-6', 'dd-MMM-yy')
          var tipoCambioTexto = "=\"T.C.=$\"&TEXT(ROUND(TipoCamb,2),\"0.00\")&CHAR(10)&\"" + date + "\"";
          var tempTC = cotizadorss.getRange('N4:O4').getValues();
          banderas.getRange('B20').setValue(true);
          cotizadorss.getRange('J10').setFormula(tipoCambioTexto)
          cotizadorss.getRange('N4:O4').setValues(tempTC);
        }
      } else {
        banderas.getRange('C20').setValue('');
      }
    }
  }

  //PARA EVITAR CAMBIOS EN LA HOJA DE BANDERAS
  if (activeName == 'Banderas') {
    //ESTA FUNCION ES PARA EVITAR QUE MODIFIQUEN LOS STATUS
    if (cellCol < 5 && plantillaID != '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
      ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? banderas.getRange(cellA1Not).setValue('') : banderas.getRange(cellA1Not).setValue(e.oldValue);
      return;
    }
    if (cellA1Not == "B2") {
      if (banderas.getRange('B4').getValue() == true) {
        SeleccionaEquipo();
      }
      else {
        desSeleccionaEquipo();
      }
    }
  }

  //PARA EVITAR CAMBIOS EN LA HOJA DE BANDERAS
  if (activeName == 'Busca el estado') {
    //ESTA FUNCION ES PARA EVITAR QUE MODIFIQUEN LOS STATUS
    if (cellA1Not == "J6") {
      ui.alert('Error', 'No se puede modificar el costo x km', ui.ButtonSet.OK_CANCEL);
      e.oldValue == undefined ? buscarSedeTecnico.getRange(cellA1Not).setValue('') : buscarSedeTecnico.getRange(cellA1Not).setValue(e.oldValue);
      return;
    }
  }

  //EN HOJA DE TC USD/MXN
  if (cellCol < 3 && activeName == 'TC USD/MXN') {
    ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
    e.oldValue == undefined ? tcss.getRange(cellA1Not).setValue('') : tcss.getRange(cellA1Not).setValue(e.oldValue);
    return;
  }

  //EN HOJA DE FINANCIAMIENTO, ESCONDER FILAS DONDE NO EXISTEN MENSUALIDADES SI SE CAMBIA EL PLAZO DEL FINANCIAMIENTO (EN MESES)
  if (activeName == 'Financiamiento') {
    //ESCONDER FILAS DONDE NO EXISTEN MENSUALIDADES SI SE CAMBIA EL PLAZO DEL FINANCIAMIENTO (EN MESES)
    if (cellA1Not == "F10") {
      escondeFilasFinanciamiento();
    }


    //DEFINIR LIMITE MINIMO DE ENGANCHE
    if (cellA1Not == "F9") {
      let equiposData = equiposss.getDataRange().getValues();
      let currEquipo = cotizadorss.getRange('A9').getValue();
      let colEngancheMin = equiposData[0].indexOf('Enganche Min')
      for (let i = 1; i < equiposData.length; i++) {
        if (equiposData[i][0] == currEquipo) {
          var engancheMin = equiposData[i][colEngancheMin];
          if (cellValue < engancheMin) {
            engancheMin = (engancheMin * 100) + '%';
            ui.alert('Error', `El enganche no puede ser menor a ${engancheMin} para este equipo`, ui.ButtonSet.OK_CANCEL);
            e.oldValue == undefined ? financiass.getRange(cellA1Not).setValue('') : financiass.getRange(cellA1Not).setValue(e.oldValue).setNumberFormat('0%');
            cellA1Not
            return;
          }
          i = equiposData.length;
        }
      }
    }

    //DEFINIR LIMITE MAXIMO DE PLAZOS
    if (cellA1Not == "F10") {
      let equiposData = equiposss.getDataRange().getValues();
      let currEquipo = cotizadorss.getRange('A9').getValue();
      let colPlazoMax = equiposData[0].indexOf('Plazo')
      for (let i = 1; i < equiposData.length; i++) {
        if (equiposData[i][0] == currEquipo) {
          var plazoMax = equiposData[i][colPlazoMax];
          if (cellValue > plazoMax) {
            ui.alert('Error', `Plazo máximo: ${plazoMax}`, ui.ButtonSet.OK_CANCEL);
            e.oldValue == undefined ? financiass.getRange(cellA1Not).setValue('') : financiass.getRange(cellA1Not).setValue(e.oldValue);
            cellA1Not
            return;
          }
          i = equiposData.length;
        }
      }
    }

    //DEFINIR LIMITE MAXIMO DE PLAZOS
    if (cellA1Not == "K4") {
      var primerPagoMin = financiass.getRange('O3').getValue();
      if (cellValue > primerPagoMin) {
        if (financiass.getRange('B16').getValue() < 1) {
          financiass.hideRows(16);
        } else {
          financiass.showRows(16);
        }
      } else {
        ui.alert('Error', `Primer pago mínimo: $ ${parseInt(primerPagoMin)}`, ui.ButtonSet.OK_CANCEL);
        financiass.showRows(16);
        financiass.getRange(cellA1Not).clearContent();
        cellA1Not
        return;
      }
      if (financiass.getRange('P10').getValue()) {
        var pago = financiass.getRange('K4').getValue();
        var porcentaje = financiass.getRange('K5').getValue();
        var minConLog = financiass.getRange('N3').getValue();
        var minConLogPorcentaje = financiass.getRange('O4').getValue() + financiass.getRange('O10').getValue();
        Logger.log(minConLogPorcentaje);
        if (pago > minConLog || porcentaje > minConLogPorcentaje) {
          if (pago !== "" && !financiass.getRange('P9').getValue()) {
            financiass.getRange('O11').setValue(pago - financiass.getRange('B17').getValue());
          } else {
            financiass.getRange('O11').setValue(porcentaje - financiass.getRange('O10').getValue());
          }
          financiass.getRange('A17').setValue('Más Gtos. Logisiticos');
          financiass.hideRows(16);
        } else {
          ui.alert('Error', `No cubre en su totalidad los gastos logísticos: Pago Min es $ ${parseInt(minConLog)}, Min Porcentaje es ${parseInt(minConLogPorcentaje * 100)} %`, ui.ButtonSet.OK_CANCEL);
          financiass.getRange('P10').clearContent();
          financiass.getRange('P9').clearContent();
          financiass.getRange('A17').setValue('1 semana antes de entrega');
          financiass.showRows(16);
          financiass.getRange(cellA1Not).clearContent();
          cellA1Not
          return;
        }
      } else {
        if (financiass.getRange('B17').getValue() === "") {
          financiass.getRange('A17').setValue('1 semana antes de entrega');
          financiass.showRows(16);
        }
      }
    }

    //DEFINIR LIMITE MAXIMO DE PLAZOS
    if (cellA1Not == "K5") {
      var primerPorcentajeMin = financiass.getRange('O6').getValue();
      if (cellValue > primerPorcentajeMin) {
        if (financiass.getRange('B16').getValue() < 1) {
          financiass.hideRows(16);
        } else {
          financiass.showRows(16);
        }
      } else {
        ui.alert('Error', `Porcentaje minimo de primer pago: ${primerPorcentajeMin * 100} %`, ui.ButtonSet.OK_CANCEL);
        financiass.showRows(16);
        financiass.getRange(cellA1Not).clearContent();
        cellA1Not
        return;
      }
      if (financiass.getRange('P10').getValue()) {
        var pago = financiass.getRange('K4').getValue();
        var porcentaje = financiass.getRange('K5').getValue();
        var minConLog = financiass.getRange('N3').getValue();
        var minConLogPorcentaje = financiass.getRange('O4').getValue() + financiass.getRange('O10').getValue();
        Logger.log(minConLogPorcentaje);
        if (pago > minConLog || porcentaje > minConLogPorcentaje) {
          if (pago !== "" && !financiass.getRange('P9').getValue()) {
            financiass.getRange('O11').setValue(pago - financiass.getRange('B17').getValue());
          } else {
            financiass.getRange('O11').setValue(porcentaje - financiass.getRange('O10').getValue());
          }
          financiass.getRange('A17').setValue('Más Gtos. Logisiticos');
          financiass.hideRows(16);
        } else {
          ui.alert('Error', `No cubre en su totalidad los gastos logísticos: Pago Min es $ ${parseInt(minConLog)}, Min Porcentaje es ${parseInt(minConLogPorcentaje * 100)} %`, ui.ButtonSet.OK_CANCEL);
          financiass.getRange('P10').clearContent();
          financiass.getRange('P9').clearContent();
          financiass.getRange('A17').setValue('1 semana antes de entrega');
          financiass.showRows(16);
          financiass.getRange(cellA1Not).clearContent();
          cellA1Not
          return;
        }
      } else {
        if (financiass.getRange('B17').getValue() === "") {
          financiass.getRange('A17').setValue('1 semana antes de entrega');
          financiass.showRows(16);
        }
      }
    }

    if (cellA1Not == "P9") {
      var pago = financiass.getRange('K4').getValue();
      var porcentaje = financiass.getRange('K5').getValue();

      if (!cellValue) {
        if (financiass.getRange('K5').getValue() !== "") {
          financiass.getRange('K5').clearContent();
          financiass.showRows(16);
        }

        var primerPagoMin = financiass.getRange('O3').getValue();
        if (pago > primerPagoMin) {
          if (financiass.getRange('B16').getValue() < 1) {
            financiass.hideRows(16);
          } else {
            financiass.showRows(16);
          }
        } else {
          financiass.showRows(16);
          financiass.getRange('P10').clearContent();
          financiass.getRange('A17').setValue('1 semana antes de entrega');
        }
      }

      if (cellValue) {
        if (financiass.getRange('K4').getValue() !== "") {
          financiass.getRange('K4').clearContent();
          financiass.showRows(16);
        }

        var primerPorcentajeMin = financiass.getRange('O6').getValue();
        if (porcentaje > primerPorcentajeMin) {
          if (financiass.getRange('B16').getValue() < 1) {
            financiass.hideRows(16);
          } else {
            financiass.showRows(16);
          }
        } else {
          ui.alert('Error', `Porcentaje minimo de primer pago: ${primerPorcentajeMin * 100} %`, ui.ButtonSet.OK_CANCEL);
          financiass.showRows(16);
          financiass.getRange(cellA1Not).clearContent();
          cellA1Not
          return;
        }
      }

    }

    if (cellA1Not == "P10") {
      var pago = financiass.getRange('K4').getValue();
      var porcentaje = financiass.getRange('K5').getValue();
      var minConLog = financiass.getRange('N3').getValue();
      var minConLogPorcentaje = financiass.getRange('O4').getValue() + financiass.getRange('O10').getValue();
      Logger.log(minConLogPorcentaje);
      if (pago > minConLog || porcentaje > minConLogPorcentaje) {
        if (pago !== "" && !financiass.getRange('P9').getValue()) {
          financiass.getRange('O11').setValue(pago - financiass.getRange('B17').getValue());
        } else {
          financiass.getRange('O11').setValue(porcentaje - financiass.getRange('O10').getValue());
        }
        financiass.getRange('A17').setValue('Más Gtos. Logisiticos');
        financiass.hideRows(16);
      } else {
        ui.alert('Error', `No cubre en su totalidad los gastos logísticos: Pago Min es $ ${parseInt(minConLog)}, Min Porcentaje es ${parseInt(minConLogPorcentaje * 100)} %`, ui.ButtonSet.OK_CANCEL);
        financiass.getRange('B17').setValue('=N8');
        financiass.getRange(cellA1Not).clearContent();
        cellA1Not
        return;
      }
      if (financiass.getRange('A17').getValue() === 'Más Gtos. Logisiticos' && !financiass.getRange('P10').getValue()) {
        financiass.getRange('A17').setValue('1 semana antes de entrega');
        if (financiass.getRange('B16').getValue() < 1) {
          financiass.hideRows(16);
        } else {
          financiass.showRows(16);
        }
      }
    }

  }

  if (cellA1Not == "K27") {
    const valorK27 = cotizadorss.getRange("K27").getValue();
    const ciudadDestino = cotizadorss.getRange("A28").getValue();

    // 1. SI SE ACTIVA K27 PERO ES GUADALAJARA (BLOQUEO PRIORITARIO)
    if (valorK27 == true && ciudadDestino == "Guadalajara, Jal.") {
      ui.alert(
        'A Guadalajara no se requiere paquetería (es entrega local o interna)',
        ui.ButtonSet.OK
      );
      cotizadorss.getRange("K27").setValue(false);
      // No hace nada más y sale de la lógica
    }

    // 2. SI SE ACTIVA K27 PERO EL PRODUCTO NO APLICA
    else if (valorK27 == true && aplicaPaq == false) {
      ui.alert(
        'Este producto NO cuenta con la opción de paquetería',
        ui.ButtonSet.OK
      );
      cotizadorss.getRange("K27").setValue(false);
    }

    // 3. SI TODO ES CORRECTO (K27 activo, aplica paq y NO es Guadalajara)
    else if (valorK27 == true && aplicaPaq == true) {
      // Texto de envío
      cotizadorss.getRange("D28")
        .setFormula('="Envío a "&A28&" (PAQUETERIA)"');

      // Limpia precio y pide acción
      const h28 = cotizadorss.getRange("H28");
      h28.clearContent();
      h28.setNumberFormat('_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)');
      h28.setComment("Cotizar paquetería");
      ui.alert(
        "📦 Paquetería Activada",
        "Se ha habilitado el modo de paquetería.\n\nRecuerda ejecutar el menú 'Cotizar Paquetería'",
        ui.ButtonSet.OK
      );
    }

    // 4. SI K27 SE APAGA (RESTAURAR ESTADO NORMAL)
    else if (valorK27 == false) {
      const h28 = cotizadorss.getRange("H28");
      h28.clearContent();
      h28.setComment("");

      // Fórmula normal de flete terrestre/local
      h28.setNumberFormat('_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)');
      h28.setFormula(
        `=IF(
        ISBLANK(A28),
        "#VALUE!",
        IF(
          K28=TRUE,
          0,
          IF(
            OR(O26<32, M26),
            0,
            IF(
              L26,
              O26*'Busca el estado'!J6*2*$O$13,
              O26*'Busca el estado'!J6*2*$O$13
            )
          ) + P24
        )
      )`
      );

      // Texto normal de envío sin la palabra PAQUETERIA
      cotizadorss.getRange("D28")
        .setFormula('="Envío a "&A28');
    }
  }


  //EN HOJA DE COMISIONES
  if (activeName == 'Calculo comisiones' && cellRow == 2 && plantillaID != '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
    ui.alert('Error', 'No se puede modificar este rango', ui.ButtonSet.OK_CANCEL);
    formulaCC();
    return;
  }
}

function formulaCC() {
  comisioness.getRange('B2').setFormula('=IF(ISBLANK(Banderas!D23) = TRUE(),Cotizador!O4, Banderas!D23)');
}


function alEditar(e) { //inst trigger
  var ssActive = ss.getActiveSheet();
  var activeName = ssActive.getName();
  var cellRow = e.range.getRow();
  var cellCol = e.range.getColumn();
  var cellValue = e.range.getValue();
  var status = cotizadorss.getRange('A45').getValue();
  if (activeName === 'Banderas' && ss.getId() === '1yOwE-VTaeu8X70_BuVqjjI4sdkICMG70-7WmrJJOqL0') {
    console.log("Desactivar los formularios");
    //K6 ESTA FUNCION BLOQUEA LOS FORMULARIOS DE TODOSAL MOMENTO DE ACTIVAR LA CASILLA
    if (cellCol == 11 && cellRow == 6) {
      let formsId = [
        '1WKF9MHbMnB7D-XnygyH4ZuIvh_cl6x3hvzmo-FamBXQ', //TEST
        '1p6P_k3Vj-md8XjiBqhGdo5v3hUWANmRqsVfyhWrR5zY', //PRD
        '1roXhG1LQ16NrCIaOX404XI0b5loVxjhiv3n9u7Y8K6I', //PRA
        '1JOB6t_5WwhR0Z3xD1sGX94iRiwpq3CEGFuyYX2PvlVE', //LGB
        '1GlzsXbAEi_AYuvTKVdpOORbFNyStbHX2yiuncrTE1GQ', //LGB V.2
        '1MyLsk3yIhyKLaU6ssLSFXW3ILpr8DRfomsH0GVGTwz4', //KIR
        '18SxN_QrSW2R7w7l9cHR7jPzZ2HB-7n_xBxqPgcvptV8', //JSP
        '1IMMEPa0OLA8GhhCCLgwpW8EiU-PBCYscGugWrs8ZB1U', //JLR
        '1_6RlIDFDqBvuTgd4BuY4KnrL2yYvccF1-1piy7ZHlwQ', //JLG
        '11fkLF1JiijVkEYcfkoNsCe_2-YNGwNvoovwTdKf6JaI', //JJV
        '105mja_PZ0uSBeT4J7vd19-iEVpKSqSpNdN2WXVHIcSs', //GVI
        '1MTY7ZLB9Y4BkiwjHhb7hl7ibTwrfm_DpaSEfSF6vCRg', //GPM
        '1Z9F3Qtw7R7Q1f_I2aVgwBqbay6GMXbs1j0iv85UbenU', //GLO
        '14KreL_kadqUxE4BRO_oe_vLw0glKo3BW_LirrpN0hpU', //FSO
        '1fjk9mpRPoMnS6n9LpSrF-qqmjaxv3gkeBF3kHvpqabw', //FSB

        '1rQyuEKA7eRyNCXFbLIHHxU7srOL09cvQ4-9tAXZHrFY', //CotizadorERD
        '15ZPHIfcz5tQKPdfyS9aLglTun5t1Hv17Au1nkzzQmyk', //CotizadorERC
        '1aTkSbyLZtt_4ni3lxu5B8lm4atEmaYVN8rI4JCmx8-8', //CotizadorEKM
        '19lQVeRWNgOvrIby8Q5d3sCCtf1QmUwPGhNKf-JtdG6s', //CotizadorDSG
        '146MXz8L0IHSd4QxPEEF2eL6oRzcKFTt39A49ko1Sq5Y', //CotizadorDHR
        '1MGZQ_2NZwua-bbgG8ZdcnD30yKEgLH4eiDBSc7WsI7s', //CotizadorCSH
        '1b3_yKKegf9NemHg1nBIy_eRMoIE8JQxZDH6Y6GNaUe8', //CotizadorCCL
        '1o4C6EVIPxNx6A4F_cRHsAeHGQuMhK3aM3FE7It-C-l0', //CotizadorARL
        '1RvIHtOMwLNsLn2Y-5CMVHegHY5DcH3fYGliV1m5B-nQ', //CotizadorACV
        '1IZIg8mUVAv6HXiqB5nzH3YY_v6elWqH2IODo38bPIWI', //Cotizador Online TEST (Con Sales Up)
        '1o87Gr3KY3CiidWR6eaYR-VoKGTsJwYi8qmx2Dp0zpwQ', //Cotizador Online LGB (Con Sales Up)
        '1lqM5f4XxW55s7sLYglUd-ftZ-WboS3PtbbV2m7aNBj4', //Cotizador Online FSO (Con Sales Up) (GALM)
        '1-2YKuIq9-JRu2ISsE3KH-5TIHcQX_G0RJhmrtWgP760', //Cotizador Online FSB (Con Sales Up)
        '1PI42udJUltlrbCROWEo-baPsid12_6GfOSaZYewYrLc', //Cotizador Online (Con Sales Up)
        '1iErcNbaSJW2JMGvKwJOUewDclVa5BEHwpsI9zT3Z72c', //JAZ
        '1vRZHIMrz1PChvdGQITX9EdT0foZ3D0KGp1wYKsbhU1M', //BLA
        '15ZPHIfcz5tQKPdfyS9aLglTun5t1Hv17Au1nkzzQmyk', //ERC
        '18IDF836i7Fp8jbL4C8Q51O0pvslkIul8zNd-4dTOfcU', //NAD

        '1Tdy6AudbPaJdxO3Q-KqSa5afAkT9VB0Zsr2S8KrVa-A', //DVJ
        '1jqpUcBfkPdNaH7y5-BhxCt-QJSXLP7FwXgpXuP9FgjM', //JLG
        '1fFM28sId0GnAkr2dJL7U5MmX_yFkv-fJ3HRqNfwgO5s', //ALO
        '1D1fxhOAERVtRO64YMtEq5NnpdCppczZ7AJJ0EUQQg-U',  //ALO
        '1k0DCI6cTTQQ5XYZa1_UQZuhG3EbseqcqgSmF-EE9zKU', //SAL
        '1SnrXP7ebvym_Xih-RgATSI5OVAdag388SJx4UniNYoM', //AHR
        '1O-EHivD7LD2mxHCfSn7fI2fdaHV09YWkuZxJ92nW-dM', //ERL
        '1Oz5eD1sMkUn4SwVG6KLjhMN-czOIXi268LXCk2WlPIQ', //HUG
        '1BsEgkEspuPI0Qxu2IgSVWG2NAJrpC6178AgSojLD4-E', //JAC
        '1_wukj1M_H9Aq5zC4ksgba9_9hnHdy7OB8pzRBoabvtU', //JHE
        '1Ii0Po8EflIo-mVJzXdsjaLVDCRLMCNHXp3hOf0dZ8n8', //MNA














      ];
      console.log("entre");
      if (cellValue) {
        console.log("Se desactiva");
        formsId.forEach((id) => {
          let form = FormApp.openById(id);
          form.setAcceptingResponses(false)
            .setCustomClosedFormMessage('Por el momento el cotizador se encuentra en mantenimiento, si tienes alguna duda, por favor contacta al desarrollador');
        });
      } else {
        console.log("Se activa");
        formsId.forEach((id) => {
          let form = FormApp.openById(id);
          form.setAcceptingResponses(true);
        });
      }
    }
  }
}