# Every image names its whole version (tools/compose.test.ts): the nightly build pulls the fixes of
# its Alpine, a new version of nginx or Node is raised by hand (docs/ops/deploy.md § Verze obrazů).

# Stage 1: build the static site (no lab pages: LAB_ENABLED is unset)
FROM node:24.24.0-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ .
# the policy the pages will be sent with: the build fails when it lacks the hash of their one inline
# script (integrations/site-check.ts), which the browser would then block without a word
COPY ops/nginx/security-headers.conf /ops/nginx/security-headers.conf
# the pages depend on the date, and Docker keeps the layer below for as long as nothing above it
# changes: the day is what makes it build again (`make up`, `make nightly`)
ARG BUILD_DAY=
# Astro would report its version, the processor and the memory of the server to its makers every night
ENV ASTRO_TELEMETRY_DISABLED=1
RUN npm run build

# Stage 2: serve dist/ with nginx and the security headers from ops/nginx
FROM nginx:1.30.9-alpine AS web
# by this name `make nightly` finds the images of the nights before and removes them
LABEL org.opencontainers.image.title=maledivy-web
# the volume of the pages' error reports (docker-compose.yaml) takes over the owner of this folder
RUN install -d -o nginx -g nginx /var/log/js-errors
COPY --from=build /app/dist /usr/share/nginx/html
# build context is the repo root (compose: context: ., dockerfile: frontend/Dockerfile)
COPY ops/nginx/nginx.conf /etc/nginx/nginx.conf
COPY ops/nginx/security-headers.conf /etc/nginx/conf.d/security-headers.conf
COPY ops/redirects.map /etc/nginx/conf.d/redirects.map
# a mistake in those three files stops the build here, and the web that runs is left alone; as root,
# since a build, unlike a container, lets nobody else bind port 80
RUN nginx -t && rm -rf /tmp/*
# not root from here: Docker (20.10 and later) lets any user of a container bind port 80, and
# nginx.conf writes only to /tmp and to the folder above
USER nginx
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
