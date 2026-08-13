function reEnviarBoletin() {
  var ui = SpreadsheetApp.getUi();
  var status = cotizadorss.getRange('A45').getValue();
  if (!(status == 'BoletinEnviado' || status == 'FirmaPedido')) {
    ui.alert('ERROR', 'El status necesita ser BoletinEnviado ó FirmaPedido, gracias', ui.ButtonSet.OK);
    return;
  }
  var flagBoletin = banderas.getRange('B21').getValue();
  var enviadoPreviamente = false;
  if (flagBoletin) {
    var answer = ui.alert('Atención', 'El boletín ya había sido enviado, ¿Deseas enviarlo nuevamente?', ui.ButtonSet.YES_NO);
    if (answer == 'YES') {

      // -----------------------------------------------------------------
      //SE PUSO PARA LA API posgresql
      var idBoletines = banderas.getRange("U2").getValue();
      var sumarIdBoletines = idBoletines + 1;
      var poneridBoletines = banderas.getRange("U2").setValue(sumarIdBoletines);
      // -----------------------------------------------------------------

      enviadoPreviamente = true;
      var motivo = ui.prompt(
        'Agregue el motivo de la nueva revisión: ',
        ui.ButtonSet.OK_CANCEL);
      var respMotivo = motivo.getResponseText();
      let statusAnticipoDos = 0;
      if (banderas.getRange('K2').getValue()) {
        statusAnticipoDos = 'Liberar';
      } else {
        let tipoMonedaDos = cotizadorss.getRange('O3').getValue();
        statusAnticipoDos = comprobarAnticipo(tipoMonedaDos);
      }
      Logger.log("Estatus del Anticipo: " + statusAnticipoDos);
      switch (statusAnticipoDos) {
        case 'Arrendadora': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo y el pago es a través de una arrendadora, por favor solicite la autorización para liberar el pedido', ui.ButtonSet.OK);
          break;
        case 'Liberar': enviarBoletinDos(enviadoPreviamente, respMotivo);
          banderas.getRange('B21').setValue(true);
          cotizadorss.getRange('A45').setValue('BoletinEnviado');

          // Registrar nueva revisión en la base de datos
          try {
            var fol       = cotizadorss.getRange('A47').getValue();
            var userEmail = banderas.getRange('B6').getValue();
            UrlFetchApp.fetch(
              'https://desarrollotecnologicoar.com/api19/boletin-revisiones/' + fol + '/revisar',
              {
                method: 'POST',
                contentType: 'application/json',
                payload: JSON.stringify({
                  status: 'Emitido',
                  comentario: respMotivo,
                  usuario_email: userEmail
                }),
                muteHttpExceptions: true
              }
            );
          } catch (e) {
            Logger.log('Error actualizando revisión en DB: ' + e);
          }

          ui.alert('Envío exitoso', 'El boletín fue enviado exitosamente', ui.ButtonSet.OK);
          break;
        case 'Prohibido': return ui.alert('Error', 'El monto total de Pagos no supera la cantidad de anticipo mínimo', ui.ButtonSet.OK_CANCEL);
      }
    }
  } else {
    ui.alert('Atención', 'El boletín no se ha enviado aún', ui.ButtonSet.YES_NO);
  }
}

function enviarBoletinDos(enviadoPreviamente, respMotivo) {
  //ENCONTRAR EL PDF PEDIDO A PARTIR DEL NUMERO DE PEDIDO EN LA HOJA DE BASE DE DATOS
  cotizadorss.getRange('A45').setValue('BoletinEnviado');
  formulaCC();
  var activeSS = SpreadsheetApp.getActiveSpreadsheet();
  var numPedido = parseInt(activeSS.getName());

  var inicialesVendedor = compartirss.getRange('F2').getValue(); //Obtiene las iniciales de vendedor
  
  var data = obtenerInformacionCotizacion(numPedido);
  var pedidoId = data["url_ultimo_pedido"];
  
  Logger.log("Pedido ID: " + pedidoId);
  var pdfPedidoBlob = DriveApp.getFileById(pedidoId).getAs('application/pdf');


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
    Logger.log("Folder Uno: " + folderURL);
  }
  if (folder == undefined) {
    let folderToCopy = DriveApp.getFileById(activeSSID).getParents().next();
    let folderToCopyId = folderToCopy.getId();
    let folderId = copyFolderTo(folderToCopyId, folderPedidos.getId(), name); //Se mueven todos los archivos y folders de un lugar a otro
    folderToCopy.createShortcut(folderId); //Se crea un acceso directo al folder donde se movieron las cosas
    folder = DriveApp.getFolderById(folderId);
    folderURL = folder.getUrl();
    Logger.log("Folder Dos: " + folderURL);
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
  var fol = cotizadorss.getRange('A47').getValue();
  var correosBoletin = [];

  for (var i = 1; i < dataBanderas.length; i++) {
    if (dataBanderas[i][colCorreosBoletin] != '') {
      correosBoletin.push(dataBanderas[i][colCorreosBoletin]);
    }
  }

  Logger.log("Correos: " + correosBoletin);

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
                <div style="word-spacing:normal;background-color:#000000">
                    <div style="background-color:#000000">
                        <div style="background:#000000;background-color:#000000;margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="background:#000000;background-color:#000000;width:100%">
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
                        <div style="background:#000000;background-color:#000000;margin:0px auto;max-width:600px">
                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"
                                style="background:#000000;background-color:#000000;width:100%">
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
                                                                            style="background-color:transparent;color:#ffffff;font-family:Arial;font-size:18px">
                                                                            <b>Se re-envía el boletín para una nueva revisión</b></span>
                                                                    </p>
                                                                    <p
                                                                        style="text-align:center;margin:10px 0;margin-top:10px;margin-bottom:10px">
                                                                        <span
                                                                            style="background-color:transparent;color:#ffffff;font-family:Arial;font-size:18px">
                                                                            Motivo de la nueva revisión: ${respMotivo}</span>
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
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center">
                                            <div class="m_-1772531720489621380mj-column-per-100"
                                                style="font-size:0px;text-align:left;direction:ltr;display:inline-block;vertical-align:top;width:100%">
                                                <table border="0" cellpadding="0" cellspacing="0" role="presentation"
                                                    style="vertical-align:top" width="100%">
                                                    <tbody>
                                                        <tr>
                                                            <td align="left"
                                                                style="font-size:0px;padding:10px 25px;padding-top:0px;padding-bottom:0px;word-break:break-word">
                                                                <div
                                                                    style="font-family:Arial,sans-serif;font-size:19px;letter-spacing:normal;line-height:1;text-align:left;color:#000000">
                                                                    <p style="margin:10px 0;margin-top:10px"><span
                                                                            style="color:#ffffff;font-family:Arial;font-size:19px">El
                                                                            cliente facturará a nombre de: ${cliente}</span></p>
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
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center">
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
                                                                                style="border:none;border-radius:20px;background:#414141"
                                                                                valign="middle"><a
                                                                                    href="${folderURL}"
                                                                                    style="display:inline-block;background:#414141;color:#ffffff;font-family:Arial,sans-serif;font-size:13px;font-weight:normal;line-height:120%;margin:0;text-decoration:none;text-transform:none;padding:10px 25px 10px 25px;border-radius:20px"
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
                                                                                style="border:none;border-radius:20px;background:#414141"
                                                                                valign="middle"><a
                                                                                    href="${urlEdicion}"
                                                                                    style="display:inline-block;background:#414141;color:#ffffff;font-family:Arial,sans-serif;font-size:13px;font-weight:normal;line-height:120%;margin:0;text-decoration:none;text-transform:none;padding:10px 25px 10px 25px;border-radius:20px"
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
                                        <td style="direction:ltr;font-size:0px;padding:20px 0;text-align:center">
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
                                                                        <li style="margin:10px 0; padding: 0.5rem ">Mariana/Esmeralda: Elaboración de factura
                                                                        </li>
                                                                        <li style="margin:10px 0; padding: 0.5rem">Luis/Rosy/Rubén: El modelo del equipo es un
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

  Logger.log("Correo vendedor: " + mailReplyTo);

  var options = {
    attachments: pdfPedidoBlob,
    cc: correosBoletin.join(','),
    from: mailReplyTo,
    htmlBody: mailBody,
    replyTo: mailReplyTo,
  }

  GmailApp.sendEmail(mailReplyTo, "R1 del Boletín - Pedido: #" + fol, '', options);

  
  cotizadorss.getRange('A45').setValue('BoletinEnviado');


}

