/*
 * Notificación por WhatsApp (bot con Twilio) al vendedor cuando se genera el PDF
 * de la propuesta comercial / cotización.
 */

var WHATSAPP_API_BASE = 'https://desarrollotecnologicoar.com/api5';

// Nota de seguimiento capturada en Create PDF.gs para personalizar el mensaje de WhatsApp (máx. 80 chars)
var _notaWhatsApp = '';

/**
 * Envía por WhatsApp el link del PDF recién generado al vendedor.
 * El teléfono se busca en la BD (api19, tabla vendedores_folios) a partir del correo del vendedor.
 * No lanza errores hacia arriba: un fallo aquí no debe detener la generación/envío del PDF.
 * @param {String} correoVendedor Correo del vendedor que está cotizando (usado para buscar su teléfono)
 * @param {String} nombreVendedor
 * @param {GoogleAppsScript.Drive.File} driveFile Archivo del PDF final ya guardado en Drive
 * @param {String|Number} folio
 */
function enviarWhatsAppPdfVendedor(correoVendedor, nombreVendedor, driveFile, folio) {
  if (!correoVendedor || !driveFile) return;

  var ui = SpreadsheetApp.getUi();
  var respuesta = ui.alert('Enviar WhatsApp', '¿Deseas recibir por WhatsApp el PDF de esta cotización?', ui.ButtonSet.YES_NO);
  if (respuesta !== ui.Button.YES) {
    Logger.log('enviarWhatsAppPdfVendedor: envío cancelado por el usuario');
    return;
  }

  var vendedorInfo = getVendedorInfoAPI(correoVendedor);
  var telefonoDestino = vendedorInfo ? vendedorInfo.telefono : null;
  if (!telefonoDestino) {
    Logger.log('enviarWhatsAppPdfVendedor: no se encontró teléfono para ' + correoVendedor);
    return;
  }

  var nombreCliente = cotizadorss.getRange('D4').getValue() || '';
  var nota = _notaWhatsApp || '';

  try {
    driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); //Twilio necesita descargar el PDF sin auth
    var pdfUrl = 'https://drive.google.com/uc?export=download&id=' + driveFile.getId();

    var payload = {
      telefono: telefonoDestino.toString().replace(/\D/g, ''),
      nombre: nombreCliente + ', ' + (nota || 'tu cotización con folio ' + folio + ' ya está lista.'),
      folio: folio || '',
      pdfUrl: pdfUrl
    };

    var options = {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    var res = UrlFetchApp.fetch(WHATSAPP_API_BASE + '/enviar_pdf_cotizacion', options);
    Logger.log('WhatsApp PDF vendedor: ' + res.getResponseCode() + ' - ' + res.getContentText());
  } catch (err) {
    Logger.log('enviarWhatsAppPdfVendedor error: ' + err);
  }
}
