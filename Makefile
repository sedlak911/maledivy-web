# maledivy-web — task runner. All frontend work delegates to npm scripts in frontend/.
FRONTEND := npm --prefix frontend run
COMPOSE  := docker compose

.PHONY: help install dev build preview lint format test shots tokens textures edges motion weather brand og assets up down logs

help: ## list targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-10s %s\n", $$1, $$2}'

install: ## install frontend dependencies
	npm --prefix frontend ci

weather: ## the weather at Borač from Open-Meteo into frontend/public/weather.json (gitignored)
	cd frontend && node tools/fetch-weather.mjs public/weather.json

dev: ## astro dev server with lab pages, reachable from phones on the LAN
	CLAUDECODE= LAB_ENABLED=1 $(FRONTEND) dev -- --host 0.0.0.0

build: ## production build (no lab pages, even when the shell exported LAB_ENABLED)
	LAB_ENABLED= $(FRONTEND) build

preview: ## preview the production build
	$(FRONTEND) preview -- --host 0.0.0.0

lint: ## eslint + stylelint + prettier --check + astro check
	$(FRONTEND) lint

format: ## prettier --write
	$(FRONTEND) format

test: ## vitest
	$(FRONTEND) test

shots: ## playwright snapshots of lab pages → frontend/lab-shots/, then the dev panel against astro dev
	LAB_ENABLED=1 $(FRONTEND) shots
	$(FRONTEND) shots:dev

tokens: ## regenerate tokens.generated.css from DESIGN.md
	$(FRONTEND) tokens

textures: ## regenerate procedural textures
	$(FRONTEND) textures

edges: ## regenerate torn/deckle/pinking strips and roughened shapes
	$(FRONTEND) edges

motion: ## regenerate the swing easing token
	$(FRONTEND) motion

brand: ## regenerate the logo (nav, hero, flat SVG, metadata)
	$(FRONTEND) brand

og: ## the picture of a shared link, a photo of the production page: not in assets, run by hand
	cd frontend && node tools/generate-og.mjs

assets: tokens textures edges motion brand ## regenerate every build-time asset

up: ## start the web container (and any COMPOSE_PROFILES set in .env)
	$(COMPOSE) up -d --build

down: ## stop containers
	$(COMPOSE) down

logs: ## follow container logs
	$(COMPOSE) logs -f
