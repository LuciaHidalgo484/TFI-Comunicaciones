document.addEventListener('DOMContentLoaded', () => {
  // ---- Menú desplegable (botón de las tres líneas) ----
  const btnAbrirMenu = document.getElementById('btnAbrirMenu');
  const btnCerrarMenu = document.getElementById('btnCerrarMenu');
  const menuLateral = document.getElementById('menuLateral');
  const menuFondo = document.getElementById('menuFondo');
  const moduloActual = document.getElementById('moduloActual');
  const btnVolverInicio = document.getElementById('btnVolverInicio');

  function abrirMenu() {
    menuLateral.inert = false;
    menuLateral.classList.add('abierto');
    menuFondo.classList.add('visible');
    btnAbrirMenu.setAttribute('aria-expanded', 'true');
    const activo = menuLateral.querySelector('.menu__link.activo') || btnCerrarMenu;
    activo.focus();
  }

  function cerrarMenu() {
    if (!menuLateral.classList.contains('abierto')) return;
    menuLateral.classList.remove('abierto');
    menuFondo.classList.remove('visible');
    menuLateral.inert = true;
    btnAbrirMenu.setAttribute('aria-expanded', 'false');
    btnAbrirMenu.focus();
  }

  btnAbrirMenu.addEventListener('click', () => {
    if (menuLateral.classList.contains('abierto')) cerrarMenu();
    else abrirMenu();
  });
  btnCerrarMenu.addEventListener('click', cerrarMenu);
  menuFondo.addEventListener('click', cerrarMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenu();
  });

  // ---- Navegación por módulos ----
  const enlacesMenu = document.querySelectorAll('.menu__link');
  const modulos = document.querySelectorAll('.modulo');

  function mostrarModulo(nombre) {
    modulos.forEach((m) => {
      m.hidden = m.dataset.modulo !== nombre;
    });
    // El botón "← Módulos" sólo se ve cuando se está dentro de un módulo.
    btnVolverInicio.hidden = nombre === 'inicio';
    // Dentro de un módulo se oculta la introducción y el módulo ocupa toda la pantalla.
    document.body.classList.toggle('modulo-abierto', nombre !== 'inicio');
    enlacesMenu.forEach((link) => {
      const activo = link.dataset.modulo === nombre;
      link.classList.toggle('activo', activo);
      if (activo) {
        link.setAttribute('aria-current', 'page');
        moduloActual.textContent = link.dataset.titulo || link.textContent.trim();
      } else {
        link.removeAttribute('aria-current');
      }
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  enlacesMenu.forEach((link) => {
    link.addEventListener('click', () => {
      mostrarModulo(link.dataset.modulo);
      cerrarMenu();
    });
  });

  // Botones dentro de las páginas que llevan a otro módulo (ej: "Ir a la práctica de CRC").
  document.querySelectorAll('[data-ir-modulo]').forEach((boton) => {
    boton.addEventListener('click', () => mostrarModulo(boton.dataset.irModulo));
  });

  mostrarModulo('inicio');

  // ---- Introducción (panel izquierdo): botón "Ver más / Ver menos" ----
  const btnVerMas = document.getElementById('btnVerMas');
  const textoVerMas = document.getElementById('textoVerMas');
  const introMas = document.getElementById('introMas');

  btnVerMas.addEventListener('click', () => {
    const abrir = introMas.hidden;
    introMas.hidden = !abrir;
    btnVerMas.setAttribute('aria-expanded', String(abrir));
    textoVerMas.textContent = abrir ? 'Ver menos' : 'Ver más';
  });

  // ---- Referencias al DOM ----
  const selectGenerador = document.getElementById('selectGenerador');
  const filaPersonalizado = document.getElementById('filaPersonalizado');
  const inputPersonalizado = document.getElementById('inputPersonalizado');
  const infoGenerador = document.getElementById('infoGenerador');

  const inputMensaje = document.getElementById('inputMensaje');
  const btnCalcular = document.getElementById('btnCalcular');
  const resultadoCalcular = document.getElementById('resultadoCalcular');
  const errorCalcular = document.getElementById('errorCalcular');

  const inputTrama = document.getElementById('inputTrama');
  const btnVerificar = document.getElementById('btnVerificar');
  const resultadoVerificar = document.getElementById('resultadoVerificar');
  const errorVerificar = document.getElementById('errorVerificar');

  const btnLimpiarGenerador = document.getElementById('btnLimpiarGenerador');
  const btnLimpiarCalcular = document.getElementById('btnLimpiarCalcular');
  const btnLimpiarVerificar = document.getElementById('btnLimpiarVerificar');
  const btnAlterarBit = document.getElementById('btnAlterarBit');

  const bloquePasos = document.getElementById('bloquePasos');
  const tituloPasos = document.getElementById('tituloPasos');
  const cuerpoPasos = document.getElementById('cuerpoPasos');

  const inputHammingDatos = document.getElementById('inputHammingDatos');
  const btnHammingCodificar = document.getElementById('btnHammingCodificar');
  const resultadoHammingCodificar = document.getElementById('resultadoHammingCodificar');
  const errorHammingCodificar = document.getElementById('errorHammingCodificar');

  const inputHammingTrama = document.getElementById('inputHammingTrama');
  const btnHammingCorregir = document.getElementById('btnHammingCorregir');
  const btnHammingAlterarBit = document.getElementById('btnHammingAlterarBit');
  const resultadoHammingCorregir = document.getElementById('resultadoHammingCorregir');
  const errorHammingCorregir = document.getElementById('errorHammingCorregir');
  const btnLimpiarHammingCodificar = document.getElementById('btnLimpiarHammingCodificar');
  const btnLimpiarHammingCorregir = document.getElementById('btnLimpiarHammingCorregir');

  const bloqueHammingDetalle = document.getElementById('bloqueHammingDetalle');
  const tituloHammingDetalle = document.getElementById('tituloHammingDetalle');
  const cuerpoHammingDetalle = document.getElementById('cuerpoHammingDetalle');

  // ---- Poblar el <select> con los polinomios estándar + Personalizado ----
  POLINOMIOS_ESTANDAR.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.nombre} — grado ${p.grado} (${p.uso})`;
    selectGenerador.appendChild(opt);
  });
  const optPersonalizado = document.createElement('option');
  optPersonalizado.value = 'personalizado';
  optPersonalizado.textContent = 'Personalizado…';
  selectGenerador.appendChild(optPersonalizado);
  selectGenerador.value = 'crc8';

  /** Devuelve el polinomio generador actualmente seleccionado (string). */
  function obtenerGeneradorActual() {
    if (selectGenerador.value === 'personalizado') {
      return inputPersonalizado.value.trim();
    }
    const p = buscarPolinomioPorId(selectGenerador.value);
    return p ? p.binario : '';
  }

  /** Actualiza el texto informativo (grado r, cantidad de bits, etc.). */
  function actualizarInfoGenerador() {
    filaPersonalizado.hidden = selectGenerador.value !== 'personalizado';
    const g = obtenerGeneradorActual();

    if (!g) {
      infoGenerador.textContent = 'Ingresá un polinomio generador binario que empiece en 1.';
      infoGenerador.classList.add('texto-error');
      return;
    }
    if (!esGeneradorValido(g)) {
      infoGenerador.textContent = 'El polinomio debe ser binario (solo 0 y 1) y empezar en 1.';
      infoGenerador.classList.add('texto-error');
      return;
    }
    infoGenerador.classList.remove('texto-error');
    const r = g.length - 1;
    infoGenerador.textContent =
      `Grado r = ${r} · ${g.length} bits · al calcular se agregan ${r} ceros de padding al mensaje`;
  }

  selectGenerador.addEventListener('change', actualizarInfoGenerador);
  inputPersonalizado.addEventListener('input', actualizarInfoGenerador);
  actualizarInfoGenerador();

  // ---- Validación en vivo: sólo se permiten '0' y '1' ----
  function permitirSoloBinario(input) {
    input.addEventListener('input', () => {
      const cursor = input.selectionStart;
      const largoPrevio = input.value.length;
      input.value = input.value.replace(/[^01]/g, '');
      const diferencia = largoPrevio - input.value.length;
      if (cursor !== null) {
        input.setSelectionRange(cursor - diferencia, cursor - diferencia);
      }
    });
  }
  permitirSoloBinario(inputMensaje);
  permitirSoloBinario(inputPersonalizado);
  permitirSoloBinario(inputTrama);
  permitirSoloBinario(inputHammingDatos);
  permitirSoloBinario(inputHammingTrama);

  // Qué apartado generó la tabla de pasos que se está mostrando
  // ('calcular' o 'verificar'), para que cada Limpiar borre sólo lo suyo.
  let origenPasos = null;

  /** Renderiza la tabla de detalle paso a paso de una división. */
  function renderPasos(pasos, contexto, origen) {
    origenPasos = origen;
    tituloPasos.textContent = contexto;
    cuerpoPasos.innerHTML = '';
    pasos.forEach((p) => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${p.paso}</td>
        <td class="celda-bits">${p.restoParcial}</td>
        <td class="celda-bits ${p.bitGuia === '1' ? 'bit-activo' : 'bit-inactivo'}">${p.bitGuia}</td>
        <td class="celda-bits">${p.xorContra}</td>
        <td class="celda-bits">${p.resultadoXor}</td>
        <td class="celda-bits">${p.bitBajado !== null ? p.bitBajado : '—'}</td>
      `;
      cuerpoPasos.appendChild(fila);
    });
    bloquePasos.hidden = false;
  }

  function ocultarPasos(origen) {
    if (origen && origen !== origenPasos) return;
    origenPasos = null;
    bloquePasos.hidden = true;
    cuerpoPasos.innerHTML = '';
  }

  // ---- Bloque 2: Calcular CRC ----
  btnCalcular.addEventListener('click', () => {
    errorCalcular.textContent = '';
    resultadoCalcular.innerHTML = '';

    const mensaje = inputMensaje.value.trim();
    const generador = obtenerGeneradorActual();

    if (!esBinarioValido(mensaje)) {
      errorCalcular.textContent = 'Ingresá un mensaje binario válido (solo caracteres 0 y 1).';
      return;
    }
    if (!esGeneradorValido(generador)) {
      errorCalcular.textContent = 'El polinomio generador no es válido: debe ser binario y empezar en 1.';
      return;
    }

    const { resto, tramaCompleta, pasos, r } = calcularCRC(mensaje, generador);

    resultadoCalcular.innerHTML = `
      <dl class="lista-resultado">
        <dt>Bits de redundancia (r)</dt><dd>${r}</dd>
        <dt>Resto (CRC)</dt><dd class="valor-bits">${formatearRestoPizarron(resto, generador)}</dd>
        <dt>Trama a transmitir</dt><dd class="valor-bits">${tramaCompleta}</dd>
      </dl>
    `;

    renderPasos(pasos, `Detalle del cálculo — mensaje ${mensaje} dividido por ${generador}`, 'calcular');
  });

  // ---- Bloque 3: Verificar trama recibida ----
  btnVerificar.addEventListener('click', () => {
    errorVerificar.textContent = '';
    resultadoVerificar.innerHTML = '';
    resultadoVerificar.classList.remove('estado-ok', 'estado-error');

    const trama = inputTrama.value.trim();
    const generador = obtenerGeneradorActual();

    if (!esBinarioValido(trama)) {
      errorVerificar.textContent = 'Ingresá una trama binaria válida (solo caracteres 0 y 1).';
      return;
    }
    if (!esGeneradorValido(generador)) {
      errorVerificar.textContent = 'El polinomio generador no es válido: debe ser binario y empezar en 1.';
      return;
    }

    const r = generador.length - 1;
    if (trama.length < r + 1) {
      errorVerificar.textContent =
        `La trama ingresada es demasiado corta: se necesitan al menos ${r + 1} bits para un generador de grado ${r}.`;
      return;
    }

    const { sinError, resto, pasos } = verificarCRC(trama, generador);

    resultadoVerificar.classList.add(sinError ? 'estado-ok' : 'estado-error');
    resultadoVerificar.innerHTML = `
      <p class="veredicto">${sinError ? 'Sin error detectado' : 'Error detectado'}</p>
      <p class="detalle-veredicto">Resto de la división: <span class="valor-bits">${formatearRestoPizarron(resto, generador)}</span></p>
    `;

    renderPasos(pasos, `Detalle de la verificación — trama ${trama} dividida por ${generador}`, 'verificar');
  });

  // ---- Botones Limpiar (módulo CRC, uno por apartado) ----
  btnLimpiarGenerador.addEventListener('click', () => {
    selectGenerador.value = 'crc8';
    inputPersonalizado.value = '';
    actualizarInfoGenerador();
    selectGenerador.focus();
  });

  btnLimpiarCalcular.addEventListener('click', () => {
    inputMensaje.value = '';
    resultadoCalcular.innerHTML = '';
    errorCalcular.textContent = '';
    ocultarPasos('calcular');
    inputMensaje.focus();
  });

  btnLimpiarVerificar.addEventListener('click', () => {
    inputTrama.value = '';
    resultadoVerificar.innerHTML = '';
    resultadoVerificar.classList.remove('estado-ok', 'estado-error');
    errorVerificar.textContent = '';
    ocultarPasos('verificar');
    inputTrama.focus();
  });

  // ---- Botón Alterar un bit (para demostrar la detección de errores) ----
  btnAlterarBit.addEventListener('click', () => {
    const trama = inputTrama.value.trim();
    if (!esBinarioValido(trama)) {
      errorVerificar.textContent = 'Cargá primero una trama válida en el campo de verificación.';
      return;
    }
    const posicion = Math.floor(Math.random() * trama.length);
    const bits = trama.split('');
    bits[posicion] = bits[posicion] === '0' ? '1' : '0';
    inputTrama.value = bits.join('');
    errorVerificar.textContent = `Se invirtió el bit en la posición ${posicion + 1} (de izquierda a derecha).`;
  });

  // =======================================================================
  // Módulo Hamming: corrección de errores
  // =======================================================================

  // Qué apartado generó la tabla de detalle ('codificar' o 'corregir').
  let origenHammingDetalle = null;

  /** Renderiza la tabla de detalle de los bits de paridad de Hamming. */
  function renderHammingDetalle(detalle, contexto, origen) {
    origenHammingDetalle = origen;
    tituloHammingDetalle.textContent = contexto;
    cuerpoHammingDetalle.innerHTML = '';
    detalle.forEach((d) => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${d.bit}</td>
        <td class="celda-bits">${d.posicion}</td>
        <td class="celda-bits">${d.posicionesCubiertas.join(', ')}</td>
        <td class="celda-bits ${d.valor === '1' || d.resultado === '1' ? 'bit-activo' : 'bit-inactivo'}">${d.valor !== undefined ? d.valor : d.resultado}</td>
      `;
      cuerpoHammingDetalle.appendChild(fila);
    });
    bloqueHammingDetalle.hidden = false;
  }

  function ocultarHammingDetalle(origen) {
    if (origen && origen !== origenHammingDetalle) return;
    origenHammingDetalle = null;
    bloqueHammingDetalle.hidden = true;
    cuerpoHammingDetalle.innerHTML = '';
  }

  // ---- Bloque 1 (módulo Hamming): Codificar ----
  btnHammingCodificar.addEventListener('click', () => {
    errorHammingCodificar.textContent = '';
    resultadoHammingCodificar.innerHTML = '';

    const datos = inputHammingDatos.value.trim();
    if (!esBinarioValido(datos)) {
      errorHammingCodificar.textContent = 'Ingresá un mensaje binario válido (solo caracteres 0 y 1).';
      return;
    }

    const { trama, n, p, total, detalleParidad } = codificarHamming(datos);

    resultadoHammingCodificar.innerHTML = `
      <dl class="lista-resultado">
        <dt>Bits de datos (n)</dt><dd>${n}</dd>
        <dt>Bits de paridad (p)</dt><dd>${p}</dd>
        <dt>Largo total (n + p)</dt><dd>${total}</dd>
        <dt>Trama codificada</dt><dd class="valor-bits">${trama}</dd>
      </dl>
    `;

    inputHammingTrama.value = trama;
    renderHammingDetalle(detalleParidad, `Bits de paridad calculados para el mensaje ${datos}`, 'codificar');
  });

  // ---- Bloque 2 (módulo Hamming): Detectar y corregir ----
  btnHammingCorregir.addEventListener('click', () => {
    errorHammingCorregir.textContent = '';
    resultadoHammingCorregir.innerHTML = '';
    resultadoHammingCorregir.classList.remove('estado-ok', 'estado-error');

    const trama = inputHammingTrama.value.trim();
    if (!esBinarioValido(trama)) {
      errorHammingCorregir.textContent = 'Ingresá una trama binaria válida (solo caracteres 0 y 1).';
      return;
    }
    if (trama.length < 3) {
      errorHammingCorregir.textContent = 'La trama es demasiado corta para contener bits de paridad de Hamming.';
      return;
    }

    const { sinError, posicionError, sindromeBinario, tramaCorregida, datosExtraidos, detalleSindrome } =
      decodificarHamming(trama);

    resultadoHammingCorregir.classList.add(sinError ? 'estado-ok' : 'estado-error');
    resultadoHammingCorregir.innerHTML = `
      <p class="veredicto">${sinError ? 'Sin error detectado' : `Error detectado en la posición ${posicionError}`}</p>
      <dl class="lista-resultado">
        <dt>Síndrome</dt><dd class="valor-bits">${sindromeBinario}</dd>
        <dt>Trama corregida</dt><dd class="valor-bits">${tramaCorregida}</dd>
        <dt>Datos n puros</dt><dd class="valor-bits">${datosExtraidos}</dd>
      </dl>
    `;

    renderHammingDetalle(detalleSindrome, `Verificación de cada bit de paridad — trama ${trama}`, 'corregir');
  });

  // ---- Botón Alterar un bit (para demostrar la corrección) ----
  btnHammingAlterarBit.addEventListener('click', () => {
    const trama = inputHammingTrama.value.trim();
    if (!esBinarioValido(trama)) {
      errorHammingCorregir.textContent = 'Cargá primero una trama válida en el campo de corrección.';
      return;
    }
    const indice = Math.floor(Math.random() * trama.length);
    const bits = trama.split('');
    bits[indice] = bits[indice] === '0' ? '1' : '0';
    inputHammingTrama.value = bits.join('');
    const posicion = posicionDeIndice(indice, trama.length);
    errorHammingCorregir.textContent = `Se invirtió el bit de la posición ${posicion}.`;
  });

  // ---- Botones Limpiar (módulo Hamming, uno por apartado) ----
  btnLimpiarHammingCodificar.addEventListener('click', () => {
    inputHammingDatos.value = '';
    resultadoHammingCodificar.innerHTML = '';
    errorHammingCodificar.textContent = '';
    ocultarHammingDetalle('codificar');
    inputHammingDatos.focus();
  });

  btnLimpiarHammingCorregir.addEventListener('click', () => {
    inputHammingTrama.value = '';
    resultadoHammingCorregir.innerHTML = '';
    resultadoHammingCorregir.classList.remove('estado-ok', 'estado-error');
    errorHammingCorregir.textContent = '';
    ocultarHammingDetalle('corregir');
    inputHammingTrama.focus();
  });

  // =======================================================================
  // Ventana compartida: conversor de texto a binario
  // Cada módulo tiene un botón .btn-conversor con data-destino (id del
  // input que recibe el binario) y data-modulo-nombre (texto del botón).
  // =======================================================================
  const dialogoTexto = document.getElementById('dialogoTexto');
  const inputTextoPlano = document.getElementById('inputTextoPlano');
  const errorTexto = document.getElementById('errorTexto');
  const resultadoTexto = document.getElementById('resultadoTexto');
  const cuerpoTexto = document.getElementById('cuerpoTexto');
  const cantidadCaracteres = document.getElementById('cantidadCaracteres');
  const cantidadBits = document.getElementById('cantidadBits');
  const binarioTexto = document.getElementById('binarioTexto');
  const btnUsarBinario = document.getElementById('btnUsarBinario');
  const btnCopiarBinario = document.getElementById('btnCopiarBinario');

  let inputDestino = null;
  let binarioActual = '';

  function crearCelda(texto, clase) {
    const td = document.createElement('td');
    td.textContent = texto;
    if (clase) td.className = clase;
    return td;
  }

  function actualizarConversion() {
    const texto = inputTextoPlano.value;
    const { caracteres, binario, invalidos } = textoABinario(texto);
    binarioActual = binario;

    cuerpoTexto.innerHTML = '';
    caracteres.forEach((c) => {
      const fila = document.createElement('tr');
      if (!c.valido) fila.className = 'fila-invalida';
      fila.appendChild(crearCelda(nombreVisibleCaracter(c.caracter)));
      fila.appendChild(crearCelda(c.valido ? String(c.codigo) : `${c.codigo} (no es ASCII)`));
      fila.appendChild(crearCelda(c.valido ? c.binario : '—', 'celda-bits'));
      cuerpoTexto.appendChild(fila);
    });

    errorTexto.textContent = invalidos.length
      ? `Estos caracteres no pertenecen al ASCII de 7 bits y se omiten: ${invalidos.join(' ')}`
      : '';

    const validos = caracteres.filter((c) => c.valido).length;
    cantidadCaracteres.textContent = String(validos);
    cantidadBits.textContent = `${binario.length} (${validos} × 8)`;
    binarioTexto.textContent = binario || '—';

    resultadoTexto.hidden = caracteres.length === 0;
    btnUsarBinario.disabled = binario.length === 0;
    btnCopiarBinario.disabled = binario.length === 0;
    btnCopiarBinario.textContent = 'Copiar';
  }

  function abrirConversor(boton) {
    inputDestino = document.getElementById(boton.dataset.destino);
    btnUsarBinario.textContent = `Usar en ${boton.dataset.moduloNombre}`;
    inputTextoPlano.value = '';
    actualizarConversion();
    dialogoTexto.showModal();
    inputTextoPlano.focus();
  }

  document.querySelectorAll('.btn-conversor').forEach((boton) => {
    boton.addEventListener('click', () => abrirConversor(boton));
  });

  inputTextoPlano.addEventListener('input', actualizarConversion);

  btnUsarBinario.addEventListener('click', () => {
    if (!inputDestino || !binarioActual) return;
    inputDestino.value = binarioActual;
    inputDestino.dispatchEvent(new Event('input', { bubbles: true }));
    dialogoTexto.close();
    inputDestino.focus();
  });

  btnCopiarBinario.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(binarioActual);
      btnCopiarBinario.textContent = 'Copiado ✓';
    } catch {
      btnCopiarBinario.textContent = 'No se pudo copiar';
    }
  });

  document.getElementById('btnCerrarDialogoTexto').addEventListener('click', () => dialogoTexto.close());
  document.getElementById('btnCancelarDialogoTexto').addEventListener('click', () => dialogoTexto.close());

  // Clic sobre el fondo oscuro (fuera del rectángulo) también cierra.
  dialogoTexto.addEventListener('click', (e) => {
    if (e.target !== dialogoTexto) return;
    const r = dialogoTexto.getBoundingClientRect();
    const fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fuera) dialogoTexto.close();
  });
});
