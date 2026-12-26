# maledivy-web — task runner. All frontend work delegates to npm scripts in frontend/.
FRONTEND := npm --prefix frontend run
COMPOSE  := docker compose

.PHONY: help install dev dev-lan build preview lint format test rehearse shots check perf merge hooks tokens textures edges motion weather brand head og wallpapers assets up nightly down logs

help: ## list targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-10s %s\n", $$1, $$2}'

install: ## install frontend dependencies
	npm --prefix frontend ci

weather: ## the weather at Borač from Open-Meteo into frontend/public/weather.json (gitignored)
	cd frontend && node tools/fetch-weather.mjs public/weather.json

dev: ## astro dev server with lab pages, for this computer only
	CLAUDECODE= LAB_ENABLED=1 $(FRONTEND) dev -- --host 127.0.0.1

# astro.config.ts sees that the server listens on the network and refuses the photo originals
dev-lan: ## the same for a phone on this Wi-Fi: everyone on it sees the drafts too
	@echo "make dev-lan: everyone on this Wi-Fi can open the site with its drafts and the theme of the year."
	@echo "Photo originals from media/ are not handed out (their frames stay empty), only their file names are."
	CLAUDECODE= LAB_ENABLED=1 $(FRONTEND) dev -- --host 0.0.0.0

build: ## production build (no lab pages, even when the shell exported LAB_ENABLED)
	LAB_ENABLED= $(FRONTEND) build

preview: ## preview the production build, for this computer only
	$(FRONTEND) preview -- --host 127.0.0.1

lint: ## eslint + stylelint + prettier --check + astro check
	$(FRONTEND) lint

format: ## prettier --write
	$(FRONTEND) format

test: ## vitest
	$(FRONTEND) test

rehearse: ## the production build in every state of the camp to come (dates, registration, full, theme), outside the repository
	$(FRONTEND) rehearse

shots: ## playwright snapshots of lab pages → frontend/lab-shots/, then the dev panel against astro dev
	LAB_ENABLED=1 $(FRONTEND) shots
	$(FRONTEND) shots:dev

check: ## lint + DESIGN.md lint + vitest + production build with its site check + rehearse; what main must pass
	$(FRONTEND) lint
	npx --prefix frontend @google/design.md lint DESIGN.md > /dev/null
	$(FRONTEND) test
	$(MAKE) build
	$(MAKE) rehearse

perf: ## performance budget on the production build (ADR 0028)
	$(FRONTEND) perf

# main moves only by fast-forward (`git fetch . <branch>:main`), which runs no git hook; this does
merge: ## make check and make perf, then fast-forward main to the current branch (never pushes)
	@branch=$$(git symbolic-ref --short HEAD); \
	if [ "$$branch" = main ]; then echo "make merge: run it from the branch that goes into main"; exit 1; fi; \
	if [ -n "$$(git status --porcelain)" ]; then echo "make merge: commit or remove these first"; git status --short; exit 1; fi; \
	if ! git merge-base --is-ancestor main HEAD; then echo "make merge: main has commits this branch lacks, rebase on main first"; exit 1; fi; \
	$(MAKE) check && $(MAKE) perf && git fetch -q . "$$branch:main" && echo "main is now $$(git rev-parse --short main) ($$branch)"

hooks: ## run make check before every push and merge commit (.githooks/)
	git config core.hooksPath .githooks

tokens: ## regenerate tokens.generated.css from DESIGN.md
	$(FRONTEND) tokens

textures: ## regenerate procedural textures
	$(FRONTEND) textures

edges: ## regenerate torn/deckle/pinking strips and roughened shapes
	$(FRONTEND) edges

motion: ## regenerate the swing easing token
	$(FRONTEND) motion

brand: ## regenerate the logo (nav, hero, flat SVG, metadata), then the media kit drawn from it and the icon of the site
	$(FRONTEND) brand

head: ## the head script from head.source.ts, with its hash in the CSP (ADR 0020)
	$(FRONTEND) head

og: ## the picture of a shared link, a photo of the production page: not in assets, run by hand
	cd frontend && node tools/generate-og.mjs

wallpapers: ## the wallpapers of /ke-stazeni/, photos of the hero: not in assets, needs a lab build on 4398
	cd frontend && node tools/shoot-wallpapers.mjs

assets: tokens textures edges motion brand head ## regenerate every build-time asset

up: ## start the web container (and any COMPOSE_PROFILES set in .env); refuses placeholder secrets
	@if [ -f .env ] && grep -q '^[^#]*change-me' .env; then \
		echo "make up: .env still holds change-me, set real values first"; exit 1; fi
	@if [ -f .env ] && grep -q '^COMPOSE_PROFILES=.*observability' .env \
		&& ! grep -q '^CLICKSTACK_API_KEY=.' .env; then \
		echo "make up: the observability profile needs CLICKSTACK_API_KEY in .env"; exit 1; fi
	@# the host timer writes here; compose would create it as root (docs/ops/deploy.md)
	mkdir -p weather
	BUILD_DAY=$$(TZ=Europe/Prague date +%F) $(COMPOSE) up -d --build

# The records of the pages' errors go first, after the 30 days privacy.md promises: a build that fails
# every night must not keep them. A failed build stops here and the web of yesterday runs on. Docker would keep the built pages for
# as long as no file changes, the day is what makes it build them again (frontend/Dockerfile). It is
# the day in Prague, as the pages count it: in UTC it is still yesterday just after midnight.
nightly: ## on the server after midnight: the pages of the new day on fresh base images (docs/ops/deploy.md)
	-$(COMPOSE) exec -T web find /var/log/js-errors -type f -mtime +30 -delete
	BUILD_DAY=$$(TZ=Europe/Prague date +%F) $(COMPOSE) build --pull web
	$(COMPOSE) up -d --no-build web
	docker image prune -f --filter label=org.opencontainers.image.title=maledivy-web

down: ## stop containers
	$(COMPOSE) down

logs: ## follow container logs
	$(COMPOSE) logs -f
