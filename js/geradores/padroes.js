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
    { emoji: '🔴', nome: 'círculo' },
    { emoji: '🔵', nome: 'círculo azul' },
    { emoji: '🟡', nome: 'círculo amarelo' },
    { emoji: '🔺', nome: 'triângulo' },
    { emoji: '🟩', nome: 'quadrado verde' },
    { emoji: '⭐', nome: 'estrela' },
    { emoji: '💎', nome: 'losango' },
  ];

  function padgeo(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var f1 = Q.sortear(FORMAS);
      var f2;
      do { f2 = Q.sortear(FORMAS); } while (f2.emoji === f1.emoji);
      var f3;
      do { f3 = Q.sortear(FORMAS); } while (f3.emoji === f1.emoji || f3.emoji === f2.emoji);
      var f4;
      do { f4 = Q.sortear(FORMAS); } while (f4.emoji === f1.emoji || f4.emoji === f2.emoji || f4.emoji === f3.emoji);
      var padrao = [f1.emoji, f2.emoji];
      var visual = '';
      for (var i = 0; i < 5; i++) visual += padrao[i % 2] + ' ';
      var resp = padrao[5 % 2];
      var opcoes = Q.embaralhar([resp, f3.emoji, f4.emoji, padrao[5 % 2 === 0 ? 1 : 0]]);
      return {
        enunciado: 'Qual vem depois?\n' + visual + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(resp),
        dica: 'O padrão alterna: ' + f1.nome + ', ' + f2.nome,
      };
    }

    if (tipo === 1) {
      var f1 = Q.sortear(FORMAS);
      var f2;
      do { f2 = Q.sortear(FORMAS); } while (f2.emoji === f1.emoji);
      var f3;
      do { f3 = Q.sortear(FORMAS); } while (f3.emoji === f1.emoji || f3.emoji === f2.emoji);
      var padrao = [f1.emoji, f2.emoji, f3.emoji];
      var visual = '';
      for (var i = 0; i < 5; i++) visual += padrao[i % 3] + ' ';
      var resp = padrao[5 % 3];
      var opcoes = Q.embaralhar([f1.emoji, f2.emoji, f3.emoji, Q.sortear(FORMAS).emoji]);
      return {
        enunciado: 'Qual vem depois?\n' + visual + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(resp),
        dica: 'O padrão repete a cada 3: ' + padrao.join(' '),
      };
    }

    var f1 = Q.sortear(FORMAS);
    var f2;
    do { f2 = Q.sortear(FORMAS); } while (f2.emoji === f1.emoji);
    var padrao = [f1.emoji, f2.emoji];
    var total = Q.entre(6, 10);
    var qtd1 = 0;
    var qtd2 = 0;
    var visual = '';
    for (var i = 0; i < total; i++) {
      var forma = padrao[i % 2];
      visual += forma + ' ';
      if (forma === f1.emoji) qtd1++;
      else qtd2++;
    }
    var pergunta = Q.entre(0, 1) === 0;
    var resp = pergunta ? qtd1 : qtd2;
    var qual = pergunta ? f1 : f2;
    var alts = Q.montarAlternativas(resp, 1, 10, [pergunta ? qtd2 : qtd1]);
    return {
      enunciado: 'Quantos ' + qual.emoji + ' tem aqui?\n' + visual,
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: 'São ' + resp + ' ' + qual.nome,
    };
  }

  return { sequencias: sequencias, padgeo: padgeo };
})();
