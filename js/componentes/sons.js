/* Sons opcionais — acerto, erro e celebracao via Web Audio (sem arquivos). */
var Sons = (function () {
  'use strict';

  var KEY = 'trilha:som';
  var _ativo = true;
  var _ctx = null;

  function init() {
    try { _ativo = localStorage.getItem(KEY) !== 'off'; }
    catch (_) {}
    document.addEventListener('pointerdown', desbloquear, { once: true });
    document.addEventListener('click', desbloquear, { once: true });
  }

  function desbloquear() {
    var ctx = contexto();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function contexto() {
    if (!_ctx) {
      try { _ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (_) { return null; }
    }
    return _ctx;
  }

  function nota(freq, duracao, tipo, vol) {
    if (!_ativo) return;
    var ctx = contexto();
    if (!ctx || ctx.state === 'suspended') return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = tipo || 'sine';
    osc.frequency.value = freq;
    var v = vol || 0.15;
    gain.gain.setValueAtTime(v, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duracao);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duracao);
  }

  function acerto() {
    nota(523, 0.12, 'sine', 0.15);
    setTimeout(function () { nota(659, 0.12, 'sine', 0.15); }, 80);
    setTimeout(function () { nota(784, 0.2, 'sine', 0.12); }, 160);
  }

  function erro() {
    nota(300, 0.15, 'square', 0.08);
    setTimeout(function () { nota(250, 0.2, 'square', 0.06); }, 120);
  }

  function celebracao() {
    var notas = [523, 587, 659, 784, 880, 1047];
    notas.forEach(function (f, i) {
      setTimeout(function () { nota(f, 0.15, 'sine', 0.12); }, i * 100);
    });
  }

  function toggle() {
    _ativo = !_ativo;
    try { localStorage.setItem(KEY, _ativo ? 'on' : 'off'); }
    catch (_) {}
    return _ativo;
  }

  function ativo() { return _ativo; }

  init();

  return { acerto: acerto, erro: erro, celebracao: celebracao, toggle: toggle, ativo: ativo };
})();
