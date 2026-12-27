/* App instalável: service worker (offline) e botão "Instalar app". */
(function () {
  'use strict';

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        console.warn('[app] Service worker não registrado', err);
      });
    });
  }

  var button = document.getElementById('install-btn');
  if (!button) return;

  var standalone = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
  if (standalone) return;

  var installPrompt = null;

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
  });

  button.addEventListener('click', function () {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then(function () {}).catch(function () {});
    installPrompt = null;
    button.hidden = true;
  });

  window.addEventListener('appinstalled', function () {
    installPrompt = null;
    button.hidden = true;
  });
})();
