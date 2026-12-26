# syntax=docker/dockerfile:1.7
# Stage 1: build the static site (no lab pages: LAB_ENABLED is unset)
FROM node:24-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ .
# the policy the pages will be sent with: the build fails when it lacks the hash of their one inline
# script (integrations/site-check.ts), which the browser would then block without a word
COPY ops/nginx/security-headers.conf /ops/nginx/security-headers.conf
RUN npm run build

# Stage 2: serve dist/ with nginx and the security headers from ops/nginx
FROM nginx:1.27-alpine AS web
COPY --from=build /app/dist /usr/share/nginx/html
# build context is the repo root (compose: context: ., dockerfile: frontend/Dockerfile)
COPY ops/nginx/nginx.conf /etc/nginx/nginx.conf
COPY ops/nginx/security-headers.conf /etc/nginx/conf.d/security-headers.conf
COPY ops/redirects.map /etc/nginx/conf.d/redirects.map
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
