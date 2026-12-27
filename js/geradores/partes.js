/* Geradores — Galáxia das Partes.
   Lições: metade, grupos, mult23. EF02MA07–08. */
var GeradoresPartes = (function () {
  'use strict';

  var Q = QUtil;

  // ── Metade e dobro ──
  function metade(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var n = Q.entre(1, 10);
      var dobro = n * 2;
      var visual = Q.emojiFileiras('⭐', n) + ' + ' + Q.emojiFileiras('⭐', n);
      var alts = Q.montarAlternativas(dobro, 2, 20, [n]);
      return {
        enunciado: 'Qual é o dobro de ' + n + '?\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' + ' + n + ' = ' + dobro,
      };
    }

    if (tipo === 1) {
      var metadeVal = Q.entre(1, 10);
      var n = metadeVal * 2;
      var visual = Q.emojiFileiras('🔵', n);
      var alts = Q.montarAlternativas(metadeVal, 1, 15, [n]);
      return {
        enunciado: 'Qual é a metade de ' + n + '?\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' dividido em 2 partes iguais = ' + metadeVal,
      };
    }

    var obj = Q.objeto();
    var metadeVal = Q.entre(2, 8);
    var total = metadeVal * 2;
    var n1 = Q.nome();
    var n2;
    do { n2 = Q.nome(); } while (n2 === n1);
    var visual = Q.emojiFileiras(obj.emoji, total);
    var alts = Q.montarAlternativas(metadeVal, 1, 15, [total]);
    return {
      enunciado: obj.emoji + ' ' + n1 + ' e ' + n2 + ' vão dividir ' + total + ' ' + obj.plural + ' igualmente. Cada um fica com ' + (obj.genero === 'f' ? 'quantas' : 'quantos') + '?\n' + visual,
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: total + ' dividido em 2 partes iguais: ' + metadeVal + ' para cada um',
    };
  }

  // ── Dividir em grupos ──
  function grupos(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var nGrupos = Q.entre(2, 3);
      var porGrupo = Q.entre(2, 5);
      var total = nGrupos * porGrupo;
      var obj = Q.objeto();
      var visual = Q.emojiFileiras(obj.emoji, total);
      var alts = Q.montarAlternativas(porGrupo, 1, 10, [total, nGrupos]);
      return {
        enunciado: obj.emoji + ' São ' + total + ' ' + obj.plural + ' em ' + nGrupos + ' grupos iguais. ' + (obj.genero === 'f' ? 'Quantas' : 'Quantos') + ' em cada grupo?\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'Separe um para cada grupo, depois outro para cada: ' + porGrupo + ' em cada',
      };
    }

    if (tipo === 1) {
      var porGrupo = Q.entre(2, 5);
      var nGrupos = Q.entre(2, 3);
      var total = porGrupo * nGrupos;
      var obj = Q.objeto();
      var visual = Q.emojiFileiras(obj.emoji, total);
      var alts = Q.montarAlternativas(nGrupos, 1, 8, [total, porGrupo]);
      return {
        enunciado: obj.emoji + ' São ' + total + ' ' + obj.plural + ', com ' + porGrupo + ' em cada grupo. Quantos grupos são?\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: porGrupo + ' + ' + porGrupo + (nGrupos === 3 ? ' + ' + porGrupo : '') + ' = ' + total + ', então são ' + nGrupos + ' grupos',
      };
    }

    var n = Q.nome();
    var obj = Q.objeto();
    var amigos = Q.entre(2, 3);
    var cada = Q.entre(2, 5);
    var total = amigos * cada;
    var visual = Q.emojiFileiras(obj.emoji, total);
    var alts = Q.montarAlternativas(cada, 1, 10, [total, amigos]);
    return {
      enunciado: obj.emoji + ' ' + n + ' quer dar ' + total + ' ' + obj.plural + ' para ' + amigos + ' amigos, dividindo igualmente. Cada amigo recebe ' + (obj.genero === 'f' ? 'quantas' : 'quantos') + '?\n' + visual,
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: 'Um para cada, outro para cada... até acabar: ' + cada + ' para cada amigo',
    };
  }

  // ── Multiplicar por 2 e 3 ──
  function mult23(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var n = Q.entre(2, 10);
      var resp = n * 2;
      var visual = Q.emojiFileiras('🔴', n) + '\n' + Q.emojiFileiras('🔴', n);
      var alts = Q.montarAlternativas(resp, 2, 25, [n, n * 3]);
      return {
        enunciado: 'Quanto é ' + n + ' + ' + n + '? (2 vezes ' + n + ')\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' + ' + n + ' = ' + resp,
      };
    }

    if (tipo === 1) {
      var n = Q.entre(2, 7);
      var resp = n * 3;
      var visual = Q.emojiFileiras('🟢', n) + '\n' + Q.emojiFileiras('🟢', n) + '\n' + Q.emojiFileiras('🟢', n);
      var alts = Q.montarAlternativas(resp, 3, 25, [n, n * 2]);
      return {
        enunciado: 'Quanto é ' + n + ' + ' + n + ' + ' + n + '? (3 vezes ' + n + ')\n' + visual,
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: n + ' + ' + n + ' + ' + n + ' = ' + resp,
      };
    }

    var obj = Q.objeto();
    var n = Q.nome();
    var caixas = Q.entre(2, 3);
    var cada = Q.entre(2, 6);
    var total = caixas * cada;
    var alts = Q.montarAlternativas(total, 2, 20, [cada, caixas]);
    var parts = [];
    for (var i = 0; i < caixas; i++) parts.push(String(cada));
    return {
      enunciado: obj.emoji + ' ' + n + ' tem ' + caixas + ' caixas com ' + cada + ' ' + obj.plural + ' em cada. ' + (obj.genero === 'f' ? 'Quantas' : 'Quantos') + ' no total?\n' + Q.emojiFileiras(obj.emoji, total),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: parts.join(' + ') + ' = ' + total + ' (' + caixas + ' vezes ' + cada + ')',
    };
  }

  return { metade: metade, grupos: grupos, mult23: mult23 };
})();
