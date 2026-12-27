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

  function gerarDados(semEmpate) {
    var tema = Q.sortear(TEMAS);
    var dados = [];
    var usados = {};
    tema.itens.forEach(function (item) {
      var v;
      if (semEmpate) {
        do { v = Q.entre(1, 8); } while (usados[v]);
        usados[v] = true;
      } else {
        v = Q.entre(1, 8);
      }
      dados.push({ nome: item, valor: v });
    });
    return { titulo: tema.titulo, dados: dados };
  }

  function tabelaTexto(dados) {
    var linhas = [];
    dados.dados.forEach(function (d) {
      linhas.push(d.nome + ': ' + d.valor + (d.valor === 1 ? ' voto' : ' votos'));
    });
    return 'A turma votou: ' + dados.titulo + '\n' + linhas.join('\n');
  }

  function barrasTexto(dados) {
    var linhas = [];
    dados.dados.forEach(function (d) {
      var barra = '';
      for (var i = 0; i < d.valor; i++) barra += '■ ';
      linhas.push(d.nome + '  ' + barra.trim());
    });
    return 'A turma votou: ' + dados.titulo + '\n' + linhas.join('\n');
  }

  function txtVotos(n) { return n + (n === 1 ? ' voto' : ' votos'); }

  // ── Tabelas ──
  function tabelas(indice) {
    var tipo = indice % 3;
    var d = gerarDados(tipo === 2);
    var tabela = tabelaTexto(d);

    if (tipo === 0) {
      var item = Q.sortear(d.dados);
      var alts = Q.montarAlternativas(item.valor, 1, 10);
      return {
        enunciado: tabela + '\n\nQuantos votos ' + item.nome + ' teve?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: item.nome + ' teve ' + txtVotos(item.valor),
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
      dica: mais.nome + ' teve mais: ' + txtVotos(mais.valor),
    };
  }

  // ── Gráficos de barras ──
  function barras(indice) {
    var tipo = indice % 3;
    var d = gerarDados(tipo >= 1);
    var grafico = barrasTexto(d);

    if (tipo === 0) {
      var item = Q.sortear(d.dados);
      var alts = Q.montarAlternativas(item.valor, 1, 10);
      return {
        enunciado: grafico + '\n\nQuantos votos ' + item.nome + ' teve?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: 'Conte os quadradinhos: ' + item.valor,
      };
    }

    if (tipo === 1) {
      var ordenados = d.dados.slice().sort(function (a, b) { return a.valor - b.valor; });
      var menos = ordenados[0];
      var opcoes = d.dados.map(function (item) { return item.nome; });
      return {
        enunciado: grafico + '\n\nQual teve menos votos?',
        alternativas: opcoes,
        corretaIndex: opcoes.indexOf(menos.nome),
        dica: menos.nome + ' teve menos: ' + txtVotos(menos.valor),
      };
    }

    var i1 = Q.entre(0, d.dados.length - 1);
    var i2;
    do { i2 = Q.entre(0, d.dados.length - 1); } while (i2 === i1);
    var maior = Math.max(d.dados[i1].valor, d.dados[i2].valor);
    var menor = Math.min(d.dados[i1].valor, d.dados[i2].valor);
    var diff = maior - menor;
    if (diff === 0) diff = 1;
    var alts = Q.montarAlternativas(diff, 1, 10, [d.dados[i1].valor, d.dados[i2].valor]);
    return {
      enunciado: grafico + '\n\nQuantos votos a mais ' + d.dados[i1].nome + ' teve do que ' + d.dados[i2].nome + '?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: maior + ' − ' + menor + ' = ' + diff,
    };
  }

  // ── Ler gráficos (interpretação) ──
  function lergrafico(indice) {
    var tipo = indice % 3;
    var d = gerarDados(tipo >= 1);
    var grafico = barrasTexto(d);

    if (tipo === 0) {
      var i1 = Q.entre(0, d.dados.length - 1);
      var i2;
      do { i2 = Q.entre(0, d.dados.length - 1); } while (i2 === i1);
      var d1 = d.dados[i1];
      var d2 = d.dados[i2];
      var soma = d1.valor + d2.valor;
      var alts = Q.montarAlternativas(soma, 2, 20, [Math.abs(d1.valor - d2.valor)]);
      return {
        enunciado: grafico + '\n\nQuantos votos ' + d1.nome + ' e ' + d2.nome + ' têm juntos?',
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
      var alts = Q.montarAlternativas(diff, 1, 10, [mais.valor, menos.valor]);
      return {
        enunciado: grafico + '\n\nQuantos votos a mais o primeiro teve do que o último?',
        alternativas: alts.textos,
        corretaIndex: alts.corretaIndex,
        dica: mais.valor + ' − ' + menos.valor + ' = ' + diff,
      };
    }

    var ordenados = d.dados.slice().sort(function (a, b) { return b.valor - a.valor; });
    var mais = ordenados[0];
    var segundo = ordenados[1];
    var faltam = mais.valor - segundo.valor;
    var alts = Q.montarAlternativas(faltam, 1, 10, [mais.valor, segundo.valor]);
    return {
      enunciado: grafico + '\n\nQuantos votos faltam para ' + segundo.nome + ' alcançar ' + mais.nome + '?',
      alternativas: alts.textos,
      corretaIndex: alts.corretaIndex,
      dica: mais.valor + ' − ' + segundo.valor + ' = ' + faltam,
    };
  }

  return { tabelas: tabelas, barras: barras, lergrafico: lergrafico };
})();
