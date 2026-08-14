/*
 * Notificación por WhatsApp (bot con Twilio) al vendedor cuando se genera el PDF
 * de la propuesta comercial / cotización.
 */

var WHATSAPP_API_BASE = 'https://desarrollotecnologicoar.com/api5';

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

  var destinatario = ui.alert(
    '¿A quién enviar el PDF?',
    'SÍ = Vendedor (mi teléfono)  |  NO = Cliente (ingresar teléfono)',
    ui.ButtonSet.YES_NO_CANCEL  // YES = Vendedor, NO = Cliente, CANCEL = cancelar
  );
  // YES_NO_CANCEL: YES → vendedor, NO → cliente, CANCEL → salir
  if (destinatario === ui.Button.CANCEL) {
    Logger.log('enviarWhatsAppPdfVendedor: selección cancelada');
    return;
  }

  var telefonoDestino;

  if (destinatario === ui.Button.YES) {
    Logger.log(correoVendedor);
    var vendedorInfo = getVendedorInfoAPI(correoVendedor);
    Logger.log(vendedorInfo);
    telefonoDestino = vendedorInfo ? vendedorInfo.telefono : null;
    if (!telefonoDestino) {
      Logger.log('enviarWhatsAppPdfVendedor: no se encontró teléfono para ' + correoVendedor);
      return;
    }
  } else {
    var telefonoClienteHoja = cotizadorss.getRange('D7').getValue().toString().replace(/\D/g, '');
    var prompt = ui.prompt(
      'Teléfono del cliente',
      'Ingresa el teléfono del cliente (10 dígitos):' + (telefonoClienteHoja ? '\nSugerido: ' + telefonoClienteHoja : ''),
      ui.ButtonSet.OK_CANCEL
    );
    if (prompt.getSelectedButton() !== ui.Button.OK) return;
    telefonoDestino = (prompt.getResponseText().toString().replace(/\D/g, '') || telefonoClienteHoja);
    if (!telefonoDestino) {
      Logger.log('enviarWhatsAppPdfVendedor: teléfono de cliente vacío');
      return;
    }
  }

  var nombreDestino = (destinatario === ui.Button.YES)
    ? (nombreVendedor || '')
    : (cotizadorss.getRange('D4').getValue() || '');

  try {
    driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); //Twilio necesita descargar el PDF sin auth
    var pdfUrl = 'https://drive.google.com/uc?export=download&id=' + driveFile.getId();

    var payload = {
      telefono: telefonoDestino.toString().replace(/\D/g, ''),
      nombre: nombreDestino,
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
