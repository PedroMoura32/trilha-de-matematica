/* Base do PWA: navegação mundos→trilha→lição, botão voltar, SW/offline,
   PRECACHE completo, tela de erro e dados corrompidos. */

import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, REPO_ROOT } from './lib/harness.mjs';
import { serve } from './lib/server.mjs';

const SW = readFileSync(join(REPO_ROOT, 'sw.js'), 'utf8');
const VERSION = SW.match(/var VERSION = '([^']+)'/)[1];
const PREFIX = SW.match(/var CACHE_PREFIX = '([^']+)'/)[1];
const PRECACHE = SW.match(/var PRECACHE = \[([\s\S]*?)\]/)[1]
  .split(',').map((s) => s.trim().replace(/^'|'$/g, '')).filter(Boolean);
const STORAGE_KEY = 'trilha:v2';
const atRoot = (b) => b.ev(`!(history.state && history.state.appGuard)`);

// ---------- PRECACHE: todo arquivo citado existe, e todo script/estilo do index está no PRECACHE ----------
for (const path of PRECACHE.filter((p) => p !== './')) {
  assert.ok(existsSync(join(REPO_ROOT, path)), `PRECACHE cita arquivo que não existe: ${path}`);
}
const html = readFileSync(join(REPO_ROOT, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|webmanifest|png))"/g)) {
  assert.ok(PRECACHE.includes(src), `index.html usa ${src}, mas ele não está no PRECACHE do sw.js`);
}

const server = await serve();
try {
  await withBrowser(async (b) => {
    await b.goto(server.url);
    assert.equal(await b.view(), 'mundos', 'tela inicial é mundos');
    assert.ok(await b.cleanText(), 'sem "null" na tela de mundos');
    assert.equal(await b.ev(`!!document.getElementById('error-fallback')`), false, 'sem tela de erro no uso normal');

    // ---------- Navegação mundos → trilha → lição → voltar ----------
    await b.click('.planeta-wrap:not(.bloqueado)');
    await b.sleep(500);
    assert.equal(await b.view(), 'trilha', 'entrou na trilha do mundo');

    await b.back();
    assert.equal(await b.view(), 'mundos', 'voltar da trilha → mundos');
    assert.ok(await atRoot(b), 'guarda do histórico removida');

    // Entrar novamente, ir para lição
    await b.click('.planeta-wrap:not(.bloqueado)');
    await b.sleep(400);
    await b.click('[data-view="trilha"] .no-modulo.atual');
    await b.sleep(500);
    await b.click('.folha-btn');
    await b.sleep(400);
    assert.equal(await b.view(), 'licao', 'entrou na lição');

    await b.back();
    assert.equal(await b.view(), 'trilha', 'voltar da lição → trilha');

    await b.click('[data-view="trilha"] .btn-back');
    await b.sleep(400);
    assert.equal(await b.view(), 'mundos', 'seta da trilha → mundos');

    // ---------- Desbloqueio de mundo ----------
    await b.ev(`
      Estado.concluirLicao('numeros', 'contar20', 3);
      Estado.concluirLicao('numeros', 'dezena', 3);
      Estado.concluirLicao('numeros', 'comparar', 3);
      Nav.show('mundos');
    `);
    await b.sleep(400);
    var segundoEstado = await b.ev(`Estado.estadoDoMundo('soma')`);
    assert.equal(segundoEstado, 'atual', 'segundo mundo desbloqueado após concluir o primeiro');

    // ---------- Histórico não cresce ----------
    var len0 = await b.ev('history.length');
    for (var i = 0; i < 3; i++) {
      await b.click('.planeta-wrap.atual');
      await b.sleep(300);
      await b.back();
      await b.sleep(300);
    }
    assert.ok(await b.ev('history.length') - len0 <= 1, 'histórico não cresce a cada ida e volta');

    // ---------- Service worker e offline ----------
    await b.ev('navigator.serviceWorker.ready.then(() => true)');
    await b.sleep(800);
    assert.deepEqual(
      (await b.ev('caches.keys()')).filter((k) => k.startsWith(PREFIX)),
      [`${PREFIX}${VERSION}`],
      'um cache só, da versão atual'
    );
    var cached = await b.ev(`caches.open('${PREFIX}${VERSION}').then(c => c.keys()).then(k => k.length)`);
    assert.ok(cached >= PRECACHE.length, `todos os arquivos no cache (${cached} de ${PRECACHE.length})`);

    server.setOnline(false);
    await b.send('Page.reload', {}); await b.sleep(1500);
    assert.equal(await b.view(), 'mundos', 'abre sem internet');
    server.setOnline(true);

    // ---------- Dados corrompidos ----------
    for (const raw of ['{lixo', '[]', '{"schema":2}']) {
      await b.ev(`localStorage.setItem(${JSON.stringify(STORAGE_KEY)}, ${JSON.stringify(raw)})`);
      await b.reload();
      assert.equal(await b.view(), 'mundos', `abre com dados ${raw}`);
      assert.equal(await b.ev(`!!document.getElementById('error-fallback')`), false, `sem tela de erro com ${raw}`);
      assert.ok(await b.cleanText(), `sem "null"/"NaN" na tela com ${raw}`);
    }
    assert.ok(await b.ev(`Object.keys(localStorage).some(k => k.includes(':backup-'))`), 'guardou cópia dos dados ruins');

    // ---------- Tela amigável de erro ----------
    await b.ev(`setTimeout(() => { throw new Error('erro de teste') }, 0)`); await b.sleep(300);
    assert.equal(await b.ev(`!!document.getElementById('error-fallback')`), true, 'tela de erro aparece');

    var esperados = /erro de teste|Dados corrompidos|formato inesperado/;
    assert.deepEqual(b.consoleErrors.filter((e) => !esperados.test(e)), [], 'sem erros inesperados no console');
  });
} finally {
  await server.close();
}

console.log('OK — pwa');
