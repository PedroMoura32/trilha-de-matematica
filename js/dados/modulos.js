/* Dados dos mundos, lições e extras.
   Cada mundo contém um array de lições que a criança percorre em ordem. */
var Modulos = (function () {
  'use strict';

  var LISTA = [
    {
      id: 'numeros',
      nome: 'Mundo dos Números',
      cor: 'var(--cor-numeros)',
      corHex: '#4A90D9',
      glowRgb: '74,144,217',
      icone: '🔢',
      descricao: 'Contar, comparar quantidades, dezena e unidade.',
      bncc: 'EF02MA01–03',
      tipo: 'trilha',
      ordem: 1,
      licoes: [
        { id: 'contar20', nome: 'Contar até 20', icone: '1️⃣', bncc: 'EF02MA01' },
        { id: 'dezena', nome: 'Dezena e unidade', icone: '🧮', bncc: 'EF02MA02' },
        { id: 'comparar', nome: 'Comparar quantidades', icone: '⚖️', bncc: 'EF02MA03' },
      ],
    },
    {
      id: 'soma',
      nome: 'Planeta da Soma',
      cor: 'var(--cor-soma)',
      corHex: '#FF6B6B',
      glowRgb: '255,107,107',
      icone: '➕',
      descricao: 'Soma e subtração: juntar, acrescentar, separar, tirar.',
      bncc: 'EF02MA05–06',
      tipo: 'trilha',
      ordem: 2,
      licoes: [
        { id: 'somar10', nome: 'Somar até 10', icone: '🍎', bncc: 'EF02MA05' },
        { id: 'somar20', nome: 'Somar até 20', icone: '🧩', bncc: 'EF02MA05' },
        { id: 'subtrair10', nome: 'Subtrair até 10', icone: '🔻', bncc: 'EF02MA06' },
        { id: 'problemas', nome: 'Probleminhas', icone: '💭', bncc: 'EF02MA06' },
      ],
    },
    {
      id: 'partes',
      nome: 'Galáxia das Partes',
      cor: 'var(--cor-partes)',
      corHex: '#9B59B6',
      glowRgb: '155,89,182',
      icone: '✖️',
      descricao: 'Dobro, metade e multiplicação como adição de parcelas iguais.',
      bncc: 'EF02MA07–08',
      tipo: 'trilha',
      ordem: 3,
      licoes: [
        { id: 'metade', nome: 'Metade e dobro', icone: '✂️', bncc: 'EF02MA07' },
        { id: 'grupos', nome: 'Dividir em grupos', icone: '👥', bncc: 'EF02MA08' },
        { id: 'mult23', nome: 'Multiplicar por 2 e 3', icone: '✖️', bncc: 'EF02MA08' },
      ],
    },
    {
      id: 'padroes',
      nome: 'Nebulosa dos Padrões',
      cor: 'var(--cor-padroes)',
      corHex: '#F39C12',
      glowRgb: '243,156,18',
      icone: '🔷',
      descricao: 'Sequências crescentes e decrescentes, elemento que falta.',
      bncc: 'EF02MA09–11',
      tipo: 'trilha',
      ordem: 4,
      licoes: [
        { id: 'sequencias', nome: 'Sequências', icone: '🔁', bncc: 'EF02MA09' },
        { id: 'padgeo', nome: 'Padrões geométricos', icone: '🔶', bncc: 'EF02MA10' },
      ],
    },
    {
      id: 'medir',
      nome: 'Estação de Medir',
      cor: 'var(--cor-medir)',
      corHex: '#2ECC71',
      glowRgb: '46,204,113',
      icone: '📏',
      descricao: 'Tempo, calendário, dinheiro e comprimento.',
      bncc: 'EF02MA16–20',
      tipo: 'trilha',
      ordem: 5,
      licoes: [
        { id: 'comprimento', nome: 'Comprimento', icone: '📐', bncc: 'EF02MA16' },
        { id: 'horas', nome: 'Horas e minutos', icone: '🕐', bncc: 'EF02MA18' },
        { id: 'dinheiro', nome: 'Real e centavos', icone: '💰', bncc: 'EF02MA20' },
      ],
    },
    {
      id: 'graficos',
      nome: 'Observatório dos Gráficos',
      cor: 'var(--cor-graficos)',
      corHex: '#1ABC9C',
      glowRgb: '26,188,156',
      icone: '📊',
      descricao: 'Tabelas, gráficos de colunas e pesquisas simples.',
      bncc: 'EF02MA22–23',
      tipo: 'trilha',
      ordem: 6,
      licoes: [
        { id: 'tabelas', nome: 'Tabelas', icone: '📋', bncc: 'EF02MA22' },
        { id: 'barras', nome: 'Gráficos de barras', icone: '📶', bncc: 'EF02MA22' },
        { id: 'lergrafico', nome: 'Ler gráficos', icone: '🔍', bncc: 'EF02MA23' },
      ],
    },
  ];

  var EXTRAS = [
    {
      id: 'formas',
      nome: 'Formas',
      cor: 'var(--cor-formas)',
      corHex: '#E84393',
      glowRgb: '232,67,147',
      icone: '🔷',
      descricao: 'Figuras planas e sólidos geométricos.',
      bncc: 'EF02MA14–15',
      tipo: 'extra',
      licoes: [
        { id: 'planas', nome: 'Figuras planas', icone: '🔺', bncc: 'EF02MA14' },
        { id: 'solidos', nome: 'Sólidos geométricos', icone: '🧊', bncc: 'EF02MA15' },
      ],
    },
    {
      id: 'mapas',
      nome: 'Mapas',
      cor: 'var(--cor-mapas)',
      corHex: '#5C6BC0',
      glowRgb: '92,107,192',
      icone: '🗺️',
      descricao: 'Localização e deslocamento.',
      bncc: 'EF02MA12–13',
      tipo: 'extra',
      licoes: [
        { id: 'localizar', nome: 'Localização', icone: '📍', bncc: 'EF02MA12' },
        { id: 'deslocar', nome: 'Deslocamento', icone: '➡️', bncc: 'EF02MA13' },
      ],
    },
  ];

  function porId(id) {
    return LISTA.find(function (m) { return m.id === id; })
      || EXTRAS.find(function (m) { return m.id === id; })
      || null;
  }

  function licaoPorId(mundoId, licaoId) {
    var mundo = porId(mundoId);
    if (!mundo) return null;
    return mundo.licoes.find(function (l) { return l.id === licaoId; }) || null;
  }

  return { LISTA: LISTA, EXTRAS: EXTRAS, porId: porId, licaoPorId: licaoPorId };
})();
