/**
 * Gives every track without a photo a generated test image, so cards and circles can be
 * seen with pictures before real ones are uploaded in the admin panel (مسیرها → تصویر کارت).
 * The images are simple generated landscapes in the track's colour, made here; nothing is downloaded.
 *
 * Usage: npm run db:test-images   (stop the dev server first when using PGlite)
 * Refuses to run in production (the deployed app adds them once by itself: scripts/migrate-deploy.ts).
 */
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { env } = await import("../src/env");
const { openDatabase } = await import("../src/server/db/client");
const { addTrackTestImages } = await import("../src/server/seed/test-images");

if (env.NODE_ENV === "production" && !env.LOCAL_PREVIEW) {
  console.error("seed-test-images does not run in production.");
  process.exit(1);
}

const { db, close } = openDatabase(env.DATABASE_URL);
try {
  const added = await addTrackTestImages(db, env.STORAGE_DIR);
  console.log(added ? `Added ${added} test images.` : "Every track already has an image.");
} finally {
  await close();
}
