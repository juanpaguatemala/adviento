/* Adviento · BienCatólicos — Radio BienCatólicos (reproductor propio).
   El audio sigue sonando al cambiar de pantalla; fuera de Hoy aparece un mini reproductor. */
(function () {
  'use strict';
  var ADV = window.ADV;

  /* ====== EDITA AQUÍ ====== */
  var STREAM_URL = 'https://radio.explosiondisco.com/stream/radio-biencatolicos';
  var NOWPLAYING_URL = '';   // Opcional: dirección JSON de "sonando ahora"
  var COVER_BASE = 'https://radio.explosiondisco.com/cover/';
  var CADA_SEGUNDOS = 15;
  /* ========================= */

  var caja = document.getElementById('radio');
  if (!caja) return;
  var btn = document.getElementById('rd-play');
  var vol = document.getElementById('rd-vol');
  var aireT = document.getElementById('rd-aire-t');
  var estT = document.getElementById('rd-est-t');
  var titulo = document.getElementById('rd-titulo');
  var artista = document.getElementById('rd-artista');
  var portada = document.getElementById('rd-cover');
  var mini = document.getElementById('radio-mini');
  var miniSub = document.getElementById('rd-mini-sub');
  var audio = null, sonando = false, timer = null, enHoy = true;

  try { var v = localStorage.getItem('adv26-radio-vol'); if (v !== null) vol.value = v; } catch (e) {}

  function pintar(estado) {
    sonando = estado === 'on';
    var activo = sonando || estado === 'cargando';
    caja.classList.toggle('rd-sonando', sonando);
    document.documentElement.classList.toggle('radio-activa', activo);
    aireT.textContent = sonando ? 'AL AIRE' : (estado === 'err' ? 'SIN SEÑAL' : (estado === 'cargando' ? 'CONECTANDO' : 'LISTO'));
    estT.textContent = sonando ? 'Estás escuchando en vivo'
      : (estado === 'err' ? 'No se pudo conectar. Intenta de nuevo.' : (estado === 'cargando' ? 'Conectando…' : 'Escuchar en vivo'));
    btn.setAttribute('aria-label', activo ? 'Detener la radio' : 'Reproducir la radio');
    if (miniSub) miniSub.textContent = sonando ? 'Al aire · toca para ver' : 'Conectando…';
    ADV.radioActualizarMini(enHoy);
  }

  function detener() {
    var a = audio; audio = null;
    if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
    if (timer) { clearInterval(timer); timer = null; }
    titulo.textContent = 'Toca play para escuchar';
    artista.innerHTML = '&nbsp;';
    pintar('off');
  }

  function reproducir() {
    var a = new Audio();
    audio = a;
    a.preload = 'none';
    a.volume = parseFloat(vol.value);
    a.addEventListener('playing', function () { if (audio === a) pintar('on'); });
    a.addEventListener('error', function () { if (audio === a) { audio = null; pintar('err'); } });
    a.src = STREAM_URL;
    pintar('cargando');
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (audio === a) { audio = null; pintar('err'); } });
    actualizar();
    if (NOWPLAYING_URL) timer = setInterval(actualizar, CADA_SEGUNDOS * 1000);
    if ('mediaSession' in navigator && window.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: 'Radio BienCatólicos', artist: 'Música de Adviento', artwork: [{ src: '/img/icono-512.png', sizes: '512x512', type: 'image/png' }] });
        navigator.mediaSession.setActionHandler('pause', detener);
        navigator.mediaSession.setActionHandler('stop', detener);
        navigator.mediaSession.setActionHandler('play', function () { if (!audio) reproducir(); });
      } catch (e) {}
    }
  }

  function actualizar() {
    if (!NOWPLAYING_URL) { titulo.textContent = 'Radio BienCatólicos'; return; }
    fetch(NOWPLAYING_URL, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var n = d.now && d.now.now ? d.now.now : (d.now || d);
        var s = n.track || n.song || n;
        if (s.title) titulo.textContent = s.title;
        artista.textContent = s.artist || '';
        if (s.id && s.has_cover) { portada.src = COVER_BASE + encodeURIComponent(s.id); portada.hidden = false; }
        else portada.hidden = true;
        if (miniSub && s.title) miniSub.textContent = s.title + (s.artist ? ' · ' + s.artist : '');
      })
      .catch(function () {});
  }
  portada.addEventListener('error', function () { portada.hidden = true; });

  btn.addEventListener('click', function () { if (audio) detener(); else reproducir(); });
  vol.addEventListener('input', function () {
    if (audio) audio.volume = parseFloat(vol.value);
    try { localStorage.setItem('adv26-radio-vol', vol.value); } catch (e) {}
  });
  var miniStop = document.getElementById('rd-mini-stop');
  if (miniStop) miniStop.addEventListener('click', detener);

  /** Muestra el mini reproductor cuando la radio suena y no estamos en Hoy. */
  ADV.radioActualizarMini = function (estaEnHoy) {
    enHoy = estaEnHoy;
    if (mini) mini.hidden = enHoy || !audio;
  };
})();
