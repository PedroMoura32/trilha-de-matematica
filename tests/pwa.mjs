/* Base do PWA: botão voltar do Android, service worker/offline, PRECACHE completo,
   tela de erro amigável e dados corrompidos. Adaptado para Trilha de Matemática. */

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
const STORAGE_KEY = 'trilha:v1';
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
    assert.equal(await b.view(), 'trilha');
    assert.ok(await b.cleanText(), 'sem "null" escrito na tela inicial');
    assert.equal(await b.ev(`!!document.getElementById('error-fallback')`), false, 'sem tela de erro no uso normal');

    // ---------- Botão voltar do Android ----------
    // Simula navegar para a lição: clica no primeiro módulo, abre bottom sheet, clica Começar
    await b.click('[data-view="trilha"] .no-modulo.atual');
    await b.sleep(500);
    await b.click('.folha-btn');
    await b.sleep(300);
    assert.equal(await b.view(), 'licao', 'navegar para lição');
    await b.back();
    assert.equal(await b.view(), 'trilha', 'voltar -> trilha');
    assert.ok(await atRoot(b), 'guarda do histórico removida');

    // Voltar pela seta visível
    await b.click('[data-view="trilha"] .no-modulo.atual');
    await b.sleep(500);
    await b.click('.folha-btn');
    await b.sleep(300);
    await b.click(`[data-view="licao"] .btn-back`);
    await b.sleep(450);
    assert.equal(await b.view(), 'trilha', 'seta visível -> trilha');
    assert.ok(await atRoot(b), 'seta visível também remove a guarda');

    var len0 = await b.ev('history.length');
    for (var i = 0; i < 3; i++) {
      await b.click('[data-view="trilha"] .no-modulo.atual');
      await b.sleep(500);
      await b.click('.folha-btn');
      await b.sleep(200);
      await b.back();
      await b.sleep(200);
    }
    assert.ok(await b.ev('history.length') - len0 <= 1, 'histórico não cresce a cada ida e volta');

    // ---------- Instalável ----------
    console.log('  botão "Instalar app" visível (Chrome achou instalável):',
      !(await b.ev(`document.getElementById('install-btn').hidden`)));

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
    assert.equal(await b.view(), 'trilha', 'abre sem internet');
    server.setOnline(true);

    // ---------- Dados corrompidos não travam o app ----------
    for (const raw of ['{lixo', '[]', '{"schema":1}']) {
      await b.ev(`localStorage.setItem(${JSON.stringify(STORAGE_KEY)}, ${JSON.stringify(raw)})`);
      await b.reload();
      assert.equal(await b.view(), 'trilha', `abre com dados ${raw}`);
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
