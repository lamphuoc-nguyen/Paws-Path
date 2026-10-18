// PNG encoding with node:zlib, and scaling a sprite up with hard pixel edges.
import { deflateSync } from 'node:zlib';
import { hex } from './canvas.mjs';

// ── PNG ──────────────────────────────────────────────────────────────────────

export const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
export const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
export const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

/** RGBA rows (arrays of [r,g,b,a]) → PNG bytes. */
export function encodePng(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const raw = Buffer.alloc(h * (w * 4 + 1));
  rows.forEach((row, y) => {
    raw[y * (w * 4 + 1)] = 0;
    row.forEach((p, x) => p.forEach((v, i) => (raw[y * (w * 4 + 1) + 1 + x * 4 + i] = v)));
  });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const rgba = (c) => (c ? [...hex(c), 255] : [0, 0, 0, 0]);
export function scaled(s, k) {
  const rows = [];
  for (let y = 0; y < s.h * k; y++) {
    const row = [];
    for (let x = 0; x < s.w * k; x++) row.push(rgba(s.px[Math.floor(y / k)][Math.floor(x / k)]));
    rows.push(row);
  }
  return rows;
}
