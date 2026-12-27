/* Geradores — Observatório dos Gráficos.
   Lições: tabelas, barras, lergrafico. EF02MA22–23. */
var GeradoresGraficos = (function () {
  'use strict';

  var Q = QUtil;

  var TEMAS = [
    { titulo: 'Fruta favorita', itens: ['🍌 Banana', '🍎 Maçã', '🍇 Uva', '🍊 Laranja'] },
    { titulo: 'Animal favorito', itens: ['🐶 Cachorro', '🐱 Gato', '🐦 Pássaro', '🐰 Coelho'] },
    { titulo: 'Cor favorita', itens: ['🔴 Vermelho', '🔵 Azul', '🟢 Verde', '🟡 Amarelo'] },
    { titulo: 'Esporte favorito', itens: ['⚽ Futebol', '🏀 Basquete', '🏐 Vôlei', '🏊 Natação'] },
  ];

  function gerarDados() {
    var tema = Q.sortear(TEMAS);
    var dados = [];
    tema.itens.forEach(function (item) {
      dados.push({ nome: item, valor: Q.entre(1, 8) });
    });
    return { titulo: tema.titulo, dados: dados };
  }

  function tabelaTexto(dados) {
    var linhas = [];
    dados.dados.forEach(function (d) {
      linhas.push(d.nome + ': ' + d.valor);
    });
    return dados.titulo + '\n' + linhas.join('\n');
  }

  function barrasTexto(dados) {
    var linhas = [];
    dados.dados.forEach(function (d) {
      var barra = '';
      for (var i = 0; i < d.valor; i++) barra += '█';
      linhas.push(d.nome + ' ' + barra);
    });
    return dados.titulo + '\n' + linhas.join('\n');
  }

  // ── Tabelas ──
  function tabelas(indice) {
    var tipo = indice % 3;
    var d = gerarDados();
    var tabela = tabelaTexto(d);

    if (tipo === 0) {
      var item = Q.sortear(d.dados);
      var alts = Q.montarAlternativas(item.valor, 1, 10);
      return {
        enunciado: tabela + '\n\nQuantos votaram em ' + item.nome + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: item.nome + ' tem ' + item.valor + ' votos',
      };
    }

    if (tipo === 1) {
      var total = 0;
      d.dados.forEach(function (item) { total += item.valor; });
      var alts = Q.montarAlternativas(total, 5, 40);
      return {
        enunciado: tabela + '\n\nQuantos votos no total?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: d.dados.map(function (i) { return i.valor; }).join(' + ') + ' = ' + total,
      };
    }

    var ordenados = d.dados.slice().sort(function (a, b) { return b.valor - a.valor; });
    var mais = ordenados[0];
    var opcoes = d.dados.map(function (item) { return item.nome; });
    return {
      enunciado: tabela + '\n\nQual teve mais votos?',
      alternativas: opcoes,
      corretaIndex: opcoes.indexOf(mais.nome),
      dica: mais.nome + ' teve mais: ' + mais.valor + ' votos',
    };
  }

  // ── Gráficos de barras ──
  function barras(indice) {
    var tipo = indice % 3;
    var d = gerarDados();
    var grafico = barrasTexto(d);

    if (tipo === 0) {
      var item = Q.sortear(d.dados);
      var alts = Q.montarAlternativas(item.valor, 1, 10);
      return {
        enunciado: grafico + '\n\nQuantos para ' + item.nome + '?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'Conte os quadrados: ' + item.valor,
      };
    }

    if (tipo === 1) {
      var ordenados = d.dados.slice().sort(function (a, b) { return a.valor - b.valor; });
      var menos = ordenados[0];
      var opcoes = d.dados.map(function (item) { return item.nome; });
      return {
        enunciado: grafico + '\n\nQual teve menos?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(menos.nome),
        dica: menos.nome + ' teve menos: ' + menos.valor,
      };
    }

    var i1 = 0;
    var i2 = 1;
    var diff = Math.abs(d.dados[i1].valor - d.dados[i2].valor);
    var alts = Q.montarAlternativas(diff, 0, 10, [d.dados[i1].valor, d.dados[i2].valor]);
    return {
      enunciado: grafico + '\n\nQual a diferença entre ' + d.dados[i1].nome + ' e ' + d.dados[i2].nome + '?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: Math.max(d.dados[i1].valor, d.dados[i2].valor) + ' − ' + Math.min(d.dados[i1].valor, d.dados[i2].valor) + ' = ' + diff,
    };
  }

  // ── Ler gráficos (interpretação) ──
  function lergrafico(indice) {
    var tipo = indice % 3;
    var d = gerarDados();
    var grafico = barrasTexto(d);

    if (tipo === 0) {
      var d1 = d.dados[0];
      var d2 = d.dados[1];
      var soma = d1.valor + d2.valor;
      var alts = Q.montarAlternativas(soma, 2, 20, [Math.abs(d1.valor - d2.valor)]);
      return {
        enunciado: grafico + '\n\nSomando ' + d1.nome + ' e ' + d2.nome + ', quanto dá?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: d1.valor + ' + ' + d2.valor + ' = ' + soma,
      };
    }

    if (tipo === 1) {
      var ordenados = d.dados.slice().sort(function (a, b) { return b.valor - a.valor; });
      var mais = ordenados[0];
      var menos = ordenados[ordenados.length - 1];
      var diff = mais.valor - menos.valor;
      var alts = Q.montarAlternativas(diff, 0, 10, [mais.valor, menos.valor]);
      return {
        enunciado: grafico + '\n\nQual a diferença entre o que teve mais e o que teve menos votos?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: mais.valor + ' − ' + menos.valor + ' = ' + diff,
      };
    }

    var total = 0;
    d.dados.forEach(function (item) { total += item.valor; });
    var dobro = Q.sortear(d.dados);
    var novoTotal = total + dobro.valor;
    var alts = Q.montarAlternativas(novoTotal, 5, 50, [total]);
    return {
      enunciado: grafico + '\n\nSe ' + dobro.nome + ' ganhasse o dobro de votos, quantos votos teriam no total?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: total + ' + ' + dobro.valor + ' = ' + novoTotal,
    };
  }

  return { tabelas: tabelas, barras: barras, lergrafico: lergrafico };
})();
