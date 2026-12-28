/* Player de musica de fundo — faixas MP3 com controle de volume e persistencia. */
var Musica = (function () {
  'use strict';

  /* ── Configuracao ── */
  var FAIXAS = [
    { src: 'musica/faixa-1.mp3', nome: 'Melodia Espacial' },
    { src: 'musica/faixa-2.mp3', nome: 'Viagem Estelar' },
    { src: 'musica/faixa-3.mp3', nome: 'Nebulosa Tranquila' }
  ];

  var VOLUME_PADRAO = 0.3;

  var KEY_VOLUME = 'trilha:musica-volume';
  var KEY_ATIVA  = 'trilha:musica-ativa';
  var KEY_FAIXA  = 'trilha:musica-faixa';

  /* ── Estado interno ── */
  var _audio = null;
  var _indice = 0;
  var _volume = VOLUME_PADRAO;
  var _tocando = false;
  var _interagiu = false;      // usuario ja interagiu (politica autoplay)
  var _desabilitado = false;    // nenhuma faixa carregou
  var _tentativasFalhadas = 0;

  /* ── Helpers de persistencia ── */
  function ler(chave, fallback) {
    try { var v = localStorage.getItem(chave); return v !== null ? v : fallback; }
    catch (_) { return fallback; }
  }

  function salvar(chave, valor) {
    try { localStorage.setItem(chave, valor); }
    catch (_) { /* sem storage */ }
  }

  /* ── Inicializacao ── */
  function init() {
    _volume = parseFloat(ler(KEY_VOLUME, String(VOLUME_PADRAO)));
    if (isNaN(_volume) || _volume < 0 || _volume > 1) _volume = VOLUME_PADRAO;

    var faixaSalva = parseInt(ler(KEY_FAIXA, '0'), 10);
    if (isNaN(faixaSalva) || faixaSalva < 0 || faixaSalva >= FAIXAS.length) faixaSalva = 0;
    _indice = faixaSalva;

    criarAudio();
  }

  /* ── Cria/recria o elemento Audio ── */
  function criarAudio() {
    if (_audio) {
      _audio.pause();
      _audio.removeAttribute('src');
      _audio.load();
    }
    _audio = new Audio();
    _audio.loop = false;
    _audio.volume = _volume;
    _audio.preload = 'none';

    _audio.addEventListener('ended', function () {
      proxima();
    });

    _audio.addEventListener('error', function () {
      _tentativasFalhadas++;
      if (_tentativasFalhadas >= FAIXAS.length) {
        _desabilitado = true;
        _tocando = false;
        notificar();
        return;
      }
      /* Pular silenciosamente para a proxima faixa */
      _indice = (_indice + 1) % FAIXAS.length;
      salvar(KEY_FAIXA, String(_indice));
      if (_tocando) carregarETocar();
    });
  }

  /* ── Carrega a faixa atual e toca ── */
  function carregarETocar() {
    if (_desabilitado || FAIXAS.length === 0) return;
    _audio.src = FAIXAS[_indice].src;
    _audio.volume = _volume;
    var promessa = _audio.play();
    if (promessa && typeof promessa.catch === 'function') {
      promessa.catch(function () {
        /* Autoplay bloqueado ou arquivo nao existe — tratado pelo evento error */
      });
    }
  }

  /* ── API publica ── */

  function play() {
    if (_desabilitado) return;
    _interagiu = true;
    _tocando = true;
    _tentativasFalhadas = 0;
    salvar(KEY_ATIVA, 'on');
    carregarETocar();
    notificar();
  }

  function pause() {
    if (_audio) _audio.pause();
    _tocando = false;
    salvar(KEY_ATIVA, 'off');
    notificar();
  }

  function toggle() {
    if (_tocando) {
      pause();
      return false;
    } else {
      play();
      return true;
    }
  }

  function proxima() {
    _tentativasFalhadas = 0;
    _indice = (_indice + 1) % FAIXAS.length;
    salvar(KEY_FAIXA, String(_indice));
    if (_tocando) carregarETocar();
    notificar();
  }

  function anterior() {
    _tentativasFalhadas = 0;
    _indice = (_indice - 1 + FAIXAS.length) % FAIXAS.length;
    salvar(KEY_FAIXA, String(_indice));
    if (_tocando) carregarETocar();
    notificar();
  }

  function setVolume(v) {
    v = Math.max(0, Math.min(1, parseFloat(v) || 0));
    _volume = v;
    if (_audio) _audio.volume = v;
    salvar(KEY_VOLUME, String(v));
    notificar();
  }

  function getVolume() { return _volume; }

  function tocando() { return _tocando; }

  function faixaAtual() {
    return { indice: _indice, nome: FAIXAS[_indice] ? FAIXAS[_indice].nome : '' };
  }

  function desabilitado() { return _desabilitado; }

  /* ── Sistema de observers (para a UI reagir) ── */
  var _listeners = [];

  function ouvir(fn) {
    if (typeof fn === 'function') _listeners.push(fn);
  }

  function notificar() {
    for (var i = 0; i < _listeners.length; i++) {
      try { _listeners[i](); } catch (_) {}
    }
  }

  /* ── Inicializa ── */
  init();

  return {
    play: play,
    pause: pause,
    toggle: toggle,
    proxima: proxima,
    anterior: anterior,
    setVolume: setVolume,
    getVolume: getVolume,
    tocando: tocando,
    faixaAtual: faixaAtual,
    desabilitado: desabilitado,
    ouvir: ouvir
  };
})();
