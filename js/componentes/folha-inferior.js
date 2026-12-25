/* Bottom sheet para detalhes do módulo. */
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

  function abrir(modulo, estado, aoIniciar) {
    garantirDOM();
    _callbackBotao = aoIniciar;

    var prog = estado.progresso[modulo.id] || {};
    var estrelas = prog.estrelas || 0;
    var concluido = prog.concluido || false;

    _folha.querySelector('.folha-icone').textContent = modulo.icone;
    _folha.querySelector('.folha-titulo').textContent = modulo.nome;
    _folha.querySelector('.folha-descricao').textContent = modulo.descricao;

    var chip = _folha.querySelector('.folha-chip');
    chip.textContent = modulo.bncc;
    chip.style.setProperty('--cor-modulo', modulo.cor);

    var barra = _folha.querySelector('.barra-progresso-preenchida');
    barra.style.width = concluido ? '100%' : '0%';
    barra.style.background = modulo.cor;

    var txtEstrelas = _folha.querySelector('.folha-estrelas');
    txtEstrelas.textContent = concluido ? ('⭐'.repeat(estrelas) || '—') : '';

    _folha.querySelector('.folha-regra').textContent =
      'Acerte 5 de 5 para abrir o próximo módulo';

    var btn = _folha.querySelector('.folha-btn');
    btn.textContent = concluido ? 'Jogar de novo' : 'Começar';
    btn.style.setProperty('--cor-modulo', modulo.cor);
    btn.onclick = function () {
      var cb = _callbackBotao;
      fechar();
      if (cb) cb(modulo);
    };

    _backdrop.classList.add('visivel');
    requestAnimationFrame(function () { _folha.classList.add('visivel'); });
  }

  return { abrir: abrir, fechar: fechar };
})();
