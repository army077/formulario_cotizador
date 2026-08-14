function doGet(e) {
  try {
    const p = e.parameter;
    const cotizacionId = String(p.cotizacion_id || "").trim();
    if (!cotizacionId) throw new Error("Falta cotizacion_id");

    const result = generarCotizacion({
      cotizacionId,
      folio: p.folio,
      cliente: {
        nombre: p.nombre,
        empresa: p.empresa,
        correo: p.correo,
        telefono: p.telefono,
        tipoTelefono: p.tipoTelefono,
        situacionFiscal: p.situacionFiscal,
      },
      equipo: {
        modelo: p.modelo,
      },
      vendedor: {
        folderId: p.folderId,
        correoAsia: p.correoVendedorAsia,
        correoBlade: p.correoVendedorBlade,
        nombre: p.nombreVendedor,
        telefono: p.telefonoVendedor
      },
      crm: {
        url: p.crmUrl,
        dataCrmId: p.dataCrmId,
        dataCrmUsername: p.dataCrmUsername,
      },
    });

    // Notificar a Florencia si el prospecto pertenece a otro vendedor
    if (p.notificarFlorencia === 'true') {
      try {
        var fecha = Utilities.formatDate(new Date(), 'GMT-6', 'dd/MM/yyyy HH:mm');
        var cuerpo =
          'Se generó una cotización para un prospecto asignado a otro vendedor.\n\n' +
          '── PROSPECTO ──────────────────────────────\n' +
          'Nombre:    ' + p.nombre + '\n' +
          'Correo:    ' + (p.correo || '(sin correo)') + '\n' +
          'Teléfono:  ' + (p.telefono || '(sin teléfono)') + '\n' +
          'Propietario en DataCRM: ' + (p.propietarioId || '(desconocido)') + '\n' +
          'Link en DataCRM: ' + (p.crmUrl || '(sin link)') + '\n\n' +
          '── COTIZACIÓN ─────────────────────────────\n' +
          'Folio:     ' + p.folio + '\n' +
          'Fecha:     ' + fecha + '\n' +
          'Vendedor:  ' + p.nombreVendedor + ' (' + p.correoVendedorAsia + ')\n' +
          'Link hoja: ' + result.url;
        GmailApp.sendEmail(
          'florencia.machado@asiarobotica.com',
          'Cotización generada a un lead de otro vendedor – Folio ' + p.folio,
          cuerpo
        );
      } catch (emailErr) {
        console.error('Error enviando correo a Florencia:', emailErr);
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, result }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function generarCotizacion(payload) {

  const MACHOTE_ID = '163jOac4rMFnKJdcex-XJD1G6mq3dTp24KUTIXg-38j8';

  const folder = DriveApp.getFolderById(payload.vendedor.folderId);

  const title = `${payload.folio} ${payload.cliente.nombre} ${payload.equipo.modelo}`;

  const newQuote = DriveApp
    .getFileById(MACHOTE_ID)
    .makeCopy(title, folder);

  const ss = SpreadsheetApp.openById(newQuote.getId());

  const hojaCot = ss.getSheetByName('Cotizador');
  const banderas = ss.getSheetByName('Banderas');
  const pedido = ss.getSheetByName('Pedido');
  const buscaEdo = ss.getSheetByName('Busca el estado');

  // ===== FOLIO Y FECHA =====
  hojaCot.getRange('C12').setValue(payload.cotizacionId);
  hojaCot.getRange('A47').setValue(payload.folio);
  hojaCot.getRange('D45').setValue(new Date());

  // ===== CLIENTE =====
  hojaCot.getRange('D4').setValue(payload.cliente.nombre);
  hojaCot.getRange('D5').setValue(payload.cliente.empresa);
  hojaCot.getRange('D6').setValue(payload.cliente.correo);

  if (payload.cliente.tipoTelefono === "Celular") {
    hojaCot.getRange('D7').setValue(`Celular: ${payload.cliente.telefono}`);
    banderas.getRange('B11').setValue(true);
  } else {
    hojaCot.getRange('D7').setValue(`Tel: ${payload.cliente.telefono}`);
  }

  banderas.getRange('B10').setValue(payload.cliente.telefono);
  banderas.getRange('B12').setValue("");

  // ===== SITUACIÓN FISCAL =====
  if (
    payload.cliente.situacionFiscal === 'Persona Física (contacto)' ||
    payload.cliente.situacionFiscal === 'Persona Física (diferente contacto)'
  ) {
    hojaCot.getRange('F5').setValue(true);
  }

  // ===== MODELO =====
  hojaCot.getRange('A9').setValue(payload.equipo.modelo);
  banderas.getRange('B3').setValue(true);

  // ===== VENDEDOR =====
  banderas.getRange('B5:D5').setValues([[
    payload.vendedor.correoAsia,
    payload.vendedor.nombre,
    payload.vendedor.telefono
  ]]);

  banderas.getRange('C6:D6').setValues([[
    payload.vendedor.correoAsia,
    payload.vendedor.correoBlade
  ]]);

  pedido.getRange('E4').setValue(payload.vendedor.nombre);

  // ===== CRM =====
  if (payload.crm.url) {
    hojaCot.getRange('Q3')
      .setFormula(`=HYPERLINK("${payload.crm.url}", "DataCRM")`);
  }

  banderas.getRange('Y2').setValue(payload.crm.dataCrmId || "");
  banderas.getRange('Y3').setValue(payload.crm.dataCrmUsername || "");

  // ===== VALIDACIONES =====
  const validaEquipo = SpreadsheetApp
    .newDataValidation()
    .requireTextContains(payload.equipo.modelo)
    .build();

  hojaCot.getRange('A9').setDataValidation(validaEquipo);

  // ===== ESTADO Y REVISION =====
  hojaCot.getRange('A49').setValue(0);
  hojaCot.getRange('A45').setValue('Nueva');

  // ===== COSTO X KM =====
  buscaEdo.getRange('J6').setValue(getCostoXKm());

  // ===== FORMATO FINAL =====
  hojaCot.getRange('E4').setFontColor("blue");
  hojaCot.getRange('F4').setValue(true);

  setProtecEditors(newQuote.getId());

  return {
    sheetId: newQuote.getId(),
    url: newQuote.getUrl(),
    folio: payload.folio,
    cotizacion_id: payload.cotizacionId
  };
}

function getCostoXKm() {
  var ss = SpreadsheetApp.openById('14a6nfQ9DigCYSWAOvCbOqzdvP7MID2Mtb4Zmf8efI8E');
  var hoja = ss.getSheetByName('Costo x Km');
  var costoXKm = hoja.getRange('L2').getValue();
  var costoXKmFix = costoXKm.toFixed(2);
  return costoXKmFix;
}

function setProtecEditors(sheet2ID) {
  var sheetsCOPY = SpreadsheetApp.openById(sheet2ID).getSheets();
  var ssPermisos = SpreadsheetApp.openById(sheet2ID).getSheetByName('Permisos protecciones');
  var permisos = ssPermisos.getDataRange().getValues();

  for (var j = 0; j < sheetsCOPY.length; j++) {
    var tempSheet = sheetsCOPY[j];
    var protectionsRange = tempSheet.getProtections(SpreadsheetApp.ProtectionType.RANGE);
    var protectionsSheet = tempSheet.getProtections(SpreadsheetApp.ProtectionType.SHEET);
    var protections = protectionsRange.concat(protectionsSheet);
    for (var i = 0; i < protections.length; i++) {
      var p = protections[i];
      var descripcion = p.getDescription();
      var editores = [];
      for (var k = 1; k < permisos.length; k++) {
        var regExp = new RegExp(permisos[k][0].toLowerCase(), 'g');
        if (descripcion.toLowerCase().match(regExp) || permisos[k][0] == 'Desarrollador' || permisos[k][0] == "Cobranza") {
          editores.push(permisos[k][1])
        }
      }
      if (editores.length > 0) {
        p.removeEditors(p.getEditors());
        p.addEditors(editores);
      }
    }
  }
}

function testGenerarCotizacion() {
  const payload = {
    folio: 640,
    cliente: {
      nombre: "Andrea Godoy",
      empresa: "Empresa SA de CV",
      correo: "correo@gmail.com",
      telefono: "+523326637643",
      tipoTelefono: "Celular",
      situacionFiscal: "Persona Física (contacto)",
    },
    equipo: {
      modelo: "ShopPro",
    },
    vendedor: {
      folderId: "1QRm_itNq9IIjjdKgcF1F49CTF7_yoBuj",
      correoAsia: "armando.delarosa@asiarobotica.com",
      correoBlade: "armando.delarosa@bladecsi.com",
      nombre: "Armando de la Rosa Garcia",
    },
    crm: {
      url: "https://datacrm.com/prospecto/2341234820349802",
      dataCrmId: "19x28",
      dataCrmUsername: "Armando",
    },
  };

  const result = generarCotizacion(payload);
  Logger.log(result);
}
