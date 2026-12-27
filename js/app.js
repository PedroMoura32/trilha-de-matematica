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
})();
