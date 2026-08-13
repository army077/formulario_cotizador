var UPNIFY_API_BASE = 'https://desarrollotecnologicoar.com/api19/upnify';

function getTkUsuarioUpnify() {
  var tkUsuario = banderas.getRange('Y3').getValue();
  Logger.log('tkUsuario: ' + tkUsuario);
  return tkUsuario ? tkUsuario.toString().trim() : '';
}

function postJson_(url, payload) {
  var options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  var response = UrlFetchApp.fetch(url, options);
  var code = response.getResponseCode();
  var text = response.getContentText();

  Logger.log('POST ' + url);
  Logger.log('Code: ' + code);
  Logger.log('Body: ' + text);

  var json;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error('Respuesta no JSON: ' + text);
  }

  if (code < 200 || code >= 300 || !json.ok) {
    throw new Error(json.error || text);
  }

  return json;
}

function sendSeguimientoTextoAPI(tkProspecto, texto) {
  var ui = SpreadsheetApp.getUi();

  try {
    var tkUsuario = getTkUsuarioUpnify();

    if (!tkUsuario) {
      ui.alert('No se encontró tkUsuario en la celda Y3');
      return null;
    }

    var payload = {
      tkProspecto: tkProspecto,
      tkUsuario: tkUsuario,
      seguimiento: texto
    };

    var res = postJson_(UPNIFY_API_BASE + '/seguimiento', payload);
    Logger.log(res);
    ui.alert('Upnify API: seguimiento agregado correctamente');
    return res;
  } catch (err) {
    Logger.log('sendSeguimientoTextoAPI error: ' + err);
    ui.alert('Upnify API: ' + err.message);
    return null;
  }
}

function sendSeguimientoLinkCotizacionAPI(tkProspecto, sheetId) {
  try {
    var tkUsuario = getTkUsuarioUpnify();

    if (!tkUsuario) {
      Logger.log('No se encontró tkUsuario en Y3');
      return null;
    }

    var file = DriveApp.getFileById(sheetId);
    var nombreFile = file.getName();
    var link = file.getUrl();

    var htmlTemplate = '<p>Link ' + nombreFile + ': <a href="' + link + '" target="_blank">' + link + '</a></p>';

    var payload = {
      tkProspecto: tkProspecto,
      tkUsuario: tkUsuario,
      seguimiento: htmlTemplate
    };

    var res = postJson_(UPNIFY_API_BASE + '/seguimiento', payload);
    Logger.log(res);
    return res;
  } catch (err) {
    Logger.log('sendSeguimientoLinkCotizacionAPI error: ' + err);
    return null;
  }
}

function sendSeguimientoLinkPDFAPI(tkProspecto, fileID) {
  try {
    var tkUsuario = getTkUsuarioUpnify();

    if (!tkUsuario) {
      Logger.log('No se encontró tkUsuario en Y3');
      return null;
    }

    var file = DriveApp.getFileById(fileID);
    var nombreFile = file.getName();
    var link = file.getUrl();

    var htmlTemplate = '<p>Link ' + nombreFile + ': <a href="' + link + '" target="_blank">' + link + '</a></p>';

    var payload = {
      tkProspecto: tkProspecto,
      tkUsuario: tkUsuario,
      seguimiento: htmlTemplate
    };

    var res = postJson_(UPNIFY_API_BASE + '/seguimiento', payload);
    Logger.log(res);
    return res;
  } catch (err) {
    Logger.log('sendSeguimientoLinkPDFAPI error: ' + err);
    return null;
  }
}