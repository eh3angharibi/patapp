import type { MediaKind } from "@/lib/media";

/** A file type recognised from its first bytes; the browser's claimed type is never trusted. */
export type Sniffed = { kind: MediaKind; mime: string; ext: string };

const ascii = (b: Uint8Array, at: number, len: number) =>
  String.fromCharCode(...b.subarray(at, at + len));

const M4A_BRANDS = new Set(["M4A ", "M4B ", "mp42", "isom", "mp41"]);

/** Needs at least the first 12 bytes. Null means "not a type we accept". */
export function sniff(b: Uint8Array): Sniffed | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    return { kind: "image", mime: "image/jpeg", ext: "jpg" };
  }
  if (ascii(b, 0, 8) === "\x89PNG\r\n\x1a\n") {
    return { kind: "image", mime: "image/png", ext: "png" };
  }
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
    return { kind: "image", mime: "image/webp", ext: "webp" };
  }
  const mpegSync = b[0] === 0xff && (b[1]! & 0xe0) === 0xe0 && (b[1]! & 0x06) !== 0;
  if (ascii(b, 0, 3) === "ID3" || mpegSync) {
    return { kind: "audio", mime: "audio/mpeg", ext: "mp3" };
  }
  if (ascii(b, 4, 4) === "ftyp" && M4A_BRANDS.has(ascii(b, 8, 4))) {
    return { kind: "audio", mime: "audio/mp4", ext: "m4a" };
  }
  if (ascii(b, 0, 4) === "OggS") return { kind: "audio", mime: "audio/ogg", ext: "ogg" };
  return null;
}

const u16be = (b: Uint8Array, i: number) => (b[i]! << 8) | b[i + 1]!;
const u32be = (b: Uint8Array, i: number) =>
  ((b[i]! << 24) >>> 0) + (b[i + 1]! << 16) + (b[i + 2]! << 8) + b[i + 3]!;

/** Pixel size from the file header, or null when it is not in the bytes given. */
export function imageSize(b: Uint8Array, mime: string): { width: number; height: number } | null {
  if (mime === "image/png" && b.length >= 24) {
    return { width: u32be(b, 16), height: u32be(b, 20) };
  }
  if (mime === "image/webp" && b.length >= 30) {
    const chunk = ascii(b, 12, 4);
    if (chunk === "VP8 ") {
      return {
        width: (b[26]! | (b[27]! << 8)) & 0x3fff,
        height: (b[28]! | (b[29]! << 8)) & 0x3fff,
      };
    }
    if (chunk === "VP8L") {
      return {
        width: 1 + (((b[22]! & 0x3f) << 8) | b[21]!),
        height: 1 + (((b[24]! & 0x0f) << 10) | (b[23]! << 2) | ((b[22]! & 0xc0) >> 6)),
      };
    }
    if (chunk === "VP8X") {
      return {
        width: 1 + (b[24]! | (b[25]! << 8) | (b[26]! << 16)),
        height: 1 + (b[27]! | (b[28]! << 8) | (b[29]! << 16)),
      };
    }
    return null;
  }
  if (mime === "image/jpeg") {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = b[i + 1]!;
      if (marker === 0xff) {
        i++;
        continue;
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const isSof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isSof) return { width: u16be(b, i + 7), height: u16be(b, i + 5) };
      i += 2 + u16be(b, i + 2);
    }
  }
  return null;
}
