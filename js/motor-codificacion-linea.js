/**
 * motor-codificacion-linea.js
 * ---------------------------------------------------------------------
 * Motor de codificación de línea (Unidad 7 · Técnicas de transmisión de
 * la información; marco teórico, sección 8.5). Funciones PURAS: no leen
 * ni modifican el DOM.
 *
 * Representación de la señal: cada bit se divide en dos mitades y cada
 * mitad tiene un nivel: +1 (voltaje positivo), 0 (cero voltios) o -1
 * (voltaje negativo). Los esquemas sin cambio a mitad de bit repiten el
 * mismo nivel en las dos mitades.
 *
 * En B8ZS y HDB3, "B" es un pulso bipolar válido (respeta la alternancia
 * de AMI) y "V" es una violación (repite la polaridad del pulso anterior).
 * ---------------------------------------------------------------------
 */

/**
 * Catálogo de esquemas. Los textos de representación, ventajas y
 * problemas siguen la Tabla 3 del pre-proyecto.
 *
 * usaNivelPrevio: el resultado depende del nivel de la línea antes del
 * primer bit (NRZ-I, Manchester diferencial) o de la polaridad elegida
 * para el primer pulso (AMI, B8ZS, HDB3).
 * arrancaEnCero: la señal se dibuja partiendo del punto (0, 0), ya que
 * antes de la secuencia la línea bipolar está en reposo (cero voltios).
 */
const ESQUEMAS_LINEA = [
  {
    id: 'nrz-unipolar',
    nombre: 'NRZ unipolar',
    familia: 'Unipolar',
    usaNivelPrevio: false,
    regla:
      'Un 1 se representa con voltaje positivo y un 0 con voltaje cero, durante todo el bit (no retorna a cero en la mitad).',
    representacion: '1 = voltaje positivo; 0 = voltaje cero.',
    ventajas: 'Es el más simple.',
    problemas: 'Componente DC; mala inmunidad al ruido, autosincronización y transparencia.',
  },
  {
    id: 'nrz-l',
    nombre: 'NRZ-L',
    familia: 'Polar NRZ',
    usaNivelPrevio: false,
    regla:
      'El nivel de voltaje determina el valor del bit: el 0 corresponde al nivel alto (+) y el 1 al nivel bajo (−).',
    representacion: 'Polar: el nivel determina el bit (0 = alto, 1 = bajo).',
    ventajas: 'Utiliza niveles positivo y negativo.',
    problemas: 'Componente DC; problemas de sincronía con muchos 0 o 1 seguidos. Uso: RS-232.',
  },
  {
    id: 'nrz-i',
    nombre: 'NRZ-I',
    familia: 'Polar NRZ',
    usaNivelPrevio: true,
    regla:
      'Una inversión del nivel al comienzo del bit indica un 1; la ausencia de cambio indica un 0.',
    representacion: 'Polar: la inversión indica un 1.',
    ventajas: 'Utiliza niveles positivo y negativo.',
    problemas: 'Componente DC; problemas de autosincronización, sobre todo con series de 0.',
  },
  {
    id: 'rz',
    nombre: 'RZ',
    familia: 'Polar RZ',
    usaNivelPrevio: false,
    regla:
      'Tres valores: positivo, negativo y cero. Un 1 es positivo en la primera mitad del bit y un 0 es negativo; en la segunda mitad la señal siempre vuelve a cero.',
    representacion: 'Tres valores: positivo, negativo y cero; la señal cambia durante el bit.',
    ventajas: 'Soluciona la autosincronización de NRZ; sin problemas de DC.',
    problemas: 'Mayor ancho de banda (dos cambios por bit); más compleja de crear y de discernir. Ya no se utiliza.',
  },
  {
    id: 'manchester',
    nombre: 'Manchester',
    familia: 'Polar bifásica',
    usaNivelPrevio: false,
    regla:
      'La señal cambia en la mitad de cada bit: el 0 es una transición descendente (de + a −) y el 1 una transición ascendente (de − a +).',
    representacion: 'Cambio en el medio de cada bit: 0 baja, 1 sube.',
    ventajas: 'Autosincronización, mayor inmunidad al ruido y transparencia.',
    problemas: 'Mayor ancho de banda: no apta para larga distancia. Se usa en LAN Ethernet.',
  },
  {
    id: 'manchester-diferencial',
    nombre: 'Manchester diferencial',
    familia: 'Polar bifásica',
    usaNivelPrevio: true,
    regla:
      'Siempre hay una transición en la mitad del bit (sirve para sincronizar). Al comienzo del bit, la ausencia de inversión indica un 1 y la presencia de inversión indica un 0.',
    representacion: 'Transición en el medio de cada bit; inversión al comienzo = 0.',
    ventajas: 'Autosincronización, mayor inmunidad al ruido y transparencia.',
    problemas: 'Mayor ancho de banda: no apta para larga distancia. Se usa en LAN Token Ring.',
  },
  {
    id: 'ami',
    nombre: 'AMI',
    familia: 'Bipolar',
    arrancaEnCero: true,
    usaNivelPrevio: true,
    regla:
      'Tres niveles. Los 1 (marcas) se representan con pulsos que alternan entre positivo y negativo; el 0 es cero voltios.',
    representacion: 'Tres niveles; los 1 alternan + y −; el 0 es cero voltios.',
    ventajas: 'Menor ancho de banda que RZ y bifásica; sin componente DC.',
    problemas: 'Una larga cadena de 0 pierde la autosincronización. Larga distancia.',
  },
  {
    id: 'b8zs',
    nombre: 'B8ZS',
    familia: 'Bipolar con aleatorización',
    arrancaEnCero: true,
    usaNivelPrevio: true,
    regla:
      'Es AMI, pero cada grupo de ocho 0 consecutivos se sustituye por 000VB0VB. Si el último pulso fue positivo queda 000+−0−+ y, si fue negativo, 000−+0+−. El receptor reconoce las violaciones y lo interpreta como ocho 0.',
    representacion: 'AMI con sustitución de ocho 0 por 000VB0VB.',
    ventajas: 'Mantiene la sincronización con largas cadenas de 0.',
    problemas: 'Se usa normalmente en Norteamérica.',
  },
  {
    id: 'hdb3',
    nombre: 'HDB3',
    familia: 'Bipolar con aleatorización',
    arrancaEnCero: true,
    usaNivelPrevio: true,
    regla:
      'Es AMI, pero cada grupo de cuatro 0 consecutivos se sustituye según la cantidad de pulsos distintos de 0 desde la última sustitución: si es impar se usa 000V y, si es par, B00V. Al comenzar se toma esa cantidad como par (0).',
    representacion: 'AMI con sustitución de cuatro 0 por 000V o B00V.',
    ventajas: 'Garantiza la sincronización; los pulsos entre sustituciones son siempre pares.',
    problemas: 'Se usa normalmente fuera de Norteamérica.',
  },
];

/**
 * Busca un esquema por su id.
 * @param {string} id
 * @returns {Object|null}
 */
function buscarEsquemaLinea(id) {
  return ESQUEMAS_LINEA.find((e) => e.id === id) || null;
}

/** Signo como texto: +1 → '+', -1 → '−', 0 → '0'. */
function nivelATexto(nivel) {
  if (nivel > 0) return '+';
  if (nivel < 0) return '−';
  return '0';
}

/** Crea el segmento de un bit. */
function segmento(bit, niveles, nota, marca = null, grupo = null) {
  return { bit, niveles, nota, marca, grupo };
}

// ---- Esquemas sin memoria -------------------------------------------

function codificarNrzUnipolar(bits) {
  return bits.split('').map((b) =>
    b === '1' ? segmento(b, [1, 1], '1 → voltaje positivo') : segmento(b, [0, 0], '0 → voltaje cero')
  );
}

function codificarNrzL(bits) {
  return bits.split('').map((b) =>
    b === '0' ? segmento(b, [1, 1], '0 → nivel alto') : segmento(b, [-1, -1], '1 → nivel bajo')
  );
}

function codificarRz(bits) {
  return bits.split('').map((b) =>
    b === '1'
      ? segmento(b, [1, 0], '1 → positivo y vuelve a 0')
      : segmento(b, [-1, 0], '0 → negativo y vuelve a 0')
  );
}

function codificarManchester(bits) {
  return bits.split('').map((b) =>
    b === '0'
      ? segmento(b, [1, -1], '0 → transición descendente')
      : segmento(b, [-1, 1], '1 → transición ascendente')
  );
}

// ---- Esquemas que dependen del nivel previo ------------------------

function codificarNrzI(bits, nivelPrevio) {
  let nivel = nivelPrevio;
  return bits.split('').map((b) => {
    if (b === '1') {
      nivel = -nivel;
      return segmento(b, [nivel, nivel], '1 → se invierte el nivel');
    }
    return segmento(b, [nivel, nivel], '0 → se mantiene el nivel');
  });
}

function codificarManchesterDiferencial(bits, nivelPrevio) {
  let nivel = nivelPrevio; // nivel al final del bit anterior
  return bits.split('').map((b) => {
    const inicio = b === '0' ? -nivel : nivel;
    nivel = -inicio;
    return segmento(
      b,
      [inicio, -inicio],
      b === '0' ? '0 → inversión al comienzo' : '1 → sin inversión al comienzo'
    );
  });
}

function codificarAmi(bits, ultimoPulso) {
  let ultimo = ultimoPulso;
  return bits.split('').map((b) => {
    if (b === '1') {
      ultimo = -ultimo;
      return segmento(b, [ultimo, ultimo], `1 → pulso ${nivelATexto(ultimo)} (alterna)`);
    }
    return segmento(b, [0, 0], '0 → cero voltios');
  });
}

/**
 * B8ZS: AMI + sustitución de cada grupo de ocho 0 por 000VB0VB.
 * Con L = polaridad del último pulso: 0 0 0 L −L 0 −L L. Al terminar,
 * el último pulso vuelve a tener polaridad L, así que AMI sigue igual.
 */
function codificarB8zs(bits, ultimoPulso) {
  const segmentos = [];
  const grupos = [];
  let ultimo = ultimoPulso;
  let i = 0;

  while (i < bits.length) {
    if (bits.substr(i, 8) === '00000000') {
      const L = ultimo;
      const patron = [0, 0, 0, L, -L, 0, -L, L];
      const marcas = [null, null, null, 'V', 'B', null, 'V', 'B'];
      const grupo = grupos.length;
      grupos.push({
        inicio: i,
        fin: i + 7,
        patron: '000VB0VB',
        niveles: patron.map(nivelATexto).join(''),
        explicacion: `Ocho 0 con último pulso ${nivelATexto(L)} → ${patron.map(nivelATexto).join('')}`,
      });
      patron.forEach((nivel, k) => {
        const nota = marcas[k]
          ? `Sustitución B8ZS: ${marcas[k]} (${marcas[k] === 'V' ? 'violación' : 'bipolar válido'})`
          : 'Sustitución B8ZS: 0';
        segmentos.push(segmento('0', [nivel, nivel], nota, marcas[k], grupo));
      });
      ultimo = L;
      i += 8;
      continue;
    }

    const b = bits[i];
    if (b === '1') {
      ultimo = -ultimo;
      segmentos.push(segmento(b, [ultimo, ultimo], `1 → pulso ${nivelATexto(ultimo)} (AMI)`));
    } else {
      segmentos.push(segmento(b, [0, 0], '0 → cero voltios'));
    }
    i++;
  }

  return { segmentos, grupos };
}

/**
 * HDB3: AMI + sustitución de cada grupo de cuatro 0.
 *  - Pulsos desde la última sustitución impares → 000V (V = polaridad
 *    del último pulso).
 *  - Pares → B00V (B = opuesto al último pulso; V = misma polaridad
 *    que B).
 */
function codificarHdb3(bits, ultimoPulso) {
  const segmentos = [];
  const grupos = [];
  let ultimo = ultimoPulso;
  let pulsos = 0; // pulsos distintos de 0 desde la última sustitución
  let i = 0;

  while (i < bits.length) {
    if (bits.substr(i, 4) === '0000') {
      const grupo = grupos.length;
      const impar = pulsos % 2 === 1;
      let patron;
      let marcas;
      if (impar) {
        patron = [0, 0, 0, ultimo];
        marcas = [null, null, null, 'V'];
      } else {
        const B = -ultimo;
        patron = [B, 0, 0, B];
        marcas = ['B', null, null, 'V'];
        ultimo = B;
      }
      grupos.push({
        inicio: i,
        fin: i + 3,
        patron: impar ? '000V' : 'B00V',
        niveles: patron.map(nivelATexto).join(''),
        explicacion: `${pulsos} pulso(s) desde la última sustitución (${impar ? 'impar' : 'par'}) → ${
          impar ? '000V' : 'B00V'
        } = ${patron.map(nivelATexto).join('')}`,
      });
      patron.forEach((nivel, k) => {
        const nota = marcas[k]
          ? `Sustitución HDB3: ${marcas[k]} (${marcas[k] === 'V' ? 'violación' : 'bipolar válido'})`
          : 'Sustitución HDB3: 0';
        segmentos.push(segmento('0', [nivel, nivel], nota, marcas[k], grupo));
      });
      pulsos = 0;
      i += 4;
      continue;
    }

    const b = bits[i];
    if (b === '1') {
      ultimo = -ultimo;
      pulsos++;
      segmentos.push(segmento(b, [ultimo, ultimo], `1 → pulso ${nivelATexto(ultimo)} (AMI)`));
    } else {
      segmentos.push(segmento(b, [0, 0], '0 → cero voltios'));
    }
    i++;
  }

  return { segmentos, grupos };
}

/**
 * Codifica una secuencia de bits con el esquema indicado.
 *
 * @param {string} bits - cadena de '0' y '1'
 * @param {string} esquemaId - id de ESQUEMAS_LINEA
 * @param {{ nivelPrevio?: number, primerPulso?: number }} [opciones]
 *   nivelPrevio (+1 o -1, por defecto +1): en NRZ-I y Manchester
 *     diferencial, nivel de la línea antes del primer bit.
 *   primerPulso (+1 o -1, por defecto +1): en AMI, B8ZS y HDB3,
 *     polaridad del primer pulso distinto de 0 (el último pulso
 *     "anterior" a la secuencia se toma con la polaridad opuesta).
 * @returns {{ esquema: Object, segmentos: Array<{bit: string,
 *   niveles: number[], nota: string, marca: (string|null),
 *   grupo: (number|null)}>, grupos: Array<Object> }}
 */
function codificarLinea(bits, esquemaId, opciones = {}) {
  const esquema = buscarEsquemaLinea(esquemaId);
  if (!esquema) throw new Error(`Esquema desconocido: ${esquemaId}`);
  const previo = opciones.nivelPrevio === -1 ? -1 : 1;
  // Para alternar, AMI/B8ZS/HDB3 parten del pulso "anterior", que es el
  // opuesto al primer pulso elegido.
  const ultimoPulso = opciones.primerPulso === -1 ? 1 : -1;

  let resultado;
  switch (esquemaId) {
    case 'nrz-unipolar':
      resultado = { segmentos: codificarNrzUnipolar(bits), grupos: [] };
      break;
    case 'nrz-l':
      resultado = { segmentos: codificarNrzL(bits), grupos: [] };
      break;
    case 'nrz-i':
      resultado = { segmentos: codificarNrzI(bits, previo), grupos: [] };
      break;
    case 'rz':
      resultado = { segmentos: codificarRz(bits), grupos: [] };
      break;
    case 'manchester':
      resultado = { segmentos: codificarManchester(bits), grupos: [] };
      break;
    case 'manchester-diferencial':
      // nivelInicial: nivel de la línea antes del primer bit. Se dibuja para
      // que se vea la inversión inicial cuando la secuencia arranca con 0.
      resultado = {
        segmentos: codificarManchesterDiferencial(bits, previo),
        grupos: [],
        nivelInicial: previo,
      };
      break;
    case 'ami':
      resultado = { segmentos: codificarAmi(bits, ultimoPulso), grupos: [] };
      break;
    case 'b8zs':
      resultado = codificarB8zs(bits, ultimoPulso);
      break;
    case 'hdb3':
      resultado = codificarHdb3(bits, ultimoPulso);
      break;
  }

  return { esquema, ...resultado };
}
