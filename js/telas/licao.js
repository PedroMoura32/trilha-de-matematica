/* Tela de lição — exibe questões do motor e tela de resultado. */
var Licao = (function () {
  'use strict';

  var _mundoId = null;
  var _licaoId = null;
  var _sessao = null;
  var _view, _corpo, _header;
  var _respondendo = false;

  function preparar(mundoId, licaoId) {
    _mundoId = mundoId;
    _licaoId = licaoId;
  }

  function gerarPlaceholder(licao) {
    return function () {
      var a = Math.floor(Math.random() * 10) + 1;
      var b = Math.floor(Math.random() * 10) + 1;
      var correto = a + b;
      var alts = embaralharAlternativas(correto, 2, 20);
      return {
        enunciado: 'Quanto é ' + a + ' + ' + b + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: a + ' + ' + b + ' = ' + correto,
      };
    };
  }

  function embaralharAlternativas(correto, minVal, maxVal) {
    var opcoes = [correto];
    while (opcoes.length < 4) {
      var distrator = correto + (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1);
      if (distrator < minVal) distrator = correto + Math.floor(Math.random() * 3) + 1;
      if (distrator > maxVal) distrator = correto - Math.floor(Math.random() * 3) - 1;
      if (opcoes.indexOf(distrator) === -1 && distrator >= minVal) {
        opcoes.push(distrator);
      }
    }
    var embaralhado = opcoes.sort(function () { return Math.random() - 0.5; });
    return {
      textos: embaralhado.map(String),
      corretaIndex: embaralhado.indexOf(correto),
    };
  }

  function montarBarra(numero, total) {
    var barra = Util.el('div', { class: 'questao-barra' });
    for (var i = 0; i < total; i++) {
      var bolinha = Util.el('div', {
        class: 'questao-bolinha' + (i < numero - 1 ? ' feita' : '') + (i === numero - 1 ? ' atual' : ''),
      });
      barra.appendChild(bolinha);
    }
    return barra;
  }

  function mostrarQuestao(q) {
    _respondendo = false;

    var barra = montarBarra(q.numero, q.total);

    var enunciado = Util.el('p', { class: 'questao-enunciado', text: q.enunciado });

    var grade = Util.el('div', { class: 'questao-alternativas' });
    q.alternativas.forEach(function (texto, i) {
      var btn = Util.el('button', {
        class: 'alternativa-btn',
        'data-idx': String(i),
        text: texto,
      });
      btn.addEventListener('click', function () {
        if (_respondendo) return;
        aoResponder(i, q, grade);
      });
      grade.appendChild(btn);
    });

    Util.fill(_corpo, barra, enunciado, grade);
    _corpo.classList.remove('resultado-ativo');
  }

  function aoResponder(escolha, questao, grade) {
    _respondendo = true;
    var feedback = _sessao.responder(escolha);

    var botoes = grade.querySelectorAll('.alternativa-btn');
    botoes.forEach(function (btn) {
      var idx = parseInt(btn.dataset.idx, 10);
      btn.disabled = true;
      if (idx === feedback.corretaIndex) {
        btn.classList.add('correta');
      } else if (idx === escolha && !feedback.correta) {
        btn.classList.add('errada');
      }
    });

    var msgFeedback = Util.el('div', {
      class: 'questao-feedback ' + (feedback.correta ? 'certo' : 'errado'),
    },
      Util.el('span', { class: 'feedback-icone', text: feedback.correta ? '✅' : '❌' }),
      Util.el('span', { class: 'feedback-texto', text: feedback.correta ? 'Muito bem!' : (feedback.dica || 'Não foi dessa vez!') })
    );
    _corpo.appendChild(msgFeedback);

    setTimeout(function () {
      if (feedback.acabou) {
        mostrarResultado();
      } else {
        mostrarQuestao(_sessao.proxima());
      }
    }, feedback.correta ? 1200 : 2000);
  }

  function mostrarResultado() {
    var res = _sessao.resultado();
    _corpo.classList.add('resultado-ativo');

    var emoji = res.estrelas === 3 ? '🎉' : res.estrelas === 2 ? '👏' : res.estrelas === 1 ? '💪' : '😢';
    var msg = res.estrelas === 3 ? 'Perfeito!' : res.estrelas === 2 ? 'Muito bom!' : res.estrelas === 1 ? 'Conseguiu!' : 'Quase lá...';

    var estrelasEl = Util.el('div', { class: 'resultado-estrelas' });
    for (var i = 0; i < 3; i++) {
      var estrela = Util.el('span', {
        class: 'resultado-estrela' + (i < res.estrelas ? ' acesa' : ''),
        text: '⭐',
      });
      estrela.style.animationDelay = (i * 200) + 'ms';
      estrelasEl.appendChild(estrela);
    }

    var placar = Util.el('p', { class: 'resultado-placar', text: res.acertos + ' de ' + res.total + ' acertos' });

    var acoes = Util.el('div', { class: 'resultado-acoes' });

    if (res.passou) {
      Estado.concluirLicao(_mundoId, _licaoId, res.estrelas);
      var btnContinuar = Util.el('button', {
        class: 'btn-primario resultado-btn',
        onclick: function () { Nav.show('trilha'); },
      }, 'Continuar');
      acoes.appendChild(btnContinuar);
    }

    var btnRejogar = Util.el('button', {
      class: 'btn-secundario resultado-btn',
      onclick: function () { iniciarSessao(); },
    }, res.passou ? 'Jogar de novo' : 'Tentar de novo');
    acoes.appendChild(btnRejogar);

    Util.fill(_corpo,
      Util.el('div', { class: 'resultado-emoji', text: emoji }),
      Util.el('h2', { class: 'resultado-msg', text: msg }),
      estrelasEl,
      placar,
      acoes
    );
  }

  function iniciarSessao() {
    var licao = Modulos.licaoPorId(_mundoId, _licaoId);
    if (!licao) return;
    var gerador = gerarPlaceholder(licao);
    _sessao = MotorQuestoes.criar(gerador, { total: Estado.questoesDominio });
    mostrarQuestao(_sessao.proxima());
  }

  function montar() {
    var mundo = Modulos.porId(_mundoId);
    var licao = Modulos.licaoPorId(_mundoId, _licaoId);
    if (!mundo || !licao) { Nav.show('trilha'); return; }

    _view = document.querySelector('[data-view="licao"]');
    _corpo = _view.querySelector('.licao-corpo');
    _view.style.setProperty('--cor-modulo', mundo.cor);
    _view.querySelector('.licao-titulo-modulo').textContent = licao.nome;

    iniciarSessao();
  }

  function inicializar() {
    var header = document.querySelector('[data-view="licao"] .licao-cabecalho');
    header.prepend(Util.backButton(function () { Nav.show('trilha'); }));
    Nav.onBack('licao', function () { Nav.show('trilha'); });
  }

  return { preparar: preparar, montar: montar, inicializar: inicializar };
})();
