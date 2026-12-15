/**
 * Pure TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level M, Versions 1-8).
 * Produces deterministic, standards-compliant QR matrices and SVG markup with zero external deps.
 */

interface VersionSpec {
  version: number;
  size: number;
  maxBytes: number;
  totalCodewords: number;
  eccPerBlock: number;
  blocks: readonly number[]; // data codewords per block
  alignmentCoords: readonly number[];
}

// ISO/IEC 18004 Table 7 & Table 9 for Error Correction Level M
const VERSION_SPECS: readonly VersionSpec[] = [
  {
    version: 1,
    size: 21,
    maxBytes: 14,
    totalCodewords: 26,
    eccPerBlock: 10,
    blocks: [16],
    alignmentCoords: [],
  },
  {
    version: 2,
    size: 25,
    maxBytes: 26,
    totalCodewords: 44,
    eccPerBlock: 16,
    blocks: [28],
    alignmentCoords: [6, 18],
  },
  {
    version: 3,
    size: 29,
    maxBytes: 42,
    totalCodewords: 70,
    eccPerBlock: 26,
    blocks: [44],
    alignmentCoords: [6, 22],
  },
  {
    version: 4,
    size: 33,
    maxBytes: 62,
    totalCodewords: 100,
    eccPerBlock: 18,
    blocks: [32, 32],
    alignmentCoords: [6, 26],
  },
  {
    version: 5,
    size: 37,
    maxBytes: 84,
    totalCodewords: 134,
    eccPerBlock: 24,
    blocks: [43, 43],
    alignmentCoords: [6, 30],
  },
  {
    version: 6,
    size: 41,
    maxBytes: 106,
    totalCodewords: 172,
    eccPerBlock: 16,
    blocks: [27, 27, 27, 27],
    alignmentCoords: [6, 34],
  },
  {
    version: 7,
    size: 45,
    maxBytes: 122,
    totalCodewords: 196,
    eccPerBlock: 18,
    blocks: [31, 31, 31, 31],
    alignmentCoords: [6, 22, 38],
  },
  {
    version: 8,
    size: 49,
    maxBytes: 152,
    totalCodewords: 242,
    eccPerBlock: 22,
    blocks: [38, 38, 39, 39],
    alignmentCoords: [6, 24, 42],
  },
];

// GF(256) with primitive polynomial 0x11d (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  const logA = GF_LOG[a] ?? 0;
  const logB = GF_LOG[b] ?? 0;
  return GF_EXP[logA + logB] ?? 0;
}

function buildGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i] ?? 1;
    for (let j = 0; j < poly.length; j++) {
      const coeff = poly[j] ?? 0;
      next[j] = (next[j] ?? 0) ^ coeff;
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(coeff, factor);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data: number[], eccCount: number): number[] {
  const gen = buildGeneratorPoly(eccCount);
  const buffer = new Array<number>(data.length + eccCount).fill(0);
  for (let i = 0; i < data.length; i++) {
    buffer[i] = data[i] ?? 0;
  }

  for (let i = 0; i < data.length; i++) {
    const lead = buffer[i] ?? 0;
    if (lead === 0) continue;
    for (let j = 0; j < gen.length; j++) {
      buffer[i + j] = (buffer[i + j] ?? 0) ^ gfMul(gen[j] ?? 0, lead);
    }
  }

  return buffer.slice(data.length);
}

function encodeDataBits(bytes: Uint8Array, spec: VersionSpec): number[] {
  const totalDataCodewords = spec.blocks.reduce((sum, count) => sum + count, 0);
  const totalDataBits = totalDataCodewords * 8;
  const bits: number[] = [];

  const pushBits = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) {
      bits.push((value >> i) & 1);
    }
  };

  // Mode indicator: Byte mode = 0100
  pushBits(0b0100, 4);
  // Character count indicator (8 bits for versions 1-9)
  pushBits(bytes.length, 8);

  for (const byte of bytes) {
    pushBits(byte, 8);
  }

  // Terminator (up to 4 zero bits)
  const remaining = totalDataBits - bits.length;
  const terminatorLen = Math.min(4, Math.max(0, remaining));
  pushBits(0, terminatorLen);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  // Pad codewords alternating 0xEC and 0x11
  let padIndex = 0;
  while (bits.length < totalDataBits) {
    pushBits(padIndex % 2 === 0 ? 0xec : 0x11, 8);
    padIndex++;
  }

  // Convert to codewords
  const dataCodewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      val = (val << 1) | (bits[i + b] ?? 0);
    }
    dataCodewords.push(val);
  }

  // Split into blocks and compute ECC
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let offset = 0;
  for (const blockLen of spec.blocks) {
    const block = dataCodewords.slice(offset, offset + blockLen);
    offset += blockLen;
    dataBlocks.push(block);
    eccBlocks.push(computeReedSolomon(block, spec.eccPerBlock));
  }

  // Interleave data codewords
  const interleaved: number[] = [];
  const maxDataLen = Math.max(...spec.blocks);
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      const val = block[i];
      if (val !== undefined) {
        interleaved.push(val);
      }
    }
  }

  // Interleave ECC codewords
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (const ecc of eccBlocks) {
      const val = ecc[i];
      if (val !== undefined) {
        interleaved.push(val);
      }
    }
  }

  // Convert interleaved codewords to bit stream
  const stream: number[] = [];
  for (const cw of interleaved) {
    for (let b = 7; b >= 0; b--) {
      stream.push((cw >> b) & 1);
    }
  }

  return stream;
}

function computeFormatInfo(mask: number): number {
  // ECC Level M = 00 (2 bits), mask = 3 bits
  const data = (0b00 << 3) | (mask & 0b111);
  let rem = data << 10;
  const poly = 0x537;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionInfo(version: number): number {
  let rem = version << 12;
  const poly = 0x1f25;
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 12);
    }
  }
  return (version << 12) | rem;
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function createMatrix(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

function placeFunctionPatterns(spec: VersionSpec): {
  modules: boolean[][];
  reserved: boolean[][];
} {
  const { size, version, alignmentCoords } = spec;
  const modules = createMatrix(size);
  const reserved = createMatrix(size);

  const setModule = (r: number, c: number, dark: boolean) => {
    const row = modules[r];
    const resRow = reserved[r];
    if (row && resRow && c >= 0 && c < size) {
      row[c] = dark;
      resRow[c] = true;
    }
  };

  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };

  // Three finder patterns + separators
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setModule(6, i, dark);
    setModule(i, 6, dark);
  }

  // Alignment patterns
  for (const rCenter of alignmentCoords) {
    for (const cCenter of alignmentCoords) {
      const overlapsTopLeft = rCenter <= 8 && cCenter <= 8;
      const overlapsTopRight = rCenter <= 8 && cCenter >= size - 8;
      const overlapsBottomLeft = rCenter >= size - 8 && cCenter <= 8;
      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setModule(rCenter + dr, cCenter + dc, dark);
        }
      }
    }
  }

  // Reserve format info areas and fixed dark module
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setModule(8, i, false);
      setModule(i, 8, false);
    }
  }
  for (let i = size - 8; i < size; i++) {
    setModule(8, i, false);
  }
  for (let i = size - 7; i < size; i++) {
    setModule(i, 8, false);
  }
  setModule(size - 8, 8, true);

  // Reserve and populate version information for version >= 7
  if (version >= 7) {
    const vInfo = computeVersionInfo(version);
    for (let i = 0; i < 18; i++) {
      const bit = ((vInfo >> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setModule(a, b, bit);
      setModule(b, a, bit);
    }
  }

  return { modules, reserved };
}

function writeFormatInfo(modules: boolean[][], size: number, mask: number): void {
  const format = computeFormatInfo(mask);
  const set = (r: number, c: number, bitIndex: number) => {
    const row = modules[r];
    if (row) {
      row[c] = ((format >> bitIndex) & 1) === 1;
    }
  };

  for (let i = 0; i <= 5; i++) {
    set(8, i, 14 - i);
    set(i, 8, i);
  }
  set(8, 7, 8);
  set(8, 8, 7);
  set(7, 8, 6);

  for (let i = 0; i < 7; i++) {
    set(size - 1 - i, 8, 14 - i);
  }
  for (let i = 0; i < 8; i++) {
    set(8, size - 8 + i, 7 - i);
  }
}

function placeDataAndMask(
  baseModules: boolean[][],
  reserved: boolean[][],
  bitStream: number[],
  size: number,
  mask: number,
): boolean[][] {
  const modules = baseModules.map((row) => [...row]);
  let bitIdx = 0;
  let dir = -1;
  let col = size - 1;

  while (col > 0) {
    if (col === 6) col--;
    let row = dir === -1 ? size - 1 : 0;
    while (row >= 0 && row < size) {
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        const isReserved = reserved[row]?.[c] ?? true;
        if (!isReserved) {
          const dataBit = (bitStream[bitIdx] ?? 0) === 1;
          bitIdx++;
          const masked = maskCondition(mask, row, c) ? !dataBit : dataBit;
          const targetRow = modules[row];
          if (targetRow) {
            targetRow[c] = masked;
          }
        }
      }
      row += dir;
    }
    dir *= -1;
    col -= 2;
  }

  writeFormatInfo(modules, size, mask);
  return modules;
}

function evaluatePenalty(modules: boolean[][], size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive same-colored modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = modules[r]?.[0] ?? false;
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      const val = modules[r]?.[c] ?? false;
      if (val === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[0]?.[c] ?? false;
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      const val = modules[r]?.[c] ?? false;
      if (val === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 same-colored blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r]?.[c] ?? false;
      if (
        (modules[r]?.[c + 1] ?? false) === v &&
        (modules[r + 1]?.[c] ?? false) === v &&
        (modules[r + 1]?.[c + 1] ?? false) === v
      ) {
        penalty += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 finder-like pattern with 4 light modules on either side
  const matchesPattern = (line: boolean[], idx: number): boolean => {
    const p1 =
      (line[idx] ?? false) &&
      !(line[idx + 1] ?? false) &&
      (line[idx + 2] ?? false) &&
      (line[idx + 3] ?? false) &&
      (line[idx + 4] ?? false) &&
      !(line[idx + 5] ?? false) &&
      (line[idx + 6] ?? false);
    if (!p1) return false;
    const leftLight =
      idx >= 4 &&
      !(line[idx - 1] ?? false) &&
      !(line[idx - 2] ?? false) &&
      !(line[idx - 3] ?? false) &&
      !(line[idx - 4] ?? false);
    const rightLight =
      idx + 10 < line.length &&
      !(line[idx + 7] ?? false) &&
      !(line[idx + 8] ?? false) &&
      !(line[idx + 9] ?? false) &&
      !(line[idx + 10] ?? false);
    return leftLight || rightLight;
  };

  for (let r = 0; r < size; r++) {
    const row = modules[r] ?? [];
    for (let c = 0; c <= size - 7; c++) {
      if (matchesPattern(row, c)) penalty += 40;
    }
  }

  for (let c = 0; c < size; c++) {
    const col: boolean[] = [];
    for (let r = 0; r < size; r++) {
      col.push(modules[r]?.[c] ?? false);
    }
    for (let r = 0; r <= size - 7; r++) {
      if (matchesPattern(col, r)) penalty += 40;
    }
  }

  // N4: Balance of dark modules
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r]?.[c]) darkCount++;
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const prev5 = Math.floor(percent / 5) * 5;
  const next5 = Math.ceil(percent / 5) * 5;
  penalty += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

  return penalty;
}

export interface QrMatrixResult {
  version: number;
  size: number;
  mask: number;
  modules: boolean[][];
}

export function generateQrMatrix(payload: string): QrMatrixResult {
  const bytes = new TextEncoder().encode(payload);
  const spec = VERSION_SPECS.find((candidate) => bytes.length <= candidate.maxBytes);
  if (!spec) {
    throw new Error(`QR payload exceeds supported length (${bytes.length} > 152 bytes).`);
  }

  const bitStream = encodeDataBits(bytes, spec);
  const { modules: baseModules, reserved } = placeFunctionPatterns(spec);

  let bestMask = 0;
  let bestPenalty = Number.POSITIVE_INFINITY;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = placeDataAndMask(baseModules, reserved, bitStream, spec.size, mask);
    const penalty = evaluatePenalty(candidate, spec.size);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  return {
    version: spec.version,
    size: spec.size,
    mask: bestMask,
    modules: bestModules,
  };
}

export function buildQrSvgPath(modules: boolean[][]): string {
  const parts: string[] = [];
  for (let r = 0; r < modules.length; r++) {
    const row = modules[r];
    if (!row) continue;
    let c = 0;
    while (c < row.length) {
      if (row[c]) {
        const start = c;
        while (c < row.length && row[c]) {
          c++;
        }
        parts.push(`M${start} ${r}h${c - start}v1h-${c - start}z`);
      } else {
        c++;
      }
    }
  }
  return parts.join("");
}

export function generateQrSvgString(
  payload: string,
  options: { quietZone?: number; darkColor?: string; lightColor?: string } = {},
): string {
  const quietZone = options.quietZone ?? 3;
  const darkColor = options.darkColor ?? "#182635";
  const lightColor = options.lightColor ?? "#FFFFFF";
  const { size, modules } = generateQrMatrix(payload);
  const viewSize = size + quietZone * 2;
  const path = buildQrSvgPath(modules);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" shape-rendering="crispEdges">`,
    `<rect width="${viewSize}" height="${viewSize}" fill="${lightColor}" />`,
    `<path d="${path}" transform="translate(${quietZone},${quietZone})" fill="${darkColor}" />`,
    `</svg>`,
  ].join("");
}
