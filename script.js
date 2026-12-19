/* ============================================================
   BUSCADOR DE MESAS
   Parte 1: motor de búsqueda (funciones puras, sin DOM)
   Parte 2: interfaz (solo se ejecuta dentro de la página)
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- PARTE 1: MOTOR DE BÚSQUEDA ---------- */

  var MAX_SUGERENCIAS = 6;

  // Minúsculas, sin tildes, sin signos, espacios simples.
  function normalizar(texto) {
    return String(texto == null ? '' : texto)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Prepara la lista una sola vez: normaliza, separa palabras y quita repetidos.
  function crearIndice(lista) {
    var vistos = Object.create(null);
    var indice = [];
    (Array.isArray(lista) ? lista : []).forEach(function (g) {
      if (!g || typeof g.nombre !== 'string') return;
      if (g.mesa === undefined || g.mesa === null || String(g.mesa).trim() === '') return;
      var norm = normalizar(g.nombre);
      if (!norm) return;
      var clave = norm + '|' + String(g.mesa).trim();
      if (vistos[clave]) return;
      vistos[clave] = true;
      indice.push({
        id: g.id,
        nombre: g.nombre.replace(/\s+/g, ' ').trim(),
        mesa: g.mesa,
        norm: norm,
        tokens: norm.split(' ')
      });
    });
    return indice;
  }

  // Distancia de edición (inserción, borrado, cambio y letras intercambiadas).
  // Se detiene pronto si supera "max".
  function distancia(a, b, max) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    var prev2 = null, prev = [], cur, i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i];
      var minFila = i;
      for (j = 1; j <= lb; j++) {
        var coste = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + coste);
        if (i > 1 && j > 1 &&
            a.charCodeAt(i - 1) === b.charCodeAt(j - 2) &&
            a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) {
          v = Math.min(v, prev2[j - 2] + 1);
        }
        cur[j] = v;
        if (v < minFila) minFila = v;
      }
      if (minFila > max) return max + 1;
      prev2 = prev;
      prev = cur;
    }
    return prev[lb];
  }

  // Compara una palabra escrita (q) con una palabra del invitado (t).
  // Devuelve { puntos, aprox } o null si no se parecen lo suficiente.
  function puntuarToken(q, t) {
    if (q === t) return { puntos: 100, aprox: false };
    if (t.indexOf(q) === 0) return { puntos: 85 - Math.min(15, t.length - q.length), aprox: false };
    if (q.length >= 3 && t.indexOf(q) > 0) return { puntos: 55, aprox: false };
    if (q.length >= 4) {
      var max = q.length >= 6 ? 2 : 1;
      var d = distancia(q, t, max);
      var puntos = 40 - d * 10;
      var dPref = distancia(q, t.slice(0, q.length), max); // por si aún está escribiendo
      if (dPref <= max && 35 - dPref * 10 > (d <= max ? puntos : 0)) {
        d = dPref;
        puntos = 35 - dPref * 10;
      }
      if (d <= max) return { puntos: puntos, aprox: true };
    }
    return null;
  }

  // Puntúa un invitado: todas las palabras escritas deben encontrar pareja.
  function evaluar(consultaNorm, qTokens, g) {
    var usados = [], total = 0, aprox = false, enOrden = true, ultimo = -1;
    for (var i = 0; i < qTokens.length; i++) {
      var mejor = null, mejorIdx = -1;
      for (var k = 0; k < g.tokens.length; k++) {
        if (usados[k]) continue;
        var r = puntuarToken(qTokens[i], g.tokens[k]);
        if (r && (!mejor || r.puntos > mejor.puntos)) { mejor = r; mejorIdx = k; }
      }
      if (!mejor) return null;
      usados[mejorIdx] = true;
      total += mejor.puntos;
      if (mejor.aprox) aprox = true;
      if (mejorIdx < ultimo) enOrden = false;
      ultimo = mejorIdx;
    }
    if (g.norm.indexOf(consultaNorm) === 0) total += 20;
    if (enOrden) total += 8;
    total -= (g.tokens.length - qTokens.length) * 0.5;
    return { invitado: g, puntos: total, aprox: aprox };
  }

  // Busca y ordena. Si hay coincidencias claras, ignora las aproximadas.
  function buscar(indice, texto) {
    var consulta = normalizar(texto);
    var vacio = { coincidencias: [], aproximado: false, total: 0, consulta: consulta };
    if (consulta.length < 2) return vacio;
    var qTokens = consulta.split(' ').slice(0, 8);
    var exactos = [], aproximados = [];
    for (var i = 0; i < indice.length; i++) {
      var r = evaluar(consulta, qTokens, indice[i]);
      if (!r) continue;
      (r.aprox ? aproximados : exactos).push(r);
    }
    var usar = exactos.length ? exactos : aproximados;
    usar.sort(function (a, b) {
      return (b.puntos - a.puntos) || a.invitado.nombre.localeCompare(b.invitado.nombre, 'es');
    });
    return {
      coincidencias: usar.map(function (r) { return r.invitado; }),
      aproximado: !exactos.length && aproximados.length > 0,
      total: usar.length,
      consulta: consulta
    };
  }

  function formatearMesa(mesa) {
    var s = String(mesa).trim();
    return /^\d+$/.test(s) ? (s.length < 2 ? '0' + s : s) : s;
  }

  var Motor = {
    normalizar: normalizar,
    crearIndice: crearIndice,
    buscar: buscar,
    distancia: distancia,
    formatearMesa: formatearMesa,
    MAX_SUGERENCIAS: MAX_SUGERENCIAS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
  global.MotorBusqueda = Motor;

  /* ---------- PARTE 2: INTERFAZ ---------- */

  if (typeof document === 'undefined' || !document.getElementById('buscador')) return;

  function iniciar() {
    var $ = function (id) { return document.getElementById(id); };
    var input = $('buscador'), lista = $('sugerencias'), aviso = $('aviso');
    var btnBorrar = $('btn-borrar'), btnVoz = $('btn-voz'), btnOtra = $('btn-otra');
    var vistaBusqueda = $('vista-busqueda'), vistaResultado = $('vista-resultado');
    var resNombre = $('res-nombre'), resMesa = $('res-mesa'), tarjeta = $('tarjeta');

    var MSG = {
      vacio: 'Escribe tu nombre para buscar tu mesa.',
      noEncontrado: 'No encontramos ese nombre. Verifica cómo lo escribiste o solicita ayuda a nuestro equipo de bienvenida.',
      varias: 'Hay varias coincidencias. Toca tu nombre para confirmar.',
      una: '¿Eres tú? Toca tu nombre para confirmar.',
      aprox: '¿Quisiste decir…? Toca tu nombre para confirmar.',
      sinLista: 'Estamos preparando la lista de invitados. Por favor, consulta con nuestro equipo de bienvenida.',
      vozNoDisponible: 'No pudimos usar el micrófono. Puedes escribir tu nombre en el buscador.',
      vozNada: 'No escuchamos nada. Inténtalo de nuevo o escribe tu nombre.',
      vozNoEntendido: 'No logramos entender el nombre con claridad. Inténtalo de nuevo o escríbelo.',
      escuchando: 'Te escuchamos… di tu nombre.'
    };

    // Datos del evento (opcionales)
    try {
      if (typeof evento !== 'undefined' && evento) {
        if (evento.nombre) {
          $('titulo').textContent = evento.nombre;
          document.title = evento.nombre + ' · Encuentra tu mesa';
        }
        $('detalle').textContent = evento.detalle || '';
        $('detalle').hidden = !evento.detalle;
        var fechaEvento = $('fecha-evento');
        if (fechaEvento) {
          fechaEvento.textContent = evento.fecha || '';
          fechaEvento.hidden = !evento.fecha;
        }
        if (evento.mensaje) $('mensaje').textContent = evento.mensaje;
      }
    } catch (e) { /* el encabezado usa los textos por defecto */ }

    // La lista se prepara una sola vez.
    var indice = [];
    try {
      indice = crearIndice(typeof invitados !== 'undefined' ? invitados : []);
    } catch (e) { indice = []; }

    var actuales = [];
    var activo = -1;
    var ultimaBusqueda = null;

    function mostrarAviso(texto, tipo) {
      aviso.textContent = texto || '';
      aviso.className = 'aviso' + (tipo ? ' aviso--' + tipo : '');
      aviso.hidden = !texto;
    }

    function cerrarLista() {
      lista.hidden = true;
      lista.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      activo = -1;
    }

    function marcarActivo(n) {
      var items = lista.querySelectorAll('li[role="option"]');
      for (var i = 0; i < items.length; i++) {
        items[i].setAttribute('aria-selected', i === n ? 'true' : 'false');
      }
      activo = n;
      if (n >= 0 && items[n]) {
        input.setAttribute('aria-activedescendant', items[n].id);
        if (items[n].scrollIntoView) items[n].scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    function pintarLista(items, extra) {
      lista.innerHTML = '';
      items.forEach(function (g, i) {
        var li = document.createElement('li');
        li.id = 'sug-' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        var nombre = document.createElement('span');
        nombre.className = 'sug-nombre';
        nombre.textContent = g.nombre;
        var flecha = document.createElement('span');
        flecha.className = 'sug-flecha';
        flecha.setAttribute('aria-hidden', 'true');
        flecha.textContent = '›';
        li.appendChild(nombre);
        li.appendChild(flecha);
        li.addEventListener('click', function () { seleccionar(g); });
        lista.appendChild(li);
      });
      if (extra) {
        var mas = document.createElement('li');
        mas.className = 'sug-mas';
        mas.setAttribute('role', 'presentation');
        mas.textContent = extra;
        lista.appendChild(mas);
      }
      lista.hidden = false;
      lista.scrollTop = 0;
      input.setAttribute('aria-expanded', 'true');
    }

    // Busca con el texto actual y actualiza sugerencias y mensajes.
    function actualizar() {
      var texto = input.value;
      btnBorrar.hidden = !texto;
      try {
        if (!indice.length) {
          cerrarLista();
          if (normalizar(texto).length >= 2) mostrarAviso(MSG.sinLista, 'info');
          return null;
        }
        var r = buscar(indice, texto);
        ultimaBusqueda = r;
        if (r.consulta.length < 2) {
          cerrarLista();
          mostrarAviso('');
          actuales = [];
          return r;
        }
        if (!r.coincidencias.length) {
          cerrarLista();
          actuales = [];
          mostrarAviso(MSG.noEncontrado, 'error');
          return r;
        }
        actuales = r.coincidencias.slice(0, MAX_SUGERENCIAS);
        var restantes = r.total - actuales.length;
        pintarLista(actuales, restantes > 0
          ? 'Hay ' + restantes + (restantes === 1 ? ' coincidencia más' : ' coincidencias más') + '. Sigue escribiendo tu nombre completo.'
          : '');
        mostrarAviso(r.aproximado ? MSG.aprox : (r.total === 1 ? MSG.una : MSG.varias), 'info');
        marcarActivo(-1);
        return r;
      } catch (e) {
        cerrarLista();
        mostrarAviso(MSG.noEncontrado, 'error');
        return null;
      }
    }

    function seleccionar(g) {
      cerrarLista();
      mostrarAviso('');
      resNombre.textContent = g.nombre;
      var mesaTxt = formatearMesa(g.mesa);
      resMesa.textContent = mesaTxt;
      resMesa.parentNode.classList.toggle('mesa-aro--texto', !/^\d{1,3}$/.test(mesaTxt));
      vistaBusqueda.hidden = true;
      vistaResultado.hidden = false;
      // reinicia la animación de aparición
      tarjeta.classList.remove('entra');
      void tarjeta.offsetWidth;
      tarjeta.classList.add('entra');
      window.scrollTo(0, 0);
      try { resNombre.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
    }

    function volver() {
      vistaResultado.hidden = true;
      vistaBusqueda.hidden = false;
      input.value = '';
      actuales = [];
      cerrarLista();
      mostrarAviso('');
      btnBorrar.hidden = true;
      window.scrollTo(0, 0);
      input.focus();
    }

    /* ----- Eventos del buscador ----- */
    input.addEventListener('input', actualizar);
    input.addEventListener('focus', function () {
      if (input.value && lista.hidden) actualizar();
    });
    input.addEventListener('keydown', function (e) {
      var n = actuales.length;
      if (e.key === 'ArrowDown' && n) {
        e.preventDefault();
        if (lista.hidden) actualizar();
        marcarActivo(activo + 1 >= n ? 0 : activo + 1);
      } else if (e.key === 'ArrowUp' && n) {
        e.preventDefault();
        marcarActivo(activo <= 0 ? n - 1 : activo - 1);
      } else if (e.key === 'Escape') {
        cerrarLista();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!normalizar(input.value)) { cerrarLista(); mostrarAviso(MSG.vacio, 'info'); return; }
        if (lista.hidden) actualizar();
        if (activo >= 0 && actuales[activo]) { seleccionar(actuales[activo]); return; }
        if (actuales.length === 1 && !(ultimaBusqueda && ultimaBusqueda.aproximado)) {
          seleccionar(actuales[0]);   // una sola coincidencia clara, confirmada con Enter
        } else if (actuales.length > 1) {
          mostrarAviso(MSG.varias, 'info');
        }
      }
    });
    btnBorrar.addEventListener('click', function () {
      input.value = '';
      actualizar();
      input.focus();
    });
    btnOtra.addEventListener('click', volver);
    document.addEventListener('click', function (e) {
      if (!vistaBusqueda.contains(e.target)) cerrarLista();
    });

    /* ----- Búsqueda por voz (opcional) ----- */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      var escuchando = false, reconocedor = null;
      btnVoz.hidden = false;

      btnVoz.addEventListener('click', function () {
        if (escuchando && reconocedor) { try { reconocedor.stop(); } catch (e) { /* nada */ } return; }
        try {
          reconocedor = new SR();
          var idioma = (navigator.language || '').toLowerCase();
          reconocedor.lang = idioma.indexOf('es') === 0 ? navigator.language : 'es-ES';
          reconocedor.interimResults = false;
          reconocedor.continuous = false;
          reconocedor.maxAlternatives = 3;

          reconocedor.onstart = function () {
            escuchando = true;
            btnVoz.classList.add('escuchando');
            btnVoz.setAttribute('aria-pressed', 'true');
            cerrarLista();
            mostrarAviso(MSG.escuchando, 'info');
          };
          reconocedor.onresult = function (ev) {
            var opciones = [];
            var res = ev.results && ev.results[0];
            if (res) {
              for (var i = 0; i < res.length; i++) {
                if (res[i].transcript) opciones.push(res[i].transcript.trim());
              }
            }
            if (!opciones.length) { mostrarAviso(MSG.vozNoEntendido, 'error'); return; }
            // Usa la primera alternativa que tenga coincidencias; si ninguna, deja la primera para corregir.
            var elegida = opciones[0];
            for (var k = 0; k < opciones.length; k++) {
              if (buscar(indice, opciones[k]).coincidencias.length) { elegida = opciones[k]; break; }
            }
            input.value = elegida;
            var r = actualizar();
            if (r && !r.coincidencias.length) mostrarAviso(MSG.vozNoEntendido, 'error');
          };
          reconocedor.onerror = function (ev) {
            var tipo = ev && ev.error;
            if (tipo === 'aborted') return;
            if (tipo === 'no-speech') mostrarAviso(MSG.vozNada, 'info');
            else mostrarAviso(MSG.vozNoDisponible, 'error');
          };
          reconocedor.onend = function () {
            escuchando = false;
            btnVoz.classList.remove('escuchando');
            btnVoz.setAttribute('aria-pressed', 'false');
          };
          reconocedor.start();
        } catch (e) {
          escuchando = false;
          btnVoz.classList.remove('escuchando');
          mostrarAviso(MSG.vozNoDisponible, 'error');
        }
      });
    }

    // En computadoras se enfoca el buscador; en celulares no, para no abrir el teclado sin pedirlo.
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      input.focus();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

})(typeof window !== 'undefined' ? window : globalThis);
