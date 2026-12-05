# ---------- Stage 1: builder ----------
# Has Node.js + npm (~130 MB). Used only to test and minify the site; it is thrown away afterwards.
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first so Docker caches the npm install layer
COPY package.json ./
RUN npm install --no-audit --no-fund

COPY scripts ./scripts
COPY src ./src

# Fail the image build if the tests fail, then produce the minified dist/
RUN npm test && npm run build

# ---------- Stage 2: runtime ----------
# Only Nginx + the minified files: final image is ~50 MB instead of ~200 MB
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
# The site lives under /results/ so the Ingress path /results works without rewrite rules
COPY --from=builder /app/dist /usr/share/nginx/html/results

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
