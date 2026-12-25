/* Tela de lição (placeholder — recebe mundoId + licaoId). */
var Licao = (function () {
  'use strict';

  var _mundoId = null;
  var _licaoId = null;

  function preparar(mundoId, licaoId) {
    _mundoId = mundoId;
    _licaoId = licaoId;
  }

  function montar() {
    var mundo = Modulos.porId(_mundoId);
    var licao = Modulos.licaoPorId(_mundoId, _licaoId);
    if (!mundo || !licao) { Nav.show('trilha'); return; }

    var view = document.querySelector('[data-view="licao"]');
    view.style.setProperty('--cor-modulo', mundo.cor);

    view.querySelector('.licao-titulo-modulo').textContent = licao.nome;

    var corpo = view.querySelector('.licao-corpo');
    Util.fill(corpo,
      Util.el('span', { class: 'licao-placeholder-icone', text: licao.icone }),
      Util.el('p', { class: 'licao-placeholder-texto' },
        'As questões de ',
        Util.el('strong', { text: licao.nome }),
        ' serão construídas aqui.',
        document.createElement('br'),
        'Por enquanto, use o botão abaixo para simular a conclusão e testar o desbloqueio.'
      ),
      Util.el('button', {
        class: 'btn-simular',
        onclick: function () { Estado.concluirLicao(_mundoId, _licaoId, 3); Nav.show('trilha'); },
      }, 'Simular ⭐⭐⭐'),
      Util.el('button', {
        class: 'btn-simular',
        style: 'background: var(--cor-medir)',
        onclick: function () { Estado.concluirLicao(_mundoId, _licaoId, 1); Nav.show('trilha'); },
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
