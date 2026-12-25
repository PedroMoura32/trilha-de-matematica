/* Geradores de questões — Mundo dos Números.
   Lições: contar20, dezena, comparar. */
var GeradoresNumeros = (function () {
  'use strict';

  var Q = QUtil;

  // ── Contar até 20 ──
  // Mix: contar sequência, "qual vem depois/antes", probleminhas de contagem
  function contar20(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var n = Q.entre(1, 18);
      var alts = Q.montarAlternativas(n + 1, 1, 20);
      return {
        enunciado: 'Qual número vem depois do ' + n + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' → ' + (n + 1),
      };
    }

    if (tipo === 1) {
      var n = Q.entre(2, 20);
      var alts = Q.montarAlternativas(n - 1, 1, 20);
      return {
        enunciado: 'Qual número vem antes do ' + n + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: (n - 1) + ' → ' + n,
      };
    }

    var obj = Q.objeto();
    var qtd = Q.entre(3, 15);
    var itens = '';
    for (var i = 0; i < qtd; i++) itens += obj.emoji;
    var alts = Q.montarAlternativas(qtd, 1, 20);
    return {
      enunciado: 'Quantos ' + obj.plural + ' tem aqui?\n' + itens,
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: 'São ' + qtd + ' ' + obj.plural,
    };
  }

  // ── Dezena e unidade ──
  // Mix: identificar dezena/unidade, montar número, probleminha
  function dezena(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var n = Q.entre(10, 20);
      var d = Math.floor(n / 10);
      var u = n % 10;
      var alts = Q.montarAlternativas(d, 0, 2);
      return {
        enunciado: 'O número ' + n + ' tem quantas dezenas?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' = ' + d + ' dezena' + (d > 1 ? 's' : '') + ' e ' + u + ' unidade' + (u !== 1 ? 's' : ''),
      };
    }

    if (tipo === 1) {
      var n = Q.entre(10, 20);
      var u = n % 10;
      var alts = Q.montarAlternativas(u, 0, 9);
      return {
        enunciado: 'O número ' + n + ' tem quantas unidades?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' = 1 dezena e ' + u + ' unidade' + (u !== 1 ? 's' : ''),
      };
    }

    var d = Q.entre(1, 2);
    var u = Q.entre(0, 9);
    var resp = d * 10 + u;
    var alts = Q.montarAlternativas(resp, 10, 29);
    return {
      enunciado: d + ' dezena' + (d > 1 ? 's' : '') + ' e ' + u + ' unidade' + (u !== 1 ? 's' : '') + ' formam qual número?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: d + '×10 + ' + u + ' = ' + resp,
    };
  }

  // ── Comparar quantidades ──
  // Mix: maior/menor, probleminhas de comparação
  function comparar(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var a = Q.entre(1, 20);
      var b;
      do { b = Q.entre(1, 20); } while (b === a);
      var resp = Math.max(a, b);
      var alts = Q.montarAlternativas(resp, 1, 20);
      return {
        enunciado: 'Qual é o maior: ' + a + ' ou ' + b + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: resp + ' é maior que ' + Math.min(a, b),
      };
    }

    if (tipo === 1) {
      var a = Q.entre(1, 20);
      var b;
      do { b = Q.entre(1, 20); } while (b === a);
      var resp = Math.min(a, b);
      var alts = Q.montarAlternativas(resp, 1, 20);
      return {
        enunciado: 'Qual é o menor: ' + a + ' ou ' + b + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: resp + ' é menor que ' + Math.max(a, b),
      };
    }

    var n1 = Q.nome();
    var n2;
    do { n2 = Q.nome(); } while (n2 === n1);
    var obj = Q.objeto();
    var qtd1 = Q.entre(3, 15);
    var qtd2;
    do { qtd2 = Q.entre(3, 15); } while (qtd2 === qtd1);
    var quemTemMais = qtd1 > qtd2 ? n1 : n2;

    var opcoes = [n1, n2];
    var embaralhado = Q.entre(0, 1) === 0 ? [n1, n2] : [n2, n1];
    return {
      enunciado: obj.emoji + ' ' + n1 + ' tem ' + qtd1 + ' ' + obj.plural + ' e ' + n2 + ' tem ' + qtd2 + '. Quem tem mais?',
      alternativas: [n1, n2, 'Os dois iguais', 'Nenhum'],
      corretaIndex: quemTemMais === n1 ? 0 : 1,
      dica: quemTemMais + ' tem mais: ' + Math.max(qtd1, qtd2) + ' > ' + Math.min(qtd1, qtd2),
    };
  }

  return {
    contar20: contar20,
    dezena: dezena,
    comparar: comparar,
  };
})();
