.PHONY: install build test clean docker-up docker-down

# Dependency installation
install: install-frontend install-backend

install-frontend:
	pnpm install

install-backend:
	python -m pip install --upgrade pip
	python -m pip install -r requirements.txt
	# Install shared python libs in editable mode
	python -m pip install -e libs/config
	python -m pip install -e libs/shared
	python -m pip install -e libs/security
	python -m pip install -e libs/telemetry
	python -m pip install -e libs/database
	python -m pip install -e libs/auth
	python -m pip install -e libs/sdk

# Build applications
build: build-frontend

build-frontend:
	pnpm --filter @datapilot/web build

# Run tests
test: test-frontend test-backend

test-frontend:
	pnpm --filter @datapilot/web test

test-backend:
	pytest services/ apps/ libs/

# Clean temporary files
clean:
	rm -rf node_modules
	rm -rf apps/web/.next
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete

# Docker compose orchestration
docker-up:
	docker compose up -d

docker-down:
	docker compose down
