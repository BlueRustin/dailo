/* Pure Node PNG + multi-resolution Windows ICO icon generator matching Dailo's focus ring mark. */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = (c >>> 8) ^ table[(c ^ buf[i]) & 0xFF];
  return (c ^ -1) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function blendPixel(buf, size, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= size || y >= size || a <= 0) return;
  const idx = (y * size + x) * 4;
  const alpha = Math.min(1, Math.max(0, a));
  const inv = 1 - alpha;
  buf[idx] = Math.round(r * alpha + buf[idx] * inv);
  buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * inv);
  buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * inv);
  buf[idx + 3] = Math.round(Math.min(255, Math.max(buf[idx + 3], alpha * 255)));
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * vx + (py - y1) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

function renderDailoIconRgba(size) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const rad = size * 0.22;
  const margin = size * 0.04;
  const boxHalf = half - margin;
  const ringR = size * 0.285;
  const strokeW = Math.max(1.3, size * 0.068);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Signed distance to rounded rect background
      const qx = Math.abs(px - half) - (boxHalf - rad);
      const qy = Math.abs(py - half) - (boxHalf - rad);
      const sdf = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
      const bgAlpha = Math.max(0, Math.min(1, 0.5 - sdf));
      if (bgAlpha <= 0) continue;

      // Subtle dark obsidian card surface (#111319 -> #191d26 vertical gradient)
      const tGrad = y / size;
      const baseR = Math.round(18 + 6 * tGrad);
      const baseG = Math.round(20 + 6 * tGrad);
      const baseB = Math.round(26 + 8 * tGrad);
      blendPixel(buf, size, x, y, baseR, baseG, baseB, bgAlpha);

      // Hairline border inside rounded square
      const borderA = Math.max(0, Math.min(1, 1 - Math.abs(sdf + 0.6))) * 0.28 * bgAlpha;
      if (borderA > 0) blendPixel(buf, size, x, y, 255, 255, 255, borderA);

      // Clock ring + active focus arc (matching rail .logo SVG mark)
      const dx = px - half;
      const dy = py - half;
      const dCircle = Math.abs(Math.hypot(dx, dy) - ringR);
      const ringA = Math.max(0, Math.min(1, strokeW * 0.5 + 0.5 - dCircle));
      if (ringA > 0) {
        const angle = Math.atan2(dy, dx); // -PI/2 is 12 o'clock, 0 is 3 o'clock
        const isActiveArc = angle >= -Math.PI / 2 && angle <= 0.08;
        if (isActiveArc) {
          blendPixel(buf, size, x, y, 96, 165, 250, ringA); // #60A5FA crisp accent arc
        } else {
          blendPixel(buf, size, x, y, 226, 232, 240, ringA * 0.34);
        }
      }

      // Clock hands: center -> 12 o'clock and center -> ~4:30
      const dHand1 = distToSegment(px, py, half, half, half, half - size * 0.145);
      const dHand2 = distToSegment(px, py, half, half, half + size * 0.10, half + size * 0.065);
      const handA = Math.max(
        Math.max(0, Math.min(1, strokeW * 0.44 + 0.45 - dHand1)),
        Math.max(0, Math.min(1, strokeW * 0.44 + 0.45 - dHand2))
      );
      if (handA > 0) blendPixel(buf, size, x, y, 244, 246, 250, handA);
    }
  }
  return buf;
}

function encodePng(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

function buildIco(pngBuffersBySize) {
  const entries = pngBuffersBySize.map(({ size, data }) => ({ size, data }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: ICO
  header.writeUInt16LE(entries.length, 4);

  let offset = 6 + entries.length * 16;
  const dirEntries = entries.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e[0] = size >= 256 ? 0 : size;
    e[1] = size >= 256 ? 0 : size;
    e[2] = 0;
    e[3] = 0;
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });

  return Buffer.concat([header, ...dirEntries, ...entries.map(e => e.data)]);
}

const sizes = [16, 32, 48, 256];
const pngs = sizes.map(size => ({ size, data: encodePng(size, renderDailoIconRgba(size)) }));

fs.mkdirSync(path.join(ROOT, "build"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "renderer", "assets"), { recursive: true });

fs.writeFileSync(path.join(ROOT, "build", "icon.ico"), buildIco(pngs));
fs.writeFileSync(path.join(ROOT, "build", "icon.png"), pngs[pngs.length - 1].data);
fs.writeFileSync(path.join(ROOT, "renderer", "assets", "icon.png"), pngs[pngs.length - 1].data);
console.log("Generated build/icon.ico, build/icon.png, and renderer/assets/icon.png");
