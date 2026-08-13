/*
  *@Title: Logistica.gs
  *@fileoverview: 
  *@version:
  *v1
  *history:
  *v1.0 - 03/12/2020
*/
function itinerarioSeguir(){
  var ui = SpreadsheetApp.getUi();
  cotizadorss.getRange("L30").setValue(false);
  buscarSedeTecnico.getRange('G6').setValue(false);
  cotizadorss.getRange('L26').setValue(false);
  var opcionCoche = false;
  var opcionAvion = false;
  var destAnt = cotizadorss.getRange("A28").getValue();
  console.log("DESTINO:", destAnt);
  
  if(cotizadorss.getRange("A29").getValue() !== "N/A"){
    cotizadorss.getRange("L30").setValue(false);
    var destAnt = destAnt.trim();
    var ultimoIndice = destAnt.lastIndexOf('.');
    var dest = destAnt.substring(0, ultimoIndice);
    
    console.log("Destino");
    Logger.log(dest.toString());
    
  
    
    var numFilas = buscarSedeTecnico.getRange("G2").getValue();
    var sedesDisponibles = buscarSedeTecnico.getRange(2, 5, numFilas, 2).getValues();
    var listaBusqueda = sedesDisponibles.map(function(fila){ return fila[0]});
    var listaBusquedaAbreviaturas = sedesDisponibles.map(function(fila){ return fila[1]});
    Logger.log(listaBusqueda);
    Logger.log(listaBusquedaAbreviaturas);
    var limInferior = (numFilas);
    var distanciasDestino = [];
    //Se obtiene las distancias desde cada sede de los tecnicos
    for(var i = 0; i < limInferior; i++){
      distanciasDestino.push(GOOGLEMAPS_DISTANCE_NUM(listaBusqueda[i].toString(), dest.toString(), "driving"));
    }
    Logger.log(distanciasDestino);
    //Parse string
    var distanciaInt = [];
    for(var i = 0; i < limInferior; i++){
      var comaIndiceA = distanciasDestino[i].indexOf(",");
      var subA = distanciasDestino[i].substring(0, comaIndiceA);
      var subA1 = distanciasDestino[i].substring(comaIndiceA+1, distanciasDestino[i].length);
      var concatA = subA + subA1;
      var concatInt = parseInt(concatA);
      distanciaInt.push(concatInt);
    }
    //Validaciones
    var sedeMasCercana = "N/A";
    for(var i = 0; i < limInferior; i++){
      //Por el momento no existe conflicto entre sedes y destinos cercanos
      if(distanciaInt[i] < 100){
        cotizadorss.getRange("O25").setValue(distanciaInt[i]);
        sedeMasCercana = listaBusquedaAbreviaturas[i];
      }
    }
    Logger.log(sedeMasCercana);
    if(sedeMasCercana === "N/A"){
      var sedesOpc = [];
      for(var i = 0; i < limInferior; i++){
        if(distanciaInt[i] < 600){
          sedesOpc[i] = listaBusqueda[i];
          cotizadorss.getRange("O25").setValue(distanciaInt[i]);
          opcionCoche = true;
        }else{
          sedesOpc[i] = "N/A"
          cotizadorss.getRange("O25").setValue("N/A");
        }
      }
      Logger.log(sedesOpc);
      
      if(opcionCoche === false){
        for(var i = 0; i < limInferior; i++){
          if(distanciaInt[i] > 600){
            sedesOpc[i] = listaBusqueda[i];
            cotizadorss.getRange("O25").setValue("N/A");
            opcionAvion = true;
          }else{
            sedesOpc[i] = "N/A"
          }
        }      
      }else{
        var valorAnt = 0;
        var valorDes = 0;
        var comparacionDistancias = false;
        for(var i = 0; i < limInferior; i++){
          if(sedesOpc[i] === listaBusqueda[i].toString() && (valorDes <= valorAnt || comparacionDistancias === false)){
            valorAnt = distanciaInt[i];
            comparacionDistancias = true;
            cotizadorss.getRange("O25").setValue(distanciaInt[i]);
            cotizadorss.getRange("N27").setValue("Tecnico de: " + listaBusquedaAbreviaturas[i].toString());
            console.log('Sede:', listaBusquedaAbreviaturas[i].toString());
            if(listaBusquedaAbreviaturas[i].toString() === 'MTY' && distanciaInt[i] < 101 && banderas.getRange('X3').getValue()){
              cotizadorss.getRange('M26').setValue(true);
            }else{
              cotizadorss.getRange('M26').setValue(false);
            }
          }
          if(! (i > limInferior - 2)){
            valorDes = distanciaInt[i+ +1];
            console.log(valorDes);
          }
        }
      }
      if(opcionAvion === true){
        cotizadorss.getRange('N26').setFontColor('#EA0E0E');
        ui.alert(
          'Necesita buscar vuelos al destino',
          ui.ButtonSet.OK);
        banderas.getRange('B28').setValue(true);
      }
      
    }else{
      cotizadorss.getRange("L30").setValue(true);
      var dist = cotizadorss.getRange('O25').getValue();
      cotizadorss.getRange("N27").setValue("Tecnico de: " + sedeMasCercana.toString());
      if((sedeMasCercana.toString() === 'MTY' && dist < 101 && banderas.getRange('X3').getValue())){
        cotizadorss.getRange('M26').setValue(true);
      }else if(!cotizadorss.getRange('M26').getValue()){
        cotizadorss.getRange('M26').setValue(false);
      }
    } 
    cotizadorss.getRange('L26').setValue(false);
  }else{
    cotizadorss.getRange('O28').setValue('N/A');
  }
  
}

function paquetexpressAPI() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetCotizador = ss.getSheetByName('Cotizador');
  var sheetPrecios = ss.getSheetByName('Precios'); 

  Logger.log("=== INICIO DE PROCESO DE COTIZACIÓN ===");

  if (sheetCotizador.getRange("K27").getValue() !== true) {
    ui.alert("⚠️ Por favor, activa la casilla K27 para proceder.");
    return;
  }

  var ciudadBruta = sheetCotizador.getRange("N26").getValue();
  if (!ciudadBruta) return;

  var valorTotalDeclarado = parseFloat(sheetCotizador.getRange("J25").getValue()) || 0;
  Logger.log("💰 Valor Declarado (Celda J25): $" + valorTotalDeclarado);
  
  var ciudadLimpia = ciudadBruta.toString().replace(/\./g, "").trim();
  Logger.log("📍 Ciudad Destino: " + ciudadLimpia);

  // 1. Obtención de CP Automático con Logs
  var zipCode = obtenerCPAutomatico(ciudadLimpia);

  if (!zipCode) {
    var respuestaManual = ui.prompt("📍 CP no encontrado", "Escribe el CP para '" + ciudadLimpia + "':", ui.ButtonSet.OK_CANCEL);
    if (respuestaManual.getSelectedButton() == ui.Button.OK) {
      zipCode = respuestaManual.getResponseText().trim();
      Logger.log("📍 CP ingresado manualmente: " + zipCode);
    } else { return; }
  } else {
    Logger.log("✅ CP Encontrado Automáticamente: " + zipCode);
  }

  // 2. Recopilación de Bultos con Logs de Medidas
  var lastRow = sheetPrecios.getLastRow();
  var datosBultos = sheetPrecios.getRange("B7:H" + lastRow).getValues();
  var listaShipments = [];

  Logger.log("--- Detalle de Bultos a Cotizar ---");
  for (var i = 0; i < datosBultos.length; i++) {
    var fila = datosBultos[i];
    var cant = parseInt(fila[1]); 
    if (cant > 0) {
      var bulto = {
        sequence: i,
        weight: parseFloat(fila[2]) || 1,
        longShip: parseFloat(fila[5]) || 1,
        widthShip: parseFloat(fila[4]) || 1,
        highShip: parseFloat(fila[3]) || 1,
        shpCode: "2",
        quantity: cant,
        srvcId: "", srvcRefId: ""
      };
      listaShipments.push(bulto);
     
      
      Logger.log("📦 Bulto [" + (i+1) + "]: Cantidad=" + cant + " | Peso=" + bulto.weight + "kg | Dim: " + bulto.longShip + "x" + bulto.widthShip + "x" + bulto.highShip + " cm");
    }
  }
  
  // 3. API Configuración
  const USER_API = ""; // RELLENAR
  const PASS_API = ""; // RELLENAR
  const TOKEN_API = "325746796331582000000";
  var url = "https://ctpw.paquetexpress.com.mx/WsQuotePaquetexpress/api/apiQuoter/v2/getQuotation?source=WEBPAGE";
  
  var payload = {
    header: {
      security: { user: USER_API, password: PASS_API, type: 2, token: TOKEN_API },
      device: { appName: "APPSCRIPT", type: "WEB", ip: "127.0.0.1", idDevice: "GS" },
      target: { module: "", version: "", service: "", uri: "", event: "" },
      output: "", language: "ES"
    },
    body: {
      request: {
        data: {
          clientAddrOrig: { colonyName: "La Duraznera", zipCode: "45580", branch: "", zone: "" },
          clientAddrDest: { colonyName: "CENTRO", zipCode: zipCode, branch: "", zone: "" },
          pymtMode: "PAID",
          billingType: "P",
          shipmentDetail: { shipments: listaShipments },
          otherServices: { 
            otherServices: [
              { id: "STD-T", description: "" },
              { id: "IV-PF", description: "INV", amt: valorTotalDeclarado.toString() },
              { id: "EAD-1", description: "" }
            ] 
          },
          quoteServices: ["ALL"],
          dateTime: Utilities.formatDate(new Date(), "America/Mexico_City", "yyyy-MM-dd HH:mm:ss")
        }
      }
    }
  };

  // 4. Envío y Respuesta con Logs
  try {
    var response = UrlFetchApp.fetch(url, {
      method: "post", contentType: "application/json",
      payload: JSON.stringify(payload), muteHttpExceptions: true
    });
    
    var resText = response.getContentText();
    Logger.log("📡 RESPUESTA CRUDA DE API: " + resText);
    
    var json = JSON.parse(resText);

    if (json.body && json.body.response && json.body.response.success) {
      var data = json.body.response.data.quotations[0];
      
      var montoSeguroCompleto = 0;
      if (data.otherServices && data.otherServices.otherServices) {
        var seguroObj = data.otherServices.otherServices.find(function(s) { return s.id === "IV-PF"; });
        if (seguroObj) {
          montoSeguroCompleto = (seguroObj.amt || 0) + (seguroObj.amtTax || 0);
        }
      }

      var montoFleteCompleto = data.amount.totalAmnt - montoSeguroCompleto + 1000;

      // Escribir en celdas
      sheetCotizador.getRange("H28").setValue(montoFleteCompleto);
      sheetCotizador.getRange("H29").setValue(montoSeguroCompleto);
      sheetCotizador.getRange("H28:H29").setNumberFormat('_($* #,##0.00_);_($* (#,##0.00);_($* "-"_);_(@_)');

      Logger.log("✅ ÉXITO: Flete=$" + montoFleteCompleto + " | Seguro=$" + montoSeguroCompleto);
      ui.alert("✅ Cotización Exitosa a CP:" + zipCode + "\n\nFlete: $" + montoFleteCompleto.toFixed(2) + "\nSeguro: $" + montoSeguroCompleto.toFixed(2));
    } else {
      var errorMsg = (json.body && json.body.response && json.body.response.messages) ? json.body.response.messages[0].description : "Desconocido";
      Logger.log("🚨 ERROR API: " + errorMsg);
      ui.alert("🚨 Error API: " + errorMsg);
    }
  } catch (e) {
    Logger.log("🚨 ERROR DE SISTEMA: " + e.toString());
    ui.alert("🚨 Error: " + e.toString());
  }
  Logger.log("=== FIN DE PROCESO ===");
}

function obtenerCPAutomatico(ciudad) {
  var geocoder = Maps.newGeocoder().setRegion('mx');
  var res = geocoder.geocode(ciudad + ", México");
  if (res.status === 'OK' && res.results.length > 0) {
    var lat = res.results[0].geometry.location.lat;
    var lng = res.results[0].geometry.location.lng;
    var reverseRes = geocoder.reverseGeocode(lat, lng);
    if (reverseRes.status === 'OK' && reverseRes.results.length > 0) {
      for (var i = 0; i < reverseRes.results.length; i++) {
        var components = reverseRes.results[i].address_components;
        for (var j = 0; j < components.length; j++) {
          if (components[j].types.indexOf('postal_code') !== -1) {
            return components[j].long_name;
          }
        }
      }
    }
  }
  return null;
}

/**
 * Función Maestra: Encuentra el CP de forma dinámica con Reverse Geocoding
 */
function obtenerCPAutomatico(ciudad) {
  var geocoder = Maps.newGeocoder().setRegion('mx');
  var res = geocoder.geocode(ciudad + ", México");
  
  if (res.status === 'OK' && res.results.length > 0) {
    var lat = res.results[0].geometry.location.lat;
    var lng = res.results[0].geometry.location.lng;
    var reverseRes = geocoder.reverseGeocode(lat, lng);
    
    if (reverseRes.status === 'OK' && reverseRes.results.length > 0) {
      for (var i = 0; i < reverseRes.results.length; i++) {
        var components = reverseRes.results[i].address_components;
        for (var j = 0; j < components.length; j++) {
          if (components[j].types.indexOf('postal_code') !== -1) {
            var cpFound = components[j].long_name;
            if (cpFound && cpFound.length === 5) return cpFound;
          }
        }
      }
    }
  }
  return null;
}



function flightAPI() {
  var ui = SpreadsheetApp.getUi();
  var destino = cotizadorss.getRange("N26").getValue();
  banderas.getRange('B28').setValue(false);
  var iataLugar = buscaIATA(destino);
  console.log("Destino solicitado: ", iataLugar);
  if(iataLugar === "N/A"){
    var buscarCapitalEstado = cotizadorss.getRange("A29").getValue();
    var iataCapital = buscaIATACapital(buscarCapitalEstado);
    console.log("Capital del estado: ", iataCapital);
    var iataCiudad = iataCapital;
    cotizadorss.getRange("L27").setValue(false);
    cotizadorss.getRange("L28").setValue(true);
    cotizadorss.getRange("L29").setValue(true);
    banderas.getRange('B28').setValue(false);
  }else{
    cotizadorss.getRange("L28").setValue(true);
    cotizadorss.getRange("L29").setValue(false);
    var iataCiudad = iataLugar;
  }
  var costoVuelo = iataCiudad
  Logger.log(costoVuelo);
  cotizadorss.getRange("O28").setValue(costoVuelo*1.3+850*2).setNumberFormat('$###,###.00'); //Se aumenta costo de vuelo en un 30% (para compensar aumentos) + $850MXN x trecho de maleta
  cotizadorss.getRange("N27").setValue("Tecnico de: GDL");
}

function buscaIATA(nombreCiudad){
  var buscarCiudad = SpreadsheetApp.openById('1tlPftL9B-x4xZ3zMCgrHENxTyMyewXOGSrBBKvstBjM').getSheetByName("vuelos x destino");
  var numRows = buscarCiudad.getLastRow();
  var numCol = buscarCiudad.getLastColumn();
  var valorBuscado = nombreCiudad;
  var ultimoIndice = valorBuscado.lastIndexOf('.');
  var espacioBlanco = valorBuscado.indexOf(" ");
  if(espacioBlanco == 0){
    var valorBuscadoA = valorBuscado.substring(1, ultimoIndice);
  }else{
    var valorBuscadoA = valorBuscado.substring(0, ultimoIndice);
  }
  console.log("DESTI:");
  Logger.log(valorBuscadoA);
  var tablaBusqueda = buscarCiudad.getRange(2,1, numRows-1, numCol).getValues();
  var listaBusqueda = tablaBusqueda.map(function(fila){ return fila[1]});
  var indice = listaBusqueda.indexOf(valorBuscadoA);
  if(indice < 0){
    return "N/A";
  }else{
    var costo = tablaBusqueda[indice][4];
    cotizadorss.getRange("O29").setValue(tablaBusqueda[indice][3]);
    return costo;
  }
}

function buscaIATACapital(nombreEstado){
  var buscarCiudad = SpreadsheetApp.openById('1tlPftL9B-x4xZ3zMCgrHENxTyMyewXOGSrBBKvstBjM').getSheetByName("vuelos x destino");
  var numRows = buscarCiudad.getLastRow();
  var numCol = buscarCiudad.getLastColumn();
  var valorBuscado = nombreEstado;
  console.log(valorBuscado);
  
  var ultimoIndice = valorBuscado.lastIndexOf('.');
  if(ultimoIndice < 0) ultimoIndice = valorBuscado.length;
  var espacioBlanco = valorBuscado.indexOf(" ");
  if(espacioBlanco == 0){
    var valorBuscadoA = valorBuscado.substring(1, ultimoIndice);
  }else{
    var valorBuscadoA = valorBuscado.substring(0, ultimoIndice);
  }
  Logger.log(valorBuscadoA);
  var tablaBusqueda = buscarCiudad.getRange(2,1, numRows-1, numCol).getValues();
  var listaBusqueda = tablaBusqueda.map(function(fila){ return fila[0]});
  var indice = listaBusqueda.indexOf(valorBuscadoA);
  if(indice < 0){
    return "N/A";
  }else{
    var costo = tablaBusqueda[indice][4];
    cotizadorss.getRange("O29").setValue(tablaBusqueda[indice][3]);
    return costo;
  }
}

const GOOGLEMAPS_DISTANCE_NUM = (origin, destination, mode) => {
  const { routes: [data] = [] } = Maps.newDirectionFinder()
    .setOrigin(origin)
    .setDestination(destination)
    .setMode(mode)
    .getDirections();

  if (!data) {
    throw new Error('No route found!');
  }

  const { legs: [{ distance: { text: distance } } = {}] = [] } = data;
  var distanciaKmString = distance.toString();
  var indiceKm = distanciaKmString.indexOf("km");
  var distanciaNum = distanciaKmString.substring(0, indiceKm-1);
  return distanciaNum;
};


function buscaEstado(valorBuscado){
  var ui = SpreadsheetApp.getUi();
  var buscarEstados = SpreadsheetApp.getActive().getSheetByName("Busca el estado");  //Hoja donde están las abreviaturas
  console.log(valorBuscado);
  var tablaBusqueda = buscarEstados.getRange('A2:B33').getValues();  //Se obtienen los arreglos de busqueda
  var listaBusqueda = tablaBusqueda.map(function(fila){ return fila[0]});  //El objeto de arreglos, se convierte a una lista de strings
  var indice = listaBusqueda.indexOf(valorBuscado);  //Se busca la coincidencia con el nombre del estado, se guarda la posicion de la fila
  if(indice >= 0){
    var estadoObtenido = tablaBusqueda[indice][1];  //Se escoge la casilla correspondiente
    Logger.log(estadoObtenido);
    cotizadorss.getRange("A29").setValue(estadoObtenido.toString());
  }else{
    cotizadorss.getRange("A29").setValue('N/A');
    ui.alert('Detino no encontrado, pruebe poniendo todo el domicilio del cliente', 
    'Si el destino se encuentra en el extranjero, pruebe ingresando: Extranjero.', ui.ButtonSet.OK);
  }
}

/**
 * Calculate the distance between two
 * locations on Google Maps.
 *
 * =GOOGLEMAPS_DISTANCE("NY 10005", "Hoboken NJ", "driving")
 *
 * @param {String} origin The address of starting point
 * @param {String} destination The address of destination
 * @param {String} mode The mode of travel (driving, walking, bicycling or transit)
 * @return {String} The distance in miles
 * @customFunction
 */
const GOOGLEMAPS_DISTANCE = (origin, destination, mode) => {
  const { routes: [data] = [] } = Maps.newDirectionFinder()
    .setOrigin(origin)
    .setDestination(destination)
    .setMode(mode)
    .getDirections();

  if (!data) {
    var ui = SpreadsheetApp.getUi();
    ui.alert(
          'No se puede llegar al destino via terrestre',
          ui.ButtonSet.OK);
    cotizadorss.getRange("A28").clearContent();
    cotizadorss.getRange("A29").clearContent();
    throw new Error('No route found!');
  }

  const { legs: [{ distance: { text: distance } } = {}] = [] } = data;
  return distance;
};

/**
 * Get the latitude and longitude of any
 * address on Google Maps.
 *
 * =GOOGLEMAPS_LATLONG("10 Hanover Square, NY")
 *
 * @param {String} address The address to lookup.
 * @return {String} The latitude and longitude of the address.
 * @customFunction
 */

/**geometry: 
   { location: { lat: 21.1250077, lng: -101.6859605 },
     bounds: { northeast: [Object], southwest: [Object] },
     viewport: { northeast: [Object], southwest: [Object] },
     location_type: 'APPROXIMATE' } */
const GOOGLEMAPS_LATLONG = (address="leon") => {
  console.log(Maps.newGeocoder().setRegion('mx').geocode(address));
  const { results: [data = null] = [] } = Maps.newGeocoder().setRegion('mx').geocode(address);
  if (data === null) {
    throw new Error('Address not found!');
  }
  console.log(data);
  console.log(data.formatted_address);
  const { geometry: { location: { lat, lng } } = {} } = data;
  const { geometry: { viewport: { northeast, southwest } } = {} } = data;
  console.log(northeast, southwest);
  var lati = ( northeast.lat + southwest.lat )/2;
  var longi = ( northeast.lng + southwest.lng )/2;
  console.log(lati, longi);
  console.log(`${lat}, ${lng}`);
  return `${lati}, ${longi}`;
};

/**
 * Use Reverse Geocoding to get the address of
 * a point location (latitude, longitude) on Google Maps.
 *
 * =GOOGLEMAPS_REVERSEGEOCODE(latitude, longitude)
 *
 * @param {String} latitude The latitude to lookup.
 * @param {String} longitude The longitude to lookup.
 * @return {String} The postal address of the point.
 * @customFunction
 */
const GOOGLEMAPS_REVERSEGEOCODE = (latitude, longitude) => {
  const { results: [data = {}] = [] } = Maps.newGeocoder().reverseGeocode(
    latitude,
    longitude
  );
  return data.formatted_address;
};

function latlngAdress(latitude = '21.1219138' , longitude = '-101.66601145'){
  console.log(latitude, longitude);
  var arrayDomicilio = new Array();
  try{
    const { results: [data = {}] = [] } = Maps.newGeocoder().setRegion('mx').reverseGeocode(
      latitude,
      longitude
    );
    var adress = data.formatted_address;
    var adress = adress.split(",");
    var adress = adress.slice(-3);
    console.log(adress);
    var a = adress[0].trim();
    var estado = adress[1];
    var estado = estado.trim();
    var ciudad = a.split(" ");
    if(ciudad[0] > 0 || ciudad[0].indexOf('+')>0){
      var ciudad = ciudad.slice(1, ciudad.length);
    }else{
      var ciudad = ciudad.slice(0, ciudad.length);
    }
    console.log("Ciudad :" , ciudad);
    var ssEdos = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Busca el estado');
    var abreviaturas = ssEdos.getRange('A2:A33').getValues();
    var abreviaturas = abreviaturas.map(function(fila){return fila[0]});
    var estadosList = ssEdos.getRange('B2:B33').getValues();
    var estadosList = estadosList.map(function(fila){return fila[0]});
    if(estado == 'State of Mexico'){
      var estado = 'Méx.';
    }else if(estado == 'Michoacán'){
      var estado = 'Mich.';
    }else if(estadosList.indexOf(estado)>=0){
      var estado = abreviaturas[estadosList.indexOf(estado)];
    }
    console.log("Estado :" , estado);
    var ciudad = ciudad.join(' ');
    var c = adress[2].trim();
    var datos = [ciudad, estado, c];
    console.log(datos);
    var arrayDomicilio = datos;
  }catch(err){
    console.log(err);
    var arrayDomicilio = ["", "", ""];
  }
  return arrayDomicilio;
  
}

/**
 * Use Reverse Geocoding to get the address of
 * a point location (latitude, longitude) on Google Maps.
 *
 * =GOOGLEMAPS_REVERSEGEOCODE(latitude, longitude)
 *
 * @param {String} latitude The latitude to lookup.
 * @param {String} longitude The longitude to lookup.
 * @return {String} The postal address of the point.
 * @customFunction
 */
const GOOGLEMAPS_GEOCODE = (latitude, longitude) => {
  const { results: [data = {}] = [] } = Maps.newGeocoder().reverseGeocode(
    latitude,
    longitude
  );
  var largo = parseInt(data.address_components.length);
  console.log(largo);
  if(largo > 7){
    return [data.address_components[6].long_name, data.address_components[5].long_name, data.address_components[3].short_name];
  }else if(largo <= 7 && largo > 5){
    return [data.address_components[largo-2].long_name, data.address_components[largo-3].long_name, data.address_components[largo-3].short_name];  
  }else{
    return [data.address_components[largo-1].long_name, data.address_components[largo-2].long_name, data.address_components[largo-3].short_name];
  }
};