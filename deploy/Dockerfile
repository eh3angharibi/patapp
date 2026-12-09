# Runtime image for Liara. GitHub Actions builds the app (Liara's build has a 5-minute limit)
# and sends this folder with app.tar.gz: the standalone server, static files and the bundled
# migration script. Building this image only unpacks it.
FROM node:22-bookworm-slim

WORKDIR /app
ADD app.tar.gz /app/

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    STORAGE_DIR=/app/uploads

# Apply pending database migrations, then start the server.
CMD ["sh", "-c", "node migrate/migrate.mjs && exec node server.js"]
