# Contributing to DataPilot AI

Thank you for your interest in contributing to **DataPilot AI**! As an enterprise-grade AI Data Engineering & Analytics OS, we maintain high standards for code quality, architectural consistency, and security.

---

## Code of Conduct

Please be respectful and professional in all communications, issues, and pull requests.

## Monorepo Architecture

DataPilot AI is organized as a monorepo:

- **`apps/`**: End-user applications (e.g., `web` client, `api-gateway`).
- **`services/`**: Independent, modular backend microservices.
- **`libs/`**: Shared libraries written in TypeScript (e.g., `ui`) or Python (e.g., `database`, `auth`).
- **`packages/`**: Shared node utilities and TypeScript interfaces (`types`, `constants`, `utils`).
- **`infrastructure/`**: IaC templates (Terraform, Kubernetes base manifests, Dockerfiles).

---

## Development Workflow

### Prerequisites

- Node.js >= 20.x and **pnpm** >= 9.x
- Python >= 3.12
- Docker & Docker Compose

### Initial Setup

1. Clone the repository and navigate to the project directory:
   ```bash
   git clone <repo-url>
   cd DataPilot
   ```

2. Install dependencies:
   ```bash
   # Install JS/TS dependencies
   pnpm install
   
   # Install Python dependencies and setup virtual environment
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # Linux/macOS
   source .venv/bin/activate
   
   make install
   ```

3. Copy environment configurations and run core infra dependencies:
   ```bash
   docker compose up -d
   ```

---

## Coding Standards

### TypeScript / Next.js
- Use TypeScript for all frontend code. Define strict interface types in `packages/types`.
- Style elements using the tailwind system located in `libs/ui`.
- Use functional components and follow the React 19 standards.

### Python / FastAPI
- Follow PEP 8 guidelines.
- Use explicit type hints for all variables and function signatures.
- All configuration settings must inherit from Pydantic `BaseSettings` (`libs/config`).
- All network or DB models must utilize Async connections where applicable.

---

## Pull Request Guidelines

1. **Branch Naming**: Use descriptive prefixes: `feature/`, `bugfix/`, `docs/`, `refactor/`.
2. **Commit Messages**: Follow conventional commits (e.g., `feat(web): add telemetry triggers`, `fix(db): resolve session leak`).
3. **Testing**: Ensure all automated tests pass before submitting a PR (`make test`).
4. **Documentation**: If your change affects APIs, databases, or environment variables, update the relevant `README.md` files.
