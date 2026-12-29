import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, '..', 'public', 'images', 'hero-bg.png');

const W = 1200;
const H = 630;

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mix(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

// Render calm sage-and-sand golden-hour preview (1200x630 RGB PNG)
const raw = Buffer.alloc((W * 3 + 1) * H);

for (let y = 0; y < H; y += 1) {
  const rowStart = y * (W * 3 + 1);
  raw[rowStart] = 0; // filter byte: None
  const ny = y / (H - 1);

  for (let x = 0; x < W; x += 1) {
    const nx = x / (W - 1);
    // Warm sand-to-sage vertical sky gradient
    let r = mix(250, 214, ny);
    let g = mix(244, 231, ny);
    let b = mix(232, 224, ny);

    // Soft golden sun glow on upper-right
    const dxSun = (x - W * 0.72) / 340;
    const dySun = (y - H * 0.34) / 340;
    const sunGlow = Math.exp(-(dxSun * dxSun + dySun * dySun));
    r = mix(r, 224, sunGlow * 0.65);
    g = mix(g, 166, sunGlow * 0.55);
    b = mix(b, 122, sunGlow * 0.45);

    // Layered calm sage hills
    const hill1 = 0.66 + 0.05 * Math.sin(nx * Math.PI * 2.1 + 0.6) + 0.02 * Math.sin(nx * Math.PI * 4.5);
    const hill2 = 0.77 + 0.04 * Math.sin(nx * Math.PI * 1.9 + 2.2);
    const hill3 = 0.87 + 0.03 * Math.sin(nx * Math.PI * 2.4 + 4.1);

    if (ny > hill1) {
      r = mix(r, 143, 0.45);
      g = mix(g, 181, 0.45);
      b = mix(b, 166, 0.45);
    }
    if (ny > hill2) {
      r = mix(r, 92, 0.55);
      g = mix(g, 146, 0.55);
      b = mix(b, 128, 0.55);
    }
    if (ny > hill3) {
      r = mix(r, 59, 0.82);
      g = mix(g, 122, 0.82);
      b = mix(b, 104, 0.82);
    }

    // Gentle glowing lotus orb in center-left for balanced social card
    const dxOrb = (x - W * 0.25) / 145;
    const dyOrb = (y - H * 0.42) / 145;
    const orbDist = Math.sqrt(dxOrb * dxOrb + dyOrb * dyOrb);
    if (orbDist < 1) {
      const shade = Math.pow(1 - orbDist, 1.4);
      r = mix(r, 59, shade * 0.35);
      g = mix(g, 122, shade * 0.45);
      b = mix(b, 104, shade * 0.42);
    }

    const px = rowStart + 1 + x * 3;
    raw[px] = clamp(r);
    raw[px + 1] = clamp(g);
    raw[px + 2] = clamp(b);
  }
}

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // color type RGB
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const idat = zlib.deflateSync(raw, { level: 9 });
const png = Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, png);
console.log(`Generated ${OUT_PATH} (${W}x${H}, ${png.length} bytes)`);
