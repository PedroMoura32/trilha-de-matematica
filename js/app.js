/* Inicialização do app — liga tudo e mostra a tela inicial. */
(function () {
  'use strict';

  Estado.iniciar();

  Nav.onShow(function (view) {
    if (view === 'mundos') Mundos.montar();
    if (view === 'trilha') Trilha.montar();
    if (view === 'licao') Licao.montar();
  });

  Estado.ouvir(function () {
    var cur = Nav.current();
    if (cur === 'mundos') Mundos.montar();
    if (cur === 'trilha') Trilha.montar();
  });

  Trilha.inicializar();
  Licao.inicializar();
  Mundos.montar();
})();
