function finishPedido() {
  let folderPedidoId = getFolderOnServer();
  generarContrato(folderPedidoId);
}

function generarContrato(folderPedidoId) {
  let CONTRATO_ID = '1BGCg9jH2iXZTRCGXhC-vHCp7d-6JoexE7Y5vOXZk22U';
  let ui = SpreadsheetApp.getUi();
  if (comprobarUsuario()) {
    try {
      let folderPedido = DriveApp.getFolderById(folderPedidoId);
      let newContractFile = DriveApp.getFileById(CONTRATO_ID).makeCopy(folderPedido).setName('Contrato compraventa ' + ss.getName());
      let newContractDoc = DocumentApp.openById(newContractFile.getId());
      let tables = getPaymentTables();
      getTagsReady();
      let tags = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tags').getDataRange().getValues();
      let data = {
        tags: tags,
        tablaResumen: tables.tablaResumen,
        tablaFinanciamiento: tables.tablaFinanciamiento
      }
      substituteDataDoc(newContractDoc, data, false);
    } catch (e) {
      ui.alert(e);
      console.error(e);
    }
  } else {
    ui.alert('Error', 'No tiene permiso para generar el contrato, por favor pida al área de gerencia o cobranza que le asistan', ui.ButtonSet.OK);
  }
}

function generarPreContrato() {
  let PRECONTRATO_ID = '1Bn-a1JLGHAsO0VmvLMNH3XjVH65IRCmlkW7mY8l_83o';
  let folder = DriveApp.getFileById(ss.getId()).getParents().next();
  let newPreContractFile = DriveApp.getFileById(PRECONTRATO_ID).makeCopy(folder).setName(ss.getName() + ' Pre contrato');
  let newPreContractDoc = DocumentApp.openById(newPreContractFile.getId());
  getTagsReady();
  let tags = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tags').getDataRange().getValues();
  let data = { tags: tags }
  substituteDataDoc(newPreContractDoc, data);
  let contractPDFBlob = newPreContractFile.getAs('application/pdf');
  let preContractPDFFile = folder.createFile(contractPDFBlob);
  folder.removeFile(newPreContractFile);

  return [preContractPDFFile, folder];
}

function findCorrectFolderOnServer(razonSocial) {
  let ABC = '1YqCnLBB9It-qZ1MqLMB7FqjmpNaMx9L5';
  let DEF = '1MD2Px20ddpUz8KRQJz0dT5ryTuuWoHW4';
  let GHI = '1EbjnYvEcXgnUkm38ls_onaeqcvTQUScU';
  let JKL = '1z4VVNqydo2d9jicbFoHmZncJ18dNAgcF';
  let MNO = '1XdVYIWA86u1ZLO5th4Siv1XrEsxGKiE8';
  let PQR = '14tfWOM3zAo1AMiAjixVZbUcDQNdoQ994';
  let STUV = '1tYgFJtGoPvsuWv_xbAjSWaFxdl5yDok0';
  let WXYZ = '1s8IFMJMMMhFf8tmMtUQuR3J1i-AZXnoX';
  let numeros = '1S2GjWu2mE41rPRjO2vAXmxLIYqrlic1g';

  if (razonSocial === undefined || typeof razonSocial !== 'string') {
    throw new Error('Razon social ingresada no tiene formato correcto');
  }
  let inicialCode = razonSocial.toLowerCase().trim().charCodeAt(0);
  let folder = '';
  if (inicialCode >= 97 && inicialCode < 100) {
    folder = ABC;
  } else if (inicialCode >= 100 && inicialCode < 103) {
    folder = DEF;
  } else if (inicialCode >= 103 && inicialCode < 106) {
    folder = GHI;
  } else if (inicialCode >= 106 && inicialCode < 109) {
    folder = JKL;
  } else if (inicialCode >= 109 && inicialCode < 112) {
    folder = MNO;
  } else if (inicialCode >= 112 && inicialCode < 115) {
    folder = PQR;
  } else if (inicialCode >= 115 && inicialCode < 119) {
    folder = STUV;
  } else if (inicialCode >= 119 && inicialCode < 123) {
    folder = WXYZ;
  } else {
    folder = numeros;
  }

  return folder;
}

function createFolderOnServer() {
  let razonSocial = pedidoss.getRange('B10').getValue();
  let folderServidorId = findCorrectFolderOnServer(razonSocial);
  let serverFolder = DriveApp.getFolderById(folderServidorId);
  let folderCliente = serverFolder.createFolder(razonSocial.toUpperCase());
  banderas.getRange('B26:C26').setValues([[true, folderCliente.getId()]]);
  return folderCliente.getId();
}

function getFolderOnServer() {
  let folderOnServer = banderas.getRange('B26').getValue();
  if (!folderOnServer) { //Creará la carpeta en el server si no la encuentra
    let folderPedidosConsolidados = DriveApp.getFolderById('1omxr4vRhqkQEr-PGDkpYSXwvFWh5zxqp');
    let parentFolders = DriveApp.getFileById(ss.getId()).getParents();
    while (parentFolders.hasNext()) {
      let parentFolder = parentFolders.next();
      let parentFolderName = parentFolder.getName();
      let existsOnConsolidados = folderPedidosConsolidados.getFoldersByName(parentFolderName);
      if (existsOnConsolidados.hasNext()) {
        let folderPedido = existsOnConsolidados.next();
        let folderClienteId = createFolderOnServer();
        let folderPedidoEnServerId = copyFolderTo(folderPedido.getId(), folderClienteId, 'PEDIDO');
        folderPedido.createShortcut(ss.getId()); //Se deja un acceso directo al archivo en caso de que se consulte desde pedidos consolidados
        return folderPedidoEnServerId;
      }
    }
    throw new Error('No se encontró el folder del pedido');
  } else {
    let folderOnServerId = banderas.getRange('C26').getValue();
    return folderOnServerId
  }
}

// function substituteDataDoc(doc, data, precontract=true){
//   let body = doc.getBody();
//   data.tags.forEach((dataRow)=>{           
//                 body.replaceText(dataRow[0], dataRow[1])               
//               });
//   if(!precontract){
//     insertTable2Doc(data.tablaResumen, doc, "<<tablaResumen>>");
//     if(data.tablaFinanciamiento !== ''){
//       insertTable2Doc(data.tablaFinanciamiento, doc, "<<tablaFinanciamiento>>");
//     }else{
//       body.replaceText("<<tablaFinanciamiento>>",'');
//     }
//   }
//   doc.saveAndClose(); 
// }

// function substituteDataDoc(doc, data, precontract = true) {
//   let body = doc.getBody();

//   // Tags que deben ser redondeados a enteros sin decimales
//   const tagsForRounding = ['<<monto1>>', '<<monto2>>', '<<monto3>>', '<<monto4>>', '<<precioMaquina>>', '<<costoAlmacenaje>>', '<<valorRetencion>>'];

//   // Tags cuyas filas deben eliminarse si el valor es 'N/A'
//   const tagsToDeleteIfNA = ['<<monto2>>', '<<monto3>>', '<<monto4>>'];

//   const tagToValueMap = new Map();

//   // 1. PROCESAR Y PREPARAR DATOS (Redondeo)
//   data.tags.forEach(dataRow => {
//     const tag = dataRow[0];
//     let value = dataRow[1];

//     // Redondear solo si el tag es monetario, no es 'N/A', y se puede convertir a número
//     if (tagsForRounding.includes(tag) && value !== 'N/A' && !isNaN(parseFloat(value))) {

//       // Caso especial para <<valorRetencion>>
//       if (tag === '<<valorRetencion>>') {
//         value = Math.round(parseFloat(value)).toString();

//         const finalFormattedValue = formatNumberWithCommas(value) + '%';

//         dataRow[1] = finalFormattedValue;
//       } else {
//         // Resto de tags normales
//         value = Math.round(parseFloat(value)).toString();

//         const finalFormattedValue = formatNumberWithCommas(value);

//         dataRow[1] = finalFormattedValue;
//       }
//     }

//     // Almacenar en un mapa para la lógica de eliminación condicional
//     tagToValueMap.set(tag, value);
//   });

//   // 2. LÓGICA DE ELIMINACIÓN CONDICIONAL DE FILAS (Más robusta)
//   tagsToDeleteIfNA.forEach(tagToDelete => {
//     const tagValue = tagToValueMap.get(tagToDelete);

//     // Si el valor es "N/A" (insensible a mayúsculas/minúsculas), intentar eliminar la fila
//     if (tagValue && tagValue.toUpperCase() === 'N/A') {
//       let searchResult = body.findText(tagToDelete);

//       if (searchResult) {
//         let element = searchResult.getElement();

//         // Navegación robusta: Buscar hacia arriba hasta encontrar el TableRow
//         let rowToDelete = element;
//         while (rowToDelete && rowToDelete.getType() !== DocumentApp.ElementType.TABLE_ROW) {
//           rowToDelete = rowToDelete.getParent();
//         }

//         // Si encontramos la fila...
//         if (rowToDelete && rowToDelete.getType() === DocumentApp.ElementType.TABLE_ROW) {
//           let table = rowToDelete.getParent();

//           // ...y el padre es una tabla, eliminar la fila.
//           if (table && table.getType() === DocumentApp.ElementType.TABLE) {
//             table.removeChild(rowToDelete);
//           }
//         }
//       }
//     }
//   });

//   // 3. SUSTITUCIÓN GENERAL DE TAGS (APLICADO A BODY Y HEADER)
//   const header = doc.getHeader(); // Obtener el elemento Header

//   data.tags.forEach((dataRow) => {
//     const tag = dataRow[0];
//     const replacement = dataRow[1];

//     // Reemplazar en el cuerpo del documento
//     body.replaceText(tag, replacement);

//     // Reemplazar en el encabezado, si existe
//     if (header) {
//       header.replaceText(tag, replacement);
//     }
//   });

//   // 3. SUSTITUCIÓN GENERAL DE TAGS (con los valores ya redondeados)
//   // data.tags.forEach((dataRow) => {
//   //   body.replaceText(dataRow[0], dataRow[1]);
//   // });

//   // 4. Lógica de inserción de tablas (Original)
//   if (!precontract) {
//     // Es necesario tener la función insertTable2Doc definida
//     insertTable2Doc(data.tablaResumen, doc, "<<tablaResumen>>");
//     if (data.tablaFinanciamiento !== '') {
//       insertTable2Doc(data.tablaFinanciamiento, doc, "<<tablaFinanciamiento>>");
//     } else {
//       body.replaceText("<<tablaFinanciamiento>>", '');
//     }
//   }

//   doc.saveAndClose();
// }

function substituteDataDoc(doc, data, precontract = true) {
  let body = doc.getBody();
  
  // Función auxiliar para eliminar una tabla completa que contenga un tag específico
  const deleteTableContainingTag = (body, tag) => {
    let searchResult = body.findText(tag);
    if (searchResult) {
      let element = searchResult.getElement();
      let table = element;
      
      // Navegar hacia arriba hasta encontrar un TABLE
      while (table && table.getType() !== DocumentApp.ElementType.TABLE) {
        table = table.getParent();
      }
      
      if (table && table.getType() === DocumentApp.ElementType.TABLE) {
        let parent = table.getParent();
        if (parent) {
          // Eliminar la tabla del cuerpo del documento
          parent.removeChild(table);
          return true;
        }
      }
    }
    return false;
  };

  // Tags que deben ser redondeados a enteros sin decimales (Añadidos los montos de financiamiento)
  const tagsForRounding = [
    '<<monto1>>', '<<monto2>>', '<<monto3>>', '<<monto4>>', 
    '<<precioMaquina>>', '<<costoAlmacenaje>>', '<<valorRetencion>>',
    '<<monto1_financiamiento>>', '<<monto2_financiamiento>>', '<<monto3_financiamiento>>'
  ];
  
  // Tags cuyas filas deben eliminarse si el valor es 'N/A' (aplica a la tabla de Contado)
  const tagsToDeleteIfNA = ['<<monto2>>', '<<monto3>>', '<<monto4>>'];
  
  const tagToValueMap = new Map();
  
  // 1. PROCESAR Y PREPARAR DATOS (Redondeo)
  data.tags.forEach(dataRow => {
    const tag = dataRow[0];
    let value = dataRow[1];
    
    // Redondear solo si el tag es monetario, no es 'N/A', y se puede convertir a número
    if (tagsForRounding.includes(tag) && value !== 'N/A' && !isNaN(parseFloat(value))) {
    
      // Caso especial para <<valorRetencion>>
      if (tag === '<<valorRetencion>>') {
        value = Math.round(parseFloat(value)).toString();
        // Asumiendo que formatNumberWithCommas está definida
        const finalFormattedValue = formatNumberWithCommas(value) + '%'; 
        dataRow[1] = finalFormattedValue;
      } else {
        // Resto de tags normales, incluyendo los de financiamiento
        value = Math.round(parseFloat(value)).toString();
        // Asumiendo que formatNumberWithCommas está definida
        const finalFormattedValue = formatNumberWithCommas(value); 
        dataRow[1] = finalFormattedValue;
      }
    }
    
    // Almacenar en un mapa para la lógica de eliminación condicional y esquema de pago
    tagToValueMap.set(tag, value);
  });
  
  // ====================================================================
  // LÓGICA DE SELECCIÓN DE ESQUEMA DE PAGOS (Contado vs. Financiamiento)
  // ====================================================================
  
  const esquema = tagToValueMap.get('<<no_esquema>>');
  
  if (esquema) {
    if (esquema.toString() === '1') {
      // Esquema Contado (Tabla 1). Se elimina Tabla 2 (Financiamiento).
      // Se utiliza el primer tag de la tabla de financiamiento para encontrarla y eliminarla.
      deleteTableContainingTag(body, '<<monto1_financiamiento>>');
      
    } else if (esquema.toString() === '2') {
      // Esquema Financiamiento (Tabla 2). Se elimina Tabla 1 (Contado).
      // Se utiliza el primer tag de la tabla de contado para encontrarla y eliminarla.
      deleteTableContainingTag(body, '<<monto1>>');
    }
    // NOTA: Si el valor de <<no_esquema>> no es 1 ni 2, no se elimina ninguna tabla.
  }

  // 2. LÓGICA DE ELIMINACIÓN CONDICIONAL DE FILAS (Solo aplica si la tabla de contado aún existe)
  tagsToDeleteIfNA.forEach(tagToDelete => {
    const tagValue = tagToValueMap.get(tagToDelete);
    
    // Si el valor es "N/A" (insensible a mayúsculas/minúsculas), intentar eliminar la fila
    if (tagValue && tagValue.toUpperCase() === 'N/A') {
      let searchResult = body.findText(tagToDelete);
      
      if (searchResult) {
        let element = searchResult.getElement();
        
        // Navegación robusta: Buscar hacia arriba hasta encontrar el TableRow
        let rowToDelete = element;
        while (rowToDelete && rowToDelete.getType() !== DocumentApp.ElementType.TABLE_ROW) {
          rowToDelete = rowToDelete.getParent();
        }
        
        // Si encontramos la fila y su padre es una tabla, eliminar la fila.
        if (rowToDelete && rowToDelete.getType() === DocumentApp.ElementType.TABLE_ROW) {
          let table = rowToDelete.getParent();
          
          if (table && table.getType() === DocumentApp.ElementType.TABLE) {
            table.removeChild(rowToDelete);
          }
        }
      }
    }
  });
  
  // 3. SUSTITUCIÓN GENERAL DE TAGS (APLICADO A BODY Y HEADER)
  const header = doc.getHeader(); // Obtener el elemento Header
  
  data.tags.forEach((dataRow) => {
    const tag = dataRow[0];
    const replacement = dataRow[1];
    
    // Reemplazar en el cuerpo del documento
    body.replaceText(tag, replacement);
    
    // Reemplazar en el encabezado, si existe
    if (header) {
      header.replaceText(tag, replacement);
    }
  });
  
  // 4. Lógica de inserción de tablas (Original)
  if (!precontract) {
    // Es necesario tener la función insertTable2Doc definida
    insertTable2Doc(data.tablaResumen, doc, "<<tablaResumen>>");
    if (data.tablaFinanciamiento !== '') {
      insertTable2Doc(data.tablaFinanciamiento, doc, "<<tablaFinanciamiento>>");
    } else {
      body.replaceText("<<tablaFinanciamiento>>", '');
    }
  }
  
  doc.saveAndClose();
} 

function formatNumberWithCommas(numStr) {
  // Asume que el input es un string de número entero
  return numStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}


function insertTable2Doc(data, document, placeholder = "<<tabla>>") {
  let body = document.getBody();
  let range = body.findText(placeholder);

  if (range) {
    let ele = range.getElement();
    if (ele.getParent().getParent().getType() === DocumentApp.ElementType.BODY_SECTION) {
      let offset = body.getChildIndex(ele.getParent());
      body.insertTable(offset + 1, data);
      body.insertParagraph(offset + 2, '');
      body.removeChild(ele.getParent());
    }
  }
}

function getTagsReady() {
  let tagsss = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tags');
  let granTotal = pedidoss.getRange('I40').getValue();

  //Convertir cantidad en un texto ejemplo: 13,587.00
  let totalText = number2Text(granTotal);
  tagsss.getRange('B7').setValue(totalText).setNumberFormat('@');

  //Obtener total en texto ejemplo: trecemil quinientos ochenta y siete pesos 00/100 MN
  let moneda = cotizadorss.getRange('O3').getValue();
  let totalLetra = currency2TextContrato(granTotal, moneda);
  tagsss.getRange('B8').setValue(totalLetra);

  //Separar calle y numero para ingresarlo en forma de texto separado
  let direccion = pedidoss.getRange('G10').getValue();
  let splittedAdrs = parseAddress(direccion);
  tagsss.getRange('B26:B27').setValues([[splittedAdrs.number], [splittedAdrs.street]]);
}


function currency2TextContrato(monto, moneda) {
  //monto = 0.00
  var enteros = monto.toString().split('.')[0];
  var decimales = monto.toString().split('.')[1];
  decimales == undefined ? decimales = '0' : decimales = decimales;
  decimales.length > 2 ? decimales = parseFloat('0.' + decimales).toFixed(2).toString().split('.')[1] : decimales = decimales;
  var conectores = ['mil', 'con'];
  var unidades = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']
  var decenas = ['', 'diez', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
  var centenas = ['', 'ciento ', 'doscientos ', 'trescientos ', 'cuatrocientos ', 'quinientos ', 'seiscientos ', 'setecientos ', 'ochocientos ', 'novencientos ']
  var prefijosDecenas = ['', 'dieci', 'veinti', 'treinta y ', 'cuarenta y ', 'cincuenta y ', 'sesenta y ', 'setenta y ', 'ochenta y ', 'noventa y ']
  var excepciones = ['', 'once', 'doce', 'trece', 'catorce', 'quince']
  var iterations = Math.floor(((enteros.length) / 3.5));

  var resultado = '';

  for (var i = 0; i <= iterations; i++) {
    var enteros = monto.toString().split('.')[0];
    if (i == 1) resultado = ' mil ' + resultado;
    var enterosTemp = parseInt(enteros) % 1000;
    var enterosString = enterosTemp.toString();
    var longitud = enterosString.length;
    var casoEspecial = false;
    var lessThanSix = false;
    var decenasEmpty = false;
    if (i == 2 && enterosTemp % 10 == 1) {
      resultado = ' millón ' + resultado
    } else if (i == 2 && enterosTemp % 10 != 1) { resultado = ' millones ' + resultado }

    for (var j = longitud - 1; j >= 0; j--) {
      if (j == (longitud - 1)) {
        var tempUnidad = enterosTemp % 10;
        if (tempUnidad < 6 && tempUnidad > 0 && longitud > 1) {
          lessThanSix = true;
          continue;
        }
        else if (tempUnidad == 0 && longitud > 1) {
          casoEspecial = true;
          continue;
        }
        else {
          resultado = unidades[parseInt(enterosString[j])] + resultado
        }
      }
      if (j == (longitud - 2)) {
        if (enterosString[j] == '0' && !lessThanSix) continue
        if (lessThanSix) {
          if (enterosString[j] == '1') {
            resultado = excepciones[tempUnidad] + resultado
          } else {
            resultado = prefijosDecenas[parseInt(enterosString[j])] + unidades[tempUnidad] + resultado;
          }
          lessThanSix = false;
        }
        else if (casoEspecial) {
          resultado = decenas[parseInt(enterosString[j])] + resultado;
          casoEspecial = false;
        }
        else {
          resultado = prefijosDecenas[parseInt(enterosString[j])] + resultado;
        }
      }
      if (enterosString[j] == '0' && j == (longitud - 3)) {
        continue;
      } else if (j == (longitud - 3)) { resultado = centenas[parseInt(enterosString[j])] + resultado }
    }
    monto = Math.floor(monto / 1000);
  }
  if (resultado == '') return '';

  decimales == undefined ? decimales = 0 : decimales = decimales;
  let ending = '';
  if (moneda == 'USD->MXN' || moneda == 'MXN' || moneda == 'ALL') {
    moneda = 'Pesos'
    ending = 'm.n.';
  } else {
    moneda = 'Dólares'
  }
  resultado = resultado + ' ' + moneda + ' ' + decimales + '/100 ' + ending;
  Logger.log(resultado)
  return resultado;
}

function number2Text(monto) {
  //monto = 180000;
  if (monto < 0) {
    monto = -1 * monto;
    var flagNegativeNumber = true;
  } else if (monto == 0) {
    return '0.00';
  }
  let enteros = monto.toString().split('.')[0];
  let decimales = monto.toString().split('.')[1];
  if (decimales === undefined) decimales = '00'
  decimales.length > 2 ? decimales = parseFloat('0.' + decimales).toFixed(2).toString().split('.')[1] : decimales = decimales;

  let leftNumbers = true;
  let result = ''
  do {
    let nextInt = parseInt(enteros / 1000);
    let tempEnteros = enteros % 1000;
    if (nextInt < 1) {
      leftNumbers = false;
      result = tempEnteros + result;
    } else {
      if (tempEnteros.toString().length == 2) {
        result = ',0' + tempEnteros + result;
      } else if (tempEnteros.toString().length == 1) {
        result = ',00' + tempEnteros + result;
      } else {
        result = ',' + tempEnteros + result;
      }
    }
    enteros = Math.floor(enteros / 1000);
  } while (leftNumbers);

  decimales = Math.floor(decimales);
  result = result + '.' + decimales;
  result = flagNegativeNumber ? '-' + result : result;

  console.log(result);
  return result;
}

function parseAddress(address) {
  let parts = address.split(' ');
  let result = {};
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parseInt(parts[i])) {
      result.number = parseInt(parts[i]);
      result.street = parts.slice(0, i).join(' ');
    }
  }
  return result;
}

function formatCurrencyTable(tabla) {
  let result = tabla.map((row) => {
    return row.map((element) => {
      let number = Math.abs(parseFloat(element));
      if (isNumber(number) && element.toString().split(' ').length === 1 && element.toString().split('/').length === 1) {
        if (number > 0 && number < 1) {
          return '$0.00'
        } else {
          return '$' + number2Text(element);
        }
      } else {
        return element;
      }
    })
  })
  console.log(result);
  return result;
}

function getClientAddress() {
  let direccion = pedidoss.getRange('B11').getValue();
  let colonia = pedidoss.getRange('B12').getValue();
  let ciudad = pedidoss.getRange('B13').getValue();
  let estado = pedidoss.getRange('E12').getValue();

  let numero = parseAddress(direccion, 'number');
  let calle = parseAddress(direccion);

  let resultado = `No. ${numero} de la calle ${calle}, colonia ${colonia}, en ${ciudad}, ${estado}, `
  //Logger.log(resultado);
  return resultado;
}

function getTablaFinanciamiento() {
  let fechaEntrega = pagaress.getRange('N8').getValue();
  var tablaFinanciamientoParte1 = financiass.getRange('A20:C44').getValues();
  var tablaFinanciamientoParte2 = financiass.getRange('E20:F44').getValues();
  let helpData = financiass.getRange('G20:H44').getValues();
  let tablaFinanciamiento = tablaFinanciamientoParte1.map((row, i) => {
    return row.concat(tablaFinanciamientoParte2[i]);
  });
  for (i = tablaFinanciamiento.length - 1; i > 0; i--) {
    if (!helpData[i][1]) {
      tablaFinanciamiento.pop();
      continue;
    }
    let tempDate = new Date(fechaEntrega);
    let leyendaPago = tablaFinanciamiento[i][0].split(' ');
    let numMes = helpData[i][0];
    let newDate = tempDate.setMonth(tempDate.getMonth() + numMes);
    tablaFinanciamiento[i][0] = Utilities.formatDate(new Date(newDate), 'GMT-6', "dd/MM/yyyy");
  }
  return formatCurrencyTable(tablaFinanciamiento);
}

function getPaymentTables() {
  let ui = SpreadsheetApp.getUi();
  let acuerdoCom = pedidoss.getRange('B37').getValue();
  let isPayHigher = isPaymentHigher(acuerdoCom);
  var tables = {};
  if (acuerdoCom === 'Financiamiento') {
    if (isPayHigher) {
      let costoEquipoYAcc = pedidoss.getRange('I37').getValue();
      let totalPagado = pagosss.getRange('P2').getValue();
      let logisticos = pedidoss.getRange('I38').getValue();
      let porcentajeEnganche = financiass.getRange('F9').getValue();
      let enganche = porcentajeEnganche * costoEquipoYAcc;
      let what2Do = pagaress.getRange('N14').getValue();

      if (what2Do === 'Enganche') {
        let porcentajeExcedente = (totalPagado - enganche) / costoEquipoYAcc;
        let nuevoEnganche = porcentajeExcedente + porcentajeEnganche;
        financiass.getRange('F9').setValue(nuevoEnganche).setNumberFormat('0%');
        SpreadsheetApp.flush();
      } else {
        if (totalPagado > (logisticos + enganche)) {
          let porcentajeExcedente = (totalPagado - (logisticos + enganche)) / costoEquipoYAcc;
          let nuevoEnganche = porcentajeExcedente + porcentajeEnganche;
          financiass.getRange('F9').setValue(nuevoEnganche).setNumberFormat('0%');
          SpreadsheetApp.flush();
        }
      }
    }
    var tablaFinanciamiento = getTablaFinanciamiento();
    var tablaResumen = financiass.getRange('A14:C18').getValues();
    tablaResumen = formatCurrencyTable(tablaResumen);
    tablaResumen[0][0] = '';
    tables = {
      tablaResumen: tablaResumen,
      tablaFinanciamiento: tablaFinanciamiento
    }
  } else {
    var tablaFinanciamiento = '';
    var tablaResumen = pagaress.getRange('AA2:AC5').getValues();
    tablaResumen = formatCurrencyTable(tablaResumen);
    tablaResumen[0][0] = '';
    tables = {
      tablaResumen: tablaResumen,
      tablaFinanciamiento: tablaFinanciamiento
    }
  }
  return tables;
}

function isPaymentHigher(acuerdoCom) {
  let porcentajePagado = pagosss.getRange('P4').getValue();
  let granTotal = pedidoss.getRange('I40').getValue();
  let totalPagado = porcentajePagado * granTotal;
  let gastosLog = pedidoss.getRange('I38').getValue();

  if (acuerdoCom == 'Financiamiento') {
    let porcentajeEnganche = financiass.getRange('F9').getValue();
    if (porcentajePagado > porcentajeEnganche) {
      return true;
    } else {
      return false;
    }
  } else {
    if (totalPagado > gastosLog + (0.95 * granTotal)) {
      return true;
    } else if (totalPagado < gastosLog + (0.95 * granTotal)) {
      return false
    } else {
      return null;
    }
  }
}

function isNumber(n) {
  return n !== null && n !== undefined && !Array.isArray(n) && !isNaN(n);
}