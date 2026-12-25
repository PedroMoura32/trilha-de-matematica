/* Estado de progresso — hierarquia mundo → lições.
   Cada mundo guarda progresso por lição. Um mundo está concluído quando todas
   as suas lições estão concluídas. */
var Estado = (function () {
  'use strict';

  var QUESTOES_DOMINIO = 5;
  var KEY = 'trilha:v2';
  var KEY_V1 = 'trilha:v1';

  function criarProgressoPadrao() {
    var mundos = {};
    Modulos.LISTA.forEach(function (m) {
      var licoes = {};
      m.licoes.forEach(function (l) {
        licoes[l.id] = { concluida: false, estrelas: 0, acertosSeguidos: 0 };
      });
      mundos[m.id] = { licoes: licoes };
    });
    return mundos;
  }

  function migrarV1() {
    try {
      var raw = localStorage.getItem(KEY_V1);
      if (!raw) return null;
      var v1 = JSON.parse(raw);
      if (!v1 || !v1.progresso) return null;

      var mundos = criarProgressoPadrao();
      Object.keys(v1.progresso).forEach(function (mundoId) {
        var antigo = v1.progresso[mundoId];
        if (!antigo || !mundos[mundoId]) return;
        if (antigo.concluido) {
          var licoes = mundos[mundoId].licoes;
          Object.keys(licoes).forEach(function (licId) {
            licoes[licId].concluida = true;
            licoes[licId].estrelas = 3;
          });
        }
      });
      return {
        mundos: mundos,
        ofensiva: v1.ofensiva || { dias: 0, ultimoDia: null },
        estrelasTotal: v1.estrelasTotal || 0,
      };
    } catch (_) {
      return null;
    }
  }

  var store = Storage.create({
    key: KEY,
    schema: 2,
    defaults: function () {
      var migrado = migrarV1();
      if (migrado) return migrado;
      return {
        mundos: criarProgressoPadrao(),
        ofensiva: { dias: 0, ultimoDia: null },
        estrelasTotal: 0,
      };
    },
    isUsable: function (s) {
      return Storage.isObject(s.mundos) && Storage.isObject(s.ofensiva);
    },
    migrate: function (s) {
      var changed = false;
      Modulos.LISTA.forEach(function (m) {
        if (!s.mundos[m.id]) {
          s.mundos[m.id] = { licoes: {} };
          changed = true;
        }
        m.licoes.forEach(function (l) {
          if (!s.mundos[m.id].licoes[l.id]) {
            s.mundos[m.id].licoes[l.id] = { concluida: false, estrelas: 0, acertosSeguidos: 0 };
            changed = true;
          }
        });
      });
      return changed;
    },
  });

  var _estado = null;
  var _ouvintes = [];

  function salvar() { store.save(_estado); }
  function notificar() { _ouvintes.forEach(function (fn) { fn(_estado); }); }

  function recalcularEstrelas() {
    var total = 0;
    Object.keys(_estado.mundos).forEach(function (mId) {
      var licoes = _estado.mundos[mId].licoes;
      Object.keys(licoes).forEach(function (lId) {
        total += licoes[lId].estrelas;
      });
    });
    _estado.estrelasTotal = total;
  }

  function atualizarOfensiva() {
    var hoje = Util.todayISO();
    if (_estado.ofensiva.ultimoDia === hoje) return;
    var ontem = Util.addDays(hoje, -1);
    _estado.ofensiva.dias = (_estado.ofensiva.ultimoDia === ontem)
      ? _estado.ofensiva.dias + 1
      : 1;
    _estado.ofensiva.ultimoDia = hoje;
  }

  function mundoConcluido(mundoId) {
    var m = _estado.mundos[mundoId];
    if (!m) return false;
    return Object.keys(m.licoes).every(function (lId) { return m.licoes[lId].concluida; });
  }

  function mundoDesbloqueado(mundoId) {
    var idx = Modulos.LISTA.findIndex(function (m) { return m.id === mundoId; });
    if (idx <= 0) return true;
    return mundoConcluido(Modulos.LISTA[idx - 1].id);
  }

  function mundoAtual() {
    for (var i = 0; i < Modulos.LISTA.length; i++) {
      if (!mundoConcluido(Modulos.LISTA[i].id)) return Modulos.LISTA[i].id;
    }
    return Modulos.LISTA[Modulos.LISTA.length - 1].id;
  }

  function licaoDesbloqueada(mundoId, licaoId) {
    var mundo = Modulos.porId(mundoId);
    if (!mundo) return false;
    var idx = mundo.licoes.findIndex(function (l) { return l.id === licaoId; });
    if (idx <= 0) return mundoDesbloqueado(mundoId);
    return _estado.mundos[mundoId].licoes[mundo.licoes[idx - 1].id].concluida;
  }

  function licaoAtual(mundoId) {
    var mundo = Modulos.porId(mundoId);
    if (!mundo) return null;
    var licoes = _estado.mundos[mundoId].licoes;
    for (var i = 0; i < mundo.licoes.length; i++) {
      if (!licoes[mundo.licoes[i].id].concluida) return mundo.licoes[i].id;
    }
    return mundo.licoes[mundo.licoes.length - 1].id;
  }

  function estrelasDoMundo(mundoId) {
    var m = _estado.mundos[mundoId];
    if (!m) return 0;
    return Object.keys(m.licoes).reduce(function (s, lId) { return s + m.licoes[lId].estrelas; }, 0);
  }

  function estadoDoMundo(mundoId) {
    if (mundoConcluido(mundoId)) return 'concluido';
    if (mundoDesbloqueado(mundoId)) {
      return mundoAtual() === mundoId ? 'atual' : 'desbloqueado';
    }
    return 'bloqueado';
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

    mundoDesbloqueado: mundoDesbloqueado,
    mundoAtual: mundoAtual,
    mundoConcluido: mundoConcluido,
    estadoDoMundo: estadoDoMundo,
    estrelasDoMundo: estrelasDoMundo,

    licaoDesbloqueada: licaoDesbloqueada,
    licaoAtual: licaoAtual,

    concluirLicao: function (mundoId, licaoId, estrelas) {
      var lic = _estado.mundos[mundoId] && _estado.mundos[mundoId].licoes[licaoId];
      if (!lic) return;
      lic.concluida = true;
      lic.estrelas = Math.max(lic.estrelas, estrelas);
      recalcularEstrelas();
      atualizarOfensiva();
      salvar();
      notificar();
    },

    atualizarOfensiva: atualizarOfensiva,

    resetar: function () {
      try { localStorage.removeItem(KEY); } catch (_) {}
      try { localStorage.removeItem(KEY_V1); } catch (_) {}
      _estado = store.load();
      notificar();
    },
  };
})();
