/* Geradores de questões — Planeta da Soma.
   Lições: somar10, somar20, subtrair10, problemas. */
var GeradoresSoma = (function () {
  'use strict';

  var Q = QUtil;

  // ── Somar até 10 ──
  // Mix: cálculo direto + probleminhas contextualizados
  function somar10(indice) {
    if (indice % 2 === 0) {
      var a = Q.entre(1, 9);
      var b = Q.entre(1, 10 - a);
      return Q.questaoCalculo(a, b, '+');
    }
    return Q.problemaGanhar(1, 6, 1, 4);
  }

  // ── Somar até 20 ──
  function somar20(indice) {
    if (indice % 2 === 0) {
      var a = Q.entre(5, 15);
      var b = Q.entre(1, 20 - a);
      return Q.questaoCalculo(a, b, '+');
    }
    return Q.problemaGanhar(5, 12, 2, 8);
  }

  // ── Subtrair até 10 ──
  function subtrair10(indice) {
    if (indice % 2 === 0) {
      var a = Q.entre(3, 10);
      var b = Q.entre(1, a);
      return Q.questaoCalculo(a, b, '-');
    }
    return Q.problemaPerder(4, 10, 1, 4);
  }

  // ── Probleminhas (mix de soma e subtração em contexto) ──
  function problemas(indice) {
    if (indice % 2 === 0) {
      return Q.problemaGanhar(3, 10, 2, 8);
    }
    return Q.problemaPerder(5, 15, 2, 7);
  }

  return {
    somar10: somar10,
    somar20: somar20,
    subtrair10: subtrair10,
    problemas: problemas,
  };
})();
