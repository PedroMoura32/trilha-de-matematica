/* Persistência no localStorage que não trava o app com dado ruim. */
const Storage = (() => {
  'use strict';

  var isObject = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

  function create(opts) {
    var key = opts.key;
    var schema = opts.schema || 1;
    var defaults = opts.defaults;
    var isUsable = opts.isUsable || function () { return true; };
    var migrate = opts.migrate || function () { return false; };

    function save(state) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
        return true;
      } catch (err) {
        console.error('[app] Falha ao salvar', err);
        return false;
      }
    }

    function load() {
      var raw = null;
      try {
        raw = localStorage.getItem(key);
      } catch (err) {
        console.error('[app] localStorage indisponível', err);
      }

      if (raw) {
        try {
          var state = JSON.parse(raw);
          if (isObject(state) && state.schema === schema && isUsable(state)) {
            if (migrate(state)) save(state);
            return state;
          }
          console.error('[app] Dados em formato inesperado; guardando cópia');
        } catch (err) {
          console.error('[app] Dados corrompidos; guardando cópia', err);
        }
        try { localStorage.setItem(key + ':backup-' + Date.now(), raw); } catch (_) { /* sem espaço */ }
      }

      var fresh = { schema: schema };
      var d = defaults();
      for (var k in d) { if (Object.prototype.hasOwnProperty.call(d, k)) fresh[k] = d[k]; }
      save(fresh);
      return fresh;
    }

    return { load: load, save: save };
  }

  return { create: create, isObject: isObject };
})();
