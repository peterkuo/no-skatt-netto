// Nordic Trinnskatt 5-tier stepped bar icon on slate-teal field (#1d4e56 / #f5f4f0).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = x / n;
      const ny = y / n;
      // Draw 5 progressive Trinnskatt stair bars + baseline
      let ink = false;
      const barWidth = 0.095;
      const gap = 0.035;
      const startX = 0.19;
      const baseY = 0.78;
      if (ny >= baseY && ny <= baseY + 0.045 && nx >= 0.17 && nx <= 0.83) {
        ink = true;
      }
      for (let i = 0; i < 5; i++) {
        const bx = startX + i * (barWidth + gap);
        const h = 0.11 + i * 0.10;
        const topY = baseY - 0.04 - h;
        if (nx >= bx && nx <= bx + barWidth && ny >= topY && ny <= baseY - 0.04) {
          ink = true;
        }
      }
      const color = ink ? 0xf5f4f0 : 0x1d4e56;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
