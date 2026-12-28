/* Tela de lição — exibe questões do motor e tela de resultado.
   Suporta modo revisao (lua) com questoes prontas, sem salvar progresso. */
var Licao = (function () {
  'use strict';

  var _mundoId = null;
  var _licaoId = null;
  var _sessao = null;
  var _view, _corpo, _header;
  var _respondendo = false;

  // Modo revisao (lua)
  var _modoRevisao = false;
  var _questoesRevisao = null;

  function preparar(mundoId, licaoId) {
    _mundoId = mundoId;
    _licaoId = licaoId;
    _modoRevisao = false;
    _questoesRevisao = null;
  }

  function prepararRevisao(mundoId, questoes) {
    _mundoId = mundoId;
    _licaoId = null;
    _modoRevisao = true;
    _questoesRevisao = questoes;
  }

  function geradorFallback() {
    var a = QUtil.entre(1, 10);
    var b = QUtil.entre(1, 10);
    return QUtil.questaoCalculo(a, b, '+');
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

    if (feedback.correta) Sons.acerto(); else Sons.erro();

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

    if (res.revisao || _modoRevisao) {
      mostrarResultadoRevisao(res);
      return;
    }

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

    // Preenche BNCC da licao nos detalhes de cada questao (quando o gerador nao fornece)
    var licaoMeta = Modulos.licaoPorId(_mundoId, _licaoId);
    var bnccLicao = licaoMeta ? licaoMeta.bncc : null;
    var questoesDetalhadas = res.detalhesQuestoes.map(function (d) {
      if (!d.bncc && bnccLicao) d.bncc = bnccLicao;
      return d;
    });

    Painel.registrar(_mundoId, _licaoId, res.acertos, res.total, res.estrelas, questoesDetalhadas);

    if (res.passou) {
      var mundoJaConcluido = Estado.mundoConcluido(_mundoId);
      Estado.concluirLicao(_mundoId, _licaoId, res.estrelas);

      if (res.estrelas === 3) Sons.celebracao();
      if (!mundoJaConcluido && Estado.mundoConcluido(_mundoId)) {
        Confetti.disparar();
        Sons.celebracao();
      }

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

  /** Resultado de sessao de revisao — sem estrelas, registra acertadas na lua. */
  function mostrarResultadoRevisao(res) {
    _corpo.classList.add('resultado-ativo');

    // Registra questoes acertadas para remover da lua
    var acertadas = res.detalhesQuestoes.filter(function (q) { return q.acertou; });
    if (acertadas.length > 0) {
      var enunciados = acertadas.map(function (q) { return q.enunciado; });
      LuaRevisao.registrarAcertadas(_mundoId, enunciados);
    }

    var emoji = res.acertos === res.total ? '🎉' : res.acertos > 0 ? '👏' : '💪';
    var msg = 'Revisao completa!';

    var placar = Util.el('p', {
      class: 'resultado-placar',
      text: 'Voce acertou ' + res.acertos + ' de ' + res.total + '.',
    });

    var acoes = Util.el('div', { class: 'resultado-acoes' });

    var btnVoltar = Util.el('button', {
      class: 'btn-primario resultado-btn',
      onclick: function () {
        _modoRevisao = false;
        _questoesRevisao = null;
        Nav.show('mundos');
      },
    }, 'Voltar');
    acoes.appendChild(btnVoltar);

    if (res.acertos < res.total) {
      var btnTentar = Util.el('button', {
        class: 'btn-secundario resultado-btn',
        onclick: function () { iniciarSessaoRevisao(); },
      }, 'Tentar de novo');
      acoes.appendChild(btnTentar);
    }

    if (res.acertos === res.total) Sons.celebracao();

    Util.fill(_corpo,
      Util.el('div', { class: 'resultado-emoji', text: emoji }),
      Util.el('h2', { class: 'resultado-msg', text: msg }),
      placar,
      acoes
    );
  }

  function iniciarSessao() {
    var licao = Modulos.licaoPorId(_mundoId, _licaoId);
    if (!licao) return;
    var gerador = Geradores.buscar(_mundoId, _licaoId) || geradorFallback;
    _sessao = MotorQuestoes.criar(gerador, { total: Estado.questoesDominio });
    mostrarQuestao(_sessao.proxima());
  }

  function iniciarSessaoRevisao() {
    if (!_questoesRevisao || _questoesRevisao.length === 0) {
      Nav.show('mundos');
      return;
    }
    _sessao = MotorQuestoes.criarRevisao(_questoesRevisao);
    mostrarQuestao(_sessao.proxima());
  }

  function montar() {
    _view = document.querySelector('[data-view="licao"]');
    _corpo = _view.querySelector('.licao-corpo');

    if (_modoRevisao) {
      var mundoRev = Modulos.porId(_mundoId);
      _view.style.setProperty('--cor-modulo', mundoRev ? mundoRev.cor : 'var(--cor-acento)');
      _view.querySelector('.licao-titulo-modulo').textContent =
        '\uD83C\uDF19 Revisao' + (mundoRev ? ' \u2014 ' + mundoRev.nome : '');
      iniciarSessaoRevisao();
      return;
    }

    var mundo = Modulos.porId(_mundoId);
    var licao = Modulos.licaoPorId(_mundoId, _licaoId);
    if (!mundo || !licao) { Nav.show('trilha'); return; }

    _view.style.setProperty('--cor-modulo', mundo.cor);
    _view.querySelector('.licao-titulo-modulo').textContent = licao.nome;

    iniciarSessao();
  }

  function voltarDaLicao() {
    if (_modoRevisao) {
      _modoRevisao = false;
      _questoesRevisao = null;
      Nav.show('mundos');
    } else {
      Nav.show('trilha');
    }
  }

  function inicializar() {
    var header = document.querySelector('[data-view="licao"] .licao-cabecalho');
    header.prepend(Util.backButton(function () { voltarDaLicao(); }));
    Nav.onBack('licao', function () { voltarDaLicao(); });
  }

  return { preparar: preparar, prepararRevisao: prepararRevisao, montar: montar, inicializar: inicializar };
})();
