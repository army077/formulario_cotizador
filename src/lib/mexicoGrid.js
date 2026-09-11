// Cartograma de tiles de México: NO son fronteras geográficas reales, es una
// cuadrícula estilizada (como los "tile grid maps" de infografías) para poder
// mostrar un mapa interactivo sin depender de una librería de mapas/geodata.
// row/col son posiciones aproximadas (noroeste arriba-izquierda, sureste
// abajo-derecha) solo para que la forma general se sienta como México.
export const MEXICO_GRID = [
  { code: "BCN", nombre: "Baja California", row: 0, col: 1 },
  { code: "SON", nombre: "Sonora", row: 0, col: 3 },
  { code: "CHH", nombre: "Chihuahua", row: 0, col: 4 },
  { code: "COA", nombre: "Coahuila", row: 0, col: 6 },
  { code: "NLE", nombre: "Nuevo León", row: 0, col: 7 },
  { code: "TAM", nombre: "Tamaulipas", row: 1, col: 8 },
  { code: "BCS", nombre: "Baja California Sur", row: 1, col: 1 },
  { code: "SIN", nombre: "Sinaloa", row: 1, col: 3 },
  { code: "DUR", nombre: "Durango", row: 1, col: 4 },
  { code: "ZAC", nombre: "Zacatecas", row: 1, col: 5 },
  { code: "SLP", nombre: "San Luis Potosí", row: 1, col: 6 },
  { code: "NAY", nombre: "Nayarit", row: 2, col: 3 },
  { code: "AGU", nombre: "Aguascalientes", row: 2, col: 4 },
  { code: "GUA", nombre: "Guanajuato", row: 2, col: 5 },
  { code: "QUE", nombre: "Querétaro", row: 2, col: 6 },
  { code: "HID", nombre: "Hidalgo", row: 2, col: 7 },
  { code: "VER", nombre: "Veracruz", row: 2, col: 8 },
  { code: "JAL", nombre: "Jalisco", row: 3, col: 4 },
  { code: "MIC", nombre: "Michoacán", row: 3, col: 5 },
  { code: "MEX", nombre: "Estado de México", row: 3, col: 6 },
  { code: "TLA", nombre: "Tlaxcala", row: 3, col: 7 },
  { code: "PUE", nombre: "Puebla", row: 3, col: 8 },
  { code: "COL", nombre: "Colima", row: 4, col: 4 },
  { code: "CMX", nombre: "Ciudad de México", row: 4, col: 6 },
  { code: "MOR", nombre: "Morelos", row: 4, col: 7 },
  { code: "GRO", nombre: "Guerrero", row: 5, col: 5 },
  { code: "OAX", nombre: "Oaxaca", row: 5, col: 7 },
  { code: "TAB", nombre: "Tabasco", row: 4, col: 9 },
  { code: "CHP", nombre: "Chiapas", row: 5, col: 9 },
  { code: "CAM", nombre: "Campeche", row: 4, col: 10 },
  { code: "YUC", nombre: "Yucatán", row: 3, col: 10 },
  { code: "ROO", nombre: "Quintana Roo", row: 3, col: 11 },
];
