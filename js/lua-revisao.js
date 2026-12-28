/* Lua de Revisao — satelite que orbita cada planeta na tela de mundos.
   Acumula questoes erradas de cada mundo para a crianca praticar.
   Nao e pre-requisito para avancar — e so reforco livre.

   Dados:
     trilha:log             -> fonte das questoes erradas (compartilhado com Painel)
     trilha:lua-acertadas   -> { mundoId: ['enunciado1', ...] } questoes ja acertadas em revisao
     trilha:lua-concluida   -> { mundoId: true } luas marcadas como "ja aprendi"
*/
var LuaRevisao = (function () {
  'use strict';

  var KEY_LOG = 'trilha:log';
  var KEY_CONCLUIDA = 'trilha:lua-concluida';
  var KEY_ACERTADAS = 'trilha:lua-acertadas';

  /* ── Helpers de localStorage ── */

  function lerJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || fallback); }
    catch (_) { return JSON.parse(fallback); }
  }

  function salvarJSON(key, dados) {
    try { localStorage.setItem(key, JSON.stringify(dados)); }
    catch (_) { /* sem espaco — falha silenciosa */ }
  }

  /* ── Leitura de dados ── */

  function obterLogs() { return lerJSON(KEY_LOG, '[]'); }
  function obterAcertadas() { return lerJSON(KEY_ACERTADAS, '{}'); }
  function obterConcluidas() { return lerJSON(KEY_CONCLUIDA, '{}'); }

  /**
   * Retorna as questoes erradas pendentes de um mundo.
   * Deduplicadas por enunciado (versao mais recente prevalece).
   * Exclui as que ja foram acertadas em sessoes de revisao.
   */
  function questoesDoMundo(mundoId) {
    var logs = obterLogs();
    var acertadasMundo = obterAcertadas()[mundoId] || [];

    // Mapa enunciado -> questao (mais recente sobrescreve)
    var mapa = {};
    for (var i = 0; i < logs.length; i++) {
      var entrada = logs[i];
      if (entrada.mundo !== mundoId) continue;
      if (!entrada.questoes) continue;
      for (var j = 0; j < entrada.questoes.length; j++) {
        var q = entrada.questoes[j];
        if (q.acertou) continue;
        mapa[q.enunciado] = {
          enunciado: q.enunciado,
          alternativas: q.alternativas,
          corretaIndex: q.corretaIndex,
          dica: q.dica || null,
          bncc: q.bncc || null,
        };
      }
    }

    // Remove as ja acertadas em revisao
    for (var k = 0; k < acertadasMundo.length; k++) {
      delete mapa[acertadasMundo[k]];
    }

    var resultado = [];
    var chaves = Object.keys(mapa);
    for (var m = 0; m < chaves.length; m++) {
      resultado.push(mapa[chaves[m]]);
    }
    return resultado;
  }

  /** Conta questoes erradas pendentes. */
  function contarErros(mundoId) {
    return questoesDoMundo(mundoId).length;
  }

  /** Verifica se a lua foi marcada como "ja aprendi". */
  function luaConcluida(mundoId) {
    return !!obterConcluidas()[mundoId];
  }

  /** Marca a lua como "ja aprendi". */
  function marcarConcluida(mundoId) {
    var dados = obterConcluidas();
    dados[mundoId] = true;
    salvarJSON(KEY_CONCLUIDA, dados);
  }

  /** Registra enunciados acertados na revisao. */
  function registrarAcertadas(mundoId, enunciados) {
    var dados = obterAcertadas();
    if (!dados[mundoId]) dados[mundoId] = [];
    for (var i = 0; i < enunciados.length; i++) {
      if (dados[mundoId].indexOf(enunciados[i]) === -1) {
        dados[mundoId].push(enunciados[i]);
      }
    }
    salvarJSON(KEY_ACERTADAS, dados);
  }

  /* ── Dialog da lua (bottom sheet proprio) ── */

  var _backdrop = null;
  var _dialog = null;

  function garantirDialog() {
    if (_backdrop) return;
    _backdrop = document.getElementById('lua-backdrop');
    _dialog = document.getElementById('lua-dialog');
    if (_backdrop) {
      _backdrop.addEventListener('click', fecharDialog);
    }
    if (_dialog) {
      var puxador = _dialog.querySelector('.folha-puxador');
      if (puxador) puxador.addEventListener('click', fecharDialog);
    }
  }

  function fecharDialog() {
    if (_backdrop) _backdrop.classList.remove('visivel');
    if (_dialog) _dialog.classList.remove('visivel');
  }

  /**
   * Abre o dialog da lua para um mundo.
   * @param {string} mundoId
   * @param {Function} onPraticar — chamada quando tocar "Praticar"
   * @param {Function} onAprendi — chamada quando tocar "Ja aprendi!"
   */
  function abrirDialog(mundoId, onPraticar, onAprendi) {
    garantirDialog();
    if (!_dialog || !_backdrop) return;

    var mundo = Modulos.porId(mundoId);
    var questoes = questoesDoMundo(mundoId);
    var nomeMundo = mundo ? mundo.nome : mundoId;

    _dialog.querySelector('.lua-dialog-icone').textContent = '\uD83C\uDF19'; // moon emoji
    _dialog.querySelector('.lua-dialog-titulo').textContent =
      'Revisao \u2014 ' + nomeMundo;
    _dialog.querySelector('.lua-dialog-texto').textContent =
      'Voce errou ' + questoes.length + ' questao(oes) neste mundo. Vamos praticar?';

    if (mundo) {
      _dialog.style.setProperty('--cor-modulo', mundo.cor);
    }

    var acoes = _dialog.querySelector('.lua-dialog-acoes');
    // Limpa acoes anteriores
    while (acoes.firstChild) acoes.removeChild(acoes.firstChild);

    var btnPraticar = Util.el('button', {
      class: 'btn-primario lua-dialog-btn-praticar',
      text: 'Praticar',
    });
    btnPraticar.addEventListener('click', function () {
      fecharDialog();
      if (onPraticar) onPraticar(questoes);
    });

    var btnAprendi = Util.el('button', {
      class: 'btn-secundario lua-dialog-btn-aprendi',
      text: 'Ja aprendi!',
    });
    btnAprendi.addEventListener('click', function () {
      fecharDialog();
      if (onAprendi) onAprendi();
    });

    acoes.appendChild(btnPraticar);
    acoes.appendChild(btnAprendi);

    _backdrop.classList.add('visivel');
    requestAnimationFrame(function () { _dialog.classList.add('visivel'); });
  }

  /* ── Resetar dados da lua (usado quando progresso e resetado) ── */
  function resetar() {
    try { localStorage.removeItem(KEY_CONCLUIDA); } catch (_) {}
    try { localStorage.removeItem(KEY_ACERTADAS); } catch (_) {}
  }

  return {
    questoesDoMundo: questoesDoMundo,
    contarErros: contarErros,
    luaConcluida: luaConcluida,
    marcarConcluida: marcarConcluida,
    registrarAcertadas: registrarAcertadas,
    abrirDialog: abrirDialog,
    fecharDialog: fecharDialog,
    resetar: resetar,
  };
})();
