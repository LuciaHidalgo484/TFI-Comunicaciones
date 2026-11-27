/**
 * interfaz-linea.js
 * ---------------------------------------------------------------------
 * Interfaz del módulo Codificación de línea: lee los datos del usuario,
 * llama a motor-codificacion-linea.js y dibuja la forma de onda en SVG.
 * ---------------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', () => {
  const inputLineaBits = document.getElementById('inputLineaBits');
  const selectEsquema = document.getElementById('selectEsquema');
  const filaNivelPrevio = document.getElementById('filaNivelPrevio');
  const etiquetaNivelPrevio = document.getElementById('etiquetaNivelPrevio');
  const selectNivelPrevio = document.getElementById('selectNivelPrevio');
  const infoNivelPrevio = document.getElementById('infoNivelPrevio');
  const btnLineaGenerar = document.getElementById('btnLineaGenerar');
  const btnLineaEjemplo = document.getElementById('btnLineaEjemplo');
  const btnLimpiarLinea = document.getElementById('btnLimpiarLinea');
  const errorLinea = document.getElementById('errorLinea');

  const bloqueLineaSenal = document.getElementById('bloqueLineaSenal');
  const tituloLineaSenal = document.getElementById('tituloLineaSenal');
  const lineaGraficos = document.getElementById('lineaGraficos');

  const bloqueLineaDetalle = document.getElementById('bloqueLineaDetalle');
  const tituloLineaDetalle = document.getElementById('tituloLineaDetalle');
  const cuerpoLineaDetalle = document.getElementById('cuerpoLineaDetalle');
  const cuerpoTablaEsquemas = document.getElementById('cuerpoTablaEsquemas');

  const TODOS = 'todos';
  const SECUENCIA_EJEMPLO = '1100001000000001';

  // ---- Poblar el <select> de esquemas y la tabla resumen ----
  ESQUEMAS_LINEA.forEach((e) => {
    const opt = document.createElement('option');
    opt.value = e.id;
    opt.textContent = `${e.nombre} (${e.familia})`;
    selectEsquema.appendChild(opt);

    const fila = document.createElement('tr');
    [e.nombre, e.representacion, e.ventajas, e.problemas].forEach((texto) => {
      const td = document.createElement('td');
      td.textContent = texto;
      fila.appendChild(td);
    });
    cuerpoTablaEsquemas.appendChild(fila);
  });
  // ---- Ejemplos de la página de teoría (Introducción · Codificación de línea) ----
  document.querySelectorAll('[data-ejemplo-esquema]').forEach((contenedor) => {
    const resultado = codificarLinea(SECUENCIA_EJEMPLO, contenedor.dataset.ejemploEsquema);
    contenedor.className = 'teoria-ejemplo';
    contenedor.innerHTML = `
      <p class="teoria-ejemplo__titulo">${resultado.esquema.nombre}</p>
      <div class="senal-envoltorio">${svgSenal(resultado)}</div>`;
  });

  const optTodos = document.createElement('option');
  optTodos.value = TODOS;
  optTodos.textContent = 'Todos (comparar)';
  selectEsquema.appendChild(optTodos);

  // ---- Sólo se permiten '0' y '1' en la secuencia ----
  inputLineaBits.addEventListener('input', () => {
    const cursor = inputLineaBits.selectionStart;
    const largoPrevio = inputLineaBits.value.length;
    inputLineaBits.value = inputLineaBits.value.replace(/[^01]/g, '');
    const diferencia = largoPrevio - inputLineaBits.value.length;
    if (cursor !== null) inputLineaBits.setSelectionRange(cursor - diferencia, cursor - diferencia);
  });

  // ---- Campo "nivel previo": sólo para los esquemas que dependen de él ----
  function actualizarNivelPrevio() {
    const id = selectEsquema.value;
    if (id === TODOS) {
      filaNivelPrevio.hidden = false;
      etiquetaNivelPrevio.textContent = 'Polaridad inicial';
      infoNivelPrevio.textContent =
        'En AMI, B8ZS y HDB3 es la polaridad del primer pulso; en NRZ-I y Manchester diferencial, el nivel de la línea antes del primer bit.';
      return;
    }
    const esquema = buscarEsquemaLinea(id);
    filaNivelPrevio.hidden = !esquema.usaNivelPrevio;
    if (!esquema.usaNivelPrevio) {
      infoNivelPrevio.textContent = '';
    } else if (id === 'nrz-i' || id === 'manchester-diferencial') {
      etiquetaNivelPrevio.textContent = 'Nivel de la línea antes del primer bit';
      infoNivelPrevio.textContent = 'Las inversiones se cuentan a partir de este nivel.';
    } else {
      etiquetaNivelPrevio.textContent = 'Polaridad del primer pulso';
      infoNivelPrevio.textContent =
        'Polaridad del primer pulso distinto de 0; a partir de ahí los pulsos alternan. La señal parte de 0 V.';
    }
  }

  /** Bloque con nombre, regla y gráfico de un esquema. */
  function htmlEsquema(resultado, conResumen) {
    const { esquema, grupos } = resultado;
    let html = `
      <article class="senal-esquema">
        <h3>${esquema.nombre} <span class="senal-familia">${esquema.familia}</span></h3>
        <p class="senal-regla">${esquema.regla}</p>`;

    if (grupos.length) {
      html += `<ul class="senal-sustituciones">${grupos
        .map(
          (g) =>
            `<li>Bits ${g.inicio + 1} a ${g.fin + 1}: ${g.explicacion} <span class="valor-bits">${g.patron}</span></li>`
        )
        .join('')}</ul>`;
    }

    html += `<div class="senal-envoltorio">${svgSenal(resultado)}</div>`;

    if (conResumen) {
      html += `
        <dl class="lista-resultado senal-resumen">
          <dt>Cómo se representa</dt><dd>${esquema.representacion}</dd>
        </dl>`;
    }
    return html + '</article>';
  }

  /** Tabla de detalle bit a bit. */
  function renderDetalle(resultado, bits) {
    tituloLineaDetalle.textContent = `${resultado.esquema.nombre} — secuencia ${bits}`;
    cuerpoLineaDetalle.innerHTML = '';
    resultado.segmentos.forEach((s, i) => {
      const [a, b] = s.niveles;
      const nivel = a === b ? nivelATexto(a) : `${nivelATexto(a)} → ${nivelATexto(b)}`;
      const fila = document.createElement('tr');
      if (s.grupo !== null) fila.className = 'fila-sustitucion';
      fila.innerHTML = `
        <td>${i + 1}</td>
        <td class="celda-bits">${s.bit}</td>
        <td class="celda-bits">${nivel}${s.marca ? ` <span class="senal-marca--${s.marca}">(${s.marca})</span>` : ''}</td>
        <td>${s.nota}</td>
      `;
      cuerpoLineaDetalle.appendChild(fila);
    });
    bloqueLineaDetalle.hidden = false;
  }

  function ocultarResultados() {
    bloqueLineaSenal.hidden = true;
    bloqueLineaDetalle.hidden = true;
    lineaGraficos.innerHTML = '';
    cuerpoLineaDetalle.innerHTML = '';
  }

  // ---- Generar ----
  function generar() {
    errorLinea.textContent = '';
    const bits = inputLineaBits.value.trim();
    if (!esBinarioValido(bits)) {
      errorLinea.textContent = 'Ingresá una secuencia binaria válida (solo caracteres 0 y 1).';
      ocultarResultados();
      return;
    }

    const polaridad = Number(selectNivelPrevio.value);
    const opciones = { nivelPrevio: polaridad, primerPulso: polaridad };
    const id = selectEsquema.value;

    if (id === TODOS) {
      tituloLineaSenal.textContent = '2. Señal generada — comparación de todos los esquemas';
      lineaGraficos.innerHTML = ESQUEMAS_LINEA.map((e) => htmlEsquema(codificarLinea(bits, e.id, opciones), false)).join('');
      bloqueLineaDetalle.hidden = true;
      cuerpoLineaDetalle.innerHTML = '';
    } else {
      const resultado = codificarLinea(bits, id, opciones);
      tituloLineaSenal.textContent = `2. Señal generada — ${resultado.esquema.nombre}`;
      lineaGraficos.innerHTML = htmlEsquema(resultado, true);
      renderDetalle(resultado, bits);
    }
    bloqueLineaSenal.hidden = false;
  }

  btnLineaGenerar.addEventListener('click', generar);

  // Si ya hay una señal dibujada, se vuelve a dibujar al cambiar las opciones.
  function regenerarSiCorresponde() {
    if (!bloqueLineaSenal.hidden) generar();
  }
  selectEsquema.addEventListener('change', () => {
    actualizarNivelPrevio();
    regenerarSiCorresponde();
  });
  selectNivelPrevio.addEventListener('change', regenerarSiCorresponde);

  inputLineaBits.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generar();
  });

  btnLineaEjemplo.addEventListener('click', () => {
    inputLineaBits.value = SECUENCIA_EJEMPLO;
    generar();
  });

  btnLimpiarLinea.addEventListener('click', () => {
    inputLineaBits.value = '';
    errorLinea.textContent = '';
    ocultarResultados();
    inputLineaBits.focus();
  });

  actualizarNivelPrevio();
});
