/* Confetti leve — celebração visual ao completar mundo ou 3 estrelas. */
var Confetti = (function () {
  'use strict';

  var CORES = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181', '#AA96DA', '#FF9671', '#00C9A7'];
  var TOTAL = 60;
  var DURACAO = 2500;

  function disparar() {
    var container = document.createElement('div');
    container.setAttribute('style',
      'position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;');
    document.body.appendChild(container);

    for (var i = 0; i < TOTAL; i++) {
      var pedaco = document.createElement('div');
      var cor = CORES[Math.floor(Math.random() * CORES.length)];
      var tamanho = 6 + Math.random() * 8;
      var esquerda = Math.random() * 100;
      var delay = Math.random() * 400;
      var duracao = 1500 + Math.random() * 1500;
      var rotacao = Math.random() * 360;
      var forma = Math.random() > 0.5 ? '50%' : '2px';

      pedaco.setAttribute('style',
        'position:absolute;top:-10px;left:' + esquerda + '%;' +
        'width:' + tamanho + 'px;height:' + (tamanho * 0.6) + 'px;' +
        'background:' + cor + ';border-radius:' + forma + ';' +
        'animation:confetti-cair ' + duracao + 'ms ease-in ' + delay + 'ms forwards;' +
        'transform:rotate(' + rotacao + 'deg);opacity:0;');
      container.appendChild(pedaco);
    }

    setTimeout(function () {
      container.remove();
    }, DURACAO + 500);
  }

  return { disparar: disparar };
})();
