/**
 * motor-hamming.js
 * ---------------------------------------------------------------------
 * Motor de codificación y corrección de errores mediante el código de
 * Hamming (Unidad 6 de la cátedra, sección 12: "FEC - Codificación
 * Hamming"). Al igual que motor-crc.js, todas las funciones son PURAS.
 *
 * Convención de posiciones y de escritura de la trama (ver diapositivas
 * 48 a 50 de la guía): las posiciones se numeran de 1 a n+p, y los bits
 * de paridad ocupan las posiciones que son potencia de 2 (1, 2, 4, 8…).
 * En la cátedra la trama se escribe siempre con la posición MÁS ALTA a
 * la izquierda (ej: n7 n6 n5 p4 n4 n3 n2 p3 n1 p2 p1), así que acá se
 * respeta ese mismo orden tanto al codificar como al decodificar, para
 * que las tramas coincidan bit a bit con los ejemplos resueltos a mano.
 * ---------------------------------------------------------------------
 */

/**
 * Convierte un índice de cadena (0 = primer carácter, a la izquierda)
 * a número de posición de la cátedra (la posición más alta es la que
 * está más a la izquierda).
 * @param {number} indice
 * @param {number} total - largo total de la trama (n+p)
 * @returns {number} posición entre 1 y total
 */
function posicionDeIndice(indice, total) {
  return total - indice;
}

/**
 * Inversa de `posicionDeIndice`: da el índice de cadena correspondiente
 * a una posición de la cátedra.
 * @param {number} posicion
 * @param {number} total
 * @returns {number} índice entre 0 y total-1
 */
function indiceDePosicion(posicion, total) {
  return total - posicion;
}

/**
 * True si n es una potencia de 2 (1, 2, 4, 8, 16…). Estas son,
 * precisamente, las posiciones reservadas para bits de paridad.
 * @param {number} n
 * @returns {boolean}
 */
function esPotenciaDeDos(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

/**
 * Calcula la cantidad mínima de bits de paridad p necesarios para
 * codificar nDatos bits de información, según la condición de la
 * diapositiva 47: 2^p >= n + p + 1.
 * @param {number} nDatos
 * @returns {number} p
 */
function calcularBitsParidad(nDatos) {
  let p = 0;
  while (Math.pow(2, p) < nDatos + p + 1) p++;
  return p;
}

/**
 * Codifica un mensaje de datos en una trama de Hamming.
 *
 * Algoritmo (ver diapositivas 47-49):
 *  1. Se calcula p a partir de n = largo del mensaje.
 *  2. Se arma una trama de n+p posiciones; los datos ocupan, en orden,
 *     las posiciones que NO son potencia de 2 (recorridas de la más
 *     alta a la más baja, como en la guía).
 *  3. Cada bit de paridad p_k (posición 2^(k-1)) se calcula como el
 *     XOR de todas las demás posiciones cuyo número, en binario,
 *     tiene el bit k encendido — de forma que el grupo completo
 *     (incluido p_k) tenga paridad par.
 *
 * @param {string} datos - cadena binaria del mensaje a codificar
 * @returns {{ trama: string, n: number, p: number, total: number,
 *   detalleParidad: Array<Object> }}
 *   trama: cadena de n+p bits lista para transmitir.
 *   detalleParidad: detalle de cada bit de paridad calculado, útil
 *   para mostrar la tabla paso a paso en la interfaz.
 */
function codificarHamming(datos) {
  const n = datos.length;
  const p = calcularBitsParidad(n);
  const total = n + p;
  const bits = new Array(total + 1).fill(null); // 1-indexado por posición

  let idxDato = 0;
  for (let pos = total; pos >= 1; pos--) {
    if (!esPotenciaDeDos(pos)) {
      bits[pos] = datos[idxDato];
      idxDato++;
    }
  }

  const detalleParidad = [];
  for (let k = 0; Math.pow(2, k) <= total; k++) {
    const posParidad = Math.pow(2, k);
    let xor = '0';
    const posicionesCubiertas = [];
    for (let pos = 1; pos <= total; pos++) {
      if (pos === posParidad) continue;
      if ((pos & posParidad) !== 0) {
        posicionesCubiertas.push(pos);
        xor = xor === bits[pos] ? '0' : '1';
      }
    }
    bits[posParidad] = xor;
    detalleParidad.push({
      bit: `p${k + 1}`,
      posicion: posParidad,
      posicionesCubiertas,
      valor: xor,
    });
  }

  let trama = '';
  for (let pos = total; pos >= 1; pos--) trama += bits[pos];

  return { trama, n, p, total, detalleParidad };
}

/**
 * Verifica y, si corresponde, corrige una trama de Hamming recibida.
 *
 * Algoritmo (ver diapositivas 49-50):
 *  1. Las posiciones de paridad se identifican estructuralmente como
 *     las potencias de 2 menores o iguales al largo de la trama (no
 *     hace falta volver a calcular p con la fórmula: alcanza con
 *     mirar el largo recibido).
 *  2. Se recalcula cada verificación de paridad p_k sobre la trama
 *     recibida. Si dicha verificación no cierra en cero, se marca un
 *     1 en esa posición del síndrome.
 *  3. El síndrome (p_k…p_1 en binario) da directamente, en decimal,
 *     la posición del bit erróneo. Si el síndrome es 0, no hay error.
 *  4. Si hay error, se invierte el bit en esa posición para obtener
 *     la trama corregida, y de ahí se extraen los bits de datos.
 *
 * @param {string} tramaRecibida - cadena binaria de n+p bits recibida
 * @returns {{ sinError: boolean, posicionError: number,
 *   sindromeBinario: string, tramaRecibida: string,
 *   tramaCorregida: string, datosExtraidos: string,
 *   detalleSindrome: Array<Object> }}
 */
function decodificarHamming(tramaRecibida) {
  const total = tramaRecibida.length;
  const bits = new Array(total + 1).fill(null);
  for (let pos = 1; pos <= total; pos++) {
    bits[pos] = tramaRecibida[indiceDePosicion(pos, total)];
  }

  const potencias = [];
  for (let k = 0; Math.pow(2, k) <= total; k++) potencias.push(Math.pow(2, k));

  const detalleSindrome = potencias.map((posParidad, indice) => {
    let xor = '0';
    const posicionesCubiertas = [];
    for (let pos = 1; pos <= total; pos++) {
      if ((pos & posParidad) !== 0) {
        posicionesCubiertas.push(pos);
        xor = xor === bits[pos] ? '0' : '1';
      }
    }
    return { bit: `p${indice + 1}`, posicion: posParidad, posicionesCubiertas, resultado: xor };
  });

  const posicionError = detalleSindrome
    .filter((r) => r.resultado === '1')
    .reduce((acc, r) => acc + r.posicion, 0);

  const sinError = posicionError === 0;
  const corregidos = bits.slice();
  if (!sinError && posicionError <= total) {
    corregidos[posicionError] = corregidos[posicionError] === '0' ? '1' : '0';
  }

  let tramaCorregida = '';
  for (let pos = total; pos >= 1; pos--) tramaCorregida += corregidos[pos];

  let datosExtraidos = '';
  for (let pos = total; pos >= 1; pos--) {
    if (!esPotenciaDeDos(pos)) datosExtraidos += corregidos[pos];
  }

  // Síndrome mostrado como p_k...p_1 (el más significativo primero),
  // igual que en la diapositiva 50 (columna "1 0 0 0" para pos. 8).
  const sindromeBinario = detalleSindrome
    .slice()
    .reverse()
    .map((r) => r.resultado)
    .join('');

  return {
    sinError,
    posicionError,
    sindromeBinario,
    tramaRecibida,
    tramaCorregida,
    datosExtraidos,
    detalleSindrome,
  };
}
