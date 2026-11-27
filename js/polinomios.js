const POLINOMIOS_ESTANDAR = [
  {
    id: 'crc8',
    nombre: 'CRC-8',
    binario: '100000111',
    grado: 8,
    hex: '0x107',
    uso: 'Comunicaciones simples, sensores',
  },
  {
    id: 'crc16ccitt',
    nombre: 'CRC-16-CCITT',
    binario: '10001000000100001',
    grado: 16,
    hex: '0x11021',
    uso: 'Bluetooth, tarjetas SD, XModem',
  },
  {
    id: 'crc32',
    nombre: 'CRC-32',
    binario: '100000100110000010001110110110111',
    grado: 32,
    hex: '0x104C11DB7',
    uso: 'Ethernet, ZIP, PNG',
  },
];

/**
 * True si la cadena está compuesta exclusivamente por '0' y '1' y no
 * está vacía.
 * @param {string} cadena
 * @returns {boolean}
 */
function esBinarioValido(cadena) {
  return typeof cadena === 'string' && cadena.length > 0 && /^[01]+$/.test(cadena);
}

/**
 * True si la cadena es un polinomio generador válido: binaria, de al
 * menos 2 bits, y que empieza en '1' (todo generador de grado r debe
 * tener como bit más significativo un 1; si no, no es de grado r).
 * @param {string} cadena
 * @returns {boolean}
 */
function esGeneradorValido(cadena) {
  return esBinarioValido(cadena) && cadena.length >= 2 && cadena[0] === '1';
}

/**
 * Busca un polinomio estándar por su id.
 * @param {string} id
 * @returns {Object|null}
 */
function buscarPolinomioPorId(id) {
  return POLINOMIOS_ESTANDAR.find((p) => p.id === id) || null;
}
