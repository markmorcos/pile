#!/bin/sh
set -e

echo "▶ Running Prisma migrations..."
# Local CLI from node_modules: npx would try to write a cache to the read-only
# filesystem (and could fetch from the network if the CLI were missing).
./node_modules/.bin/prisma migrate deploy

echo "▶ Starting application..."
exec pm2-runtime ecosystem.config.cjs
