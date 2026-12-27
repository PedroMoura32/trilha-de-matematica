/* Geradores — Estação de Medir.
   Lições: comprimento, horas, dinheiro. EF02MA16–20. */
var GeradoresMedir = (function () {
  'use strict';

  var Q = QUtil;

  // ── Comprimento ──
  var OBJETOS_MEDIDA = [
    { nome: 'lápis', medida: 15, emoji: '✏️' },
    { nome: 'caderno', medida: 30, emoji: '📓' },
    { nome: 'mesa', medida: 120, emoji: '🪑' },
    { nome: 'porta', medida: 200, emoji: '🚪' },
    { nome: 'cama', medida: 190, emoji: '🛏️' },
    { nome: 'celular', medida: 15, emoji: '📱' },
    { nome: 'sapato', medida: 25, emoji: '👟' },
  ];

  function comprimento(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var obj = Q.sortear(OBJETOS_MEDIDA);
      var cm = obj.medida + Q.entre(-3, 3);
      var opcoes = ['centímetros', 'quilos', 'litros', 'horas'];
      return {
        enunciado: obj.emoji + ' Para medir o tamanho de um ' + obj.nome + ', usamos:',
        alternativas: opcoes,
        corretaIndex: 0,
        dica: 'Comprimento se mede em centímetros ou metros',
      };
    }

    if (tipo === 1) {
      var o1 = Q.sortear(OBJETOS_MEDIDA);
      var o2;
      do { o2 = Q.sortear(OBJETOS_MEDIDA); } while (o2.nome === o1.nome);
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
    var opcoes = [fita + ' centímetros', fita + ' quilos', fita + ' litros', fita + ' metros'];
    return {
      enunciado: '📏 ' + n + ' mediu um lápis com uma régua e deu ' + fita + '. Qual é a unidade certa?',
      alternativas: opcoes,
      corretaIndex: 0,
      dica: 'Lápis é pequeno, medimos em centímetros',
    };
  }

  // ── Horas e minutos ──
  function horas(indice) {
    var tipo = indice % 3;

    if (tipo === 0) {
      var h = Q.entre(1, 12);
      var relogios = ['🕐','🕑','🕒','🕓','🕔','🕕','🕖','🕗','🕘','🕙','🕚','🕛'];
      var emoji = relogios[h - 1];
      var alts = Q.montarAlternativas(h, 1, 12);
      return {
        enunciado: emoji + ' Que horas este relógio marca?',
        alternativas: alts.textos.map(function (t) { return t + ' horas'; }),
        corretaIndex: alts.corretaIndex,
        dica: 'O ponteiro aponta para o ' + h,
      };
    }

    if (tipo === 1) {
      var atividades = [
        { texto: 'acordar para a escola', hora: 7 },
        { texto: 'almoçar', hora: 12 },
        { texto: 'jantar', hora: 19 },
        { texto: 'ir dormir', hora: 21 },
        { texto: 'tomar café da manhã', hora: 7 },
        { texto: 'ir para o recreio', hora: 10 },
      ];
      var at = Q.sortear(atividades);
      var opcoes = Q.embaralhar([
        at.hora + ' horas',
        (at.hora + 5) + ' horas',
        (at.hora - 3) + ' horas',
        '2 horas',
      ]);
      var correta = at.hora + ' horas';
      return {
        enunciado: '⏰ Que horas faz sentido ' + at.texto + '?',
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
      dica: h2 + ' − ' + h1 + ' = ' + diff + ' horas',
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
        { valor: 100, texto: '1 real' },
      ];
      var m = Q.sortear(moedas);
      var qtd = Q.entre(2, 5);
      var total = m.valor * qtd;
      var visual = '';
      for (var i = 0; i < qtd; i++) visual += '🪙';
      var totalTexto;
      if (total >= 100) {
        var reais = Math.floor(total / 100);
        var cents = total % 100;
        totalTexto = cents > 0 ? reais + ' real e ' + cents + ' centavos' : reais + (reais > 1 ? ' reais' : ' real');
      } else {
        totalTexto = total + ' centavos';
      }
      var opcoes = [totalTexto];
      var erros = [m.valor * (qtd + 1), m.valor * (qtd - 1), m.valor + qtd];
      erros.forEach(function (e) {
        if (e > 0 && e !== total) {
          var t;
          if (e >= 100) { t = Math.floor(e / 100) + ' real e ' + (e % 100) + ' centavos'; }
          else { t = e + ' centavos'; }
          if (opcoes.indexOf(t) === -1) opcoes.push(t);
        }
      });
      while (opcoes.length < 4) opcoes.push((total + opcoes.length * 10) + ' centavos');
      opcoes = Q.embaralhar(opcoes);
      return {
        enunciado: '🪙 ' + visual + '\n' + qtd + ' moedas de ' + m.texto + '. Quanto dá no total?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(totalTexto),
        dica: qtd + ' × ' + m.texto + ' = ' + totalTexto,
      };
    }

    if (tipo === 1) {
      var preco = Q.entre(2, 10);
      var pago = preco + Q.entre(1, 5);
      var troco = pago - preco;
      var n = Q.nome();
      var alts = Q.montarAlternativas(troco, 1, 10, [pago, preco]);
      return {
        enunciado: '💰 ' + n + ' comprou um brinquedo de ' + preco + ' reais e pagou com ' + pago + ' reais. Quanto recebe de troco?',
        alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' real' : ' reais'); }),
        corretaIndex: alts.corretaIndex,
        dica: pago + ' − ' + preco + ' = ' + troco + ' reais de troco',
      };
    }

    var item1 = Q.entre(2, 8);
    var item2 = Q.entre(1, 7);
    var total = item1 + item2;
    var n = Q.nome();
    var alts = Q.montarAlternativas(total, 2, 18, [Math.abs(item1 - item2)]);
    return {
      enunciado: '💰 ' + n + ' comprou um caderno de ' + item1 + ' reais e uma borracha de ' + item2 + (item2 === 1 ? ' real' : ' reais') + '. Quanto gastou?',
      alternativas: alts.textos.map(function (t) { return t + (t === '1' ? ' real' : ' reais'); }),
      corretaIndex: alts.corretaIndex,
      dica: item1 + ' + ' + item2 + ' = ' + total + ' reais',
    };
  }

  return { comprimento: comprimento, horas: horas, dinheiro: dinheiro };
})();
