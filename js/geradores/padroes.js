/* Geradores — Nebulosa dos Padrões.
   Lições: sequencias, padgeo. EF02MA09–10. */
var GeradoresPadroes = (function () {
  'use strict';

  var Q = QUtil;

  // ── Sequências numéricas ──
  function sequencias(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var passo = Q.entre(1, 3);
      var inicio = Q.entre(1, 5);
      var seq = [];
      for (var i = 0; i < 4; i++) seq.push(inicio + i * passo);
      var resp = inicio + 4 * passo;
      var alts = Q.montarAlternativas(resp, resp - 5, resp + 5, [resp - passo, resp + passo]);
      return {
        enunciado: 'Qual é o próximo número?\n' + seq.join(', ') + ', ?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'Vai de ' + passo + ' em ' + passo + ': ' + seq.join(', ') + ', ' + resp,
      };
    }

    if (tipo === 1) {
      var passo = Q.entre(1, 3);
      var inicio = Q.entre(12, 20);
      var seq = [];
      for (var i = 0; i < 4; i++) seq.push(inicio - i * passo);
      var resp = inicio - 4 * passo;
      var alts = Q.montarAlternativas(resp, Math.max(0, resp - 5), resp + 5);
      return {
        enunciado: 'Qual é o próximo número?\n' + seq.join(', ') + ', ?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'Diminui ' + passo + ' cada vez: ' + seq.join(', ') + ', ' + resp,
      };
    }

    var passo = Q.entre(2, 5);
    var inicio = Q.entre(1, 5);
    var posicaoFalta = Q.entre(1, 3);
    var seq = [];
    var resp;
    for (var i = 0; i < 5; i++) {
      var val = inicio + i * passo;
      if (i === posicaoFalta) {
        resp = val;
        seq.push('?');
      } else {
        seq.push(String(val));
      }
    }
    var alts = Q.montarAlternativas(resp, Math.max(1, resp - 5), resp + 5);
    return {
      enunciado: 'Qual número está faltando?\n' + seq.join(', '),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: 'Vai de ' + passo + ' em ' + passo,
    };
  }

  // ── Padrões geométricos ──
  var FORMAS = [
    { emoji: '🔴', nome: 'círculo vermelho', plural: 'círculos vermelhos', genero: 'm' },
    { emoji: '🔵', nome: 'círculo azul', plural: 'círculos azuis', genero: 'm' },
    { emoji: '🟡', nome: 'círculo amarelo', plural: 'círculos amarelos', genero: 'm' },
    { emoji: '🔺', nome: 'triângulo', plural: 'triângulos', genero: 'm' },
    { emoji: '🟩', nome: 'quadrado verde', plural: 'quadrados verdes', genero: 'm' },
    { emoji: '⭐', nome: 'estrela', plural: 'estrelas', genero: 'f' },
  ];

  function sortearFormasDiferentes(n) {
    var result = [];
    var usados = {};
    while (result.length < n) {
      var f = Q.sortear(FORMAS);
      if (!usados[f.emoji]) {
        usados[f.emoji] = true;
        result.push(f);
      }
    }
    return result;
  }

  function padgeo(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var fs = sortearFormasDiferentes(4);
      var f1 = fs[0]; var f2 = fs[1]; var f3 = fs[2]; var f4 = fs[3];
      var padrao = [f1.emoji, f2.emoji];
      var visual = '';
      for (var i = 0; i < 5; i++) visual += padrao[i % 2] + ' ';
      var resp = padrao[5 % 2];
      var errado = padrao[5 % 2 === 0 ? 1 : 0];
      var opcoes = Q.embaralhar([resp, errado, f3.emoji, f4.emoji]);
      return {
        enunciado: 'Qual vem depois?\n' + visual + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(resp),
        dica: 'O padrão alterna: ' + f1.nome + ', ' + f2.nome,
      };
    }

    if (tipo === 1) {
      var fs = sortearFormasDiferentes(4);
      var f1 = fs[0]; var f2 = fs[1]; var f3 = fs[2]; var f4 = fs[3];
      var padrao = [f1.emoji, f2.emoji, f3.emoji];
      var visual = '';
      for (var i = 0; i < 7; i++) visual += padrao[i % 3] + ' ';
      var resp = padrao[7 % 3];
      var opcoes = Q.embaralhar([f1.emoji, f2.emoji, f3.emoji, f4.emoji]);
      return {
        enunciado: 'Qual vem depois?\n' + visual + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(resp),
        dica: 'O padrão repete a cada 3: ' + padrao.join(' '),
      };
    }

    var fs = sortearFormasDiferentes(4);
    var f1 = fs[0]; var f2 = fs[1];
    var padrao = [f1.emoji, f2.emoji];
    var posicaoFalta = Q.entre(2, 5);
    var total = 7;
    var visual = '';
    var resp = padrao[posicaoFalta % 2];
    for (var i = 0; i < total; i++) {
      if (i === posicaoFalta) {
        visual += '❓ ';
      } else {
        visual += padrao[i % 2] + ' ';
      }
    }
    var errado = f1.emoji === resp ? f2 : f1;
    var opcoes = Q.embaralhar([resp, errado.emoji, fs[2].emoji, fs[3].emoji]);
    return {
      enunciado: 'Qual forma está faltando?\n' + visual,
      alternativas: opcoes,
      corretaIndex: opcoes.indexOf(resp),
      dica: 'O padrão alterna: ' + f1.nome + ', ' + f2.nome,
    };
  }

  return { sequencias: sequencias, padgeo: padgeo };
})();
