/**
 * Zero-dependency ISO/IEC 18004 QR Code SVG data-URI generator (Byte mode, ECC Level L).
 * Renders crisp dark/light SVG modules offline without external QR API requests.
 */

const CAPACITY_L = [0, 17, 32, 53, 78, 106, 134, 154, 192, 230, 271];
const EC_CODEWORDS_L = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18];
const NUM_BLOCKS_L = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4];
const ALIGNMENT_POSITIONS: Record<number, number[]> = {
  2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
  7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50],
};

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGenerator(ecLen);
  const res = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.copyWithin(0, 1);
    res[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) res[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return res;
}

function encodeBytesToCodewords(bytes: Uint8Array, version: number): Uint8Array {
  const totalData = (((17 + version * 4) ** 2 - 192 - (version >= 7 ? 36 : 0)
    - (ALIGNMENT_POSITIONS[version] ? (ALIGNMENT_POSITIONS[version].length ** 2 - 3) * 25 - (ALIGNMENT_POSITIONS[version].length - 2) * 10 : 0)
    - ((17 + version * 4 - 16) * 2 + 1)
    - 31) >> 3) + 1; // exact count via capacity lookup below
  void totalData;
  const totalCw = getTotalDataCodewords(version);
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  const rem = totalCw * 8 - bits.length;
  for (let i = 0; i < Math.min(4, rem); i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const out = new Uint8Array(totalCw);
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    out[i >> 3] = v;
  }
  const pads = [0xec, 0x11];
  for (let i = bits.length >> 3, p = 0; i < totalCw; i++, p ^= 1) out[i] = pads[p];
  return out;
}

function getTotalDataCodewords(version: number): number {
  const totalModules = (17 + version * 4) ** 2;
  let functionModules = 192 + 31 + ((17 + version * 4 - 16) * 2); // finders+sep + format+dark + timing (timing doesn't double count alignment below)
  const align = ALIGNMENT_POSITIONS[version];
  if (align) {
    const n = align.length;
    functionModules += (n * n - 3) * 25 - (n - 2) * 2 * 5;
  }
  if (version >= 7) functionModules += 36;
  const rawTotalCodewords = Math.floor((totalModules - functionModules) / 8);
  return rawTotalCodewords - EC_CODEWORDS_L[version] * NUM_BLOCKS_L[version];
}

function interleaveCodewords(data: Uint8Array, version: number): Uint8Array {
  const blocks = NUM_BLOCKS_L[version];
  const ecPerBlock = EC_CODEWORDS_L[version];
  const shortLen = Math.floor(data.length / blocks);
  const numLong = data.length % blocks;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < blocks; i++) {
    const len = shortLen + (i >= blocks - numLong ? 1 : 0);
    const slice = data.subarray(offset, offset + len);
    offset += len;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, ecPerBlock));
  }
  const result = new Uint8Array(data.length + ecPerBlock * blocks);
  let pos = 0;
  const maxDataLen = shortLen + (numLong > 0 ? 1 : 0);
  for (let c = 0; c < maxDataLen; c++) {
    for (let b = 0; b < blocks; b++) {
      if (c < dataBlocks[b].length) result[pos++] = dataBlocks[b][c];
    }
  }
  for (let c = 0; c < ecPerBlock; c++) {
    for (let b = 0; b < blocks; b++) result[pos++] = ecBlocks[b][c];
  }
  return result;
}

function buildMatrix(version: number, codewords: Uint8Array): number[][] {
  const size = 17 + version * 4;
  const grid = Array.from({ length: size }, () => Array<number>(size).fill(-1));
  const isFunc = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setFunc = (r: number, c: number, val: number) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = val;
      isFunc[r][c] = true;
    }
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
          && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(r, c, on ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  const align = ALIGNMENT_POSITIONS[version];
  if (align) {
    for (const r0 of align) {
      for (const c0 of align) {
        if (isFunc[r0][c0]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFunc(r0 + dr, c0 + dc, on ? 1 : 0);
          }
        }
      }
    }
  }

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0 ? 1 : 0);
    setFunc(i, 6, i % 2 === 0 ? 1 : 0);
  }
  setFunc(size - 8, 8, 1);

  for (let i = 0; i <= 8; i++) {
    if (!isFunc[8][i]) setFunc(8, i, 0);
    if (!isFunc[i][8]) setFunc(i, 8, 0);
  }
  for (let i = size - 8; i < size; i++) {
    if (!isFunc[8][i]) setFunc(8, i, 0);
  }
  for (let i = size - 7; i < size; i++) {
    if (!isFunc[i][8]) setFunc(i, 8, 0);
  }

  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ (((rem >> 11) & 1) * 0x1f25);
    const vBits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunc[y][x]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          grid[y][x] = bit;
        }
      }
    }
  }

  const maskFns = [
    (r: number, c: number) => (r + c) % 2 === 0,
    (r: number) => r % 2 === 0,
    (_r: number, c: number) => c % 3 === 0,
    (r: number, c: number) => (r + c) % 3 === 0,
    (r: number, c: number) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r: number, c: number) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r: number, c: number) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r: number, c: number) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  let bestScore = Number.POSITIVE_INFINITY;
  let bestGrid = grid;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = grid.map(row => row.slice());
    const fn = maskFns[mask];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) candidate[r][c] ^= 1;
      }
    }
    const formatData = (0b01 << 3) | mask; // ECC L = 01
    let rem = formatData;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    const fmt = ((formatData << 10) | rem) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      // Vertical copy (bit 0 at top row 0 col 8 -> bit 14 at bottom-left col 8)
      if (i < 6) candidate[i][8] = bit;
      else if (i < 8) candidate[i + 1][8] = bit;
      else candidate[size - 15 + i][8] = bit;
      // Horizontal copy (bit 0 at right row 8 -> bit 14 at left row 8)
      if (i < 8) candidate[8][size - 1 - i] = bit;
      else if (i < 9) candidate[8][15 - i] = bit;
      else candidate[8][14 - i] = bit;
    }

    let penalty = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (candidate[r][c] === candidate[r][c - 1]) {
          run++;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty++;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (candidate[r][c] === candidate[r - 1][c]) {
          run++;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty++;
        } else run = 1;
      }
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = candidate[r][c];
        if (v === candidate[r][c + 1] && v === candidate[r + 1][c] && v === candidate[r + 1][c + 1]) penalty += 3;
      }
    }
    if (penalty < bestScore) {
      bestScore = penalty;
      bestGrid = candidate;
    }
  }
  return bestGrid;
}

const qrCache = new Map<string, string>();

export function generateQrSvgDataUrl(value: string): string {
  const fallback = typeof window === 'undefined' ? 'Lovea' : window.location.origin;
  const input = (value || fallback).trim();
  const cached = qrCache.get(input);
  if (cached) return cached;

  const rawBytes = new TextEncoder().encode(input);
  const bytes = rawBytes.length > CAPACITY_L[10] ? rawBytes.subarray(0, CAPACITY_L[10]) : rawBytes;
  let version = 1;
  while (version < 10 && bytes.length > CAPACITY_L[version]) version++;

  const data = encodeBytesToCodewords(bytes, version);
  const codewords = interleaveCodewords(data, version);
  const matrix = buildMatrix(version, codewords);

  const quiet = 4;
  const dim = matrix.length + quiet * 2;
  let pathD = '';
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c] === 1) pathD += `M${c + quiet},${r + quiet}h1v1h-1z`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#fff"/><path d="${pathD}" fill="#111827"/></svg>`;
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  if (qrCache.size > 200) qrCache.clear();
  qrCache.set(input, uri);
  return uri;
}
