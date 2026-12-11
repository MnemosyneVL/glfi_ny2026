// Renders the app icons (public/icon-192.png, icon-512.png) from Pip's happy
// sprite on --night. Plain Node: no image libraries. Run: npm run icons
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { pipSprites } from '../src/art/pip';

function crc32(buf: Buffer): number {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

export function iconPng(size: number): Buffer {
  const sprite = pipSprites.happy;
  const bg = hex('#0B1026');
  const cell = Math.floor((size * 0.7) / 16); // Pip fills about 70 %, safe for maskable crops
  const off = Math.floor((size - cell * 16) / 2);
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let rgb = bg;
      const sx = Math.floor((x - off) / cell), sy = Math.floor((y - off) / cell);
      if (x >= off && y >= off && sx < 16 && sy < 16) {
        const ch = sprite.rows[sy][sx];
        const col = (sprite.palette as Record<string, string>)[ch];
        if (col) rgb = hex(col);
      }
      const p = y * (size * 3 + 1) + 1 + x * 3;
      raw[p] = rgb[0];
      raw[p + 1] = rgb[1];
      raw[p + 2] = rgb[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const pub = fileURLToPath(new URL('../public/', import.meta.url));
for (const s of [192, 512]) {
  writeFileSync(`${pub}icon-${s}.png`, iconPng(s));
  console.log(`wrote public/icon-${s}.png`);
}
