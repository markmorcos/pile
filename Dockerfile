# syntax=docker/dockerfile:1
# pile runs a custom server (server.ts: Next + Socket.IO) and two background
# workers under pm2, so it can't use Next's standalone output. The runtime image
# keeps node_modules, but runs as a non-root user on a read-only root filesystem.

# Node 26 LTS on Alpine, pinned by digest (Dependabot `docker` proposes bumps).
ARG NODE_IMAGE=node:26.14.0-alpine3.25@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb

# -----------------------
# Dependencies
# -----------------------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
# Node 26 images ship without corepack; install the pinned pnpm from package.json.
# OpenSSL lets Prisma pick the right (openssl-3) query/schema engines.
RUN apk add --no-cache openssl && npm install -g pnpm@9.15.9 --no-audit --no-fund
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile

# -----------------------
# Build
# -----------------------
FROM deps AS builder
COPY . .
# Public Firebase web config + public URLs only (NEXT_PUBLIC_*), inlined into the
# client bundle at build time. Never copied into the runtime image.
COPY .env.production .env
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN pnpm prisma generate && pnpm run build

# -----------------------
# Runtime
# -----------------------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
# pm2 writes its pid/log files under PM2_HOME; /tmp is the pod's writable emptyDir.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    PM2_HOME=/tmp/.pm2

# Prisma's engines need OpenSSL; pm2 pinned.
RUN apk add --no-cache openssl \
 && npm install -g pm2@7.1.4 --no-audit --no-fund \
 && addgroup -S -g 1001 pile && adduser -S -u 1001 -G pile pile

# Files stay root-owned and read-only to the app user.
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/ecosystem.config.cjs ./ecosystem.config.cjs
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY entrypoint.sh ./entrypoint.sh

USER 1001:1001
EXPOSE 3000
CMD ["./entrypoint.sh"]
