/**
 * Runs the real production build on this machine, with its own PGlite database and uploads
 * folder (separate from `npm run dev`), console SMS and a generated session secret.
 *
 *   npm run preview              -> build, migrate, seed (first run only), serve on :3100
 *   npm run preview -- --no-build -> serve the last build again
 *
 * Login codes are printed in this terminal. Not for a real server: see README, "استقرار".
 */
import { spawnSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

const PORT = process.env.PREVIEW_PORT ?? "3100";

// A preview that is still running holds the port, the build folder and the database:
// stop early with a clear message instead of a locked-file error halfway through.
const portFree = await new Promise<boolean>((resolve) => {
  const probe = createServer()
    .once("error", () => resolve(false))
    .once("listening", () => probe.close(() => resolve(true)))
    .listen(Number(PORT), "localhost");
});
if (!portFree) {
  console.error(
    [
      "",
      `پورت ${PORT} در حال استفاده است؛ احتمالاً نسخه قبلی preview هنوز اجراست.`,
      "آن را در ترمینال خودش با Ctrl+C ببندید و دوباره اجرا کنید.",
      "",
    ].join("\n"),
  );
  process.exit(1);
}
// Absolute: the standalone server.js changes its working directory to .next/standalone.
const DATA = path.resolve(".data");
const DB_DIR = path.join(DATA, "preview-db");
const SECRET_FILE = path.join(DATA, "preview-secret");

mkdirSync(DATA, { recursive: true });
if (!existsSync(SECRET_FILE)) writeFileSync(SECRET_FILE, randomBytes(32).toString("base64"));

const base = {
  ...process.env,
  LOCAL_PREVIEW: "1",
  APP_URL: `http://localhost:${PORT}`,
  STORAGE_DIR: path.join(DATA, "preview-uploads"),
  BETTER_AUTH_SECRET: readFileSync(SECRET_FILE, "utf8").trim(),
};
const runtime: NodeJS.ProcessEnv = {
  ...base,
  NODE_ENV: "production",
  DATABASE_URL: `pglite:${DB_DIR}`,
};

function run(script: string, env: NodeJS.ProcessEnv) {
  const r = spawnSync(`npm run ${script}`, { stdio: "inherit", env, shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

if (!process.argv.includes("--no-build")) {
  // Build workers must not share the on-disk PGlite: they would open it all at once.
  run("build", { ...base, DATABASE_URL: "pglite:memory" });
  cpSync("public", ".next/standalone/public", { recursive: true });
  cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
}

const fresh = !existsSync(DB_DIR);
run("db:migrate", runtime);
if (fresh) run("db:seed", runtime);
run("preview:admin", runtime);

console.log(`\nپات — preview on http://localhost:${PORT}\n`);
const server = spawn(process.execPath, [".next/standalone/server.js"], {
  stdio: "inherit",
  env: { ...runtime, PORT, HOSTNAME: "localhost" },
});
for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => server.kill(sig));
server.on("exit", (code) => process.exit(code ?? 0));
