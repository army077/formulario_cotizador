function getTkProspecto() {
  var urlProspecto = cotizadorss.getRange('Q3').getRichTextValue().getLinkUrl();
  Logger.log("URL del Prospecto: " + urlProspecto);
  if(urlProspecto !== null){
    var parse = urlProspecto.split('/');
    Logger.log(parse);
    var tokenData = parse[parse.length - 1];
    var params = tokenData.indexOf('?');
    if(params > -1){
      tokenData = tokenData.substring(0, params);
    }
    Logger.log(tokenData);
    return tokenData;
  }else{
    return "";
  }
}

function getTokens() {
  var tkSesion = banderas.getRange('Y2').getValue();
  var tkUsuario = banderas.getRange('Y3').getValue();
  Logger.log("Tk: " + tkSesion);
  if(tkSesion !== "" && tkUsuario !== ""){
    return [tkSesion, tkUsuario];
  }else{
    return "";
  }
}

function sendSeguimientoLinkCotizacion(tkSesion, tkUsuario, tkFase, tokenPospecto, sheetId) {
  // Make a POST request with form data.
  var ui = SpreadsheetApp.getUi();
  var url = `https://api.salesup.com/v4/prospectos/${tokenPospecto}/seguimientos`;
  Logger.log(url);
  var file = DriveApp.getFileById(sheetId);
  var nombreFile = file.getName();
  var link = file.getUrl();
  var htmlTemplate = `
    <p>Link ${nombreFile}: ${link}</p>
  `;
  Logger.log(link);
  var formData = {
    'tkFase': tkFase,
    'tkUsuario': tkUsuario,
    'seguimiento': htmlTemplate
  };
  var options = {
    'method' : 'post',
    'headers' : {token: tkSesion},
    'payload' : formData
  };
  try{
    var response = UrlFetchApp.fetch(url, options);
    var content = JSON.parse(response.getContentText());
    Logger.log(content);
    // ui.alert(`Sales Up API: ${content[0].msg}`);
  }catch(err){
    console.log(err.message);
  }
}

function sendSeguimientoLinkPDF(tkSesion, tkUsuario, tkFase, tokenPospecto, fileID) {
  // Make a POST request with form data.
  console.log(tkSesion, tkUsuario, tkFase, tokenPospecto, fileID);
  var ui = SpreadsheetApp.getUi();
  var url = `https://api.salesup.com/v4/prospectos/${tokenPospecto}/seguimientos`;
  Logger.log(url);
  var file = DriveApp.getFileById(fileID);
  var nombreFile = file.getName();
  var link = file.getUrl();
  Logger.log(link);
  var htmlTemplate = `
    <p>Link ${nombreFile}: ${link}</p>
  `;
  var formData = {
    'tkFase': tkFase,
    'tkUsuario': tkUsuario,
    'seguimiento': htmlTemplate
  };
  var options = {
    'method' : 'post',
    'headers' : {token: tkSesion},
    'payload' : formData
  };
  try{
    var response = UrlFetchApp.fetch(url, options);
    var content = JSON.parse(response.getContentText());
    Logger.log(content);
    // ui.alert(`Sales Up API: ${content[0].msg}`);
  }catch(err){
    console.log(err.message);
  }
}

function sendSeguimiento(tkSesion, tkUsuario, tkFase, tokenPospecto, texto) {
  // Make a POST request with form data.
  var ui = SpreadsheetApp.getUi();
  var url = `https://api.salesup.com/v4/prospectos/${tokenPospecto}/seguimientos`;
  Logger.log(url);
  var formData = {
    'tkFase': tkFase.toString(),
    'tkUsuario': tkUsuario.toString(),
    'seguimiento': texto.toString()
  };
  Logger.log("Form Data: " + formData);
  var options = {
    'method' : 'post',
    'headers' : {token: tkSesion},
    'payload' : formData
  };
  try{
    var response = UrlFetchApp.fetch(url, options);
    var content = JSON.parse(response.getContentText());
    Logger.log(content);
    ui.alert(`Sales Up API: ${content[0].msg}`);
  }catch(err){
    ui.alert(`Sales Up API: ${err.message}`);
  }
}

function sendArchivoSalesUp(tkSesion, tkUsuario, tokenPospecto, fileID) {
  var ui = SpreadsheetApp.getUi();
  var urlSalesUp = `https://api.salesup.com/v4/prospectos/${tokenPospecto}/archivos`;
  Logger.log(urlSalesUp);
  var file = DriveApp.getFileById(fileID);
  var pdfType = file.getAs('application/pdf').getContentType();
  var data = file.getAs('application/pdf').getBytes();
  var pdfName = file.getAs('application/pdf').getName();
  var resume = Utilities.newBlob(data, pdfType, pdfName);
  var formData = {
    'tkUsuario': tkUsuario.toString(),
    "cotizacion":resume,
    "tipoArchivo":1,
    "resume": resume,
  }
  var options = {
    'method' : 'post',
    'headers' : {token: tkSesion},
    'payload' : formData
  };
  try{
    var response = UrlFetchApp.fetch(urlSalesUp, options);
    var content = JSON.parse(response.getContentText());
    Logger.log(content);
    ui.alert(`Sales Up API: ${content[0].msg}`);
  }catch(err){
    var texto = err.toString();
    ui.alert(`Sales Up API: ${texto.substring(0, 45)}`);
  }
  
}


function getToken(){
  var url = 'https://api.salesup.com/login';
  var correo = banderas.getRange('C6').getValue();
  var contrasenia = banderas.getRange('Y4').getValue();
  var formData = {
    'usuario': correo,
    'contrasenia': contrasenia
  };
  var options = {
    'method' : 'post',
    'payload' : formData
  };
  var response = UrlFetchApp.fetch(url, options);
  var content = JSON.parse(response.getContentText());
  var tkSesion = content[0].tkSesion;
  return tkSesion;
}

function salesUpSesion() {
  var usuario = banderas.getRange('C6').getValue();
  var accessTokens = getTokens();
  var tkSesion;
  if(usuario === "andrea.godoy@asiarobotica.com"){
    tkSesion = getToken();//seguimiento por correo y contraseña
  }else {
    tkSesion = accessTokens[0];//seguimiento por token 
  }

  Logger.log(tkSesion);
  var url1 = 'https://api.salesup.com/catalogos/fases';
  try{
    var response1 = UrlFetchApp.fetch(url1, {
      'metod': 'GET',
      'headers': {
        'token': tkSesion 
      },
      'form': {
        'entidad':0
      }
    });
    var content1 = JSON.parse(response1.getContentText());
    Logger.log(content1);
    var tokenFase =  content1[1].tkFase;
    Logger.log(tokenFase);
    //tkSesion, tkUsuario, tkFase
    return [tkSesion, accessTokens[1], tokenFase];
  }catch(err){
    console.log(err);
    return "";
  } 
}

function crearPendiente(){
  var ui = SpreadsheetApp.getUi();
  var tkSesion = loginSalesUp();
  var tokenPospecto = getTkProspecto();
  if(tokenPospecto !== ""){
    var url = `https://api.salesup.com/sistema/micuenta/pendientes`;
    var respPendiente = ui.alert('Agregar Pendiente', '¿Desea agregar pendiente en Sales Up?', ui.ButtonSet.YES_NO);
    var contenidoPendiente = "";
    if(respPendiente == ui.Button.YES){
      var result = ui.prompt(
        'Agregue el texto para el recordatorio',
        ui.ButtonSet.OK_CANCEL);
      var button = result.getSelectedButton();
      if (button == ui.Button.CANCEL) {
        if (confirma == ui.Button.CANCEL) {
          ui.alert('NO se generó pendiente');
        }
      } else if (button == ui.Button.OK) {
        // User clicked "OK".
        var resultA = ui.prompt(
          'Agregue la fecha del recordatorio', 'yyyy-mm-dd hh:mm',
          ui.ButtonSet.OK_CANCEL);
        contenidoPendiente = result.getResponseText();
        confirma = ui.alert('Confirmación','EL TEXTO ES: \r\n' + contenidoPendiente, ui.ButtonSet.OK_CANCEL);
        fechaPendiente = resultA.getResponseText() + ":00.000";
        confirmaA = ui.alert('Confirmación','LA FECHA ES: \r\n' + fechaPendiente, ui.ButtonSet.OK_CANCEL);
        if (confirma == ui.Button.CANCEL || confirmaA == ui.Button.CANCEL) {
          ui.alert('NO se generó pendiente');
        }else{
          Logger.log("Datos Pendiente: " + contenidoPendiente + ", " + fechaPendiente);
          var formData = {
            'idTipoPendiente': "1",
            'asunto': contenidoPendiente.toString(),
            'fechaInicio': fechaPendiente.toString(),
            'tkProspecto': tokenPospecto.toString()
          };
          var options = {
            'method' : 'POST',
            'headers' : {token: tkSesion},
            'payload' : formData
          };
          try{
            var response = UrlFetchApp.fetch(url, options);
            var content = JSON.parse(response.getContentText());
            Logger.log(content);
            ui.alert(`Sales Up API: ${content[0].msg}`);
          }catch(err){
            var texto = err.toString();
            Logger.log(texto);
            ui.alert(`Sales Up API: ${texto.substring(0, 45)}`);
          }
        }
      }
    }
    
  }  
}

function loginSalesUp(){
  var url = 'https://api.salesup.com/login';
  var correo = banderas.getRange('B5').getValue();
  var contrasenia = 'P0d3r050';
  var formData = {
    'usuario': correo,
    'contrasenia': contrasenia
  };
  var options = {
    'method' : 'post',
    'payload' : formData
  };
  try{
    var response = UrlFetchApp.fetch(url, options);
    var content = JSON.parse(response.getContentText());
    var tkSesion = content[0].tkSesion;
    Logger.log("Tk Sesion: " + tkSesion);
    return tkSesion.toString();
  }catch(err){
    var texto = err.toString();
    Logger.log("Login Sales Up: " + texto);
  }
}
