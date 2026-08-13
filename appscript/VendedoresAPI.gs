/*
 * Consulta de datos de vendedor (nombre, teléfono, correo) contra la base de datos
 * del api19 (tabla vendedores_folios), en reemplazo de la hoja obsoleta de búsqueda
 * de vendedores.
 */

var VENDEDORES_FOLIOS_API_URL = 'https://desarrollotecnologicoar.com/api19/vendedores-folios';

/**
 * Obtiene el registro completo de un vendedor por su correo, consultando el
 * listado de vendedores_folios y filtrando por vendedor_email.
 * @param {String} correoVendedor
 * @return {Object|null} Registro del vendedor (vendedor_codigo, vendedor_email,
 *                        nombre_completo, telefono, region, folder_id, etc.) o null.
 */
function getVendedorInfoAPI(correoVendedor) {
  if (!correoVendedor) return null;

  try {
    var options = {
      method: 'get',
      muteHttpExceptions: true
    };
    var response = UrlFetchApp.fetch(VENDEDORES_FOLIOS_API_URL, options);
    var code = response.getResponseCode();

    if (code < 200 || code >= 300) {
      Logger.log('getVendedorInfoAPI: error ' + code + ' - ' + response.getContentText());
      return null;
    }

    var vendedores = JSON.parse(response.getContentText());
    var correoNormalizado = correoVendedor.toString().trim().toLowerCase();

    var vendedor = vendedores.filter(function (v) {
      return (v.vendedor_email || '').toString().trim().toLowerCase() === correoNormalizado;
    })[0];

    return vendedor || null;
  } catch (err) {
    Logger.log('getVendedorInfoAPI error: ' + err);
    return null;
  }
}

/**
 * Obtiene la lista de vendedores activos (campo "activo" = true).
 * @return {Array<Object>} Arreglo de registros de vendedores_folios, [] si falla.
 */
function getVendedoresActivosAPI() {
  try {
    var options = {
      method: 'get',
      muteHttpExceptions: true
    };
    var response = UrlFetchApp.fetch(VENDEDORES_FOLIOS_API_URL, options);
    var code = response.getResponseCode();

    if (code < 200 || code >= 300) {
      Logger.log('getVendedoresActivosAPI: error ' + code + ' - ' + response.getContentText());
      return [];
    }

    var vendedores = JSON.parse(response.getContentText());
    return vendedores.filter(function (v) { return v.activo; });
  } catch (err) {
    Logger.log('getVendedoresActivosAPI error: ' + err);
    return [];
  }
}

/**
 * Obtiene el registro completo de un vendedor por su vendedor_codigo.
 * @param {String} codigoVendedor
 * @return {Object|null}
 */
function getVendedorInfoPorCodigoAPI(codigoVendedor) {
  if (!codigoVendedor) return null;

  try {
    var url = VENDEDORES_FOLIOS_API_URL + '/' + encodeURIComponent(codigoVendedor);
    var options = {
      method: 'get',
      muteHttpExceptions: true
    };
    var response = UrlFetchApp.fetch(url, options);
    var code = response.getResponseCode();

    if (code < 200 || code >= 300) {
      Logger.log('getVendedorInfoPorCodigoAPI: error ' + code + ' - ' + response.getContentText());
      return null;
    }

    return JSON.parse(response.getContentText());
  } catch (err) {
    Logger.log('getVendedorInfoPorCodigoAPI error: ' + err);
    return null;
  }
}
