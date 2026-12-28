/* Painel de acompanhamento — para o Pedro ver progresso, erros e tempo.
   Tres niveis de detalhe: geral > mundo > licao (drill-down). */
var Painel = (function () {
  'use strict';

  var KEY_LOG = 'trilha:log';
  var _view, _corpo, _titulo;
  // drill-down
  var _nivel = 'geral'; // 'geral' | 'mundo' | 'licao'
  var _mundoAtual = null;
  var _licaoAtual = null;

  /* ── Registro de tentativas ── */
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

  /* ── Helpers de dados para drill-down ── */

  /** Filtra logs de um mundo. */
  function logsPorMundo(logs, mundoId) {
    return logs.filter(function (l) { return l.mundo === mundoId; });
  }

  /** Filtra logs de uma licao dentro de um mundo. */
  function logsPorLicao(logs, mundoId, licaoId) {
    return logs.filter(function (l) { return l.mundo === mundoId && l.licao === licaoId; });
  }

  /** Encontra o melhor resultado (mais acertos) de uma licao. */
  function melhorResultado(logsLicao) {
    if (logsLicao.length === 0) return null;
    return logsLicao.reduce(function (melhor, cur) {
      return cur.acertos > melhor.acertos ? cur : melhor;
    });
  }

  /** Encontra a ultima tentativa (mais recente) de uma licao. */
  function ultimaTentativa(logsLicao) {
    if (logsLicao.length === 0) return null;
    return logsLicao[logsLicao.length - 1];
  }

  /** Escapa HTML para evitar injecao. */
  function esc(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ── Navegacao entre niveis ── */
  function voltar() {
    if (_nivel === 'licao') {
      montarMundo(_mundoAtual);
    } else if (_nivel === 'mundo') {
      montar();
    } else {
      Nav.show('mundos');
    }
  }

  /* ── Nivel 1: Visao geral (existente) ── */
  function montar() {
    _view = document.querySelector('[data-view="painel"]');
    _corpo = _view.querySelector('.painel-corpo');
    _titulo = _view.querySelector('.painel-titulo');

    _nivel = 'geral';
    _mundoAtual = null;
    _licaoAtual = null;
    _titulo.textContent = 'Painel';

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

    // Por mundo (clicavel)
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Por mundo</h3>';
    html += '<p class="painel-dica">Toque num mundo para ver detalhes</p>';
    Modulos.LISTA.forEach(function (m) {
      var est = Estado.estadoDoMundo(m.id);
      var estrelas = Estado.estrelasDoMundo(m.id);
      var max = m.licoes.length * 3;
      var pct = max > 0 ? Math.round((estrelas / max) * 100) : 0;
      var tentMundo = logsPorMundo(logs, m.id).length;
      html += '<button type="button" class="painel-mundo painel-mundo--clicavel" data-drill-mundo="' + m.id + '" aria-label="Ver detalhes de ' + esc(m.nome) + '">';
      html += '<span class="painel-mundo-icone">' + m.icone + '</span> ';
      html += '<span class="painel-mundo-nome">' + esc(m.nome) + '</span>';
      html += '<span class="painel-mundo-estado ' + est + '">' + traduzirEstado(est) + '</span>';
      html += '<div class="painel-barra"><div class="painel-barra-fill" style="width:' + pct + '%;background:' + m.corHex + '"></div></div>';
      html += '<span class="painel-mundo-estrelas">' + estrelas + '/' + max + ' ⭐</span>';
      if (tentMundo > 0) {
        html += '<span class="painel-mundo-seta" aria-hidden="true">›</span>';
      }
      html += '</button>';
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

    // Botao exportar relatorio
    html += '<div class="painel-secao painel-exportar">';
    html += '<button class="btn-secundario painel-btn-exportar" id="btn-exportar-relatorio" type="button">';
    html += '<span class="painel-btn-exportar-icone" aria-hidden="true">&#128203;</span> Exportar relatorio';
    html += '</button>';
    html += '<p class="painel-exportar-dica">Copia os dados para colar no Claude e pedir analise pedagogica.</p>';
    html += '</div>';

    // Botao resetar
    html += '<div class="painel-secao painel-reset">';
    html += '<button class="btn-secundario painel-btn-reset" id="btn-reset-progresso">Resetar todo o progresso</button>';
    html += '</div>';

    _corpo.innerHTML = html;

    // Listeners
    _corpo.querySelector('#btn-reset-progresso').addEventListener('click', function () {
      if (confirm('Tem certeza? Todo o progresso sera apagado!')) {
        Estado.resetar();
        try { localStorage.removeItem(KEY_LOG); } catch (_) {}
        LuaRevisao.resetar();
        montar();
        Util.toast('Progresso resetado');
      }
    });

    // Exportar relatorio
    _corpo.querySelector('#btn-exportar-relatorio').addEventListener('click', function () {
      copiarRelatorio();
    });

    // Drill-down: clique em mundo
    var botoesM = _corpo.querySelectorAll('[data-drill-mundo]');
    for (var i = 0; i < botoesM.length; i++) {
      botoesM[i].addEventListener('click', function () {
        montarMundo(this.getAttribute('data-drill-mundo'));
      });
    }
  }

  /* ── Nivel 2: Detalhe do mundo ── */
  function montarMundo(mundoId) {
    _nivel = 'mundo';
    _mundoAtual = mundoId;
    _licaoAtual = null;

    var mundo = Modulos.porId(mundoId);
    if (!mundo) { montar(); return; }

    _titulo.textContent = mundo.icone + ' ' + mundo.nome;

    var estado = Estado.obter();
    var logs = obterLogs();
    var logsMundo = logsPorMundo(logs, mundoId);

    // Stats do mundo
    var acertosMundo = 0;
    var totalMundo = 0;
    logsMundo.forEach(function (l) {
      acertosMundo += l.acertos;
      totalMundo += l.total;
    });
    var taxaMundo = totalMundo > 0 ? Math.round((acertosMundo / totalMundo) * 100) : 0;

    var html = '';

    // Resumo do mundo
    html += '<div class="painel-secao">';
    html += '<div class="painel-stats">';
    html += stat('Tentativas', String(logsMundo.length));
    html += stat('Taxa', taxaMundo + '%');
    html += stat('Estrelas', Estado.estrelasDoMundo(mundoId) + '/' + (mundo.licoes.length * 3));
    html += '</div></div>';

    // Lista de licoes
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Licoes</h3>';
    html += '<p class="painel-dica">Toque numa licao para ver os erros</p>';

    mundo.licoes.forEach(function (licDef) {
      var logsL = logsPorLicao(logs, mundoId, licDef.id);
      var licEstado = estado.mundos[mundoId] && estado.mundos[mundoId].licoes[licDef.id];
      var estrelas = licEstado ? licEstado.estrelas : 0;
      var tentou = logsL.length > 0;
      var melhor = melhorResultado(logsL);
      var ultima = ultimaTentativa(logsL);

      var temErros = melhor && melhor.acertos < melhor.total;
      var clsBorda = temErros ? ' painel-licao--com-erros' : (tentou ? ' painel-licao--ok' : '');
      var clsNaoFez = tentou ? '' : ' painel-licao--nao-fez';

      html += '<button type="button" class="painel-licao-item' + clsBorda + clsNaoFez + '"'
            + (tentou ? ' data-drill-licao="' + licDef.id + '" data-drill-mundo-ctx="' + mundoId + '"' : '')
            + ' aria-label="' + esc(licDef.nome) + (tentou ? '' : ' (nao tentada)') + '">';

      html += '<span class="painel-licao-icone">' + licDef.icone + '</span>';
      html += '<span class="painel-licao-info">';
      html += '<span class="painel-licao-nome">' + esc(licDef.nome) + '</span>';

      if (tentou) {
        // Estrelas
        var estrelasStr = '';
        for (var i = 0; i < 3; i++) estrelasStr += i < estrelas ? '⭐' : '☆';
        html += '<span class="painel-licao-estrelas">' + estrelasStr + '</span>';
      } else {
        html += '<span class="painel-licao-estrelas painel-licao-estrelas--vazia">—</span>';
      }
      html += '</span>'; // fim .painel-licao-info

      // Melhor resultado
      if (melhor) {
        var acertouTudo = melhor.acertos === melhor.total;
        html += '<span class="painel-licao-melhor' + (acertouTudo ? ' painel-licao-melhor--perfeito' : ' painel-licao-melhor--parcial') + '">';
        html += melhor.acertos + '/' + melhor.total;
        html += '</span>';
      } else {
        html += '<span class="painel-licao-melhor painel-licao-melhor--vazia">—</span>';
      }

      // Tentativas da licao
      html += '<span class="painel-licao-tent">' + (tentou ? logsL.length + 'x' : '') + '</span>';

      // Seta se tem dados
      if (tentou) {
        html += '<span class="painel-licao-seta" aria-hidden="true">›</span>';
      }

      html += '</button>';
    });

    html += '</div>';

    // Historico recente deste mundo
    var recentesMundo = logsMundo.slice(-5).reverse();
    if (recentesMundo.length > 0) {
      html += '<div class="painel-secao">';
      html += '<h3 class="painel-secao-titulo">Ultimas tentativas deste mundo</h3>';
      html += '<div class="painel-log">';
      recentesMundo.forEach(function (l) {
        var licao = Modulos.licaoPorId(l.mundo, l.licao);
        var nome = (licao ? licao.icone + ' ' + licao.nome : l.licao);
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

    _corpo.innerHTML = html;
    _corpo.scrollTop = 0;

    // Listeners para licoes clicaveis
    var botoesL = _corpo.querySelectorAll('[data-drill-licao]');
    for (var j = 0; j < botoesL.length; j++) {
      botoesL[j].addEventListener('click', function () {
        montarLicao(
          this.getAttribute('data-drill-mundo-ctx'),
          this.getAttribute('data-drill-licao')
        );
      });
    }
  }

  /* ── Nivel 3: Detalhe da licao (questoes erradas) ── */
  function montarLicao(mundoId, licaoId) {
    _nivel = 'licao';
    _mundoAtual = mundoId;
    _licaoAtual = licaoId;

    var mundo = Modulos.porId(mundoId);
    var licao = Modulos.licaoPorId(mundoId, licaoId);
    if (!licao) { montarMundo(mundoId); return; }

    _titulo.textContent = licao.icone + ' ' + licao.nome;

    var logs = obterLogs();
    var logsL = logsPorLicao(logs, mundoId, licaoId);
    var ultima = ultimaTentativa(logsL);
    var melhor = melhorResultado(logsL);

    var html = '';

    // Resumo da licao
    if (melhor) {
      var estado = Estado.obter();
      var licEstado = estado.mundos[mundoId] && estado.mundos[mundoId].licoes[licaoId];
      var estrelas = licEstado ? licEstado.estrelas : 0;
      var estrelasStr = '';
      for (var s = 0; s < 3; s++) estrelasStr += s < estrelas ? '⭐' : '☆';

      html += '<div class="painel-secao">';
      html += '<div class="painel-stats">';
      html += stat('Melhor', melhor.acertos + '/' + melhor.total);
      html += stat('Estrelas', estrelasStr);
      html += stat('Tentativas', String(logsL.length));
      html += '</div></div>';
    }

    // BNCC
    if (licao.bncc) {
      html += '<div class="painel-secao painel-bncc">';
      html += '<span class="painel-chip-bncc">' + esc(licao.bncc) + '</span>';
      html += '</div>';
    }

    // Questoes da ultima tentativa
    html += '<div class="painel-secao">';
    html += '<h3 class="painel-secao-titulo">Ultima tentativa</h3>';

    if (!ultima) {
      html += '<p class="painel-msg">Nenhuma tentativa registrada.</p>';
    } else if (!ultima.questoes) {
      html += '<p class="painel-msg">Detalhes nao disponiveis para esta tentativa.</p>';
      html += '<p class="painel-msg-sub">Resultado: ' + ultima.acertos + '/' + ultima.total + '</p>';
    } else {
      var erradas = ultima.questoes.filter(function (q) { return !q.acertou; });

      if (erradas.length === 0) {
        html += '<div class="painel-msg-sucesso">';
        html += '<span class="painel-msg-sucesso-icone">&#127775;</span>';
        html += '<span>Nenhum erro! Acertou tudo!</span>';
        html += '</div>';
      } else {
        html += '<p class="painel-msg-sub">' + erradas.length + ' erro(s) de ' + ultima.questoes.length + ' questoes</p>';
        erradas.forEach(function (q, idx) {
          html += '<div class="painel-questao">';
          html += '<div class="painel-questao-numero">' + (idx + 1) + '</div>';
          html += '<div class="painel-questao-corpo">';
          html += '<p class="painel-questao-enunciado">' + esc(q.enunciado) + '</p>';

          // Resposta da crianca (errada)
          var respostaUser = q.alternativas && q.respostaUsuario != null
            ? q.alternativas[q.respostaUsuario] : '?';
          html += '<div class="painel-questao-resposta painel-questao-resposta--errada">';
          html += '<span class="painel-questao-label">Resposta dela:</span> ';
          html += '<span class="painel-questao-valor">' + esc(String(respostaUser)) + '</span>';
          html += '</div>';

          // Resposta correta
          var respostaCorreta = q.alternativas && q.corretaIndex != null
            ? q.alternativas[q.corretaIndex] : '?';
          html += '<div class="painel-questao-resposta painel-questao-resposta--correta">';
          html += '<span class="painel-questao-label">Correta:</span> ';
          html += '<span class="painel-questao-valor">' + esc(String(respostaCorreta)) + '</span>';
          html += '</div>';

          // Dica se disponivel
          if (q.dica) {
            html += '<div class="painel-questao-dica">';
            html += '<span class="painel-questao-dica-label">Dica:</span> ' + esc(q.dica);
            html += '</div>';
          }

          // BNCC da questao
          if (q.bncc) {
            html += '<span class="painel-chip-bncc painel-chip-bncc--sm">' + esc(q.bncc) + '</span>';
          }

          html += '</div>'; // fim .painel-questao-corpo
          html += '</div>'; // fim .painel-questao
        });
      }

      // Acertadas (resumido)
      var acertadas = ultima.questoes.filter(function (q) { return q.acertou; });
      if (acertadas.length > 0 && erradas.length > 0) {
        html += '<details class="painel-acertadas">';
        html += '<summary class="painel-acertadas-resumo">' + acertadas.length + ' questao(oes) acertada(s)</summary>';
        html += '<div class="painel-acertadas-lista">';
        acertadas.forEach(function (q) {
          html += '<div class="painel-acertada-item">';
          html += '<span class="painel-acertada-check" aria-hidden="true">&#10003;</span> ';
          html += esc(q.enunciado);
          html += '</div>';
        });
        html += '</div></details>';
      }
    }

    html += '</div>'; // fim secao

    // Historico de todas tentativas desta licao
    if (logsL.length > 1) {
      html += '<div class="painel-secao">';
      html += '<h3 class="painel-secao-titulo">Historico (' + logsL.length + ' tentativas)</h3>';
      html += '<div class="painel-log">';
      logsL.slice().reverse().forEach(function (l, idx) {
        var d = new Date(l.data);
        var dataStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        var horaStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        var estrelasStr = '';
        for (var i = 0; i < 3; i++) estrelasStr += i < l.estrelas ? '⭐' : '☆';
        html += '<div class="painel-log-item' + (idx === 0 ? ' painel-log-item--atual' : '') + '">';
        html += '<span class="painel-log-nome">' + (idx === 0 ? 'Ultima' : '#' + (logsL.length - idx)) + '</span>';
        html += '<span class="painel-log-placar">' + l.acertos + '/' + l.total + '</span>';
        html += '<span class="painel-log-estrelas">' + estrelasStr + '</span>';
        html += '<span class="painel-log-data">' + dataStr + ' ' + horaStr + '</span>';
        html += '</div>';
      });
      html += '</div></div>';
    }

    _corpo.innerHTML = html;
    _corpo.scrollTop = 0;
  }

  /* ── Exportar relatorio JSON para colar no Claude ── */

  /** Monta o objeto JSON estruturado com desempenho da crianca. */
  function gerarRelatorio() {
    var estado = Estado.obter();
    var logs = obterLogs();

    // Resumo geral
    var totalAcertos = 0;
    var totalQuestoes = 0;
    logs.forEach(function (l) {
      totalAcertos += l.acertos;
      totalQuestoes += l.total;
    });
    var taxa = totalQuestoes > 0 ? Math.round((totalAcertos / totalQuestoes) * 100) : 0;

    var maxEstrelas = 0;
    Modulos.LISTA.forEach(function (m) { maxEstrelas += m.licoes.length * 3; });

    var relatorio = {
      app: 'Trilha de Matematica',
      exportadoEm: new Date().toISOString().replace(/\.\d+Z$/, ''),
      resumoGeral: {
        estrelasConquistadas: estado.estrelasTotal,
        estrelasTotal: maxEstrelas,
        tentativasTotal: logs.length,
        taxaAcertoGeral: taxa
      },
      mundos: []
    };

    Modulos.LISTA.forEach(function (m) {
      var logsMundo = logsPorMundo(logs, m.id);
      if (logsMundo.length === 0) return; // pula mundos sem tentativa

      var mundoObj = {
        id: m.id,
        nome: m.nome,
        estrelas: Estado.estrelasDoMundo(m.id),
        estrelasMax: m.licoes.length * 3,
        licoes: []
      };

      m.licoes.forEach(function (licDef) {
        var logsL = logsPorLicao(logs, m.id, licDef.id);
        if (logsL.length === 0) return; // pula licoes sem tentativa

        var melhor = melhorResultado(logsL);
        var licEstado = estado.mundos[m.id] && estado.mundos[m.id].licoes[licDef.id];
        var estrelas = licEstado ? licEstado.estrelas : 0;

        var licObj = {
          id: licDef.id,
          nome: licDef.nome,
          bncc: licDef.bncc || '',
          melhorResultado: {
            acertos: melhor.acertos,
            total: melhor.total,
            estrelas: estrelas
          },
          tentativas: logsL.length
        };

        // Questoes erradas da ultima tentativa que tem dados de questao
        var ultimaComQuestoes = null;
        for (var i = logsL.length - 1; i >= 0; i--) {
          if (logsL[i].questoes && logsL[i].questoes.length > 0) {
            ultimaComQuestoes = logsL[i];
            break;
          }
        }
        if (ultimaComQuestoes && ultimaComQuestoes.questoes) {
          var erradas = ultimaComQuestoes.questoes.filter(function (q) { return !q.acertou; });
          if (erradas.length > 0) {
            licObj.questoesErradas = erradas.map(function (q) {
              var respostaUser = q.alternativas && q.respostaUsuario != null
                ? String(q.alternativas[q.respostaUsuario]) : '?';
              var respostaCorreta = q.alternativas && q.corretaIndex != null
                ? String(q.alternativas[q.corretaIndex]) : '?';
              var item = {
                enunciado: q.enunciado,
                respostaCrianca: respostaUser,
                respostaCorreta: respostaCorreta
              };
              if (q.bncc) item.bncc = q.bncc;
              return item;
            });
          }
        }

        mundoObj.licoes.push(licObj);
      });

      if (mundoObj.licoes.length > 0) {
        relatorio.mundos.push(mundoObj);
      }
    });

    return relatorio;
  }

  /** Copia o relatorio para o clipboard; fallback com textarea se falhar. */
  function copiarRelatorio() {
    var relatorio = gerarRelatorio();

    if (relatorio.mundos.length === 0) {
      Util.toast('Nenhum dado para exportar ainda.');
      return;
    }

    var json = JSON.stringify(relatorio, null, 2);

    // Tenta clipboard moderno
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).then(function () {
        Util.toast('Relatorio copiado! Cole no Claude para analise.');
      }).catch(function () {
        mostrarFallbackCopia(json);
      });
      return;
    }

    // Fallback: execCommand
    var ok = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = json;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (_) {}

    if (ok) {
      Util.toast('Relatorio copiado! Cole no Claude para analise.');
    } else {
      mostrarFallbackCopia(json);
    }
  }

  /** Mostra textarea com o JSON para copia manual. */
  function mostrarFallbackCopia(json) {
    // Remove fallback anterior se houver
    var antigo = _corpo.querySelector('.painel-export-fallback');
    if (antigo) antigo.remove();

    var container = document.createElement('div');
    container.className = 'painel-export-fallback';
    container.innerHTML =
      '<p class="painel-export-fallback-msg">Nao foi possivel copiar automaticamente. Selecione o texto abaixo e copie manualmente:</p>' +
      '<textarea class="painel-export-fallback-ta" readonly rows="8"></textarea>' +
      '<button type="button" class="btn-secundario painel-export-fallback-fechar">Fechar</button>';

    var ta = container.querySelector('textarea');
    ta.value = json;

    container.querySelector('.painel-export-fallback-fechar').addEventListener('click', function () {
      container.remove();
    });

    // Insere logo apos o botao de exportar
    var btnExport = _corpo.querySelector('#btn-exportar-relatorio');
    if (btnExport && btnExport.parentNode) {
      btnExport.parentNode.insertBefore(container, btnExport.nextSibling);
    } else {
      _corpo.appendChild(container);
    }

    ta.focus();
    ta.select();
  }

  /* ── Helpers de UI ── */
  function stat(label, valor) {
    return '<div class="painel-stat"><span class="painel-stat-valor">' + valor + '</span><span class="painel-stat-label">' + label + '</span></div>';
  }

  function traduzirEstado(est) {
    var map = { concluido: 'Completo', atual: 'Em andamento', desbloqueado: 'Aberto', bloqueado: 'Bloqueado' };
    return map[est] || est;
  }

  function inicializar() {
    _view = document.querySelector('[data-view="painel"]');
    _titulo = _view.querySelector('.painel-titulo');
    _corpo = _view.querySelector('.painel-corpo');
    _view.querySelector('.painel-cabecalho').prepend(
      Util.backButton(function () { voltar(); })
    );
    Nav.onBack('painel', function () { voltar(); });
  }

  return { montar: montar, inicializar: inicializar, registrar: registrar };
})();
