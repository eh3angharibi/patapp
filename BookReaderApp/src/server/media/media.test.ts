import { describe, expect, it } from "vitest";
import { formatBytes, formatClock } from "@/lib/media";
import { bytes, jpeg, mp3, png, u32 } from "@/test/media-fixtures";
import { parseRange } from "./range";
import { imageSize, sniff } from "./sniff";

describe("sniff", () => {
  it("recognises accepted types by their bytes", () => {
    expect(sniff(png(10, 10))).toMatchObject({ kind: "image", mime: "image/png", ext: "png" });
    expect(sniff(jpeg(10, 10))).toMatchObject({ kind: "image", ext: "jpg" });
    expect(sniff(bytes("RIFF", u32(0), "WEBPVP8 "))).toMatchObject({ mime: "image/webp" });
    expect(sniff(mp3())).toMatchObject({ kind: "audio", mime: "audio/mpeg" });
    expect(sniff(bytes([0xff, 0xfb, 0x90, 0x00], new Array(12).fill(0)))).toMatchObject({
      ext: "mp3",
    });
    expect(sniff(bytes(u32(32), "ftypM4A ", u32(0)))).toMatchObject({ mime: "audio/mp4" });
    expect(sniff(bytes("OggS", new Array(12).fill(0)))).toMatchObject({ ext: "ogg" });
  });

  it("rejects everything else, whatever the file is called", () => {
    expect(sniff(bytes("<svg xmlns='http://www.w3.org/2000/svg'>"))).toBeNull();
    expect(sniff(bytes("%PDF-1.7 aaaaaaaa"))).toBeNull();
    expect(sniff(bytes("GIF89a", new Array(10).fill(0)))).toBeNull();
    expect(sniff(bytes(u32(32), "ftypqt  ", u32(0)))).toBeNull();
    expect(sniff(bytes([0xff, 0xd8]))).toBeNull();
  });
});

describe("imageSize", () => {
  it("reads PNG, JPEG and WebP headers", () => {
    expect(imageSize(png(640, 960), "image/png")).toEqual({ width: 640, height: 960 });
    expect(imageSize(jpeg(1200, 1600), "image/jpeg")).toEqual({ width: 1200, height: 1600 });
    const vp8x = bytes(
      "RIFF",
      u32(0),
      "WEBPVP8X",
      u32(10),
      [0, 0, 0, 0],
      [0x7f, 2, 0],
      [0xff, 3, 0],
    );
    expect(imageSize(vp8x, "image/webp")).toEqual({ width: 640, height: 1024 });
  });

  it("returns null when the size is not in the bytes", () => {
    expect(imageSize(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16]), "image/jpeg")).toBeNull();
  });
});

describe("parseRange", () => {
  it("parses single ranges", () => {
    expect(parseRange("bytes=0-99", 1000)).toEqual({ start: 0, end: 99 });
    expect(parseRange("bytes=900-", 1000)).toEqual({ start: 900, end: 999 });
    expect(parseRange("bytes=-100", 1000)).toEqual({ start: 900, end: 999 });
    expect(parseRange("bytes=0-5000", 1000)).toEqual({ start: 0, end: 999 });
  });

  it("serves the whole file or refuses unsatisfiable ranges", () => {
    expect(parseRange(null, 1000)).toBeNull();
    expect(parseRange("bytes=0-1,5-9", 1000)).toBeNull();
    expect(parseRange("bytes=1000-", 1000)).toBe("invalid");
    expect(parseRange("bytes=5-1", 1000)).toBe("invalid");
    expect(parseRange("bytes=-0", 1000)).toBe("invalid");
  });
});

describe("formatting", () => {
  it("formats sizes and clocks in Persian", () => {
    expect(formatBytes(2.5 * 1024 * 1024)).toBe("۲٫۵ مگابایت");
    expect(formatBytes(850 * 1024)).toBe("۸۵۰ کیلوبایت");
    expect(formatClock(185)).toBe("۳:۰۵");
    expect(formatClock(3729)).toBe("۱:۰۲:۰۹");
  });
});
