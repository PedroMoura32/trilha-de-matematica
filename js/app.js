/* Inicialização do app — liga tudo e mostra a tela inicial. */
(function () {
  'use strict';

  Estado.iniciar();

  Nav.onShow(function (view) {
    if (view === 'mundos') Mundos.montar();
    if (view === 'trilha') Trilha.montar();
    if (view === 'licao') Licao.montar();
    if (view === 'painel') Painel.montar();
  });

  Estado.ouvir(function () {
    var cur = Nav.current();
    if (cur === 'mundos') Mundos.montar();
    if (cur === 'trilha') Trilha.montar();
  });

  Trilha.inicializar();
  Licao.inicializar();
  Painel.inicializar();
  Mundos.montar();

  var btnPainel = document.getElementById('btn-painel');
  if (btnPainel) btnPainel.addEventListener('click', function () { Nav.show('painel'); });

  var btnSom = document.getElementById('btn-som');
  if (btnSom) {
    btnSom.textContent = Sons.ativo() ? '🔊' : '🔇';
    btnSom.addEventListener('click', function () {
      var on = Sons.toggle();
      btnSom.textContent = on ? '🔊' : '🔇';
      Util.toast(on ? 'Som ligado' : 'Som desligado');
    });
  }

  /* ── Mini-player de musica de fundo ── */
  (function iniciarMiniPlayer() {
    var btnMusica    = document.getElementById('btn-musica');
    var painel       = document.getElementById('mini-player');
    var btnToggle    = document.getElementById('btn-mp-toggle');
    var btnProxima   = document.getElementById('btn-mp-proxima');
    var btnAnterior  = document.getElementById('btn-mp-anterior');
    var slider       = document.getElementById('slider-volume');
    var volumeValor  = document.getElementById('volume-valor');
    var faixaLabel   = document.getElementById('mini-player-faixa');

    if (!btnMusica || !painel || typeof Musica === 'undefined') return;

    var aberto = false;

    function abrirPainel() {
      painel.hidden = false;
      /* Forcar reflow antes de adicionar a classe para a transicao funcionar */
      void painel.offsetHeight;
      painel.classList.add('visivel');
      aberto = true;
    }

    function fecharPainel() {
      painel.classList.remove('visivel');
      aberto = false;
      setTimeout(function () {
        if (!aberto) painel.hidden = true;
      }, 300);
    }

    function atualizarUI() {
      var info = Musica.faixaAtual();
      var estaTocando = Musica.tocando();
      var vol = Musica.getVolume();

      faixaLabel.textContent = '🎵 ' + (info.nome || '--');
      btnToggle.textContent = estaTocando ? '⏸' : '▶';
      btnToggle.setAttribute('aria-label', estaTocando ? 'Pausar' : 'Tocar');
      btnMusica.classList.toggle('ativo', estaTocando);

      var volPct = Math.round(vol * 100);
      slider.value = volPct;
      volumeValor.textContent = volPct + '%';

      /* Icone do volume */
      var volLabel = painel.querySelector('.mini-player-volume-label');
      if (volLabel) {
        if (volPct === 0) volLabel.textContent = '🔇';
        else if (volPct <= 50) volLabel.textContent = '🔉';
        else volLabel.textContent = '🔊';
      }
    }

    /* Toggle do painel */
    btnMusica.addEventListener('click', function (e) {
      e.stopPropagation();
      if (aberto) fecharPainel();
      else abrirPainel();
    });

    /* Fechar ao tocar fora */
    document.addEventListener('click', function (e) {
      if (!aberto) return;
      if (painel.contains(e.target) || btnMusica.contains(e.target)) return;
      fecharPainel();
    });

    /* Controles do player */
    btnToggle.addEventListener('click', function () {
      Musica.toggle();
    });

    btnProxima.addEventListener('click', function () {
      Musica.proxima();
      if (!Musica.tocando()) Musica.play();
    });

    btnAnterior.addEventListener('click', function () {
      Musica.anterior();
      if (!Musica.tocando()) Musica.play();
    });

    /* Slider de volume */
    slider.addEventListener('input', function () {
      var v = parseInt(slider.value, 10) / 100;
      Musica.setVolume(v);
    });

    /* Reagir a mudancas no Musica */
    Musica.ouvir(atualizarUI);

    /* Estado inicial */
    atualizarUI();
  })();
})();

