
# Health Companion

An AI-powered personal health information and decision-support assistant designed to help users understand their medical history, medications, allergies and health-related concerns.

## Problem Statement

People often struggle to understand how their existing medical conditions, allergies, medications and dietary choices may interact with one another.

Medical information is frequently scattered across prescriptions, reports and previous consultations, making it difficult to access relevant information when needed.

## Project Objective

Build an AI-powered assistant that retrieves relevant information from a user's medical history and trusted medical sources to provide personalized, evidence-based health information and identify situations that require professional medical consultation.

The project also demonstrates practical AI engineering concepts, including structured outputs, context engineering, embeddings, semantic search, Retrieval-Augmented Generation (RAG) and AI safety.

## Project Status

The project is under active development.

### Implemented

- Frontend and backend application foundations.
- Frontend-to-backend API communication.
- Environment-based application configuration.
- PostgreSQL and pgvector configuration using Docker Compose.
- SQLAlchemy asynchronous database engine and session management.
- FastAPI database dependency injection.
- Alembic database migration configuration.
- Initial pgvector extension migration.
- Application health and database readiness endpoints.
- Development tooling, linting, formatting and type checking.
- Backend testing infrastructure.
- Pre-commit hooks and conventional commit validation.

### Planned

- User registration, authentication and authorization.
- Personal health profiles.
- Medical conditions and allergy management.
- Medication management.
- Medical report and prescription uploads.
- Medical document processing.
- Google Gemini API integration.
- AI-powered health information assistant.
- Embedding generation and semantic search.
- Retrieval-Augmented Generation (RAG).
- Evidence-based medication interaction screening.
- AI conversation management.
- Medical safety controls and AI evaluation.
- GitHub Actions continuous integration.
- Application deployment.

## Technology Stack

### Frontend

- React
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Router

### Backend

- Python 3.12
- FastAPI
- Pydantic
- Pydantic Settings
- SQLAlchemy
- Psycopg 3
- Alembic

### Database

- PostgreSQL 18
- pgvector
- Docker Compose

Application database operations use asynchronous SQLAlchemy sessions. Database migrations use a separate synchronous SQLAlchemy engine.

### Artificial Intelligence (Planned)

- Google Gemini API
- LangChain
- Embeddings and semantic search
- Retrieval-Augmented Generation (RAG)
- Structured outputs and response validation

### Development Tools

- VS Code
- Git and GitHub
- Docker
- uv
- npm
- pre-commit
- Commitlint

### Code Quality

| Backend | Frontend |
| --- | --- |
| Ruff | ESLint |
| mypy | Prettier |
| pytest | TypeScript |

Continuous integration using GitHub Actions is planned.

## Prerequisites

Install the following tools before setting up the project:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) and npm
- [uv](https://docs.astral.sh/uv/)
- [Docker](https://www.docker.com/) with Docker Compose

Python 3.12 is required by the backend and can be managed through uv.

Use a Node.js version compatible with the frontend dependencies. Node.js 24 is used in the current development environment.

[VS Code](https://code.visualstudio.com/) is the recommended editor.

Verify the required tools:

```sh
git --version
node --version
npm --version
uv --version
docker --version
docker compose version
```

Ensure the Docker engine is running before starting the database.

## Getting Started

The following instructions use PowerShell on Windows. Run each command from the specified directory.

### 1. Clone the Repository

Copy the repository's clone URL from GitHub.

```powershell
git clone <repository-url>
cd health-companion
```

Replace `<repository-url>` with the actual GitHub repository URL.

### 2. Configure the Database Environment

From the repository root:

```powershell
Copy-Item .env.example .env
```

Configure the following variables in the root `.env` file:

```dotenv
POSTGRES_DB=health_companion
POSTGRES_USER=health_companion_user
POSTGRES_PASSWORD=replace_with_local_password
POSTGRES_PORT=5433
```

Use dedicated local development credentials. Do not reuse production credentials.

The database is exposed only on the local host through `127.0.0.1`.

Do not overwrite an existing `.env` file when repeating the setup.

### 3. Start PostgreSQL

From the repository root:

```powershell
docker compose up -d db
```

Check the database container status:

```powershell
docker compose ps
```

Wait until the database container is healthy before proceeding.

PostgreSQL runs inside Docker on port `5432` and is accessible from the host through port `5433` by default.

The database uses a persistent Docker volume.

### 4. Install Backend Dependencies

From the repository root:

```powershell
cd backend
uv sync --locked
```

uv manages the backend Python environment and installs dependencies using the committed lockfile.

### 5. Configure the Backend Environment

From `backend/`:

```powershell
Copy-Item .env.example .env
```

Keep the existing application configuration from `.env.example` and configure the database variables:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=health_companion
DB_USER=health_companion_user
DB_PASSWORD=replace_with_local_password
```

The database name, username, password and host port must match the root database environment configuration.

Use the same local password configured in the root `.env` file.

Ensure the configured CORS origins include the frontend development URL:

```dotenv
CORS_ORIGINS=["http://localhost:5173"]
```

Do not commit the backend `.env` file.

### 6. Apply Database Migrations

From `backend/`:

```powershell
uv run alembic upgrade head
```

The initial migration enables the PostgreSQL `vector` extension.

Verify the current migration revision:

```powershell
uv run alembic current
```

The current revision should be marked as `head` after all migrations have been applied.

### 7. Start the Backend

From `backend/`:

```powershell
uv run uvicorn app.main:app --reload --loop asyncio
```

The backend runs at:

http://localhost:8000

Swagger API documentation is available at:

http://localhost:8000/docs

On Windows, Psycopg asynchronous operations require a compatible asyncio event loop. The database readiness endpoint has been manually verified in the current Windows development environment.

Keep the backend terminal running while using the application.

### 8. Install Frontend Dependencies

Open a new terminal from the repository root:

```powershell
cd frontend
npm ci
```

This installs frontend dependencies using the committed package lockfile.

### 9. Configure the Frontend Environment

From `frontend/`:

```powershell
Copy-Item .env.example .env
```

Configure the backend API base URL:

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Variables prefixed with `VITE_` are exposed to the browser. Never store private credentials or API keys in frontend environment variables.

### 10. Start the Frontend

From `frontend/`:

```powershell
npm run dev
```

Open the frontend at:

http://localhost:5173

The database, backend and frontend must be running for database-backed application functionality.

## Application URLs

| Component | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Health endpoint | http://localhost:8000/api/v1/health |
| Readiness endpoint | http://localhost:8000/api/v1/ready |

The local PostgreSQL connection uses `127.0.0.1:5433` by default.

## Health and Readiness Endpoints

### Application Health

```http
GET /api/v1/health
```

Checks whether the FastAPI application is running without querying the database.

Expected successful response:

```json
{
  "status": "healthy"
}
```

### Application Readiness

```http
GET /api/v1/ready
```

Checks database connectivity and verifies that the pgvector extension is enabled.

Expected successful response:

```json
{
  "status": "ready",
  "database": "connected",
  "pgvector": "enabled"
}
```

The readiness endpoint returns HTTP 503 when the database or required extension is unavailable.

## Database Management

### Docker Compose Commands

Run from the repository root:

| Command | Description |
| --- | --- |
| `docker compose up -d db` | Start the database |
| `docker compose ps` | Check container status |
| `docker compose logs db` | View database logs |
| `docker compose stop db` | Stop the database |
| `docker compose start db` | Restart the stopped database |
| `docker compose down` | Remove containers while preserving named volumes |

Do not run `docker compose down -v` unless you intentionally want to delete the database volume and its stored data.

Changing the PostgreSQL initialization credentials in `.env` does not automatically update credentials in an already initialized database volume.

### Alembic Commands

Run from `backend/`:

| Command | Description |
| --- | --- |
| `uv run alembic upgrade head` | Apply pending migrations |
| `uv run alembic current` | Show the current database revision |
| `uv run alembic heads` | Show the latest migration heads |
| `uv run alembic history` | Show migration history |
| `uv run alembic check` | Detect pending autogenerated schema changes |
| `uv run alembic revision -m "message"` | Create a manual migration |
| `uv run alembic revision --autogenerate -m "message"` | Generate a migration from model changes |
| `uv run alembic downgrade -1` | Revert the latest migration |

Review generated migrations before applying them.

Review the potential data impact before executing downgrade operations.

## Development Workflow

### Start an Existing Development Environment

After completing the initial setup, use the following commands for daily development.

From the repository root:

```powershell
docker compose up -d db
```

From `backend/`:

```powershell
uv run alembic upgrade head
uv run fastapi dev app/main.py
```

From `frontend/` in a separate terminal:

```powershell
npm run dev
```

There is no need to reinstall dependencies or recreate environment files every time the application starts.

Synchronize dependencies when their manifests or lockfiles change.

### Stop the Development Environment

Stop the frontend and backend servers using `Ctrl+C` in their respective terminals.

From the repository root:

```powershell
docker compose stop db
```

The database data remains available in the persistent Docker volume.

## Code Quality and Testing

### Backend

Run from `backend/`:

```powershell
uv run ruff check .
uv run ruff format --check .
uv run mypy app
uv run pytest
```

To automatically format backend code:

```powershell
uv run ruff format .
```

To apply supported Ruff lint fixes:

```powershell
uv run ruff check . --fix
```

### Frontend

Run from `frontend/`:

```powershell
npm run lint
npm run format:check
npm run typecheck
npm run build
```

To automatically format frontend code:

```powershell
npm run format
```

To apply supported ESLint fixes:

```powershell
npm run lint:fix
```

Backend automated testing uses pytest.

Frontend automated testing is currently deferred. Relevant frontend functionality should be verified manually.

## Git Hooks

The repository uses pre-commit and Commitlint to enforce code quality and conventional commit messages.

Install pre-commit if it is not already available:

```powershell
uv tool install pre-commit
```

From the repository root, install the Git hooks:

```powershell
pre-commit install --install-hooks
pre-commit install --hook-type commit-msg
```

Run all configured quality checks manually:

```powershell
pre-commit run --all-files
```

Git hooks automatically execute the configured checks when committing changes.

Do not bypass failing Git hooks. Fix the underlying issues before committing.

## Continuous Integration

GitHub Actions is planned for automated backend and frontend quality checks, testing and production build verification.

The CI workflow will be introduced separately.

## Project Documentation

- [AI Coding Agent Instructions](AGENTS.md)
- [Project Requirements](docs/requirements.md)
- [System Architecture](docs/architecture.md)
- [Coding Standards](docs/coding-standards.md)
- [Development Rules](docs/development-rules.md)
- [Safety and Privacy](docs/safety-and-privacy.md)

Read the relevant documentation before introducing new features or architectural changes.

## Security and Privacy

- Never commit `.env` files, credentials or private API keys.
- Use environment variables for sensitive configuration.
- Use only synthetic or fictional patient data during development and testing.
- Never upload or commit actual patient records.
- Never expose sensitive medical information in application logs.
- Enforce authentication, authorization and data isolation when implementing protected features.

## Medical Disclaimer

Health Companion is an educational prototype intended to provide health information and decision support.

It is not a substitute for professional medical advice, diagnosis or treatment.

The application must not independently diagnose medical conditions, prescribe medication, recommend dosage changes or approve medication combinations.

Medication interaction screening and other medical features require validated information sources, appropriate safety controls and professional review before real-world use.

Only synthetic or fictional patient information will be used during development and testing.
