function buscaVideo(equipo){
  var videoBuscado = equipo;
  var lastCol = equiposss.getLastColumn();
  var lastRow = equiposss.getLastRow();
  var tablaBusqueda = equiposss.getRange(2, 1, lastRow - 1, 37).getValues();  //Se obtienen los arreglos de busqueda
  var listaBusqueda = tablaBusqueda.map(function(fila){ return fila[0]});  //El objeto de arreglos, se convierte a una lista de strings
  Logger.log(listaBusqueda);
  var indice = listaBusqueda.indexOf(videoBuscado);  //Se busca la coincidencia con el nombre del estado, se guarda la posicion de la fila
  Logger.log(indice);
  if(indice >= 0){
    var videoObtenido = [];
    for(var col = 34; col <= 36; col++){  // Recordar que el array empieza en 0, así que 34 = AI
    if(tablaBusqueda[indice][col] !== ""){
        videoObtenido.push(tablaBusqueda[indice][col]);
      }
    }
    
    Logger.log(videoObtenido);
    var contenido = "";
    if(videoObtenido.length > 0){
      var contenido = "\n\nVideos de la maquina: \n\n";
      for(var i = 0; i < videoObtenido.length; i++){
        contenido += "Video " + parseInt(i + +1) + ": " + videoObtenido[i] + "\n\n";
      }
      return contenido;
    }else{
      return contenido;
    }
  }else{
    return "";
  }
}

function destinoExtranjero(){
  cotizadorss.getRange('A28').clearContent();
  var lr = buscarSedeTecnico.getLastRow();
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(buscarSedeTecnico.getRange(38,1,lr - 37,1).getValues());
  cotizadorss.getRange('A28').setDataValidation(rule);
  cotizadorss.getRange('L26').setValue(true);
  cotizadorss.getRange('L28').setValue(true);
  cotizadorss.getRange('O25').setValue('N/A');
}

function buscarDestinoExtranjero(destinoExt){
  Logger.log(destinoExt);
  var lr = buscarSedeTecnico.getLastRow();
  var tablaBusqueda = buscarSedeTecnico.getRange(38, 1, lr - 37, 7).getValues();
  var lista = tablaBusqueda.map(function(fila){ return fila[0]});
  var costosVueloDesti = tablaBusqueda.map(function(fila){ return fila[1]});
  var distanciaDesti = tablaBusqueda.map(function(fila){ return fila[2]});
  var mensajeSeleccionado = tablaBusqueda.map(function(fila){ return fila[4]});
  var distanciaIndicada = tablaBusqueda.map(function(fila){ return fila[5]});
  var paisIndicado = tablaBusqueda.map(function(fila){ return fila[6]});
  var indice = lista.indexOf(destinoExt);
  if(indice > -1){
    var costoVuelo = costosVueloDesti[indice];
    var distancia = distanciaDesti[indice];
    var mensaje = mensajeSeleccionado[indice];
    var distanciaIndi = distanciaIndicada[indice];
    var paisIndi = paisIndicado[indice];
  }
  else{
    var costoVuelo = 0;
    var distancia = 0;
    var mensaje = " ";
    var distanciaIndi = 0;
    var paisIndi = " ";
  }
  return [costoVuelo, distancia, mensaje, distanciaIndi, paisIndi];
}

function NUMERO_A_LETRAS(monto, moneda) {
  if (monto === "" || monto === null || monto === undefined) return "";

  moneda = (moneda || "MXN").toString().toUpperCase().trim();

  const numero = Number(monto);
  if (isNaN(numero)) return "MONTO INVÁLIDO";

  const enteros = Math.floor(numero);
  const centavos = Math.round((numero - enteros) * 100);

  const textoEnteros = convertirNumero(enteros);

  let nombreMoneda = "PESOS";
  let sufijo = "M.N.";

  if (moneda === "USD") {
    nombreMoneda = "DÓLARES";
    sufijo = "USD";
  }

  return (
    textoEnteros +
    " " +
    nombreMoneda +
    " " +
    String(centavos).padStart(2, "0") +
    "/100 " +
    sufijo
  ).toUpperCase();
}

function convertirNumero(num) {
  if (num === 0) return "CERO";
  if (num < 0) return "MENOS " + convertirNumero(Math.abs(num));

  let resultado = "";

  const millones = Math.floor(num / 1000000);
  const miles = Math.floor((num % 1000000) / 1000);
  const cientos = num % 1000;

  if (millones > 0) {
    if (millones === 1) {
      resultado += "UN MILLÓN";
    } else {
      resultado += convertirCentenas(millones) + " MILLONES";
    }
  }

  if (miles > 0) {
    if (resultado !== "") resultado += " ";
    if (miles === 1) {
      resultado += "MIL";
    } else {
      resultado += convertirCentenas(miles) + " MIL";
    }
  }

  if (cientos > 0) {
    if (resultado !== "") resultado += " ";
    resultado += convertirCentenas(cientos);
  }

  return resultado.trim();
}

function convertirCentenas(num) {
  const unidades = [
    "", "UNO", "DOS", "TRES", "CUATRO", "CINCO",
    "SEIS", "SIETE", "OCHO", "NUEVE"
  ];

  const especiales = [
    "DIEZ", "ONCE", "DOCE", "TRECE", "CATORCE",
    "QUINCE", "DIECISÉIS", "DIECISIETE", "DIECIOCHO", "DIECINUEVE"
  ];

  const decenas = [
    "", "", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA",
    "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"
  ];

  const centenas = [
    "", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS",
    "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"
  ];

  if (num === 100) return "CIEN";

  let texto = "";
  const c = Math.floor(num / 100);
  const d = Math.floor((num % 100) / 10);
  const u = num % 10;
  const du = num % 100;

  if (c > 0) texto += centenas[c];

  if (du > 0) {
    if (texto !== "") texto += " ";

    if (du < 10) {
      texto += unidades[u];
    } else if (du >= 10 && du < 20) {
      texto += especiales[du - 10];
    } else if (du >= 20 && du < 30) {
      if (du === 20) {
        texto += "VEINTE";
      } else {
        const veintiMap = {
          21: "VEINTIUNO",
          22: "VEINTIDÓS",
          23: "VEINTITRÉS",
          24: "VEINTICUATRO",
          25: "VEINTICINCO",
          26: "VEINTISÉIS",
          27: "VEINTISIETE",
          28: "VEINTIOCHO",
          29: "VEINTINUEVE"
        };
        texto += veintiMap[du];
      }
    } else {
      texto += decenas[d];
      if (u > 0) texto += " Y " + unidades[u];
    }
  }

  return ajustarUnos(texto.trim());
}

function ajustarUnos(texto) {
  return texto
    .replace(/\bUNO MILLONES\b/g, "UN MILLONES")
    .replace(/\bUNO MIL\b/g, "UN MIL")
    .replace(/\bUNO\b/g, "UN");
}
