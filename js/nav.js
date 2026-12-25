/* Navegação entre telas + botão voltar do Android.
   Telas são <section data-view="nome">. Troque de tela só com Nav.show('nome').
   Fora da tela inicial existe sempre UMA entrada extra no histórico (a "guarda").
   O voltar do Android consome essa entrada e dispara popstate, que chama a ação
   registrada com Nav.onBack(tela, fn). */
const Nav = (() => {
  'use strict';

  var HOME = 'mundos';
  var backActions = {};
  var listeners = [];
  var current = HOME;
  var guarded = Boolean(history.state && history.state.appGuard);
  var ignoreNextPop = false;

  function show(name) {
    var switching = false;
    document.querySelectorAll('[data-view]').forEach(function (v) {
      var on = v.dataset.view === name;
      if (on && v.hidden) switching = true;
      v.hidden = !on;
    });
    if (switching) window.scrollTo(0, 0);
    current = name;
    syncHistory();
    listeners.forEach(function (fn) { fn(name); });
  }

  function syncHistory() {
    if (current !== HOME && !guarded) {
      history.pushState({ appGuard: true }, '');
      guarded = true;
    } else if (current === HOME && guarded) {
      guarded = false;
      ignoreNextPop = true;
      history.back();
    }
  }

  function onBack(view, fn) {
    backActions[view] = fn;
  }

  function onShow(fn) {
    listeners.push(fn);
  }

  window.addEventListener('popstate', function () {
    guarded = false;
    if (ignoreNextPop) {
      ignoreNextPop = false;
      return;
    }
    if (current === HOME) return;
    (backActions[current] || function () { show(HOME); })();
  });

  return { HOME: HOME, show: show, onBack: onBack, onShow: onShow, current: function () { return current; } };
})();
