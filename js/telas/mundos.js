/* Tela de seleção de mundos — planetas 3D com CSS, fundo estrelado.
   Inclui lua de revisao (satelite) para mundos com questoes erradas. */
var Mundos = (function () {
  'use strict';

  var _container;
  var _estrelasGeradas = false;
  var MAX_QUESTOES_REVISAO = 5;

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

  /** Cria o elemento da lua de revisao para um planeta. */
  function criarLua(mundo, erros, concluida) {
    var orbita = Util.el('div', {
      class: 'lua-orbita' + (concluida ? ' lua-orbita--concluida' : ''),
      'aria-hidden': concluida ? 'true' : 'false',
    });

    var btn = Util.el('button', {
      type: 'button',
      class: 'lua-btn' + (concluida ? ' lua-btn--concluida' : ''),
      'aria-label': concluida
        ? 'Revisao concluida'
        : 'Revisao: ' + erros + ' questao(oes) errada(s)',
    });
    btn.textContent = '\uD83C\uDF19'; // moon emoji

    if (!concluida && erros > 0) {
      var badge = Util.el('span', {
        class: 'lua-badge',
        'aria-hidden': 'true',
        text: String(erros),
      });
      btn.appendChild(badge);
    }

    if (!concluida) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        abrirDialogLua(mundo);
      });
    }

    orbita.appendChild(btn);
    return orbita;
  }

  /** Abre o dialog de revisao para um mundo. */
  function abrirDialogLua(mundo) {
    LuaRevisao.abrirDialog(
      mundo.id,
      function onPraticar(questoes) {
        // Sortear ate MAX_QUESTOES_REVISAO questoes
        var selecionadas = questoes;
        if (selecionadas.length > MAX_QUESTOES_REVISAO) {
          selecionadas = embaralhar(selecionadas).slice(0, MAX_QUESTOES_REVISAO);
        }
        Licao.prepararRevisao(mundo.id, selecionadas);
        Nav.show('licao');
      },
      function onAprendi() {
        LuaRevisao.marcarConcluida(mundo.id);
        montar(); // re-renderiza para mostrar lua desabilitada
        Util.toast('Revisao marcada como concluida!');
      }
    );
  }

  /** Embaralha um array (Fisher-Yates). Retorna copia. */
  function embaralhar(arr) {
    var copia = arr.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copia[i];
      copia[i] = copia[j];
      copia[j] = tmp;
    }
    return copia;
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

    // Lua de revisao — aparece se ha questoes erradas ou se foi marcada como "ja aprendi"
    if (estado !== 'bloqueado') {
      var erros = LuaRevisao.contarErros(mundo.id);
      var concluida = LuaRevisao.luaConcluida(mundo.id);
      if (erros > 0 || concluida) {
        wrap.appendChild(criarLua(mundo, erros, concluida));
      }
    }

    wrap.addEventListener('click', function (e) {
      if (e.target.closest('.lua-orbita')) return;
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
