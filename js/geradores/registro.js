/* Registro de geradores: mapeia mundoId.licaoId → função geradora.
   Para adicionar conteúdo novo, basta criar um arquivo de gerador e
   registrar aqui — a UI e o motor não mudam. */
var Geradores = (function () {
  'use strict';

  var _mapa = {};

  function registrar(mundoId, licaoId, gerador) {
    if (!_mapa[mundoId]) _mapa[mundoId] = {};
    _mapa[mundoId][licaoId] = gerador;
  }

  function buscar(mundoId, licaoId) {
    return (_mapa[mundoId] && _mapa[mundoId][licaoId]) || null;
  }

  // ── Registros dos mundos implementados ──
  registrar('numeros', 'contar20', GeradoresNumeros.contar20);
  registrar('numeros', 'dezena', GeradoresNumeros.dezena);
  registrar('numeros', 'comparar', GeradoresNumeros.comparar);

  registrar('soma', 'somar10', GeradoresSoma.somar10);
  registrar('soma', 'somar20', GeradoresSoma.somar20);
  registrar('soma', 'subtrair10', GeradoresSoma.subtrair10);
  registrar('soma', 'problemas', GeradoresSoma.problemas);

  registrar('partes', 'metade', GeradoresPartes.metade);
  registrar('partes', 'grupos', GeradoresPartes.grupos);
  registrar('partes', 'mult23', GeradoresPartes.mult23);

  registrar('padroes', 'sequencias', GeradoresPadroes.sequencias);
  registrar('padroes', 'padgeo', GeradoresPadroes.padgeo);

  registrar('medir', 'comprimento', GeradoresMedir.comprimento);
  registrar('medir', 'horas', GeradoresMedir.horas);
  registrar('medir', 'dinheiro', GeradoresMedir.dinheiro);

  registrar('graficos', 'tabelas', GeradoresGraficos.tabelas);
  registrar('graficos', 'barras', GeradoresGraficos.barras);
  registrar('graficos', 'lergrafico', GeradoresGraficos.lergrafico);

  return { registrar: registrar, buscar: buscar };
})();
