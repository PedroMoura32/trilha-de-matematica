/* Tela da trilha — caminho visual de módulos estilo Duolingo. */
var Trilha = (function () {
  'use strict';

  var _container;
  var POSICOES = ['centro', 'esquerda', 'centro', 'direita'];
  var POS_X = { esquerda: 30, centro: 100, direita: 170 };

  function estadoDoNo(modulo) {
    var estado = Estado.obter();
    var prog = estado.progresso[modulo.id];
    if (prog && prog.concluido) return 'concluido';
    if (Estado.moduloDesbloqueado(modulo.id)) {
      return Estado.moduloAtual() === modulo.id ? 'atual' : 'desbloqueado';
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

  function criarNo(modulo, indice) {
    var classe = estadoDoNo(modulo);
    var prog = Estado.obter().progresso[modulo.id] || {};
    var pos = POSICOES[indice % POSICOES.length];

    var div = Util.el('div', {
      class: 'no-modulo ' + classe + ' surgindo',
      'data-pos': pos,
      role: 'button',
      tabindex: '0',
      'aria-label': modulo.nome + ' — ' + (classe === 'bloqueado' ? 'bloqueado' : classe),
    });
    div.style.setProperty('--cor-modulo', modulo.cor);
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
      circulo.textContent = modulo.icone;
    }

    wrapper.appendChild(circulo);
    div.appendChild(wrapper);

    if (classe === 'atual') {
      div.appendChild(Util.el('span', { class: 'no-etiqueta', text: 'Continuar' }));
      var mascote = Util.el('span', { class: 'mascote', 'aria-hidden': 'true', text: '🦊' });
      wrapper.appendChild(mascote);
    }

    div.appendChild(Util.el('span', { class: 'no-nome', text: modulo.nome }));

    if (classe === 'concluido' && prog.estrelas > 0) {
      div.appendChild(Util.el('span', { class: 'no-estrelas', text: '⭐'.repeat(prog.estrelas) }));
    }

    div.addEventListener('click', function () { aoTocar(modulo, classe, div); });
    div.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        aoTocar(modulo, classe, div);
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

  function aoTocar(modulo, classe, el) {
    if (classe === 'bloqueado') {
      el.classList.add('tremendo');
      el.addEventListener('animationend', function () { el.classList.remove('tremendo'); }, { once: true });
      Util.toast('🔒 Termine o módulo anterior primeiro!');
      return;
    }

    FolhaInferior.abrir(modulo, Estado.obter(), function (mod) {
      Licao.preparar(mod.id);
      Nav.show('licao');
    });
  }

  function renderizarEstatisticas() {
    var estado = Estado.obter();
    var elEstrelas = document.getElementById('total-estrelas');
    var elOfensiva = document.getElementById('dias-seguidos');
    if (elEstrelas) elEstrelas.textContent = estado.estrelasTotal;
    if (elOfensiva) elOfensiva.textContent = estado.ofensiva.dias;
  }

  function renderizar() {
    var caminho = _container.querySelector('.caminho-trilha');
    Util.fill(caminho);

    Modulos.LISTA.forEach(function (modulo, i) {
      if (i > 0) {
        var posAnterior = POSICOES[(i - 1) % POSICOES.length];
        var posAtual = POSICOES[i % POSICOES.length];
        var anteriorConcluido = Estado.obter().progresso[Modulos.LISTA[i - 1].id].concluido;
        caminho.appendChild(criarConectorSVG(posAnterior, posAtual, anteriorConcluido, i));
      }
      caminho.appendChild(criarNo(modulo, i));
    });

    var extras = _container.querySelector('.grade-extras');
    Util.fill(extras);
    Modulos.EXTRAS.forEach(function (extra) {
      var card = Util.el('button', {
        class: 'card-extra',
        'aria-label': extra.nome,
      },
        Util.el('span', { class: 'icone-extra', text: extra.icone }),
        Util.el('span', { class: 'nome-extra', text: extra.nome })
      );
      card.style.setProperty('--cor-modulo', extra.cor);
      card.addEventListener('click', function () {
        FolhaInferior.abrir(extra, Estado.obter(), function (mod) {
          Licao.preparar(mod.id);
          Nav.show('licao');
        });
      });
      extras.appendChild(card);
    });

    renderizarEstatisticas();
  }

  function montar() {
    if (!_container) _container = document.querySelector('[data-view="trilha"]');
    renderizar();
  }

  return { montar: montar };
})();
