/* Dados dos módulos da trilha e extras (geometria). */
var Modulos = (function () {
  'use strict';

  var LISTA = [
    {
      id: 'numeros',
      nome: 'Mundo dos números',
      cor: 'var(--cor-numeros)',
      corHex: '#4A90D9',
      icone: '🔢',
      descricao: 'Contar, comparar quantidades, dezena e unidade.',
      bncc: 'EF02MA01–03',
      tipo: 'trilha',
      ordem: 1,
    },
    {
      id: 'soma',
      nome: 'Juntar e tirar',
      cor: 'var(--cor-soma)',
      corHex: '#FF6B6B',
      icone: '➕',
      descricao: 'Soma e subtração: juntar, acrescentar, separar, tirar.',
      bncc: 'EF02MA05–06',
      tipo: 'trilha',
      ordem: 2,
    },
    {
      id: 'partes',
      nome: 'Partes e vezes',
      cor: 'var(--cor-partes)',
      corHex: '#9B59B6',
      icone: '✖️',
      descricao: 'Dobro, metade e multiplicação como adição de parcelas iguais.',
      bncc: 'EF02MA07–08',
      tipo: 'trilha',
      ordem: 3,
    },
    {
      id: 'padroes',
      nome: 'Padrões',
      cor: 'var(--cor-padroes)',
      corHex: '#27AE60',
      icone: '🔄',
      descricao: 'Sequências crescentes e decrescentes, elemento que falta.',
      bncc: 'EF02MA09–11',
      tipo: 'trilha',
      ordem: 4,
    },
    {
      id: 'medir',
      nome: 'Medir o mundo',
      cor: 'var(--cor-medir)',
      corHex: '#F5A623',
      icone: '📏',
      descricao: 'Tempo, calendário, dinheiro e comprimento.',
      bncc: 'EF02MA16–20',
      tipo: 'trilha',
      ordem: 5,
    },
    {
      id: 'graficos',
      nome: 'Gráficos e dados',
      cor: 'var(--cor-graficos)',
      corHex: '#1ABC9C',
      icone: '📊',
      descricao: 'Tabelas, gráficos de colunas e pesquisas simples.',
      bncc: 'EF02MA22–23',
      tipo: 'trilha',
      ordem: 6,
    },
  ];

  var EXTRAS = [
    {
      id: 'formas',
      nome: 'Formas',
      cor: 'var(--cor-formas)',
      corHex: '#E84393',
      icone: '🔷',
      descricao: 'Figuras planas e sólidos geométricos.',
      bncc: 'EF02MA14–15',
      tipo: 'extra',
    },
    {
      id: 'mapas',
      nome: 'Mapas',
      cor: 'var(--cor-mapas)',
      corHex: '#5C6BC0',
      icone: '🗺️',
      descricao: 'Localização e deslocamento.',
      bncc: 'EF02MA12–13',
      tipo: 'extra',
    },
  ];

  function porId(id) {
    return LISTA.find(function (m) { return m.id === id; })
      || EXTRAS.find(function (m) { return m.id === id; })
      || null;
  }

  return { LISTA: LISTA, EXTRAS: EXTRAS, porId: porId };
})();
