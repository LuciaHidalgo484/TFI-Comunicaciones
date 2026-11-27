/**
 * grafico-senal.js
 * ---------------------------------------------------------------------
 * Dibuja en SVG la forma de onda devuelta por codificarLinea()
 * (motor-codificacion-linea.js). Lo usan el módulo práctico y la página
 * de teoría de codificación de línea.
 * ---------------------------------------------------------------------
 */

const ANCHO_BIT = 44;
const MARGEN_IZQ = 40;
const MARGEN_DER = 12;
const Y_BIT = 15;
const Y_MARCA = 31;
const Y_SUPERIOR = 46; // nivel +V
const AMPLITUD = 34; // distancia entre niveles
const ALTO = Y_SUPERIOR + 2 * AMPLITUD + 14;

const yNivel = (nivel) => Y_SUPERIOR + (1 - nivel) * AMPLITUD;

/** Arma el SVG con la forma de onda de un resultado de codificarLinea. */
function svgSenal(resultado) {
  const { segmentos, grupos, esquema } = resultado;
  const n = segmentos.length;
  const ancho = MARGEN_IZQ + n * ANCHO_BIT + MARGEN_DER;
  const xFin = ancho - MARGEN_DER;
  const partes = [];

  // Zonas sustituidas (B8ZS / HDB3)
  grupos.forEach((g) => {
    const x = MARGEN_IZQ + g.inicio * ANCHO_BIT;
    const w = (g.fin - g.inicio + 1) * ANCHO_BIT;
    partes.push(
      `<rect class="senal-sustitucion" x="${x}" y="${Y_MARCA - 12}" width="${w}" height="${ALTO - Y_MARCA + 8}" rx="2"><title>${g.explicacion}</title></rect>`
    );
  });

  // Niveles de referencia
  [
    [1, '+V'],
    [0, '0'],
    [-1, '−V'],
  ].forEach(([nivel, texto]) => {
    const y = yNivel(nivel);
    partes.push(
      `<line class="${nivel === 0 ? 'senal-eje' : 'senal-guia'}" x1="${MARGEN_IZQ}" y1="${y}" x2="${xFin}" y2="${y}" />`,
      `<text class="senal-nivel" x="${MARGEN_IZQ - 8}" y="${y + 4}" text-anchor="end">${texto}</text>`
    );
  });

  // Divisiones entre bits
  for (let k = 0; k <= n; k++) {
    const x = MARGEN_IZQ + k * ANCHO_BIT;
    partes.push(
      `<line class="senal-division" x1="${x}" y1="${Y_SUPERIOR - 8}" x2="${x}" y2="${yNivel(-1) + 6}" />`
    );
  }

  // Bits y marcas B / V
  segmentos.forEach((s, i) => {
    const xc = MARGEN_IZQ + i * ANCHO_BIT + ANCHO_BIT / 2;
    partes.push(`<text class="senal-bit" x="${xc}" y="${Y_BIT}" text-anchor="middle">${s.bit}</text>`);
    if (s.marca) {
      partes.push(
        `<text class="senal-marca senal-marca--${s.marca}" x="${xc}" y="${Y_MARCA}" text-anchor="middle">${s.marca}</text>`
      );
    }
  });

  // Forma de onda
  // Los esquemas bipolares parten del punto (0, 0): la línea está en
  // reposo y desde ahí sube o baja al primer nivel.
  // Manchester diferencial parte del nivel anterior a la secuencia, para que
  // la inversión del comienzo se vea como una línea sobre el eje vertical.
  let d = '';
  let yPrevio = null;
  const nivelArranque = esquema.arrancaEnCero ? 0 : resultado.nivelInicial;
  if (nivelArranque !== undefined && nivelArranque !== null) {
    yPrevio = yNivel(nivelArranque);
    d = `M${MARGEN_IZQ} ${yPrevio}`;
  }
  segmentos.forEach((s, i) => {
    s.niveles.forEach((nivel, mitad) => {
      const x1 = MARGEN_IZQ + i * ANCHO_BIT + (mitad * ANCHO_BIT) / 2;
      const x2 = x1 + ANCHO_BIT / 2;
      const y = yNivel(nivel);
      if (yPrevio === null) d += `M${x1} ${y}`;
      else if (y !== yPrevio) d += ` L${x1} ${y}`;
      d += ` L${x2} ${y}`;
      yPrevio = y;
    });
  });
  partes.push(`<path class="senal-trazo" d="${d}" />`);

  return `<svg class="senal" width="${ancho}" height="${ALTO}" viewBox="0 0 ${ancho} ${ALTO}" role="img" aria-label="Señal ${esquema.nombre} para la secuencia ${segmentos.map((s) => s.bit).join('')}">${partes.join('')}</svg>`;
}
