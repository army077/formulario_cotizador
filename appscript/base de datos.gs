function obtenerInformacionCotizacion(folio) {
  try {
    const url = "https://desarrollotecnologicoar.com/api19/cotizaciones/" + folio;

    const options = {
      method: "get",
      contentType: "application/json; charset=utf-8",
      muteHttpExceptions: true
    };

    const res = UrlFetchApp.fetch(url, options);
    const status = res.getResponseCode();
    const body = res.getContentText();

    Logger.log("Status: " + status);
    Logger.log("Response: " + body);

    if (status >= 200 && status < 300) {
      return JSON.parse(body);
    } else {
      Logger.log("Error actualizando cotización");
      return null;
    }

  } catch (e) {
    Logger.log("apiActualizarCotizacion falló: " + e);
    return null;
  }
}

function apiActualizarCotizacion(folio, payload) {
  try {
    const url = "https://desarrollotecnologicoar.com/api19/cotizaciones/" + folio;

    const options = {
      method: "put",
      contentType: "application/json; charset=utf-8",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    const res = UrlFetchApp.fetch(url, options);
    const status = res.getResponseCode();
    const body = res.getContentText();

    Logger.log("Status: " + status);
    Logger.log("Response: " + body);

    if (status >= 200 && status < 300) {
      return JSON.parse(body);
    } else {
      Logger.log("Error actualizando cotización");
      return null;
    }

  } catch (e) {
    Logger.log("apiActualizarCotizacion falló: " + e);
    return null;
  }
}

function agregarAccesorio(folio, codigo, descripcion, cantidad, precio, descuento, nomenclatura) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-items/${folio}/items`;

  const payload = {
    tipo: "ACCESORIO",
    codigo: codigo,
    descripcion: descripcion,
    cantidad: cantidad,
    precio_unitario: precio,
    descuento: descuento,
    nomenclatura: nomenclatura
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) {
    const data = JSON.parse(res.getContentText());
    return data.id; // ← ESTE ID se guarda en columna C
  }

  Logger.log(res.getContentText());
  return null;
}

function apiActualizarItemMaquina(folio, itemId, payload) {
  try {
    const url = `https://desarrollotecnologicoar.com/api19/cotizacion-items/${folio}/items/${itemId}`;
    const options = {
      method: "put",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    const res = UrlFetchApp.fetch(url, options);
    Logger.log("update item maquina : " + res.getContentText());
    return JSON.parse(res.getContentText());
  } catch (e) {
    Logger.log("API actualizar item maquina falló: " + e);
    return null;
  }
}

function apiActualizarItemCotizacion(folio, itemId, payload) {
  try {
    const url = `https://desarrollotecnologicoar.com/api19/cotizacion-items/${folio}/items/${itemId}`;
    const options = {
      method: "put",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    const res = UrlFetchApp.fetch(url, options);
    Logger.log("update item cotizacion : " + res.getContentText());
    return JSON.parse(res.getContentText());
  } catch (e) {
    Logger.log("API actualizar item cotizacion falló: " + e);
    return null;
  }
}

function desactivarAccesorio(cotizacionId, itemId) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-items/${cotizacionId}/items/${itemId}/desactivar`;

  UrlFetchApp.fetch(url, {
    method: "patch",
    muteHttpExceptions: true
  });
}

function reemplazarAccesorio(folio, parentItemId, codigo, descripcion, cantidad, precio, descuento, nomenclatura) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-items/${folio}/items`;

  const payload = {
    tipo: "ACCESORIO",
    codigo: codigo,
    descripcion: descripcion,
    cantidad: cantidad,
    precio_unitario: precio,
    descuento: descuento,
    parent_item_id: parentItemId,
    nomenclatura: nomenclatura
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) {
    const data = JSON.parse(res.getContentText());
    return data.id; // ← ESTE ID se guarda en columna C
  }

  Logger.log(res.getContentText());
  return null;
}

function registrarHistorialCotizacion(folio, status, comentario, usuarioEmail) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-historial/${folio}/historial`;

  const payload = {
    status: status,
    comentario: comentario || "",
    usuario_email: usuarioEmail
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  Logger.log("Historial status: " + res.getResponseCode());
  Logger.log(res.getContentText());
}

function registrarArchivoCotizacion(folio, nombre, urlPdf, driveId) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-archivos/${folio}/archivos`;

  const payload = {
    tipo: "PDF",
    nombre: nombre,
    url: urlPdf,
    drive_id: driveId
  };

  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  Logger.log("Archivo PDF: " + res.getResponseCode());
  Logger.log(res.getContentText());
}

//Compartir
function enviarVentaCompartidaAPI(folio, vendedorCodigo, vendedorEmail, porcentaje) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-compartida/${folio}/compartir`;

  const payload = {
    vendedor_codigo: vendedorCodigo,
    vendedor_email: vendedorEmail,
    porcentaje_compartido: porcentaje
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('POST compartido falló: ' + body);
  }

  return JSON.parse(body); // ← aquí puedes sacar id_sql si lo necesitas
}

function actualizarPorcentajeAPI(folio, vendedorCodigo, porcentaje) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-compartida/${folio}/compartidos/${vendedorCodigo}`;

  const payload = {
    porcentaje_compartido: porcentaje
  };

  const options = {
    method: 'put',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('PUT porcentaje falló: ' + body);
  }

  return JSON.parse(body);
}

function eliminarVentaCompartidaAPI(folio, vendedorCodigo) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-compartida/${folio}/compartidos/${vendedorCodigo}`;

  const options = {
    method: 'delete',
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('DELETE compartido falló: ' + body);
  }

  return true;
}

function eliminarVentaCompartidaPorIdAPI(idSql) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-compartida/id/${idSql}`;

  const options = {
    method: 'delete',
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('DELETE por id falló: ' + body);
  }

  return JSON.parse(body); // { ok: true, id }
}

function obtenerCompartidosAPI(folio) {
  const url = `https://desarrollotecnologicoar.com/api19/cotizacion-compartida/${folio}/compartidos`;

  const options = {
    method: 'get',
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('GET compartidos falló: ' + body);
  }

  return JSON.parse(body);
}

function generarBoletin(folio, vendedorEmail) {
  const url = `https://desarrollotecnologicoar.com/api19/boletin-revisiones/${folio}`;

  const payload = {
    usuario_email: vendedorEmail,
    comentario: "Emisión inicial del boletín",
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('POST compartido falló: ' + body);
  }

  return JSON.parse(body); // ← aquí puedes sacar id_sql si lo necesitas
}

function generarR1Boletin(folio, vendedorEmail) {
  const url = `https://desarrollotecnologicoar.com/api19/boletin-revisiones/${folio}/revisar`;

  const payload = {
    "status": "Revisión",
    "comentario": "Revisión del pedido",
    "usuario_email": vendedorEmail
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const body = res.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error('POST compartido falló: ' + body);
  }

  return JSON.parse(body); // ← aquí puedes sacar id_sql si lo necesitas
}

/**
 * plazoTextoAFecha
 * Convierte un texto de plazo de entrega a una fecha DATE concreta.
 *
 * Ejemplos de entrada:
 *   "De 08 a 12 semanas"  → toma el máximo (12) → fechaBase + 12*7 días
 *   "De 10 a 14 semanas"  → toma el máximo (14)
 *   "De 07 a  09 semanas" → toma el máximo (9)
 *   "2 Semanas"           → toma el único número (2)
 *   null / ""             → null
 *
 * @param {string} textoPlazo - Texto del campo "T. max Entrega" del BUSCARV
 * @param {Date}   fechaBase  - Fecha de emisión del pedido (fecha en que se firma)
 * @returns {Date|null}
 */
function plazoTextoAFecha(textoPlazo, fechaBase) {
  if (!textoPlazo || !fechaBase) return null;

  // Extraer todos los números del texto
  const numeros = textoPlazo.match(/\d+/g);
  if (!numeros || numeros.length === 0) return null;

  // Tomar el número MÁS GRANDE (para "De 08 a 12" → 12; para "2 Semanas" → 2)
  const semanasMax = Math.max(...numeros.map(Number));

  const fecha = new Date(fechaBase);
  fecha.setDate(fecha.getDate() + semanasMax * 7);

  return fecha;
}


// ─────────────────────────────────────────────────────────────────────────────
// Uso dentro de la función que genera / actualiza el pedido en AppScript:
// ─────────────────────────────────────────────────────────────────────────────

function guardarDeadlineEnAPI(folio) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hCotizador = ss.getSheetByName("Cotizador");   // ajusta el nombre si difiere
  const hPedido   = ss.getSheetByName("Pedido");

  // 1. Obtener el texto del plazo desde la fórmula BUSCARV existente
  //    =BUSCARV(Cotizador!A9, Equipos!A:U, 21, FALSO())
  //    Aquí lo leemos directamente desde el valor de la celda que ya tiene esa fórmula
  const textoPlazo = hCotizador.getRange("D36").getValue(); // ej: "De 08 a 12 semanas"

  // 2. Fecha base = fecha de emisión del pedido (hoy, o la celda donde la tienes)
  const fechaBase = new Date(); // o: hCotizador.getRange("TU_CELDA_FECHA").getValue();

  // 3. Forma de pago — valor del dropdown en la hoja Pedido
  //    Opciones: "Contado", "Financiamiento", "Arrendadora", "Por Definir"
  const formaPago = hPedido.getRange("B37").getValue(); // ej: celda C37

  // 4. Calcular el deadline
  const deadline = plazoTextoAFecha(textoPlazo, fechaBase);
  if (!deadline) {
    Logger.log("No se pudo calcular deadline para folio " + folio);
    return;
  }

  // 5. Formatear como YYYY-MM-DD para la API
  const yyyy = deadline.getFullYear();
  const mm   = String(deadline.getMonth() + 1).padStart(2, "0");
  const dd   = String(deadline.getDate()).padStart(2, "0");
  const fechaStr = `${yyyy}-${mm}-${dd}`;

  // 6. Enviar al API
  const BASE_URL = "https://desarrollotecnologicoar.com/api19";
  const url      = `${BASE_URL}/cotizaciones/${folio}`;

  const resp = UrlFetchApp.fetch(url, {
    method:             "PUT",
    contentType:        "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify({
      fecha_entrega_comprometida: fechaStr,
      forma_pago:                 formaPago || null
      // Puedes incluir aquí cualquier otro campo que ya estés enviando normalmente
    })
  });

  if (resp.getResponseCode() !== 200) {
    Logger.log("Error guardando deadline: " + resp.getContentText());
  } else {
    Logger.log("Deadline: " + fechaStr + " | Forma pago: " + formaPago + " → folio " + folio);
  }
}






