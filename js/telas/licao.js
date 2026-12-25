/* Tela de lição (placeholder para o esqueleto). */
var Licao = (function () {
  'use strict';

  var _moduloId = null;

  function preparar(id) { _moduloId = id; }

  function montar() {
    var modulo = Modulos.porId(_moduloId);
    if (!modulo) { Nav.show('trilha'); return; }

    var view = document.querySelector('[data-view="licao"]');
    view.style.setProperty('--cor-modulo', modulo.cor);

    view.querySelector('.licao-titulo-modulo').textContent = modulo.nome;

    var corpo = view.querySelector('.licao-corpo');
    Util.fill(corpo,
      Util.el('span', { class: 'licao-placeholder-icone', text: modulo.icone }),
      Util.el('p', { class: 'licao-placeholder-texto' },
        'As questões de ',
        Util.el('strong', { text: modulo.nome }),
        ' serão construídas aqui.',
        document.createElement('br'),
        'Por enquanto, use o botão abaixo para simular a conclusão e testar o desbloqueio.'
      ),
      Util.el('button', {
        class: 'btn-simular',
        onclick: function () { Estado.concluirModulo(_moduloId, 3); Nav.show('trilha'); },
      }, 'Simular ⭐⭐⭐'),
      Util.el('button', {
        class: 'btn-simular',
        style: 'background: var(--cor-medir)',
        onclick: function () { Estado.concluirModulo(_moduloId, 1); Nav.show('trilha'); },
      }, 'Simular ⭐')
    );
  }

  function inicializar() {
    var header = document.querySelector('[data-view="licao"] .licao-cabecalho');
    header.prepend(Util.backButton(function () { Nav.show('trilha'); }));
    Nav.onBack('licao', function () { Nav.show('trilha'); });
  }

  return { preparar: preparar, montar: montar, inicializar: inicializar };
})();
