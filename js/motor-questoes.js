/* Motor de questões genérico.
   Recebe um gerador e gerencia o fluxo de N questões,
   contando acertos e calculando estrelas.

   Uso:
     var sessao = MotorQuestoes.criar(gerador, { total: 5 });
     var q = sessao.proxima();     // { enunciado, alternativas, corretaIndex, dica }
     var ok = sessao.responder(2); // { correta: bool, corretaIndex, acabou }
     if (ok.acabou) sessao.resultado(); // { acertos, erros, total, estrelas, passou }

   Um gerador é uma função(indice) que retorna:
     { enunciado: string, alternativas: string[], corretaIndex: number, dica?: string }
*/
var MotorQuestoes = (function () {
  'use strict';

  function calcularEstrelas(acertos, total) {
    if (acertos === total) return 3;
    if (acertos >= total - 1) return 2;
    if (acertos >= Math.ceil(total * 0.6)) return 1;
    return 0;
  }

  function criar(gerador, opcoes) {
    var total = (opcoes && opcoes.total) || 5;
    var questoes = [];
    var respostas = [];
    var indiceAtual = 0;

    for (var i = 0; i < total; i++) {
      questoes.push(gerador(i));
    }

    function proxima() {
      if (indiceAtual >= total) return null;
      var q = questoes[indiceAtual];
      return {
        numero: indiceAtual + 1,
        total: total,
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        corretaIndex: q.corretaIndex,
        dica: q.dica || null,
      };
    }

    function responder(escolhaIndex) {
      var q = questoes[indiceAtual];
      var correta = escolhaIndex === q.corretaIndex;
      respostas.push({ questao: indiceAtual, escolha: escolhaIndex, correta: correta });
      indiceAtual++;
      return {
        correta: correta,
        corretaIndex: q.corretaIndex,
        dica: q.dica || null,
        acabou: indiceAtual >= total,
      };
    }

    function resultado() {
      var acertos = respostas.filter(function (r) { return r.correta; }).length;
      var erros = total - acertos;
      var estrelas = calcularEstrelas(acertos, total);

      // Monta array detalhado: cada questão + resposta da criança
      var detalhesQuestoes = questoes.map(function (q, i) {
        var r = respostas[i];
        return {
          enunciado: q.enunciado,
          alternativas: q.alternativas,
          respostaUsuario: r ? r.escolha : null,
          corretaIndex: q.corretaIndex,
          acertou: r ? r.correta : false,
          dica: q.dica || null,
          bncc: q.bncc || null,
        };
      });

      return {
        acertos: acertos,
        erros: erros,
        total: total,
        estrelas: estrelas,
        passou: estrelas > 0,
        respostas: respostas,
        detalhesQuestoes: detalhesQuestoes,
      };
    }

    return { proxima: proxima, responder: responder, resultado: resultado };
  }

  /**
   * Cria uma sessao de revisao com questoes prontas (sem gerador).
   * Nao calcula estrelas — e so pratica de reforco.
   * @param {Array} questoesProntas — array de { enunciado, alternativas, corretaIndex, dica?, bncc? }
   */
  function criarRevisao(questoesProntas) {
    var total = questoesProntas.length;
    var questoes = questoesProntas.slice();
    var respostas = [];
    var indiceAtual = 0;

    function proxima() {
      if (indiceAtual >= total) return null;
      var q = questoes[indiceAtual];
      return {
        numero: indiceAtual + 1,
        total: total,
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        corretaIndex: q.corretaIndex,
        dica: q.dica || null,
      };
    }

    function responder(escolhaIndex) {
      var q = questoes[indiceAtual];
      var correta = escolhaIndex === q.corretaIndex;
      respostas.push({ questao: indiceAtual, escolha: escolhaIndex, correta: correta });
      indiceAtual++;
      return {
        correta: correta,
        corretaIndex: q.corretaIndex,
        dica: q.dica || null,
        acabou: indiceAtual >= total,
      };
    }

    function resultado() {
      var acertos = respostas.filter(function (r) { return r.correta; }).length;
      var erros = total - acertos;

      var detalhesQuestoes = questoes.map(function (q, i) {
        var r = respostas[i];
        return {
          enunciado: q.enunciado,
          alternativas: q.alternativas,
          respostaUsuario: r ? r.escolha : null,
          corretaIndex: q.corretaIndex,
          acertou: r ? r.correta : false,
          dica: q.dica || null,
          bncc: q.bncc || null,
        };
      });

      return {
        acertos: acertos,
        erros: erros,
        total: total,
        estrelas: 0,
        passou: true,
        respostas: respostas,
        detalhesQuestoes: detalhesQuestoes,
        revisao: true,
      };
    }

    return { proxima: proxima, responder: responder, resultado: resultado };
  }

  return { criar: criar, criarRevisao: criarRevisao, calcularEstrelas: calcularEstrelas };
})();
