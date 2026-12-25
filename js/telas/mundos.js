/* Tela de seleção de mundos — planetas 3D com CSS, fundo estrelado. */
var Mundos = (function () {
  'use strict';

  var _container;
  var _estrelasGeradas = false;

  function gerarEstrelas() {
    if (_estrelasGeradas) return;
    _estrelasGeradas = true;
    var el = _container.querySelector('.estrelas-fundo');
    if (!el) return;
    for (var i = 0; i < 100; i++) {
      var s = document.createElement('span');
      var size = Math.random() * 2.5 + 0.5;
      s.style.cssText =
        'position:absolute;border-radius:50%;background:rgba(255,255,255,0.7);' +
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (Math.random() * 100) + '%;' +
        'top:' + (Math.random() * 100) + '%;' +
        'animation:twinkle ' + (2 + Math.random() * 3) + 's ease-in-out ' + (Math.random() * 3) + 's infinite alternate;';
      el.appendChild(s);
    }
  }

  function criarPlaneta(mundo, indice) {
    var estado = Estado.estadoDoMundo(mundo.id);
    var estrelas = Estado.estrelasDoMundo(mundo.id);

    var wrap = Util.el('div', {
      class: 'planeta-wrap ' + estado + ' surgindo',
      'data-mundo': mundo.id,
    });
    wrap.style.setProperty('--cor-planeta', mundo.corHex);
    wrap.style.setProperty('--glow-rgb', mundo.glowRgb);
    wrap.style.animationDelay = (indice * 120) + 'ms';

    var planeta = Util.el('div', { class: 'planeta' });

    var textura = Util.el('div', { class: 'planeta-textura' });
    planeta.appendChild(textura);

    var icone = Util.el('div', {
      class: 'planeta-icone',
      text: estado === 'bloqueado' ? '🔒' : mundo.icone,
    });
    planeta.appendChild(icone);
    wrap.appendChild(planeta);

    if (estado === 'atual') {
      wrap.appendChild(Util.el('span', { class: 'badge-explorar', text: 'EXPLORAR' }));
      var mascote = Util.el('span', { class: 'mascote-mundo', 'aria-hidden': 'true', text: '🦊' });
      wrap.appendChild(mascote);
    }
    if (estado === 'concluido') {
      wrap.appendChild(Util.el('span', { class: 'check-mundo', text: '✓' }));
    }

    wrap.appendChild(Util.el('span', { class: 'planeta-nome', text: mundo.nome }));

    if (estrelas > 0) {
      var totalLicoes = mundo.licoes.length;
      var maxEstrelas = totalLicoes * 3;
      wrap.appendChild(Util.el('span', {
        class: 'planeta-estrelas',
        text: '⭐ ' + estrelas + '/' + maxEstrelas,
      }));
    }

    wrap.addEventListener('click', function () {
      if (estado === 'bloqueado') {
        wrap.classList.add('tremendo');
        wrap.addEventListener('animationend', function () { wrap.classList.remove('tremendo'); }, { once: true });
        Util.toast('🔒 Termine o mundo anterior primeiro!');
        return;
      }
      Trilha.preparar(mundo.id);
      Nav.show('trilha');
    });

    return wrap;
  }

  function renderizarEstatisticas() {
    var estado = Estado.obter();
    var elEstrelas = _container.querySelector('#total-estrelas');
    var elOfensiva = _container.querySelector('#dias-seguidos');
    if (elEstrelas) elEstrelas.textContent = estado.estrelasTotal;
    if (elOfensiva) elOfensiva.textContent = estado.ofensiva.dias;
  }

  function montar() {
    if (!_container) _container = document.querySelector('[data-view="mundos"]');
    gerarEstrelas();

    var grid = _container.querySelector('.mundos-grid');
    Util.fill(grid);

    Modulos.LISTA.forEach(function (m, i) {
      grid.appendChild(criarPlaneta(m, i));
    });

    renderizarEstatisticas();
  }

  return { montar: montar };
})();
