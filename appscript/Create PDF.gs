/*
 * Save spreadsheet as a PDF
 *
 * Based on Dr.Queso's answer in http://stackoverflow.com/questions/30367547/convert-all-sheets-to-pdf-with-google-apps-script/30492812#30492812
 *
 * @param {String} email Where to send the PDF [OPTIONAL] 
 * @param {String} spreadsheetId Or the active spreadsheet[OPTIONAL]
 * @param {String} sheetName The tab to output [OPTIONAL]
 * @param {String} PdfName [OPTIONAL]
 */

function sendPDF(email, bcc, spreadsheetId, sheetName, pdfName, emailCel, nombreVendedor, emailContenido, status) {
  var ui = SpreadsheetApp.getUi();

  var celdaNd = cotizadorss.getRange("L7").getValue();
  if (celdaNd === 1 && !(status == 'Nueva' || status == 'Emitida' || status == 'Modificada' || status == 'reCotizar')) {
    quitar();
    var response = 'no';
  } else {
    if (status == 'Nueva' || status == 'Emitida' || status == 'Modificada' || status == 'reCotizar') {
      quitar();
      var response = ui.alert('Agregar detalles del equipo', '¿Desea agregar los detalles del equipo a la cotización?', ui.ButtonSet.YES_NO);
      esCotizacion = true;
    } else {
      quitar();
      var response = ui.alert('Agregar detalles del equipo', '¿Desea agregar los detalles del equipo al pedido?', ui.ButtonSet.YES_NO);
      esCotizacion = false;
    }
    if (!esCotizacion) {
      let answer = ui.alert('Agregar Pre-contrato', '¿Desea agregar el pre-contrato?', ui.ButtonSet.YES_NO);

      if (answer == ui.Button.YES) {
        var precontrato = generarPreContrato();
        var addPreContrato = true;
      } else {
        var addPreContrato = false;
      }
    }
  }

  var pdfQuoteId = convertSpreadsheetToPdf(email, bcc, spreadsheetId, sheetName, pdfName, emailCel, nombreVendedor, emailContenido, addPreContrato);
  var pdfQuoteFile = DriveApp.getFileById(pdfQuoteId);
  var esCotizacion = false;

  if (response == ui.Button.YES) {
    var nombreMaquina = cotizadorss.getRange('A9').getValue();
    var response = getPropComercialId(nombreMaquina);
    var propComercialId = response[0]
    var propComercialDoc = DocumentApp.openById(propComercialId);
    var propComercialFile = DriveApp.getFileById(propComercialId);

    var customedDoc = getCustomedDoc(propComercialDoc, propComercialFile, response[1]);
    var nameDoc = customedDoc.getName();
    var docName = nameDoc.substring(0, nameDoc.indexOf('.'));
    Logger.log(docName);
    var mergedPDF = mergePDF(customedDoc, pdfQuoteFile, pdfName);
    var folder = DriveApp.getFileById(spreadsheetId).getParents().next();
    var finalQuote = folder.createFile(mergedPDF);
    pdfQuoteFile.getParents().next().removeFile(pdfQuoteFile);
    customedDoc.getParents().next().removeFile(customedDoc);

    var files = DriveApp.getFilesByName(nameDoc);
    while (files.hasNext()) {
      try {
        files.next().setTrashed(true);
      } catch (err) {
        console.log(err);
      }
    }

    var files = DriveApp.getFilesByName(docName);
    while (files.hasNext()) {
      try {
        files.next().setTrashed(true);
      } catch (err) {
        console.log(err);
      }
    }

    var finalPdfURL = finalQuote.getUrl();
  }
  else {
    var finalQuote = pdfQuoteFile;
    var finalPdfURL = pdfQuoteFile.getUrl();
  }

  var tkProspecto = getTkProspecto();
  if (tkProspecto && tkProspecto.length > 1) {
    var fileID = finalQuote.getId();
    var seInsertoLink = banderas.getRange('Z2').getValue();
    var sheetSalesUpID = SpreadsheetApp.getActive().getId();

    if (!seInsertoLink) {
      sendSeguimientoLinkCotizacionAPI(tkProspecto, sheetSalesUpID);
    }

    sendSeguimientoLinkPDFAPI(tkProspecto, fileID);

    var respSeg = ui.alert(
      'Agregar Seguimiento',
      '¿Desea agregar seguimiento en Sales Up?',
      ui.ButtonSet.YES_NO
    );

    var contenidoSeguimiento = '';

    if (respSeg == ui.Button.YES) {
      var result = ui.prompt(
        'Agregue el texto para el seguimiento',
        ui.ButtonSet.OK_CANCEL
      );

      var button = result.getSelectedButton();

      if (button == ui.Button.OK) {
        contenidoSeguimiento = result.getResponseText();

        var confirma = ui.alert(
          'Confirmación',
          'EL TEXTO ES: \r\n' + contenidoSeguimiento,
          ui.ButtonSet.OK_CANCEL
        );

        if (confirma == ui.Button.CANCEL) {
          ui.alert('NO se generó seguimiento');
          contenidoSeguimiento = '';
        }
      }

      if (contenidoSeguimiento !== '') {
        sendSeguimientoTextoAPI(tkProspecto, contenidoSeguimiento);
      }
    } else {
      ui.alert('NO se generó nuevo seguimiento en Sales Up');
    }

    banderas.getRange('Z2').setValue(true);
  }

  //**************** AQUÍ DEBE ENVIAR EL PDF CON LOS DATOS ADJUNTOS
  if (email) {
    var mailOptions = {
      from: bcc,
      bcc: bcc,
      replyTo: bcc,
      attachments: finalQuote
    }
    Logger.log("Envio de correo via sendPDF");
    Logger.log("Datos Correo: " + nombreVendedor + ", " + bcc);
    // if (nombreVendedor === 'Armando de la Rosa Garcia') {
    //   GmailApp.sendEmail(email, "Adjunto archivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: "+ finalPdfURL +"\r\n \r\n" + "Saludos, \r\n" + nombreVendedor + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-0000 \r\n" + "Cel: " + emailCel);
    // }

    if (nombreVendedor === 'Armando de la Rosa Garcia') {
      var mailOptions = {
        from: bcc,
        bcc: "developer@asiarobotica.com"
      }
      GmailApp.sendEmail(email, "Adjunto archivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + nombreVendedor + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-0000 \r\n" + "Cel: " + emailCel, mailOptions);
    } else if (bcc == 'jose.sanchez@asiarobotica.com' || bcc == 'jose.sanchez@bladecsi.com') {
      if (banderas.getRange('B6').getValue() == 'daniela.coronado@asiarobotica.com' || banderas.getRange('B6').getValue() == 'daniela.coronado@bladecsi.com') {
        var mailOptions = {
          from: bcc,
          bcc: "daniela.coronado@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunta Aarchivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "Daniela Coronado - JSP" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (55) 4117-5474 \r\n" + emailCel, mailOptions);
      } else {
        var mailOptions = {
          from: bcc,
          bcc: "jose.sanchez@asiarobotica.com"
        }
        GmailApp.sendEmail(email, "Adjunta Aarchivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "José Sánchez Padilla" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (55) 4984-3398 \r\n" + emailCel, mailOptions);
      }
    } else if (bcc == 'daniela.coronado@asiarobotica.com' || bcc == 'daniela.coronado@bladecsi.com') {
      var mailOptions = {
        from: bcc,
        bcc: "daniela.coronado@asiarobotica.com"
      }
      GmailApp.sendEmail(email, "Adjunta Aarchivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "Daniela Coronado - JSP" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (55) 4117-5474 \r\n" + emailCel, mailOptions);
    } else if (bcc == 'erik.razo@asiarobotica.com' || bcc == 'erik.razo@bladecsi.com') {
      var mailOptions = {
        from: bcc,
        // bcc: "danielsg@asiarobotica.com"
      }
      GmailApp.sendEmail(email, "Adjunta Aarchivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "Erik Del Razo" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: +52 33 3783 6900", mailOptions);
    } else if (bcc == 'joseluis.gomora@asiarobotica.com' || bcc == 'joseluis.gomora@bladecsi.com') {
      var mailOptions = {
        from: bcc,
        bcc: "armando.castelan@asiarobotica.com"
      }
      GmailApp.sendEmail(email, "Adjunta Archivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "José Luis Gomora" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: " + emailCel, mailOptions);
    } else if (bcc == 'joseluis.moya@asiarobotica.com' || bcc == 'joseluis.moya@bladecsi.com') {
      var mailOptions = {
        from: bcc,
        bcc: "fernando.ocotlan@asiarobotica.com"
      }
      GmailApp.sendEmail(email, "Adjunta Archivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + "Jose Luis Rodriguez Moya" + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: +52 33 1709 2286", mailOptions);
    } else {
      GmailApp.sendEmail(email, "Adjunta Archivo: " + pdfName, emailContenido + "\r\n" + "Link Cotizacion: " + finalPdfURL + "\r\n \r\n" + "Saludos, \r\n" + nombreVendedor + "\r\nAR Tecnología SA de CV" + "\r\n" + "Tel: (33) 3144-1243 \r\n" + "Cel: " + emailCel);
    }
  }

  cotizadorss.getRange('E4').clearFormat();
  cotizadorss.getRange('F4').clearFormat();
  return finalPdfURL;
}

function a() {
  var files = DriveApp.getFilesByName(customedDoc);
}

function convertSpreadsheetToPdf(email, bcc, spreadsheetId, sheetName, pdfName, emailCel, nombreVendedor, emailContenido, addPrecontrato) {
  // var spreadsheet = spreadsheetId ? SpreadsheetApp.openById(spreadsheetId) : SpreadsheetApp.getActive();
  var spreadsheet = SpreadsheetApp.getActive();
  spreadsheetId = spreadsheetId ? spreadsheetId : spreadsheet.getId()
  var sheetId = sheetName ? spreadsheet.getSheetByName(sheetName).getSheetId() : spreadsheet.getActiveSheet().getSheetId();
  var pdfName = pdfName ? pdfName : spreadsheet.getName();
  var parents = DriveApp.getFileById(spreadsheetId).getParents();
  var folder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  var emailUser = Session.getEffectiveUser().getEmail();
  //var leLogoUrl = "https://drive.google.com/file/d/1-ktMD8vIOYgjKfCW89hMI2vpR4lcvoBl/view?usp=sharing";
  //var leLogoBlob = UrlFetchApp
  //                        .fetch(leLogoUrl)
  //                        .getBlob()
  //                        .setName("leLogoBlob");

  var url = spreadsheet.getUrl();
  var exportUrl = url.replace(/\/edit.*$/, '')
    + '/export?exportFormat=pdf&format=pdf'
    + '&size=LETTER'
    + '&portrait=true'
    + '&fitw=true'
    + '&scale=4'
    + '&top_margin=0.5'
    + '&bottom_margin=0.5'
    + '&left_margin=0.5'
    + '&right_margin=0.5'
    + '&horizontal_alignment=CENTER'
    + '&vertical_alignment=TOP'
    + '&sheetnames=false'
    + '&printtitle=false'
    + '&pagenum=false'
    + '&gridlines=false'
    + '&fzr=FALSE'
    + '&printnotes=false'
  //+ '&gid=' + sheetId


  console.log(exportUrl);
  var options = {
    headers: {
      'Authorization': 'Bearer ' + ScriptApp.getOAuthToken()
    }
  }
  var response = UrlFetchApp.fetch(exportUrl, options);
  //To Trash borra archivos - no se requiere en este momento ya que se van agregando las revisiones
  //toTrash(pdfName);
  var blob = response.getBlob().setName(pdfName);
  var tempFile = folder.createFile(blob);
  if (addPrecontrato === true) {
    let precontratoData = generarPreContrato();
    let precontrato = precontratoData[0];
    let precontratoFolder = precontratoData[1];
    var quoteAndContract = mergePDF(tempFile, precontrato, pdfName);
    folder.removeFile(tempFile);
    precontratoFolder.removeFile(precontrato);
    let mergedFile = folder.createFile(quoteAndContract);
    return mergedFile.getId();
  }

  //Regresa el ID del archivo PDF recien creado
  return tempFile.getId();
}

function convertListaEntregaToPdf() {
  var spreadsheet = SpreadsheetApp.getActive();
  var spreadsheetId = spreadsheet.getId()

  var pdfName = "Lista de Entrega del Pedido " + spreadsheet.getName();
  var parents = DriveApp.getFileById(spreadsheetId).getParents();
  var folder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();

  var sheetId = spreadsheet.getSheetByName('Lista Entrega').getSheetId();

  SpreadsheetApp.flush();

  var url = spreadsheet.getUrl();
  var exportUrl = url.replace(/\/edit.*$/, '')
    + '/export?exportFormat=pdf&format=pdf'
    + '&size=LETTER'
    + '&portrait=true'
    + '&fitw=true'
    + '&scale=4'
    + '&top_margin=0.5'
    + '&bottom_margin=0.5'
    + '&left_margin=0.5'
    + '&right_margin=0.5'
    + '&horizontal_alignment=CENTER'
    + '&vertical_alignment=TOP'
    + '&sheetnames=false'
    + '&printtitle=false'
    + '&pagenum=false'
    + '&gridlines=false'
    + '&fzr=FALSE'
    + '&printnotes=false'
    + '&gid=' + sheetId


  console.log(exportUrl);
  var options = {
    headers: {
      'Authorization': 'Bearer ' + ScriptApp.getOAuthToken()
    }
  }
  var response = UrlFetchApp.fetch(exportUrl, options);
  //To Trash borra archivos - no se requiere en este momento ya que se van agregando las revisiones
  //toTrash(pdfName);
  var blob = response.getBlob().setName(pdfName);
  var tempFile = folder.createFile(blob);
  console.log(tempFile.getId());
  //Regresa el ID del archivo PDF recien creado
  return tempFile.getId();
}

function test() {

  var TEST_EMAIL = 'esteban@asiarobotica.com'

  // Create a PDF containing all the tabs in the active spreadsheet, name it
  // after the spreadsheet, and email it
  convertSpreadsheetToPdf(TEST_EMAIL)

  // Create a PDF containing all the tabs in the spreadsheet specified, name it
  // after the spreadsheet, and email it
  convertSpreadsheetToPdf(TEST_EMAIL, '1r9INcnsyvSQmeduJWVYAvznOOYei9jeAjsy0acA3G1k')

  // Create a PDF just containing the tab 'Sheet2' in the active spreadsheet, specify a name, and email it
  convertSpreadsheetToPdf(TEST_EMAIL, null, 'Sheet2', 'PDF 3')
}

//No se necesita por lo pronto
function toTrash(files) {
  var files = DriveApp.getFolderById('1swoN4p5LaiDPMZix5NR6eIfbB9Ng6GWu').getFilesByName(files);
  if (files == null) {
    return
  }
  while (files.hasNext()) {
    files.next().setTrashed(true);
  }
}

function getCustomedDoc(doc, file, bladeFlag) {
  var ssActive = SpreadsheetApp.getActive();
  var ssActiveSheet = ssActive.getSheets()[0];

  var vendedorInfo = getVendedorInfoAPI(usuario); //Se busca el vendedor en la BD (api19) en lugar de la hoja obsoleta de vendedores
  var datos = cotizadorss.getRange('D4:D5').getValues();
  var contacto = datos[0][0];
  var empresa = datos[1][0];
  var nombreVendedor = vendedorInfo ? vendedorInfo.nombre_completo : '';
  var celVendedor = vendedorInfo ? vendedorInfo.telefono : '';
  var correoVendedor = banderas.getRange('B6').getValue();
  if (correoVendedor == 'erik.razo@asiarobotica.com' || correoVendedor == 'erik.razo@bladecsi.com') {
    nombreVendedor = 'Erik Razo';
    celVendedor = '333 783 6900';
  } else if (correoVendedor == 'anibal.adame@asiarobotica.com' || correoVendedor == 'anibal.adame@asiarobotica.com') {
    nombreVendedor = 'Anibal Adame Lopez';
  } else if (correoVendedor == 'blanca.escoto@asiarobotica.com' || correoVendedor == 'blanca.escoto@bladecsi.com') {
    nombreVendedor = 'Blanca Escoto Romo';
    celVendedor = '33 3783 7100';
  } else if (correoVendedor == 'nadia.ozuna@asiarobotica.com' || correoVendedor == 'nadia.ozuna@bladecsi.com') {
    nombreVendedor = 'Nadia Covarrubias Ozuna';
    celVendedor = '33 3783 2005';
  }

  var newPropComercial = file.makeCopy();
  var newPropId = newPropComercial.getId();
  var newParents = newPropComercial.getParents();
  if (newParents.hasNext()) {
    newParents.next().removeFile(newPropComercial);
  }

  var newPropDoc = DocumentApp.openById(newPropId);
  var body = newPropDoc.getBody();
  var footer = newPropDoc.getFooter();
  body.replaceText('<<fechaSimple>>', formatDate());
  body.replaceText('<<fechaFull>>', formatDate('full'));
  body.replaceText('<<Empresa>>', empresa);
  body.replaceText('<<Contacto>>', contacto);
  body.replaceText('<<Nombre_Vendedor>>', nombreVendedor);
  body.replaceText('<<Telefono_vendedor>>', celVendedor);



  if (footer) {
    footer.replaceText('<<Correo_vendedor>>', correoVendedor);
    footer.replaceText('<<fechaSimple>>', formatDate());
  }
  newPropDoc.saveAndClose();

  var folder = DriveApp.getFileById(ssActive.getId()).getParents().next();
  var blob = newPropComercial.getAs('application/pdf');

  return folder.createFile(blob);
}

function mergePDF(pdf1, pdf2, name) {
  var pdf1Base64 = Utilities.base64Encode(pdf1.getBlob().getBytes());
  var pdf2Base64 = Utilities.base64Encode(pdf2.getBlob().getBytes());

  //Se utiliza la API  https://www.convertapi.com/ para hacer el merge, únicamente se mandan llamar sus servicios

  var url = 'https://v2.convertapi.com/convert/pdf/to/merge?Secret=fbhe36nZehV9sGGY';
  var payload = "{\"Parameters\": [" +
    "{\"Name\": \"Files\"," +
    "\"FileValues\":[" +
    "{\"Name\": \"pdf1.pdf\"," +
    "\"Data\":\"" + pdf1Base64 + "\"}," +
    "{\"Name\": \"pdf2.pdf\"," +
    "\"Data\":\"" + pdf2Base64 + "\"}" +
    "]" +
    "}," +
    "{\"Name\":\"FileName\"," +
    "\"Value\":\"Test_AR\"" +
    "}" +
    "]" +
    "}"
  var options = {
    "method": "post",
    "headers": {
      "Content-type": "application/json",
    },
    "payload": payload
  };
  var jsonResponse = UrlFetchApp.fetch(url, options);
  var jsonObject = JSON.parse(jsonResponse.getContentText());
  var stringData = Utilities.base64Decode(jsonObject['Files'][0].FileData);
  var blob = Utilities.newBlob(stringData, 'application/pdf', name);

  return blob;
}

function getPropComercialId(nombreMaquina) {
  var ssEquipos = SpreadsheetApp.getActive().getSheetByName('Equipos');
  var tablaEquipos = ssEquipos.getDataRange().getValues();
  var colId = tablaEquipos[0].indexOf('IDPropComercial');
  var colBlade = tablaEquipos[0].indexOf('Blade');
  var bladeFlag = false;
  var rowEquipo;
  for (var i = 0; i < tablaEquipos.length; i++) {
    if (tablaEquipos[i][0] == nombreMaquina) {
      if (tablaEquipos[i][colBlade]) bladeFlag = true;
      return [tablaEquipos[i][colId], colBlade];
    }
  }
  throw new Error('La máquina seleccionada no esta registrada en la hoja de equipos, por lo tanto no se encontró el ID de la propuesta comercial')
}

function formatDate(format) {
  var date = new Date();

  if (format == 'full') {
    var dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    var meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return dias[Utilities.formatDate(date, 'GMT-6', 'u') - 1] + ', ' + date.getDate() + ' de ' + meses[date.getMonth()] + ' de ' + date.getFullYear();
  }
  else {
    return Utilities.formatDate(date, 'GMT-6', 'dd/MM/yy');
  }
}