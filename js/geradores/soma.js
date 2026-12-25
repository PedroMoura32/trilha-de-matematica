/* Geradores de questões — Planeta da Soma.
   Lições: somar10, somar20, subtrair10, problemas. */
var GeradoresSoma = (function () {
  'use strict';

  var Q = QUtil;

  // ── Somar até 10 ──
  function somar10(indice) {
    if (indice % 2 === 0) {
      var a = Q.entre(1, 9);
      var b = Q.entre(1, 10 - a);
      return Q.questaoCalculo(a, b, '+');
    }
    return Q.entre(0, 1) === 0
      ? Q.problemaGanhar(1, 6, 1, 4)
      : Q.problemaJuntar(1, 5, 1, 5);
  }

  // ── Somar até 20 ──
  // Força resultado entre 11 e 20 para treinar "completar o 10"
  function somar20(indice) {
    if (indice % 2 === 0) {
      var resp = Q.entre(11, 20);
      var a = Q.entre(Math.max(2, resp - 10), resp - 2);
      var b = resp - a;
      return Q.questaoCalculo(a, b, '+');
    }
    return Q.entre(0, 1) === 0
      ? Q.problemaGanhar(5, 12, 3, 8)
      : Q.problemaJuntar(4, 10, 4, 10);
  }

  // ── Subtrair até 10 ──
  function subtrair10(indice) {
    if (indice % 2 === 0) {
      var a = Q.entre(3, 10);
      var b = Q.entre(1, a);
      return Q.questaoCalculo(a, b, '-');
    }
    return Q.entre(0, 1) === 0
      ? Q.problemaPerder(4, 10, 1, 4)
      : Q.problemaSeparar(5, 10, 1, 4);
  }

  // ── Probleminhas (mix de todos os significados, ordem aleatória) ──
  function problemas(indice) {
    var tipos = Q.embaralhar(['ganhar', 'juntar', 'perder', 'separar', 'ganhar']);
    var tipo = tipos[indice % tipos.length];

    if (tipo === 'ganhar') return Q.problemaGanhar(3, 10, 2, 8);
    if (tipo === 'juntar') return Q.problemaJuntar(2, 8, 2, 8);
    if (tipo === 'perder') return Q.problemaPerder(5, 15, 2, 7);
    return Q.problemaSeparar(6, 12, 2, 5);
  }

  return {
    somar10: somar10,
    somar20: somar20,
    subtrair10: subtrair10,
    problemas: problemas,
  };
})();
