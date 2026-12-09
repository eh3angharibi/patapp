/**
 * Gives every track without a photo a generated test image, so cards and circles can be
 * seen with pictures before real ones are uploaded in the admin panel (مسیرها → تصویر کارت).
 * The images are simple generated landscapes in the track's colour, made here; nothing is downloaded.
 *
 * Usage: npm run db:test-images   (stop the dev server first when using PGlite)
 * Refuses to run in production.
 */
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { deflateSync } from "node:zlib";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { and, eq, isNull } = await import("drizzle-orm");
const { env } = await import("../src/env");
const { openDatabase } = await import("../src/server/db/client");
const { media, tracks, users } = await import("../src/server/db/schema");

if (env.NODE_ENV === "production" && !env.LOCAL_PREVIEW) {
  console.error("seed-test-images does not run in production.");
  process.exit(1);
}

type RGB = [number, number, number];

/** Base gradient (top, bottom) and highlight colour per tone. */
const PALETTE: Record<string, { top: RGB; bottom: RGB; light: RGB }> = {
  navy: { top: [64, 96, 146], bottom: [17, 26, 43], light: [214, 178, 112] },
  teal: { top: [52, 128, 128], bottom: [12, 40, 42], light: [190, 230, 220] },
  wine: { top: [140, 62, 84], bottom: [40, 16, 24], light: [240, 190, 170] },
  olive: { top: [112, 124, 62], bottom: [30, 34, 14], light: [235, 220, 150] },
  brass: { top: [184, 140, 70], bottom: [58, 40, 14], light: [255, 236, 190] },
  slate: { top: [86, 98, 118], bottom: [24, 28, 36], light: [200, 214, 236] },
};

/** Small deterministic PRNG so a track always gets the same picture. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Renders a simple landscape "photo" in the track's colours: sky gradient, a sun
 * with soft bokeh, and three layers of hills that darken towards the front.
 */
function render(seed: string, tone: string, w = 720, h = 540): Uint8Array {
  const p = PALETTE[tone] ?? PALETTE.slate!;
  const rand = rng(seed);
  const sun = { x: w * (0.2 + rand() * 0.6), y: h * (0.22 + rand() * 0.18), r: w * 0.07 };
  const blobs = Array.from({ length: 7 }, () => ({
    x: rand() * w,
    y: rand() * h * 0.5,
    r: (0.05 + rand() * 0.12) * w,
    a: 0.08 + rand() * 0.18,
  }));
  // Hill layers: a ridge line (sum of sines) and how dark the layer is.
  const layers = [0.55, 0.68, 0.82].map((base, i) => {
    const waves = Array.from({ length: 3 }, () => ({
      f: (1 + rand() * 3) * (i + 1),
      ph: rand() * Math.PI * 2,
      a: (0.03 + rand() * 0.05) / (i * 0.4 + 1),
    }));
    return { base, waves, shade: 0.35 + i * 0.25 };
  });
  const ridge = (l: (typeof layers)[number], x: number) =>
    h * (l.base + l.waves.reduce((s, v) => s + v.a * Math.sin((x / w) * v.f * Math.PI + v.ph), 0));

  const px = new Uint8Array(w * h * 3);
  for (let x = 0; x < w; x++) {
    const ridges = layers.map((l) => ridge(l, x));
    for (let y = 0; y < h; y++) {
      const t = y / (h - 1);
      let c = [0, 1, 2].map((i) => p.top[i]! + (p.bottom[i]! - p.top[i]!) * t * 0.8);
      // sky light: sun glow and bokeh
      const ds = Math.hypot(x - sun.x, y - sun.y) / sun.r;
      let light = ds < 1 ? 0.95 : 0.55 * Math.exp(-(ds - 1) * 0.6);
      for (const b of blobs) {
        const d = Math.hypot(x - b.x, y - b.y) / b.r;
        if (d < 1.6) light += b.a * Math.exp(-d * d * 2.5);
      }
      c = c.map((v, i) => v + (p.light[i]! - v) * Math.min(light, 0.95));
      // hills, front-most last
      layers.forEach((l, i) => {
        if (y >= ridges[i]!) {
          const haze = 1 - l.shade;
          c = [0, 1, 2].map((k) => p.bottom[k]! * (1 - haze) + p.top[k]! * haze * 0.9);
          // a faint rim of light along the ridge
          const rim = Math.exp(-(y - ridges[i]!) / 3) * 0.25 * haze;
          c = c.map((v, k) => v + (p.light[k]! - v) * rim);
        }
      });
      const grain = (rand() - 0.5) * 5;
      const o = (y * w + x) * 3;
      for (let i = 0; i < 3; i++) px[o + i] = Math.max(0, Math.min(255, Math.round(c[i]! + grain)));
    }
  }
  return encodePng(px, w, h);
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Uint8Array) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  Buffer.from(data).copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
/** Minimal truecolour PNG encoder. */
function encodePng(rgb: Uint8Array, w: number, h: number): Uint8Array {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0; // filter: none
    Buffer.from(rgb.subarray(y * w * 3, (y + 1) * w * 3)).copy(raw, y * (w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8); // 8-bit, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array()),
  ]);
}

const { db, close } = openDatabase(env.DATABASE_URL);
try {
  const [admin] = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
  const todo = await db
    .select({ id: tracks.id, slug: tracks.slug, tone: tracks.tone })
    .from(tracks)
    .where(isNull(tracks.coverMediaId));
  const now = new Date();
  for (const t of todo) {
    const id = randomUUID();
    const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${id}.png`;
    const png = render(t.slug, t.tone);
    const file = path.join(path.resolve(env.STORAGE_DIR), key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, png);
    await db.insert(media).values({
      id,
      storageKey: key,
      kind: "image",
      mimeType: "image/png",
      sizeBytes: png.length,
      originalName: `test-${t.slug}.png`,
      width: 720,
      height: 540,
      uploadedBy: admin?.id ?? null,
    });
    await db
      .update(tracks)
      .set({ coverMediaId: id })
      .where(and(eq(tracks.id, t.id), isNull(tracks.coverMediaId)));
    console.log(`  ${t.slug}: test image added`);
  }
  console.log(
    todo.length ? `Added ${todo.length} test images.` : "Every track already has an image.",
  );
} finally {
  await close();
}
