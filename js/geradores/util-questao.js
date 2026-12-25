/* Helpers compartilhados para geradores de questões. */
var QUtil = (function () {
  'use strict';

  var NOMES = [
    'Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Gabi', 'Hugo', 'Isis',
    'João', 'Lara', 'Leo', 'Luca', 'Luna', 'Maria', 'Nina', 'Pedro',
    'Rafa', 'Sara', 'Teo', 'Yuri',
  ];

  // genero: 'f' ou 'm' (para concordância: "quantas maçãs" / "quantos livros")
  // categorias: 'comida' (pode comer), 'brinquedo', 'material', 'natureza'
  var OBJETOS_CONTAVEIS = [
    { nome: 'banana', plural: 'bananas', emoji: '🍌', genero: 'f', cat: 'comida' },
    { nome: 'maçã', plural: 'maçãs', emoji: '🍎', genero: 'f', cat: 'comida' },
    { nome: 'figurinha', plural: 'figurinhas', emoji: '🃏', genero: 'f', cat: 'brinquedo' },
    { nome: 'estrela', plural: 'estrelas', emoji: '⭐', genero: 'f', cat: 'brinquedo' },
    { nome: 'flor', plural: 'flores', emoji: '🌸', genero: 'f', cat: 'natureza' },
    { nome: 'bolinha de gude', plural: 'bolinhas de gude', emoji: '🔵', genero: 'f', cat: 'brinquedo' },
    { nome: 'bola', plural: 'bolas', emoji: '⚽', genero: 'f', cat: 'brinquedo' },
    { nome: 'lápis', plural: 'lápis', emoji: '✏️', genero: 'm', cat: 'material' },
    { nome: 'livro', plural: 'livros', emoji: '📖', genero: 'm', cat: 'material' },
    { nome: 'bombom', plural: 'bombons', emoji: '🍬', genero: 'm', cat: 'comida' },
    { nome: 'biscoito', plural: 'biscoitos', emoji: '🍪', genero: 'm', cat: 'comida' },
    { nome: 'carrinho', plural: 'carrinhos', emoji: '🚗', genero: 'm', cat: 'brinquedo' },
    { nome: 'balão', plural: 'balões', emoji: '🎈', genero: 'm', cat: 'brinquedo' },
    { nome: 'ovo', plural: 'ovos', emoji: '🥚', genero: 'm', cat: 'comida' },
    { nome: 'adesivo', plural: 'adesivos', emoji: '🏷️', genero: 'm', cat: 'material' },
  ];

  function px(obj, qtd) {
    return qtd === 1 ? obj.nome : obj.plural;
  }

  function qtx(obj, palavra) {
    if (palavra === 'Quantos') return obj.genero === 'f' ? 'Quantas' : 'Quantos';
    if (palavra === 'Com quantos') return obj.genero === 'f' ? 'Com quantas' : 'Com quantos';
    return palavra;
  }

  // ── Templates de história ──
  // Acrescentar (soma)
  var CONTEXTOS_GANHAR = [
    function (n, o) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e ganhou mais ' + o.qtdB + '. ' + qtx(o, 'Com quantos') + ' ficou?'; },
    function (n, o) { return n + ' juntou ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e depois achou mais ' + o.qtdB + '. ' + qtx(o, 'Quantos') + ' tem agora?'; },
    function (n, o) { return 'No recreio, ' + n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + '. Uma amiga deu mais ' + o.qtdB + '. ' + qtx(o, 'Com quantos') + ' ' + n + ' ficou?'; },
  ];

  // Juntar (soma — outro significado)
  var CONTEXTOS_JUNTAR = [
    function (n1, n2, o) { return n1 + ' tem ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e ' + n2 + ' tem ' + o.qtdB + '. ' + qtx(o, 'Quantos') + ' os dois têm juntos?'; },
    function (n1, n2, o) { return 'Na mesa, ' + n1 + ' colocou ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e ' + n2 + ' colocou mais ' + o.qtdB + '. ' + qtx(o, 'Quantos') + ' ficaram na mesa?'; },
  ];

  // Retirar (subtração) — só objetos compatíveis com a ação
  var CONTEXTOS_PERDER = [
    function (n, o) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e deu ' + o.qtdB + ' para um amigo. ' + qtx(o, 'Com quantos') + ' ficou?'; },
    function (n, o) { return 'Na festa, havia ' + o.qtdA + ' ' + px(o, o.qtdA) + '. As crianças pegaram ' + o.qtdB + '. ' + qtx(o, 'Quantos') + ' ficaram?'; },
  ];

  // Comer — só comida
  var CONTEXTOS_COMER = [
    function (n, o) { return n + ' tinha ' + o.qtdA + ' ' + px(o, o.qtdA) + ' e comeu ' + o.qtdB + '. ' + qtx(o, 'Quantos') + ' sobraram?'; },
  ];

  // Separar (subtração — outro significado)
  var CONTEXTOS_SEPARAR = [
    function (n, o) { return 'São ' + o.qtdA + ' ' + px(o, o.qtdA) + '. ' + o.qtdB + ' são ' + (o.genero === 'f' ? 'vermelhas' : 'vermelhos') + ' e o resto é azul. ' + qtx(o, 'Quantos') + ' são azuis?'; },
    function (n, o) { return n + ' tem ' + o.qtdA + ' ' + px(o, o.qtdA) + '. ' + o.qtdB + ' são ' + (o.genero === 'f' ? 'grandes' : 'grandes') + ' e o resto é pequeno. ' + qtx(o, 'Quantos') + ' são ' + (o.genero === 'f' ? 'pequenas' : 'pequenos') + '?'; },
  ];

  function sortear(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
  }

  function entre(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function nome() { return sortear(NOMES); }

  function objeto(filtro) {
    if (filtro) {
      var filtrados = OBJETOS_CONTAVEIS.filter(function (o) { return o.cat === filtro; });
      return sortear(filtrados);
    }
    return sortear(OBJETOS_CONTAVEIS);
  }

  function embaralhar(opcoes) {
    var arr = opcoes.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function distratores(correto, qtd, min, max, extras) {
    var opcoes = [correto];
    if (extras) {
      extras.forEach(function (e) {
        if (e !== correto && e >= min && e <= max && opcoes.indexOf(e) === -1 && opcoes.length < qtd) {
          opcoes.push(e);
        }
      });
    }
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

  function montarAlternativas(correto, min, max, extras) {
    var nums = distratores(correto, 4, min, max, extras);
    var embaralhado = embaralhar(nums);
    return {
      textos: embaralhado.map(String),
      corretaIndex: embaralhado.indexOf(correto),
    };
  }

  // Gera emojis em fileiras de 5 para contagem visual
  function emojiFileiras(emoji, qtd) {
    var linhas = [];
    for (var i = 0; i < qtd; i += 5) {
      var pedaco = '';
      for (var j = i; j < Math.min(i + 5, qtd); j++) {
        pedaco += emoji;
      }
      linhas.push(pedaco);
    }
    return linhas.join('\n');
  }

  function problemaGanhar(minA, maxA, minB, maxB) {
    var n = nome();
    var obj = objeto();
    var a = entre(minA, maxA);
    var b = entre(minB, maxB);
    var resp = a + b;
    obj.qtdA = a;
    obj.qtdB = b;
    var erroOperacao = a - b;
    var tmpl = sortear(CONTEXTOS_GANHAR);
    var alts = montarAlternativas(resp, Math.max(0, resp - 5), resp + 5, [erroOperacao]);
    return {
      enunciado: obj.emoji + ' ' + tmpl(n, obj),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: a + ' + ' + b + ' = ' + resp,
    };
  }

  function problemaJuntar(minA, maxA, minB, maxB) {
    var n1 = nome();
    var n2;
    do { n2 = nome(); } while (n2 === n1);
    var obj = objeto();
    var a = entre(minA, maxA);
    var b = entre(minB, maxB);
    var resp = a + b;
    obj.qtdA = a;
    obj.qtdB = b;
    var erroOperacao = Math.abs(a - b);
    var tmpl = sortear(CONTEXTOS_JUNTAR);
    var alts = montarAlternativas(resp, Math.max(0, resp - 5), resp + 5, [erroOperacao]);
    return {
      enunciado: obj.emoji + ' ' + tmpl(n1, n2, obj),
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
    var erroOperacao = a + b;
    var contextos = obj.cat === 'comida' ? CONTEXTOS_PERDER.concat(CONTEXTOS_COMER) : CONTEXTOS_PERDER;
    var tmpl = sortear(contextos);
    var alts = montarAlternativas(resp, Math.max(0, resp - 4), resp + 5, [erroOperacao]);
    return {
      enunciado: obj.emoji + ' ' + tmpl(n, obj),
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: a + ' − ' + b + ' = ' + resp,
    };
  }

  function problemaSeparar(minA, maxA, minB, maxB) {
    var n = nome();
    var obj = objeto();
    var a = entre(minA, maxA);
    var b = entre(minB, Math.min(maxB, a - 1));
    var resp = a - b;
    obj.qtdA = a;
    obj.qtdB = b;
    var erroOperacao = a + b;
    var tmpl = sortear(CONTEXTOS_SEPARAR);
    var alts = montarAlternativas(resp, Math.max(0, resp - 4), resp + 5, [erroOperacao]);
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
    var erroOperacao;
    if (operador === '+') { resp = a + b; sinal = '+'; erroOperacao = Math.abs(a - b); }
    else { resp = a - b; sinal = '−'; erroOperacao = a + b; }
    var alts = montarAlternativas(resp, Math.max(0, resp - 5), resp + 5, [erroOperacao]);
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
    embaralhar: embaralhar,
    montarAlternativas: montarAlternativas,
    emojiFileiras: emojiFileiras,
    problemaGanhar: problemaGanhar,
    problemaJuntar: problemaJuntar,
    problemaPerder: problemaPerder,
    problemaSeparar: problemaSeparar,
    questaoCalculo: questaoCalculo,
    NOMES: NOMES,
    OBJETOS: OBJETOS_CONTAVEIS,
  };
})();
