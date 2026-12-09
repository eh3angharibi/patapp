# Image for Liara (platform: docker). The app lives in BookReaderApp/; this file sits at the
# repository root so Liara can build straight from GitHub.
FROM node:22-bookworm-slim

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY BookReaderApp/package.json BookReaderApp/package-lock.json ./
RUN npm ci

COPY BookReaderApp/ ./

# Liara's build machine has little memory: webpack with one worker (see next.config.ts).
# The build only needs placeholder values to pass env validation (same as `npm run preview`).
# Real secrets are given at runtime as Liara env vars and are never baked into the image.
RUN LOCAL_PREVIEW=1 \
    APP_URL=http://localhost:3000 \
    DATABASE_URL=pglite:memory \
    STORAGE_DIR=/tmp/build-uploads \
    BETTER_AUTH_SECRET=build-only-placeholder-never-used-at-runtime \
    LOW_MEMORY_BUILD=1 \
    NODE_OPTIONS=--max-old-space-size=1536 \
    npx next build --webpack \
 && mkdir -p public \
 && cp -r public .next/standalone/ \
 && cp -r .next/static .next/standalone/.next/

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    STORAGE_DIR=/app/uploads

# Apply pending database migrations, then start the standalone server.
CMD ["sh", "-c", "node_modules/.bin/tsx scripts/migrate.ts && exec node .next/standalone/server.js"]
