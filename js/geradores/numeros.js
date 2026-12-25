/* Geradores de questões — Mundo dos Números.
   Lições: contar20, dezena, comparar. */
var GeradoresNumeros = (function () {
  'use strict';

  var Q = QUtil;

  // ── Contar até 20 ──
  // Mais peso em contagem visual (3 de 5), depois/antes (2 de 5)
  function contar20(indice) {
    var tipo = indice % 5;

    if (tipo === 0 || tipo === 2 || tipo === 4) {
      var obj = Q.objeto();
      var qtd = Q.entre(3, 15);
      var visual = Q.emojiFileiras(obj.emoji, qtd);
      var alts = Q.montarAlternativas(qtd, 1, 20);
      var pergunta = obj.genero === 'f' ? 'Quantas' : 'Quantos';
      return {
        enunciado: pergunta + ' ' + obj.plural + ' tem aqui?\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'São ' + qtd + ' ' + obj.plural,
      };
    }

    if (tipo === 1) {
      var n = Q.entre(1, 18);
      var alts = Q.montarAlternativas(n + 1, 1, 20);
      return {
        enunciado: 'Qual número vem depois do ' + n + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' → ' + (n + 1),
      };
    }

    var n = Q.entre(2, 20);
    var alts = Q.montarAlternativas(n - 1, 1, 20);
    return {
      enunciado: 'Qual número vem antes do ' + n + '?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: (n - 1) + ' → ' + n,
    };
  }

  // ── Dezena e unidade ──
  // Range 10-99 para variar. Distratores incluem inversão e soma.
  function dezena(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var n = Q.entre(10, 99);
      var d = Math.floor(n / 10);
      var u = n % 10;
      var extras = [u, d + u];
      var alts = Q.montarAlternativas(d, 0, 9, extras);
      return {
        enunciado: 'O número ' + n + ' tem quantas dezenas?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' = ' + d + ' dezena' + (d > 1 ? 's' : '') + ' e ' + u + ' unidade' + (u !== 1 ? 's' : ''),
      };
    }

    if (tipo === 1) {
      var n = Q.entre(10, 99);
      var d = Math.floor(n / 10);
      var u = n % 10;
      var extras = [d, d + u];
      var alts = Q.montarAlternativas(u, 0, 9, extras);
      return {
        enunciado: 'O número ' + n + ' tem quantas unidades?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' = ' + d + ' dezena' + (d > 1 ? 's' : '') + ' e ' + u + ' unidade' + (u !== 1 ? 's' : ''),
      };
    }

    var d = Q.entre(1, 5);
    var u = Q.entre(0, 9);
    var resp = d * 10 + u;
    var invertido = u * 10 + d;
    var somado = d + u;
    var alts = Q.montarAlternativas(resp, 10, 59, [invertido, somado]);
    var dicaPartes = [];
    for (var i = 0; i < d; i++) dicaPartes.push('10');
    dicaPartes.push(String(u));
    return {
      enunciado: d + ' dezena' + (d > 1 ? 's' : '') + ' e ' + u + ' unidade' + (u !== 1 ? 's' : '') + ' formam qual número?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: dicaPartes.join(' + ') + ' = ' + resp,
    };
  }

  // ── Comparar quantidades ──
  // Tipos: maior, menor, quem tem mais (com empate possível), quantos a mais
  function comparar(indice) {
    var tipo = indice % 4;

    if (tipo === 0) {
      var a = Q.entre(1, 20);
      var b;
      do { b = Q.entre(1, 20); } while (b === a);
      var resp = Math.max(a, b);
      var alts = [String(a), String(b)];
      if (a > b) alts.push(String(b), String(Q.entre(1, 20)));
      else alts.push(String(a), String(Q.entre(1, 20)));
      alts = alts.slice(0, 2);
      var embaralhado = Q.embaralhar([a, b]);
      return {
        enunciado: 'Qual é o maior: ' + a + ' ou ' + b + '?',
        alternativas: embaralhado.map(String),
        corretaIndex: embaralhado.indexOf(resp),
        dica: resp + ' é mais que ' + Math.min(a, b),
      };
    }

    if (tipo === 1) {
      var a = Q.entre(1, 20);
      var b;
      do { b = Q.entre(1, 20); } while (b === a);
      var resp = Math.min(a, b);
      var embaralhado = Q.embaralhar([a, b]);
      return {
        enunciado: 'Qual é o menor: ' + a + ' ou ' + b + '?',
        alternativas: embaralhado.map(String),
        corretaIndex: embaralhado.indexOf(resp),
        dica: resp + ' é menos que ' + Math.max(a, b),
      };
    }

    if (tipo === 2) {
      var n1 = Q.nome();
      var n2;
      do { n2 = Q.nome(); } while (n2 === n1);
      var obj = Q.objeto();
      var empate = Q.entre(0, 4) === 0;
      var qtd1, qtd2;
      if (empate) {
        qtd1 = Q.entre(3, 12);
        qtd2 = qtd1;
      } else {
        qtd1 = Q.entre(3, 15);
        do { qtd2 = Q.entre(3, 15); } while (qtd2 === qtd1);
      }
      var opcoes = [n1, n2, 'Os dois iguais'];
      var corretaIdx;
      if (empate) {
        corretaIdx = 2;
      } else {
        corretaIdx = qtd1 > qtd2 ? 0 : 1;
      }
      return {
        enunciado: obj.emoji + ' ' + n1 + ' tem ' + qtd1 + ' ' + obj.plural + ' e ' + n2 + ' tem ' + qtd2 + '. Quem tem mais?',
        alternativas: opcoes,
        corretaIndex: corretaIdx,
        dica: empate ? 'Os dois têm ' + qtd1 + '!' : (opcoes[corretaIdx] + ' tem mais: ' + Math.max(qtd1, qtd2) + ' é mais que ' + Math.min(qtd1, qtd2)),
      };
    }

    // Quantos a mais
    var n1 = Q.nome();
    var n2;
    do { n2 = Q.nome(); } while (n2 === n1);
    var obj = Q.objeto();
    var qtd1 = Q.entre(5, 15);
    var qtd2 = Q.entre(1, qtd1 - 1);
    var diff = qtd1 - qtd2;
    var alts = Q.montarAlternativas(diff, 1, 15, [qtd1, qtd2]);
    var pergunta = obj.genero === 'f' ? 'Quantas' : 'Quantos';
    return {
      enunciado: obj.emoji + ' ' + n1 + ' tem ' + qtd1 + ' ' + obj.plural + ' e ' + n2 + ' tem ' + qtd2 + '. ' + pergunta + ' a mais ' + n1 + ' tem?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: qtd1 + ' − ' + qtd2 + ' = ' + diff + ' a mais',
    };
  }

  return {
    contar20: contar20,
    dezena: dezena,
    comparar: comparar,
  };
})();
