/**
 * motor-crc.js
 * ---------------------------------------------------------------------
 * Motor de cálculo del CRC (Código de Redundancia Cíclica).
 *
 * Todas las funciones de este archivo son PURAS: no leen ni modifican
 * el DOM, no dependen de variables globales de interfaz y, para la
 * misma entrada, siempre devuelven la misma salida. Esto permite
 * probarlas de forma aislada, tal como pide la sección 3.4 y 5.2 de
 * la memoria técnica del proyecto.
 *
 * El mensaje y el polinomio generador se representan siempre como
 * strings compuestos únicamente por los caracteres '0' y '1'.
 * ---------------------------------------------------------------------
 */

/**
 * Aplica un XOR bit a bit entre dos cadenas binarias del mismo largo.
 * Es la única operación aritmética que necesita todo el algoritmo:
 * la división polinomial en módulo 2 es, en esencia, una secuencia
 * de XOR condicionados al bit más significativo del resto parcial.
 *
 * @param {string} a - cadena de '0'/'1'
 * @param {string} b - cadena de '0'/'1', del mismo largo que 'a'
 * @returns {string} el XOR bit a bit, del mismo largo que 'a' y 'b'
 */
function xorBinario(a, b) {
  if (a.length !== b.length) {
    throw new Error('xorBinario: ambas cadenas deben tener el mismo largo');
  }
  let resultado = '';
  for (let i = 0; i < a.length; i++) {
    resultado += a[i] === b[i] ? '0' : '1';
  }
  return resultado;
}

/**
 * Divide un dividendo binario por un polinomio generador, en aritmética
 * módulo 2, devolviendo tanto el resto final como la traza completa
 * paso a paso (para la Trazabilidad Pedagógica pedida en la memoria).
 *
 * Algoritmo (ver sección 9.1 de la memoria técnica):
 *  1. r = largo(generador) - 1.
 *  2. Se toman los primeros (r+1) bits del dividendo como resto parcial.
 *  3. Por cada bit restante del dividendo:
 *     - Si el bit más significativo del resto parcial es '1', se hace
 *       XOR contra el generador; si es '0', se hace XOR contra ceros
 *       (equivale a "no restar").
 *     - Se descarta el bit más significativo ya usado y se "baja"
 *       (shift) el siguiente bit del dividendo al final.
 *  4. Al terminar, los últimos r bits del resto parcial son el resto
 *     de la división (el CRC).
 *
 * @param {string} dividendo - cadena binaria a dividir (mensaje+padding
 *   o trama completa recibida, según el caso de uso)
 * @param {string} generador - cadena binaria del polinomio generador
 *   (debe empezar en '1')
 * @returns {{ resto: string, pasos: Array<Object> }}
 *   resto: cadena de r bits con el resultado de la división.
 *   pasos: arreglo con el detalle de cada iteración, útil para mostrar
 *   la tabla de "detalle paso a paso" en la interfaz.
 */
function dividirPolinomios(dividendo, generador) {
  const r = generador.length - 1;
  const ceros = '0'.repeat(generador.length);

  let restoParcial = dividendo.slice(0, r + 1).split('');
  const pasos = [];

  for (let i = r + 1; i <= dividendo.length; i++) {
    const restoAntes = restoParcial.join('');
    const bitGuia = restoParcial[0];
    const operando = bitGuia === '1' ? generador : ceros;
    const resultadoXor = xorBinario(restoAntes, operando);
    const bitBajado = i < dividendo.length ? dividendo[i] : null;

    pasos.push({
      paso: pasos.length + 1,
      restoParcial: restoAntes,
      bitGuia,
      xorContra: operando,
      resultadoXor,
      bitBajado,
    });

    // Se descarta el bit más significativo (ya usado) y se baja el
    // siguiente bit del dividendo, si queda alguno.
    restoParcial = resultadoXor.slice(1).split('');
    if (bitBajado !== null) {
      restoParcial.push(bitBajado);
    }
  }

  return { resto: restoParcial.join(''), pasos };
}

/**
 * Da formato "de pizarrón" al resto de una división: lo rellena con un
 * cero a la izquierda hasta igualar el ancho del generador (r+1 bits).
 *
 * Esto es puramente estético y NO cambia el valor del resto: por
 * construcción de la división módulo 2, el bit más significativo que
 * se descarta en el último paso de `dividirPolinomios` siempre es '0'
 * (restar/XOR cancela exactamente ese bit), así que agregarlo de
 * nuevo como padding no altera el resultado, sólo lo muestra con el
 * mismo ancho de columna que usa la cátedra en los ejemplos a mano
 * (ver Unidad 6, diapositivas 29-31: la fila final se escribe con el
 * mismo largo que el generador, no con r bits).
 *
 * @param {string} resto - resto de r bits devuelto por `dividirPolinomios`
 * @param {string} generador - polinomio generador usado en la división
 * @returns {string} el resto con un cero a la izquierda si hace falta
 */
function formatearRestoPizarron(resto, generador) {
  return resto.padStart(generador.length, '0');
}

/**
 * Calcula el CRC de un mensaje dado un polinomio generador.
 *
 * Agrega r ceros a la derecha del mensaje (padding), divide el
 * resultado por el generador y concatena el resto obtenido al
 * mensaje original para formar la trama a transmitir.
 *
 * @param {string} mensaje - cadena binaria del mensaje original
 * @param {string} generador - cadena binaria del polinomio generador
 * @returns {{ resto: string, tramaCompleta: string, pasos: Array, r: number }}
 */
function calcularCRC(mensaje, generador) {
  const r = generador.length - 1;
  const dividendo = mensaje + '0'.repeat(r);
  const { resto, pasos } = dividirPolinomios(dividendo, generador);
  return {
    resto,
    tramaCompleta: mensaje + resto,
    pasos,
    r,
  };
}

/**
 * Verifica si una trama recibida (mensaje + CRC) fue transmitida sin
 * errores. Repite la misma división módulo 2 sobre la trama completa;
 * si el resto final es una cadena de ceros, la trama no presenta
 * errores detectables. Caso contrario, se informa un error detectado.
 *
 * Nota teórica (documentada también en la memoria, sección 7.2): un
 * resto en cero es una condición NECESARIA pero no SUFICIENTE de
 * ausencia de error, ya que una ráfaga de errores de longitud mayor a
 * r podría, en teoría, no ser detectada.
 *
 * @param {string} tramaRecibida - cadena binaria completa (mensaje+CRC)
 * @param {string} generador - mismo polinomio generador usado al transmitir
 * @returns {{ sinError: boolean, resto: string, pasos: Array, r: number }}
 */
function verificarCRC(tramaRecibida, generador) {
  const r = generador.length - 1;
  const { resto, pasos } = dividirPolinomios(tramaRecibida, generador);
  const sinError = /^0+$/.test(resto);
  return { sinError, resto, pasos, r };
}
