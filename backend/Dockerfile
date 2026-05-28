# ============================================================
# VOYA Café — Backend Dockerfile
# Multi-stage build: deps → prisma generate → production
# ============================================================

# ---- Stage 1: Install ALL dependencies (dev + prod) ----
FROM node:22-alpine AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci

# ---- Stage 2: Generate Prisma Client ----
FROM deps AS builder
COPY prisma ./prisma
RUN npx prisma generate

# ---- Stage 3: Production image ----
FROM node:22-alpine AS runner
WORKDIR /app

# Security: non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 voya

# Copy production dependencies only
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy Prisma generated client from builder
COPY --from=builder /app/node_modules/.prisma /app/node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client /app/node_modules/@prisma/client

# Copy Prisma schema (needed for future migrations)
COPY prisma ./prisma

# Copy application code
COPY . .

# Create required directories with correct ownership
RUN mkdir -p uploads logs && chown -R voya:nodejs /app

USER voya

EXPOSE 5000

ENV NODE_ENV=production

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', r => { process.exit(r.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

CMD ["node", "server.js"]
