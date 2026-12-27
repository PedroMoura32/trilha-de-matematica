/* Geradores — Estação de Medir.
   Lições: comprimento, horas, dinheiro. EF02MA16–20. */
var GeradoresMedir = (function () {
  'use strict';

  var Q = QUtil;

  function formatarDinheiro(centavos) {
    if (centavos >= 100) {
      var reais = Math.floor(centavos / 100);
      var cents = centavos % 100;
      if (cents > 0) return reais + (reais > 1 ? ' reais' : ' real') + ' e ' + cents + ' centavos';
      return reais + (reais > 1 ? ' reais' : ' real');
    }
    return centavos + ' centavos';
  }

  // ── Comprimento ──
  var OBJETOS_MEDIDA = [
    { nome: 'lápis', artigo: 'o', medida: 15, emoji: '✏️' },
    { nome: 'caderno', artigo: 'o', medida: 30, emoji: '📓' },
    { nome: 'mesa', artigo: 'a', medida: 120, emoji: '🪑' },
    { nome: 'porta', artigo: 'a', medida: 200, emoji: '🚪' },
    { nome: 'cama', artigo: 'a', medida: 190, emoji: '🛏️' },
    { nome: 'celular', artigo: 'o', medida: 14, emoji: '📱' },
    { nome: 'sapato', artigo: 'o', medida: 25, emoji: '👟' },
  ];

  var PARES_COMPARA = [
    [0, 2], [0, 3], [1, 3], [1, 4], [2, 6], [5, 1], [6, 2],
  ];

  function comprimento(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var obj = Q.sortear(OBJETOS_MEDIDA);
      var opcoes = Q.embaralhar(['centímetros', 'quilos', 'litros', 'horas']);
      return {
        enunciado: obj.emoji + ' Para medir o tamanho d' + obj.artigo + ' ' + obj.nome + ', usamos:',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf('centímetros'),
        dica: 'Comprimento se mede em centímetros ou metros',
      };
    }

    if (tipo === 1) {
      var par = Q.sortear(PARES_COMPARA);
      var o1 = OBJETOS_MEDIDA[par[0]];
      var o2 = OBJETOS_MEDIDA[par[1]];
      var maior = o1.medida > o2.medida ? o1 : o2;
      var opcoes = Q.embaralhar([o1.nome, o2.nome]);
      return {
        enunciado: o1.emoji + o2.emoji + ' O que é mais comprido: ' + o1.nome + ' ou ' + o2.nome + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(maior.nome),
        dica: maior.nome + ' tem cerca de ' + maior.medida + ' cm',
      };
    }

    var n = Q.nome();
    var fita = Q.entre(5, 20);
    var opcoes = Q.embaralhar([fita + ' centímetros', fita + ' quilos', fita + ' litros', fita + ' metros']);
    var correta = fita + ' centímetros';
    return {
      enunciado: '📏 ' + n + ' mediu um lápis com uma régua e deu ' + fita + '. Qual é a unidade certa?',
      alternativas: opcoes,
      corretaIndex: opcoes.indexOf(correta),
      dica: 'Lápis é pequeno, medimos em centímetros',
    };
  }

  // ── Horas ──
  function horas(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var h = Q.entre(1, 12);
      var relogios = ['🕐','🕑','🕒','🕓','🕔','🕕','🕖','🕗','🕘','🕙','🕚','🕛'];
      var emoji = relogios[h - 1];
      var alts = Q.montarAlternativas(h, 1, 12);
      return {
        enunciado: emoji + ' Que horas este relógio marca?',
        alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' hora' : ' horas'); }),
        corretaIndex: alts.corretaIndex,
        dica: 'O ponteiro pequeno aponta para o ' + h,
      };
    }

    if (tipo === 1) {
      var atividades = [
        { texto: 'acordar para a escola', hora: 7, erros: [12, 21, 3] },
        { texto: 'almoçar', hora: 12, erros: [3, 20, 7] },
        { texto: 'jantar', hora: 19, erros: [8, 3, 12] },
        { texto: 'ir dormir', hora: 21, erros: [8, 12, 5] },
        { texto: 'tomar café da manhã', hora: 7, erros: [15, 21, 1] },
        { texto: 'ir para o recreio', hora: 10, erros: [20, 3, 17] },
      ];
      var at = Q.sortear(atividades);
      var opcoes = Q.embaralhar([
        at.hora + (at.hora === 1 ? ' hora' : ' horas'),
        at.erros[0] + ' horas',
        at.erros[1] + ' horas',
        at.erros[2] + (at.erros[2] === 1 ? ' hora' : ' horas'),
      ]);
      var correta = at.hora + (at.hora === 1 ? ' hora' : ' horas');
      return {
        enunciado: '⏰ Qual horário combina com ' + at.texto + '?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(correta),
        dica: at.texto + ' geralmente é às ' + at.hora + ' horas',
      };
    }

    var h1 = Q.entre(7, 15);
    var h2 = h1 + Q.entre(1, 4);
    var diff = h2 - h1;
    var n = Q.nome();
    var alts = Q.montarAlternativas(diff, 1, 8, [h1, h2]);
    return {
      enunciado: '⏰ ' + n + ' começou a brincar às ' + h1 + ' horas e parou às ' + h2 + ' horas. Brincou por quantas horas?',
      alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' hora' : ' horas'); }),
      corretaIndex: alts.corretaIndex,
      dica: h2 + ' − ' + h1 + ' = ' + diff + (diff === 1 ? ' hora' : ' horas'),
    };
  }

  // ── Real e centavos ──
  function dinheiro(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var moedas = [
        { valor: 5, texto: '5 centavos' },
        { valor: 10, texto: '10 centavos' },
        { valor: 25, texto: '25 centavos' },
        { valor: 50, texto: '50 centavos' },
      ];
      var m = Q.sortear(moedas);
      var qtd = Q.entre(2, 5);
      var total = m.valor * qtd;
      var visual = '';
      for (var i = 0; i < qtd; i++) visual += '🪙 ';
      var totalTexto = formatarDinheiro(total);
      var opcoes = [totalTexto];
      var erros = [m.valor * (qtd + 1), m.valor * (qtd - 1), m.valor + qtd];
      erros.forEach(function (e) {
        if (e > 0 && e !== total) {
          var t = formatarDinheiro(e);
          if (opcoes.indexOf(t) === -1) opcoes.push(t);
        }
      });
      while (opcoes.length < 4) opcoes.push(formatarDinheiro(total + opcoes.length * 10));
      opcoes = Q.embaralhar(opcoes);
      var parts = [];
      for (var i = 0; i < qtd; i++) parts.push(m.texto);
      return {
        enunciado: visual + '\n' + qtd + ' moedas de ' + m.texto + '. Quanto dá no total?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(totalTexto),
        dica: parts.join(' + ') + ' = ' + totalTexto,
      };
    }

    if (tipo === 1) {
      var cedulas = [5, 10, 20];
      var preco = Q.entre(2, 8);
      var pago = Q.sortear(cedulas);
      while (pago <= preco) pago = Q.sortear(cedulas);
      var troco = pago - preco;
      var n = Q.nome();
      var alts = Q.montarAlternativas(troco, 1, 10, [pago, preco]);
      return {
        enunciado: '💰 ' + n + ' comprou um brinquedo de ' + preco + ' reais e pagou com uma nota de ' + pago + ' reais. Quanto recebe de troco?',
        alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' real' : ' reais'); }),
        corretaIndex: alts.corretaIndex,
        dica: pago + ' − ' + preco + ' = ' + troco + (troco === 1 ? ' real' : ' reais') + ' de troco',
      };
    }

    var item1 = Q.entre(3, 8);
    var item2 = Q.entre(2, 5);
    var total = item1 + item2;
    var n = Q.nome();
    var alts = Q.montarAlternativas(total, 2, 18, [Math.abs(item1 - item2)]);
    return {
      enunciado: '💰 ' + n + ' comprou um caderno de ' + item1 + ' reais e uma caneta de ' + item2 + (item2 === 1 ? ' real' : ' reais') + '. Quanto gastou?',
      alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' real' : ' reais'); }),
      corretaIndex: alts.corretaIndex,
      dica: item1 + ' + ' + item2 + ' = ' + total + ' reais',
    };
  }

  return { comprimento: comprimento, horas: horas, dinheiro: dinheiro };
})();
