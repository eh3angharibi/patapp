/** Tiny file headers for media tests: enough bytes to be recognised, not real images. */
export const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(
    parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)),
  );
export const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

export const png = (w: number, h: number) =>
  bytes("\x89PNG\r\n\x1a\n", u32(13), "IHDR", u32(w), u32(h), [8, 2, 0, 0, 0]);

export const jpeg = (w: number, h: number) =>
  bytes(
    [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10],
    "JFIF\0",
    [1, 1, 0, 0, 1, 0, 1, 0, 0],
    [0xff, 0xc0, 0x00, 0x11, 0x08, h >> 8, h & 255, w >> 8, w & 255, 3],
    new Array(20).fill(0),
  );

export const mp3 = (extra = 32) => bytes("ID3", [4, 0, 0, 0, 0, 0, 0], new Array(extra).fill(0));

/** Yields `data` in chunks, like a request body. */
export async function* chunked(data: Uint8Array, size = 7) {
  for (let i = 0; i < data.length; i += size) yield data.subarray(i, i + size);
}
