/* Estado de progresso da criança — usa Storage para não travar com dado ruim. */
var Estado = (function () {
  'use strict';

  var QUESTOES_DOMINIO = 5;
  var KEY = 'trilha:v1';

  var store = Storage.create({
    key: KEY,
    schema: 1,
    defaults: function () {
      var progresso = {};
      Modulos.LISTA.forEach(function (m) {
        progresso[m.id] = { concluido: false, estrelas: 0, acertosSeguidos: 0 };
      });
      return { progresso: progresso, ofensiva: { dias: 0, ultimoDia: null }, estrelasTotal: 0 };
    },
    isUsable: function (s) {
      return Storage.isObject(s.progresso) && Storage.isObject(s.ofensiva);
    },
    migrate: function (s) {
      var changed = false;
      Modulos.LISTA.forEach(function (m) {
        if (!s.progresso[m.id]) {
          s.progresso[m.id] = { concluido: false, estrelas: 0, acertosSeguidos: 0 };
          changed = true;
        }
      });
      return changed;
    },
  });

  var _estado = null;
  var _ouvintes = [];

  function salvar() { store.save(_estado); }
  function notificar() { _ouvintes.forEach(function (fn) { fn(_estado); }); }

  function atualizarOfensiva() {
    var hoje = Util.todayISO();
    if (_estado.ofensiva.ultimoDia === hoje) return;
    var ontem = Util.addDays(hoje, -1);
    _estado.ofensiva.dias = (_estado.ofensiva.ultimoDia === ontem)
      ? _estado.ofensiva.dias + 1
      : 1;
    _estado.ofensiva.ultimoDia = hoje;
  }

  return {
    questoesDominio: QUESTOES_DOMINIO,

    iniciar: function () {
      _estado = store.load();
      return _estado;
    },

    obter: function () { return _estado; },

    ouvir: function (fn) {
      _ouvintes.push(fn);
      return function () { _ouvintes = _ouvintes.filter(function (f) { return f !== fn; }); };
    },

    moduloDesbloqueado: function (id) {
      var idx = Modulos.LISTA.findIndex(function (m) { return m.id === id; });
      if (idx <= 0) return true;
      return _estado.progresso[Modulos.LISTA[idx - 1].id].concluido === true;
    },

    moduloAtual: function () {
      for (var i = 0; i < Modulos.LISTA.length; i++) {
        if (!_estado.progresso[Modulos.LISTA[i].id].concluido) return Modulos.LISTA[i].id;
      }
      return Modulos.LISTA[Modulos.LISTA.length - 1].id;
    },

    concluirModulo: function (id, estrelas) {
      var prog = _estado.progresso[id];
      if (!prog) return;
      prog.concluido = true;
      prog.estrelas = Math.max(prog.estrelas, estrelas);
      _estado.estrelasTotal = Object.values(_estado.progresso)
        .reduce(function (s, p) { return s + p.estrelas; }, 0);
      atualizarOfensiva();
      salvar();
      notificar();
    },

    atualizarOfensiva: atualizarOfensiva,

    resetar: function () {
      try { localStorage.removeItem(KEY); } catch (_) {}
      _estado = store.load();
      notificar();
    },
  };
})();
