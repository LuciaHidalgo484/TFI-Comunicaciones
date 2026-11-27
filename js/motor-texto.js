/**
 * motor-texto.js
 * ---------------------------------------------------------------------
 * Conversión de texto a código ASCII y a binario de 8 bits por carácter
 * (marco teórico, sección 8.1). Funciones PURAS, sin acceso al DOM.
 *
 * El código ASCII usa 7 bits (b0 a b6, 128 combinaciones). El bit b7 no
 * forma parte del código: queda reservado para la paridad (VRC). Por eso
 * cada carácter se muestra con 8 bits y b7 = 0.
 * ---------------------------------------------------------------------
 */

/** Código más alto que pertenece al ASCII de 7 bits. */
const ASCII_MAXIMO = 127;

/**
 * Convierte un número entre 0 y 255 a su representación binaria de 8
 * bits (b7 … b0, el más significativo a la izquierda).
 * @param {number} codigo
 * @returns {string}
 */
function codigoABinario8(codigo) {
  return codigo.toString(2).padStart(8, '0');
}

/**
 * Convierte un texto a ASCII y binario.
 *
 * @param {string} texto
 * @returns {{ caracteres: Array<{caracter: string, codigo: number,
 *   binario: string, valido: boolean}>, binario: string,
 *   invalidos: string[] }}
 *   caracteres: detalle de cada carácter, en orden.
 *   binario: concatenación de los binarios de 8 bits de los caracteres
 *     válidos (es la cadena que se usa como entrada de los módulos).
 *   invalidos: caracteres que no pertenecen al ASCII de 7 bits
 *     (por ejemplo, á, ñ o emojis), sin repetir.
 */
function textoABinario(texto) {
  const caracteres = [];
  const invalidos = [];
  let binario = '';

  // for…of recorre por punto de código, así un emoji cuenta como un solo carácter.
  for (const caracter of texto) {
    const codigo = caracter.codePointAt(0);
    const valido = codigo <= ASCII_MAXIMO;
    const bits = valido ? codigoABinario8(codigo) : '';
    caracteres.push({ caracter, codigo, binario: bits, valido });
    if (valido) {
      binario += bits;
    } else if (!invalidos.includes(caracter)) {
      invalidos.push(caracter);
    }
  }

  return { caracteres, binario, invalidos };
}

/**
 * Nombre legible para caracteres que no se ven en una tabla.
 * @param {string} caracter
 * @returns {string}
 */
function nombreVisibleCaracter(caracter) {
  const codigo = caracter.codePointAt(0);
  if (codigo === 32) return '␣ (espacio)';
  if (codigo === 9) return '⇥ (tabulación)';
  if (codigo === 10) return '↵ (salto de línea)';
  if (codigo < 32 || codigo === 127) return `(control ${codigo})`;
  return caracter;
}
