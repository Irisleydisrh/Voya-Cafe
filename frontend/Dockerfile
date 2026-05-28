# ============================================================
# VOYA Café — Frontend Builder
# Builds the React app into static files for nginx
# ============================================================

FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# This image is used by docker-compose to populate a shared volume.
# The VOLUME is mounted at /dist and files are copied via CMD.
FROM alpine:latest
RUN apk add --no-cache rsync
COPY --from=builder /app/dist /dist-src
CMD ["cp", "-r", "/dist-src/.", "/dist/"]
