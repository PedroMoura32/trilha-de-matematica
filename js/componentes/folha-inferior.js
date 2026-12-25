/* Bottom sheet para detalhes da lição. */
var FolhaInferior = (function () {
  'use strict';

  var _backdrop, _folha, _callbackBotao;

  function garantirDOM() {
    if (_backdrop) return;
    _backdrop = document.getElementById('folha-backdrop');
    _folha = document.getElementById('folha-inferior');
    _backdrop.addEventListener('click', fechar);
    _folha.querySelector('.folha-puxador').addEventListener('click', fechar);
  }

  function fechar() {
    _backdrop.classList.remove('visivel');
    _folha.classList.remove('visivel');
    _callbackBotao = null;
  }

  function abrir(info, estado, aoIniciar) {
    garantirDOM();
    _callbackBotao = aoIniciar;

    _folha.querySelector('.folha-icone').textContent = info.icone;
    _folha.querySelector('.folha-titulo').textContent = info.nome;
    _folha.querySelector('.folha-descricao').textContent = info.descricao || '';

    var chip = _folha.querySelector('.folha-chip');
    chip.textContent = info.bncc || '';
    chip.style.setProperty('--cor-modulo', info.cor);

    var barra = _folha.querySelector('.barra-progresso-preenchida');
    barra.style.width = '0%';
    barra.style.background = info.cor;

    _folha.querySelector('.folha-estrelas').textContent = '';

    _folha.querySelector('.folha-regra').textContent =
      'Acerte 5 de 5 para abrir a próxima lição';

    var btn = _folha.querySelector('.folha-btn');
    btn.textContent = 'Começar';
    btn.style.setProperty('--cor-modulo', info.cor);
    btn.onclick = function () {
      var cb = _callbackBotao;
      fechar();
      if (cb) cb();
    };

    _backdrop.classList.add('visivel');
    requestAnimationFrame(function () { _folha.classList.add('visivel'); });
  }

  return { abrir: abrir, fechar: fechar };
})();
