/* Inicialização do app — liga tudo e mostra a tela inicial. */
(function () {
  'use strict';

  Estado.iniciar();

  Nav.onShow(function (view) {
    if (view === 'trilha') Trilha.montar();
    if (view === 'licao') Licao.montar();
  });

  Estado.ouvir(function () {
    if (Nav.current() === Nav.HOME) Trilha.montar();
  });

  Licao.inicializar();
  Trilha.montar();
})();
