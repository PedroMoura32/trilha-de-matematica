/* ============================================================
   Harness de teste — Chrome headless via CDP puro (sem Playwright/
   Puppeteer). Modelo dos apps MouseGame e Tarefinhas.

   Uso:
     import assert from 'node:assert/strict';
     import { withBrowser } from './lib/harness.mjs';
     await withBrowser(async (b) => {
       await b.goto();
       assert.equal(await b.view(), 'trilha');
     });
   ============================================================ */

import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..');
export const APP_URL = pathToFileURL(join(REPO_ROOT, 'index.html')).href;

const CHROME_PATH = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const V = '[data-view]:not([hidden])';
const J = JSON.stringify;

async function getWsUrl(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) { /* Chrome ainda subindo */ }
    await sleep(250);
  }
  throw new Error(`Chrome não respondeu a tempo na porta ${port}`);
}

export async function withBrowser(fn, opts = {}) {
  const port = 9500 + Math.floor(Math.random() * 400);
  const width = opts.width || 390;
  const height = opts.height || 844;
  const mobile = opts.mobile !== false;
  const shotsDir = opts.shotsDir || join(REPO_ROOT, 'tests', '.shots');
  const profileDir = mkdtempSync(join(tmpdir(), 'pwa-test-'));

  const chrome = spawn(CHROME_PATH, [
    '--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--disable-gpu',
    `--user-data-dir=${profileDir}`, 'about:blank',
  ], { stdio: 'ignore' });

  let ws;
  try {
    ws = new WebSocket(await getWsUrl(port));
    await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });

    let id = 0;
    const pending = new Map();
    const consoleErrors = [];
    ws.addEventListener('message', (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      }
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') {
        consoleErrors.push(d.params.args.map((a) => a.value || a.description).join(' '));
      }
    });
    const send = (method, params = {}) => new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
    const ev = async (expr) => {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.result?.exceptionDetails) {
        throw new Error(`ev() falhou: ${expr.slice(0, 200)} -> ${J(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text)}`);
      }
      return r.result?.result?.value;
    };

    await send('Page.enable');
    await send('Runtime.enable');
    const setViewport = (w, h, isMobile = mobile) =>
      send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: isMobile ? 2 : 1, mobile: isMobile });
    await setViewport(width, height);

    const click = (sel) => ev(`document.querySelector(${J(sel)}).click()`);
    const clickText = (sel, text) =>
      ev(`[...document.querySelectorAll(${J(sel)})].find(e=>e.textContent.includes(${J(text)})).click()`);
    const setValue = (sel, value) => ev(`(()=>{const i=document.querySelector(${J(sel)}); i.value=${J(value)};
      i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change'));})()`);
    const touch = async (x = 4, y = 700) => {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    };
    const shot = async (name) => {
      mkdirSync(shotsDir, { recursive: true });
      const r = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(shotsDir, `${name}.png`), Buffer.from(r.result.data, 'base64'));
    };
    const goto = async (url = APP_URL) => {
      await send('Page.navigate', { url });
      await sleep(700);
      await ev('localStorage.clear()').catch(() => {});
      await send('Page.navigate', { url });
      await sleep(1000);
    };
    const reload = async () => { await ev('location.reload()'); await sleep(1000); };
    const view = () => ev(`document.querySelector('${V}').dataset.view`);
    const h1 = () => ev(`document.querySelector('${V} h1').textContent`);
    const toast = () => ev(`document.getElementById('toast').textContent`);
    const back = async () => { await ev('history.back()'); await sleep(450); };
    const cleanText = () => ev(`!/null|undefined|NaN/.test(document.querySelector('${V}').textContent)`);

    await fn({
      send, ev, click, clickText, setValue, touch, shot, sleep, setViewport, goto, reload,
      view, h1, toast, back, cleanText, consoleErrors, port,
    });
  } finally {
    try { ws?.close(); } catch (_) { /* ignorado */ }
    try { chrome.kill(); } catch (_) { /* ignorado */ }
    await sleep(300);
    try { rmSync(profileDir, { recursive: true, force: true }); } catch (_) { /* Chrome soltando arquivos */ }
  }
}
