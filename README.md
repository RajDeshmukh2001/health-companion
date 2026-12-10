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
- Supabase PostgreSQL with pgvector and SSL connectivity.
- Optional local PostgreSQL and pgvector configuration using Docker Compose.
- Supabase Auth integration, profile migration and automatic profile creation trigger.
- JWT verification, reusable authentication dependency and protected `/api/v1/auth/me` endpoint.
- Profile RLS and restricted client-role access.
- SQLAlchemy asynchronous database engine and session management.
- FastAPI database dependency injection.
- Alembic database migration configuration.
- Initial pgvector extension migration.
- Application health and database readiness endpoints.
- Development tooling, linting, formatting and type checking.
- Backend testing infrastructure.
- Pre-commit hooks and conventional commit validation.

### Planned

- Frontend registration, login, session management, protected routes and logout.
- Restricted backend runtime database role (deferred; required before production).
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
- PyJWT with cryptography support

### Database

- Supabase PostgreSQL and Auth
- pgvector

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
- A dedicated [Supabase](https://supabase.com/) development project
- [Docker](https://www.docker.com/) with Docker Compose (optional)

Python 3.12 is required by the backend and can be managed through uv.

Use a Node.js version compatible with the frontend dependencies. Node.js 24 is used in the current development environment.

[VS Code](https://code.visualstudio.com/) is the recommended editor.

Verify the required tools:

```sh
git --version
node --version
npm --version
uv --version
```

Docker is not required for the primary Supabase development environment.

## Getting Started

The following instructions use PowerShell on Windows. Run each command from the specified directory.

### 1. Clone the Repository

Copy the repository's clone URL from GitHub.

```powershell
git clone https://github.com/RajDeshmukh2001/health-companion
cd health-companion
```

### 2. Configure Supabase

Create a dedicated development project. Enable email/password authentication and use asymmetric JWT signing keys (ES256 or RS256). Disable anonymous sign-ins. For synthetic development accounts only, email confirmation may be disabled to allow immediate sign-in. Set the Auth site URL to `http://localhost:5173`.

Keep the Data API and automatic API grants disabled; enable automatic RLS on new tables. Use the SQL Editor to enable pgvector:

```sql
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
```

Use the project's Session pooler connection details from the Connect dialog and its public CA certificate. Enable SSL enforcement. See [Supabase database connections](https://supabase.com/docs/guides/database/connecting-to-postgres) and [Auth signing keys](https://supabase.com/docs/guides/auth/signing-keys).

### 3. Install Backend Dependencies

From the repository root:

```powershell
cd backend
uv sync --locked
```

### 4. Configure the Backend Environment

From `backend/`, copy the example only if `.env` does not exist:

```powershell
Copy-Item .env.example .env
```

Replace the database placeholders with your project's actual connection details:

```dotenv
DB_HOST=YOUR_SESSION_POOLER_HOST
DB_PORT=5432
DB_NAME=postgres
DB_USER=YOUR_SESSION_POOLER_USERNAME
DB_PASSWORD=YOUR_DATABASE_PASSWORD
DB_SSL_MODE=verify-full
DB_SSL_ROOT_CERT=certs/supabase-ca.crt
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_JWT_AUDIENCE=authenticated
CORS_ORIGINS=["http://localhost:5173"]
```

Use the raw database password; SQLAlchemy constructs the URL. Use the CA certificate for your own project at the configured path. The existing example contains local host/port placeholders; replace them for Supabase. Never commit `.env`, private keys or credentials. A public CA certificate is not a private key.

### 5. Apply Database Migrations

Use a fresh dedicated Supabase development project without existing users, or plan a profile backfill before applying the profile migration. From `backend/`:

```powershell
uv run alembic upgrade head
uv run alembic current
uv run alembic check
```

Migrations enable pgvector and create `public.profiles`, its foreign key to `auth.users`, RLS and the signup trigger. Review generated migrations before applying them. Do not downgrade the initial extension migration on Supabase.

### 6. Verify Authentication Configuration

Open `<SUPABASE_URL>/auth/v1/.well-known/jwks.json` and verify that the current signing key is asymmetric. The backend does not require a Supabase service-role key or signing secret. Registration must supply `full_name` metadata (trimmed, 2–100 characters).

### 7. Start the Backend

From `backend/`:

```powershell
uv run fastapi dev app/main.py
```

The backend runs at:
```bash
http://localhost:8000
```

Swagger API documentation is available at:
```bash
http://localhost:8000/docs
```

On Windows, Psycopg asynchronous operations require a compatible asyncio event loop. The database readiness endpoint has been manually verified in the current Windows development environment.

Keep the backend terminal running while using the application.

### 8. Install Frontend Dependencies

Open a new terminal from the repository root:

```powershell
cd frontend
npm install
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
```bash
http://localhost:5173
```

The Supabase project must be reachable and the backend and frontend must be running for database-backed functionality. Frontend authentication is not implemented yet.

## Application URLs

| Component | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Health endpoint | http://localhost:8000/api/v1/health |
| Readiness endpoint | http://localhost:8000/api/v1/ready |
| Current user | http://localhost:8000/api/v1/auth/me |

The primary database is the configured Supabase project; local Docker uses `127.0.0.1:5433` only for isolated experiments.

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

## Authentication Endpoint

`GET /api/v1/auth/me` requires `Authorization: Bearer <access_token>` from Supabase Auth. It returns the verified user's `id`, `full_name`, `email` and `created_at`. Missing or invalid tokens return 401, a missing profile returns 404, and database or JWKS connection failures return 503. Email is taken from the verified token and may reflect its issuance time.

For manual testing, register a synthetic account through Supabase Auth with `full_name` metadata, then use its access token in Swagger UI. Never share access or refresh tokens. Frontend session management is planned separately.

## Database Management

### Docker Compose Commands (Optional)

Standalone Docker PostgreSQL does not contain Supabase Auth or `auth.users`; the full migration chain and authentication flow require Supabase. Do not point the normal application at this database expecting authentication to work. Local and cloud data are not synchronized.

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
| `uv run alembic downgrade -1` | Revert the latest migration only after explicit review and approval |

Review generated migrations before applying them.

Review the potential data impact before executing downgrade operations.

## Development Workflow

### Start an Existing Development Environment

Ensure the Supabase development project is reachable. From `backend/`:

```powershell
uv run uvicorn app.main:app --reload --loop asyncio
```

Apply reviewed pending migrations with `uv run alembic upgrade head` when needed. From `frontend/` in a separate terminal:

```powershell
npm run dev
```

Synchronize dependencies when manifests or lockfiles change. Do not recreate environment files on every startup.

### Stop the Development Environment

Stop the frontend and backend with `Ctrl+C`. Supabase remains hosted independently. Stop optional Docker containers only if you started them.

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
- The current backend database role is privileged and can bypass RLS. Least-privilege runtime credentials and separate migration credentials are deferred; this is a production blocker.
- Never use real patient data or expose the development backend publicly.

## Medical Disclaimer

Health Companion is an educational prototype intended to provide health information and decision support.

It is not a substitute for professional medical advice, diagnosis or treatment.

The application must not independently diagnose medical conditions, prescribe medication, recommend dosage changes or approve medication combinations.

Medication interaction screening and other medical features require validated information sources, appropriate safety controls and professional review before real-world use.

Only synthetic or fictional patient information will be used during development and testing.
