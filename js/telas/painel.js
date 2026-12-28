/* Painel de acompanhamento — para o Pedro ver progresso, erros e tempo. */
var Painel = (function () {
  'use strict';

  var KEY_LOG = 'trilha:log';
  var _view, _corpo;

  function registrar(mundoId, licaoId, acertos, total, estrelas, questoes) {
    try {
      var logs = JSON.parse(localStorage.getItem(KEY_LOG) || '[]');
      var entrada = {
        mundo: mundoId,
        licao: licaoId,
        acertos: acertos,
        total: total,
        estrelas: estrelas,
        data: new Date().toISOString(),
      };
      if (questoes) entrada.questoes = questoes;
      logs.push(entrada);

      // Limite de 500 entradas; detalhes de questao so nas ultimas 100
      if (logs.length > 500) logs = logs.slice(-500);
      var corte = logs.length - 100;
      if (corte > 0) {
        for (var i = 0; i < corte; i++) {
          delete logs[i].questoes;
        }
      }

      localStorage.setItem(KEY_LOG, JSON.stringify(logs));
    } catch (_) {}
  }

  function obterLogs() {
    try { return JSON.parse(localStorage.getItem(KEY_LOG) || '[]'); }
    catch (_) { return []; }
  }

  function montar() {
    _view = document.querySelector('[data-view="painel"]');
    _corpo = _view.querySelector('.painel-corpo');

    var estado = Estado.obter();
    var logs = obterLogs();

    var totalEstrelas = estado.estrelasTotal;
    var maxEstrelas = 0;
    var licoesCompletas = 0;
    var totalLicoes = 0;
    Modulos.LISTA.forEach(function (m) {
      m.licoes.forEach(function (l) {
        totalLicoes++;
        maxEstrelas += 3;
        var lic = estado.mundos[m.id] && estado.mundos[m.id].licoes[l.id];
        if (lic && lic.concluida) licoesCompletas++;
      });
    });

    var mundosCompletos = 0;
    Modulos.LISTA.forEach(function (m) {
      if (Estado.mundoConcluido(m.id)) mundosCompletos++;
    });

    var totalAcertos = 0;
    var totalQuestoes = 0;
    var tentativas = logs.length;
    logs.forEach(function (l) {
      totalAcertos += l.acertos;
      totalQuestoes += l.total;
    });
    var taxa = totalQuestoes > 0 ? Math.round((totalAcertos / totalQuestoes) * 100) : 0;

    var recentes = logs.slice(-10).reverse();

    var html = '';

    // Resumo geral
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Resumo geral</h3>';
    html += '<div class="painel-stats">';
    html += stat('Mundos', mundosCompletos + '/' + Modulos.LISTA.length);
    html += stat('Licoes', licoesCompletas + '/' + totalLicoes);
    html += stat('Estrelas', totalEstrelas + '/' + maxEstrelas);
    html += stat('Ofensiva', estado.ofensiva.dias + ' dias');
    html += '</div></div>';

    // Desempenho
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Desempenho</h3>';
    html += '<div class="painel-stats">';
    html += stat('Tentativas', String(tentativas));
    html += stat('Acertos', totalAcertos + '/' + totalQuestoes);
    html += stat('Taxa', taxa + '%');
    html += '</div></div>';

    // Por mundo
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Por mundo</h3>';
    Modulos.LISTA.forEach(function (m) {
      var est = Estado.estadoDoMundo(m.id);
      var estrelas = Estado.estrelasDoMundo(m.id);
      var max = m.licoes.length * 3;
      var pct = max > 0 ? Math.round((estrelas / max) * 100) : 0;
      html += '<div class="painel-mundo">';
      html += '<span class="painel-mundo-icone">' + m.icone + '</span> ';
      html += '<span class="painel-mundo-nome">' + m.nome + '</span>';
      html += '<span class="painel-mundo-estado ' + est + '">' + traduzirEstado(est) + '</span>';
      html += '<div class="painel-barra"><div class="painel-barra-fill" style="width:' + pct + '%;background:' + m.corHex + '"></div></div>';
      html += '<span class="painel-mundo-estrelas">' + estrelas + '/' + max + ' ⭐</span>';
      html += '</div>';
    });
    html += '</div>';

    // Historico recente
    if (recentes.length > 0) {
      html += '<div class="painel-secao">';
      html += '<h3 class="painel-secao-titulo">Ultimas tentativas</h3>';
      html += '<div class="painel-log">';
      recentes.forEach(function (l) {
        var mundo = Modulos.porId(l.mundo);
        var licao = Modulos.licaoPorId(l.mundo, l.licao);
        var nome = (mundo ? mundo.icone : '') + ' ' + (licao ? licao.nome : l.licao);
        var d = new Date(l.data);
        var dataStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        var horaStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        var estrelasStr = '';
        for (var i = 0; i < 3; i++) estrelasStr += i < l.estrelas ? '⭐' : '☆';
        html += '<div class="painel-log-item">';
        html += '<span class="painel-log-nome">' + nome + '</span>';
        html += '<span class="painel-log-placar">' + l.acertos + '/' + l.total + '</span>';
        html += '<span class="painel-log-estrelas">' + estrelasStr + '</span>';
        html += '<span class="painel-log-data">' + dataStr + ' ' + horaStr + '</span>';
        html += '</div>';
      });
      html += '</div></div>';
    }

    // Botao resetar
    html += '<div class="painel-secao painel-reset">';
    html += '<button class="btn-secundario painel-btn-reset" id="btn-reset-progresso">Resetar todo o progresso</button>';
    html += '</div>';

    _corpo.innerHTML = html;

    _corpo.querySelector('#btn-reset-progresso').addEventListener('click', function () {
      if (confirm('Tem certeza? Todo o progresso sera apagado!')) {
        Estado.resetar();
        try { localStorage.removeItem(KEY_LOG); } catch (_) {}
        montar();
        Util.toast('Progresso resetado');
      }
    });
  }

  function stat(label, valor) {
    return '<div class="painel-stat"><span class="painel-stat-valor">' + valor + '</span><span class="painel-stat-label">' + label + '</span></div>';
  }

  function traduzirEstado(est) {
    var map = { concluido: 'Completo', atual: 'Em andamento', desbloqueado: 'Aberto', bloqueado: 'Bloqueado' };
    return map[est] || est;
  }

  function inicializar() {
    var header = document.querySelector('[data-view="painel"] .painel-cabecalho');
    header.prepend(Util.backButton(function () { Nav.show('mundos'); }));
    Nav.onBack('painel', function () { Nav.show('mundos'); });
  }

  return { montar: montar, inicializar: inicializar, registrar: registrar };
})();
