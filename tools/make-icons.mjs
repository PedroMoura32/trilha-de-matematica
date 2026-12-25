/* Gera os ícones PNG do app (fundo colorido + check branco), sem dependências.
   Uso: node tools/make-icons.mjs "#FF6B6B"
   Cria icons/icon-192.png, icons/icon-512.png e icons/icon-maskable-512.png. */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hex = (process.argv[2] || '#FF6B6B').replace('#', '');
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
  const pts = [[-0.22, 0.02], [-0.06, 0.17], [0.23, -0.15]].map(([x, y]) => [c + x * size * scale, c + y * size * scale]);
  const thick = 0.075 * size * scale;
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
      const d = Math.min(distToSeg(px, py, ...pts[0], ...pts[1]), distToSeg(px, py, ...pts[1], ...pts[2]));
      const fgA = Math.max(0, Math.min(1, thick - d + 0.5));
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
