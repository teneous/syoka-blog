FROM node:24-alpine AS base
WORKDIR /app

FROM base AS deps
RUN npm install -g pnpm@10.7.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    HUSKY=0 pnpm install --frozen-lockfile

FROM deps AS builder
COPY . .

ENV NODE_OPTIONS="--max-old-space-size=4096" NEXT_TELEMETRY_DISABLED=1
RUN pnpm run build

FROM alpine:3.25 AS runner
RUN apk upgrade --no-cache && apk add --no-cache ca-certificates libstdc++ \
    && addgroup -S -g 1001 nodejs && adduser -S -D -u 1001 -G nodejs nextjs
COPY --from=base /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000

ENV HOSTNAME="0.0.0.0"
HEALTHCHECK --interval=30s --timeout=6s --start-period=15s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]
