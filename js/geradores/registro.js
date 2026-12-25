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

  return { registrar: registrar, buscar: buscar };
})();
