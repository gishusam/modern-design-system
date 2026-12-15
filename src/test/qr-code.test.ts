import { describe, expect, it } from "vitest";

import { buildQrSvgPath, generateQrMatrix, generateQrSvgString } from "@/lib/qr-code";

describe("QR code generator", () => {
  it("selects appropriate QR version and encodes finder, timing, and dark modules", () => {
    const v1 = generateQrMatrix("ADM-2026-0101");
    expect(v1.version).toBe(1);
    expect(v1.size).toBe(21);

    const payload = "ELIMUOPS|DEMO|ADM-2026-0101|Form 1 North|BRD|ACTIVE";
    const qr = generateQrMatrix(payload);
    expect(qr.version).toBe(4);
    expect(qr.size).toBe(33);

    // Top-left finder corners and center
    expect(qr.modules[0]?.[0]).toBe(true);
    expect(qr.modules[0]?.[6]).toBe(true);
    expect(qr.modules[6]?.[0]).toBe(true);
    expect(qr.modules[1]?.[1]).toBe(false);
    expect(qr.modules[3]?.[3]).toBe(true);

    // Top-right and bottom-left finder centers
    expect(qr.modules[3]?.[qr.size - 4]).toBe(true);
    expect(qr.modules[qr.size - 4]?.[3]).toBe(true);

    // Fixed dark module at (size - 8, 8)
    expect(qr.modules[qr.size - 8]?.[8]).toBe(true);

    // Timing pattern alternating bits on row 6
    expect(qr.modules[6]?.[8]).toBe(true);
    expect(qr.modules[6]?.[9]).toBe(false);
    expect(qr.modules[6]?.[10]).toBe(true);
  });

  it("produces deterministic SVG path and markup", () => {
    const payload = "ELIMUOPS|DEMO|ADM-2025-0201|Form 2 North|BRD|ACTIVE";
    const first = generateQrSvgString(payload);
    const second = generateQrSvgString(payload);

    expect(first).toBe(second);
    expect(first).toContain("<svg");
    expect(first).toContain("<path d=\"M0 0h7");
    expect(buildQrSvgPath(generateQrMatrix(payload).modules).length).toBeGreaterThan(50);
  });
});
