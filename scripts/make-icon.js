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

function sdPointyHex(px, py, r) {
  const kx = -0.866025404;
  const ky = 0.5;
  const kz = 0.577350269;
  let ax = Math.abs(px);
  let ay = Math.abs(py);
  // Rotate 90deg -> pointy-top/bottom regular hexagon (vertical sides on left/right)
  let x = ay, y = ax;
  const dot = 2 * Math.min(kx * x + ky * y, 0);
  x -= dot * kx;
  y -= dot * ky;
  x -= Math.max(-kz * r, Math.min(kz * r, x));
  y -= r;
  return Math.hypot(x, y) * Math.sign(y);
}

function sdTri(px, py, ax, ay, bx, by, cx, cy) {
  const e0x = bx - ax, e0y = by - ay, v0x = px - ax, v0y = py - ay;
  const e1x = cx - bx, e1y = cy - by, v1x = px - bx, v1y = py - by;
  const e2x = ax - cx, e2y = ay - cy, v2x = px - cx, v2y = py - cy;
  const pq0x = v0x - e0x * Math.max(0, Math.min(1, (v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y)));
  const pq0y = v0y - e0y * Math.max(0, Math.min(1, (v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y)));
  const pq1x = v1x - e1x * Math.max(0, Math.min(1, (v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y)));
  const pq1y = v1y - e1y * Math.max(0, Math.min(1, (v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y)));
  const pq2x = v2x - e2x * Math.max(0, Math.min(1, (v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y)));
  const pq2y = v2y - e2y * Math.max(0, Math.min(1, (v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y)));
  const s = Math.sign(e0x * e2y - e0y * e2x);
  const d0x = pq0x * pq0x + pq0y * pq0y, d0y = s * (v0x * e0y - v0y * e0x);
  const d1x = pq1x * pq1x + pq1y * pq1y, d1y = s * (v1x * e1y - v1y * e1x);
  const d2x = pq2x * pq2x + pq2y * pq2y, d2y = s * (v2x * e2y - v2y * e2x);
  const mx = Math.min(d0x, d1x, d2x);
  const my = Math.min(d0y, d1y, d2y);
  return -Math.sqrt(mx) * Math.sign(my);
}

function sdRoundedParallelogram(dx, dy, size) {
  const u = dx + size * 0.135;
  const v = (dy - 0.56 * dx) - size * 0.005;
  const hw = size * 0.102;
  const hh = size * 0.088;
  const cr = size * 0.024;
  const qx = Math.abs(u) - (hw - cr);
  const qy = Math.abs(v) - (hh - cr);
  const body = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - cr;

  // Connected sharp downward tail fused seamlessly into the lower-right vertex of the cutout
  const tail = sdTri(
    dx, dy,
    -size * 0.085, size * 0.015,
    -size * 0.033, size * 0.005,
    -size * 0.033, size * 0.142
  );
  return Math.min(body, tail);
}

function renderDailoIconRgba(size) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const rad = size * 0.23;
  const margin = size * 0.035;
  const boxHalf = half - margin;
  const hexR = size * 0.255;
  const hexRound = size * 0.068;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dx = px - half;
      const dy = py - half;

      // Signed distance to rounded squircle card background
      const qx = Math.abs(dx) - (boxHalf - rad);
      const qy = Math.abs(dy) - (boxHalf - rad);
      const sdf = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
      const bgAlpha = Math.max(0, Math.min(1, 0.5 - sdf));
      if (bgAlpha <= 0) continue;

      // Rich matte obsidian dark squircle (#111215 -> #18191D)
      const tGrad = y / size;
      blendPixel(buf, size, x, y, Math.round(16 + 7 * tGrad), Math.round(17 + 7 * tGrad), Math.round(20 + 8 * tGrad), bgAlpha);

      // Hairline bevel border
      const borderA = Math.max(0, Math.min(1, 1 - Math.abs(sdf + 0.65))) * 0.22 * bgAlpha;
      if (borderA > 0) blendPixel(buf, size, x, y, 255, 255, 255, borderA);

      // Isometric rounded cube hexagon mark + left-facet dark cutout
      const dHex = sdPointyHex(dx, dy, hexR) - hexRound;
      const hexA = Math.max(0, Math.min(1, 0.5 - dHex));
      if (hexA > 0) {
        const nx = Math.max(-1, Math.min(1, dx / (hexR + hexRound)));
        const ny = Math.max(-1, Math.min(1, dy / (hexR + hexRound)));
        // Pearlescent pastel isometric lighting: cream top-left -> ice blue top-right -> warm blush bottom
        const rCol = Math.round(Math.max(0, Math.min(255, 245 - nx * 28 + ny * 10)));
        const gCol = Math.round(Math.max(0, Math.min(255, 236 - nx * 4 - ny * 8)));
        const bCol = Math.round(Math.max(0, Math.min(255, 248 + nx * 12 - ny * 6)));

        const dCut = sdRoundedParallelogram(dx, dy, size);
        const cutMask = Math.max(0, Math.min(1, 0.5 + dCut)); // 0 inside cutout, 1 on cube face
        const finalA = hexA * cutMask * bgAlpha;
        if (finalA > 0) blendPixel(buf, size, x, y, rCol, gCol, bCol, finalA);
      }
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

const icoBuf = buildIco(pngs);
fs.writeFileSync(path.join(ROOT, "build", "icon.ico"), icoBuf);
fs.writeFileSync(path.join(ROOT, "renderer", "assets", "icon.ico"), icoBuf);
fs.writeFileSync(path.join(ROOT, "build", "icon.png"), pngs[pngs.length - 1].data);
fs.writeFileSync(path.join(ROOT, "renderer", "assets", "icon.png"), pngs[pngs.length - 1].data);
console.log("Generated build/icon.ico, renderer/assets/icon.ico, build/icon.png, and renderer/assets/icon.png");
