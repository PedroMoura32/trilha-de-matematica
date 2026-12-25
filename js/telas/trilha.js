/* Tela da trilha — agora mostra as lições dentro de um mundo. */
var Trilha = (function () {
  'use strict';

  var _container;
  var _mundoId = null;
  var POSICOES = ['centro', 'esquerda', 'centro', 'direita'];
  var POS_X = { esquerda: 30, centro: 100, direita: 170 };

  function preparar(mundoId) { _mundoId = mundoId; }

  function estadoDaLicao(mundoId, licao) {
    var estado = Estado.obter();
    var prog = estado.mundos[mundoId] && estado.mundos[mundoId].licoes[licao.id];
    if (prog && prog.concluida) return 'concluido';
    if (Estado.licaoDesbloqueada(mundoId, licao.id)) {
      return Estado.licaoAtual(mundoId) === licao.id ? 'atual' : 'desbloqueado';
    }
    return 'bloqueado';
  }

  function criarAnelProgresso(progresso) {
    var raio = 44;
    var circunferencia = 2 * Math.PI * raio;
    var offset = circunferencia * (1 - progresso);
    var NS = 'http://www.w3.org/2000/svg';

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'anel-progresso');
    svg.setAttribute('viewBox', '0 0 96 96');

    var fundo = document.createElementNS(NS, 'circle');
    fundo.setAttribute('class', 'anel-fundo');
    fundo.setAttribute('cx', '48');
    fundo.setAttribute('cy', '48');
    fundo.setAttribute('r', String(raio));
    svg.appendChild(fundo);

    if (progresso > 0) {
      var preenchido = document.createElementNS(NS, 'circle');
      preenchido.setAttribute('class', 'anel-preenchido');
      preenchido.setAttribute('cx', '48');
      preenchido.setAttribute('cy', '48');
      preenchido.setAttribute('r', String(raio));
      preenchido.style.strokeDasharray = circunferencia;
      preenchido.style.strokeDashoffset = offset;
      svg.appendChild(preenchido);
    }

    return svg;
  }

  function criarNo(licao, indice, mundo) {
    var classe = estadoDaLicao(mundo.id, licao);
    var estado = Estado.obter();
    var prog = estado.mundos[mundo.id] && estado.mundos[mundo.id].licoes[licao.id] || {};
    var pos = POSICOES[indice % POSICOES.length];

    var div = Util.el('div', {
      class: 'no-modulo ' + classe + ' surgindo',
      'data-pos': pos,
      role: 'button',
      tabindex: '0',
      'aria-label': licao.nome + ' — ' + (classe === 'bloqueado' ? 'bloqueado' : classe),
    });
    div.style.setProperty('--cor-modulo', mundo.cor);
    div.style.animationDelay = (indice * 80) + 'ms';

    var wrapper = Util.el('div', { class: 'no-circulo-wrapper' });
    var progressoVal = classe === 'concluido' ? 1 : 0;
    if (classe !== 'bloqueado') {
      wrapper.appendChild(criarAnelProgresso(progressoVal));
    }

    var circulo = Util.el('div', { class: 'no-circulo' });
    if (classe === 'concluido') {
      circulo.appendChild(Util.el('span', { class: 'no-check', text: '✓' }));
    } else if (classe === 'bloqueado') {
      circulo.textContent = '🔒';
    } else {
      circulo.textContent = licao.icone;
    }

    wrapper.appendChild(circulo);
    div.appendChild(wrapper);

    if (classe === 'atual') {
      div.appendChild(Util.el('span', { class: 'no-etiqueta', text: 'Continuar' }));
      var mascote = Util.el('span', { class: 'mascote', 'aria-hidden': 'true', text: '🦊' });
      wrapper.appendChild(mascote);
    }

    div.appendChild(Util.el('span', { class: 'no-nome', text: licao.nome }));

    if (classe === 'concluido' && prog.estrelas > 0) {
      div.appendChild(Util.el('span', { class: 'no-estrelas', text: '⭐'.repeat(prog.estrelas) }));
    }

    div.addEventListener('click', function () { aoTocar(mundo, licao, classe, div); });
    div.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        aoTocar(mundo, licao, classe, div);
      }
    });

    return div;
  }

  function criarConectorSVG(dePosicao, paraPosicao, ativo, indice) {
    var x1 = POS_X[dePosicao];
    var x2 = POS_X[paraPosicao];
    var NS = 'http://www.w3.org/2000/svg';

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'conector-svg' + (ativo ? ' ativo' : '') + ' surgindo');
    svg.setAttribute('viewBox', '0 0 200 56');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.animationDelay = (indice * 80 + 40) + 'ms';

    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M ' + x1 + ',0 C ' + x1 + ',28 ' + x2 + ',28 ' + x2 + ',56');
    svg.appendChild(path);

    return svg;
  }

  function aoTocar(mundo, licao, classe, el) {
    if (classe === 'bloqueado') {
      el.classList.add('tremendo');
      el.addEventListener('animationend', function () { el.classList.remove('tremendo'); }, { once: true });
      Util.toast('🔒 Termine a lição anterior primeiro!');
      return;
    }

    FolhaInferior.abrir(
      { id: licao.id, nome: licao.nome, icone: licao.icone, cor: mundo.cor, corHex: mundo.corHex, descricao: mundo.descricao, bncc: licao.bncc },
      Estado.obter(),
      function () {
        Licao.preparar(mundo.id, licao.id);
        Nav.show('licao');
      }
    );
  }

  function renderizar() {
    var mundo = Modulos.porId(_mundoId);
    if (!mundo) { Nav.show(Nav.HOME); return; }

    _container.querySelector('.trilha-titulo-mundo').textContent = mundo.nome;
    _container.style.setProperty('--cor-modulo', mundo.cor);

    var caminho = _container.querySelector('.caminho-trilha');
    Util.fill(caminho);

    var licoes = mundo.licoes;
    var estadoMundo = Estado.obter().mundos[mundo.id];

    licoes.forEach(function (licao, i) {
      if (i > 0) {
        var posAnterior = POSICOES[(i - 1) % POSICOES.length];
        var posAtual = POSICOES[i % POSICOES.length];
        var anteriorConcluida = estadoMundo.licoes[licoes[i - 1].id].concluida;
        caminho.appendChild(criarConectorSVG(posAnterior, posAtual, anteriorConcluida, i));
      }
      caminho.appendChild(criarNo(licao, i, mundo));
    });
  }

  function montar() {
    if (!_container) _container = document.querySelector('[data-view="trilha"]');
    renderizar();
  }

  function inicializar() {
    var header = document.querySelector('[data-view="trilha"] .trilha-cabecalho');
    header.prepend(Util.backButton(function () { Nav.show('mundos'); }));
    Nav.onBack('trilha', function () { Nav.show('mundos'); });
  }

  return { preparar: preparar, montar: montar, inicializar: inicializar };
})();
