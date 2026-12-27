/* Gera os ícones PNG do app (fundo colorido + símbolo ÷ branco), sem dependências.
   Uso: node tools/make-icons.mjs "#2ECC71"
   Cria icons/icon-192.png, icons/icon-512.png e icons/icon-maskable-512.png. */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hex = (process.argv[2] || '#2ECC71').replace('#', '');
const BG = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const FG = [255, 255, 255];

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax; const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function icon(size, { rounded, scale }) {
  const c = size / 2;
  const armLen = 0.18 * size * scale;
  const thick = 0.065 * size * scale;
  const dotR = 0.055 * size * scale;
  const dotOff = 0.15 * size * scale;
  const radius = size * 0.22;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const px = x + 0.5; const py = y + 0.5;
      let bgA = 1;
      if (rounded) {
        const qx = Math.max(radius - px, px - (size - radius), 0);
        const qy = Math.max(radius - py, py - (size - radius), 0);
        bgA = Math.max(0, Math.min(1, radius - Math.hypot(qx, qy) + 0.5));
      }
      const dBar = distToSeg(px, py, c - armLen, c, c + armLen, c);
      const dTop = Math.hypot(px - c, py - (c - dotOff));
      const dBot = Math.hypot(px - c, py - (c + dotOff));
      const dMin = Math.min(dBar - thick, dTop - dotR, dBot - dotR);
      const fgA = Math.max(0, Math.min(1, -dMin + 0.5));
      const i = y * (size * 4 + 1) + 1 + x * 4;
      for (let k = 0; k < 3; k++) raw[i + k] = Math.round(BG[k] * (1 - fgA) + FG[k] * fgA);
      raw[i + 3] = Math.round(255 * bgA);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = join(ROOT, 'icons');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'icon-192.png'), icon(192, { rounded: true, scale: 1 }));
writeFileSync(join(out, 'icon-512.png'), icon(512, { rounded: true, scale: 1 }));
writeFileSync(join(out, 'icon-maskable-512.png'), icon(512, { rounded: false, scale: 0.8 }));
console.log(`Ícones gerados em icons/ com a cor #${hex}`);
