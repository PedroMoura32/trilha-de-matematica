/* Helpers compartilhados para geradores de questões. */
var QUtil = (function () {
  'use strict';

  var NOMES = [
    'Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Gabi', 'Hugo', 'Isis',
    'João', 'Lara', 'Leo', 'Luca', 'Luna', 'Maria', 'Nina', 'Pedro',
    'Rafa', 'Sara', 'Teo', 'Yuri',
  ];

  var OBJETOS_CONTAVEIS = [
    { nome: 'banana', plural: 'bananas', emoji: '🍌' },
    { nome: 'maçã', plural: 'maçãs', emoji: '🍎' },
    { nome: 'bola', plural: 'bolas', emoji: '⚽' },
    { nome: 'estrela', plural: 'estrelas', emoji: '⭐' },
    { nome: 'figurinha', plural: 'figurinhas', emoji: '🃏' },
    { nome: 'lápis', plural: 'lápis', emoji: '✏️' },
    { nome: 'livro', plural: 'livros', emoji: '📖' },
    { nome: 'bombom', plural: 'bombons', emoji: '🍬' },
    { nome: 'carrinho', plural: 'carrinhos', emoji: '🚗' },
    { nome: 'flor', plural: 'flores', emoji: '🌸' },
    { nome: 'biscoito', plural: 'biscoitos', emoji: '🍪' },
    { nome: 'balão', plural: 'balões', emoji: '🎈' },
    { nome: 'ovo', plural: 'ovos', emoji: '🥚' },
    { nome: 'bolinha de gude', plural: 'bolinhas de gude', emoji: '🔵' },
    { nome: 'adesivo', plural: 'adesivos', emoji: '🏷️' },
  ];

  var CONTEXTOS_GANHAR = [
    function (n, o, r) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e ganhou mais ' + o.qtdB + '. Com quantos ficou?'; },
    function (n, o, r) { return n + ' juntou ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e depois achou mais ' + o.qtdB + '. Quantos tem agora?'; },
    function (n, o, r) { return 'No recreio, ' + n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + '. A amiga deu mais ' + o.qtdB + '. Quantos ' + n + ' ficou?'; },
  ];

  var CONTEXTOS_PERDER = [
    function (n, o) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e deu ' + o.qtdB + ' para um amigo. Com quantos ficou?'; },
    function (n, o) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e comeu ' + o.qtdB + '. Quantos sobraram?'; },
    function (n, o) { return 'Na festa, havia ' + o.qtdA + ' ' + px(o, o.qtdA) + '. As crianças pegaram ' + o.qtdB + '. Quantos ficaram?'; },
  ];

  function px(obj, qtd) {
    return qtd === 1 ? obj.nome : obj.plural;
  }

  function sortear(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
  }

  function entre(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function nome() { return sortear(NOMES); }
  function objeto() { return sortear(OBJETOS_CONTAVEIS); }

  function distratores(correto, qtd, min, max) {
    var opcoes = [correto];
    var tentativas = 0;
    while (opcoes.length < qtd && tentativas < 50) {
      tentativas++;
      var delta = entre(1, 3) * (Math.random() < 0.5 ? 1 : -1);
      var d = correto + delta;
      if (d >= min && d <= max && opcoes.indexOf(d) === -1) {
        opcoes.push(d);
      }
    }
    while (opcoes.length < qtd) {
      opcoes.push(correto + opcoes.length);
    }
    return opcoes;
  }

  function embaralhar(opcoes) {
    var arr = opcoes.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function montarAlternativas(correto, min, max) {
    var nums = distratores(correto, 4, min, max);
    var embaralhado = embaralhar(nums);
    return {
      textos: embaralhado.map(String),
      corretaIndex: embaralhado.indexOf(correto),
    };
  }

  function problemaGanhar(minA, maxA, minB, maxB) {
    var n = nome();
    var obj = objeto();
    var a = entre(minA, maxA);
    var b = entre(minB, maxB);
    var resp = a + b;
    obj.qtdA = a;
    obj.qtdB = b;
    var tmpl = sortear(CONTEXTOS_GANHAR);
    var alts = montarAlternativas(resp, Math.max(0, resp - 5), resp + 5);
    return {
      enunciado: obj.emoji + ' ' + tmpl(n, obj),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: a + ' + ' + b + ' = ' + resp,
    };
  }

  function problemaPerder(minA, maxA, minB, maxB) {
    var n = nome();
    var obj = objeto();
    var a = entre(minA, maxA);
    var b = entre(minB, Math.min(maxB, a));
    var resp = a - b;
    obj.qtdA = a;
    obj.qtdB = b;
    var tmpl = sortear(CONTEXTOS_PERDER);
    var alts = montarAlternativas(resp, Math.max(0, resp - 4), resp + 5);
    return {
      enunciado: obj.emoji + ' ' + tmpl(n, obj),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: a + ' − ' + b + ' = ' + resp,
    };
  }

  function questaoCalculo(a, b, operador) {
    var resp;
    var sinal;
    if (operador === '+') { resp = a + b; sinal = '+'; }
    else { resp = a - b; sinal = '−'; }
    var alts = montarAlternativas(resp, Math.max(0, resp - 5), resp + 5);
    return {
      enunciado: 'Quanto é ' + a + ' ' + sinal + ' ' + b + '?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: a + ' ' + sinal + ' ' + b + ' = ' + resp,
    };
  }

  return {
    sortear: sortear,
    entre: entre,
    nome: nome,
    objeto: objeto,
    montarAlternativas: montarAlternativas,
    problemaGanhar: problemaGanhar,
    problemaPerder: problemaPerder,
    questaoCalculo: questaoCalculo,
    NOMES: NOMES,
    OBJETOS: OBJETOS_CONTAVEIS,
  };
})();
