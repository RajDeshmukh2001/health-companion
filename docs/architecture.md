# System Architecture

## Architecture Style

The project uses a modular monolith backend with a separate frontend, maintained in a single Git repository.

Microservices are not required for the initial MVP.

## Frontend

### Technology Stack

- React
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Router

### Responsibilities

- Render the user interface.
- Manage navigation and user interactions.
- Collect and validate user input.
- Communicate with backend APIs.
- Display loading, success, empty and error states.

Business logic, medical-data processing and AI integrations must remain in the backend.

## Backend

### Technology Stack

- Python 3.12
- FastAPI
- Pydantic
- uv
- PostgreSQL with pgvector
- SQLAlchemy and Psycopg 3
- Alembic

### Logical Layers

- API: HTTP endpoints and request handling.
- Schemas: Request and response validation.
- Services: Business logic.
- Repositories: Database access where useful.
- Models: Database entities.
- Core: Configuration and shared infrastructure.
- AI: Model integration, retrieval and response validation.

Introduce layers only when required by actual functionality.

## Database

PostgreSQL is the configured primary database for local development. The root `compose.yaml` runs the pgvector-enabled PostgreSQL image with a persistent volume, a container health check, and a host-local port mapping. Compose reads `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, and optional `POSTGRES_PORT` from the root `.env`. The backend reads `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` from `backend/.env` through Pydantic Settings; database name, user, and password are required. The two sets of values must agree. Secret values are not stored in source-controlled examples.

The backend constructs a `postgresql+psycopg` URL from settings. Its SQLAlchemy asynchronous engine uses connection pre-ping and hidden SQL parameters. An `async_sessionmaker` supplies request-scoped `AsyncSession` instances through FastAPI dependency injection. The application lifespan disposes of the engine on shutdown. A shared declarative `Base` provides metadata with naming conventions for indexes, unique, check, foreign-key, and primary-key constraints.

Alembic uses the same settings and `Base.metadata`, but a separate synchronous SQLAlchemy engine for migrations (with `NullPool` and disposal after use). The initial migration creates the PostgreSQL `vector` extension; no application tables or vector columns have been migrated yet. Migration commands run from `backend/` after the database starts: `uv run alembic upgrade head` to apply migrations and `uv run alembic downgrade -1` to reverse the latest migration. Reversing the initial migration drops the extension; use that command only when the data impact is understood.

The versioned `GET /api/v1/health` endpoint reports application liveness without a database query. `GET /api/v1/ready` runs `SELECT 1` and checks `pg_extension` for `vector`; it returns HTTP 503 when the database is unavailable or the extension is absent. The current source does not configure a Windows-specific asyncio event-loop policy, so Windows asynchronous database compatibility is not established by this configuration and must be verified in the target environment.

Planned application data includes:

- Users.
- Health profiles.
- Medical conditions.
- Allergies.
- Medications.
- Medical record metadata.
- Conversations and messages.
- Document embeddings.

The initial migration is configured to enable pgvector, but vector similarity search is planned. The final database schema will be designed during feature implementation.

## AI Architecture

Planned components:

- Gemini API for language-model integration.
- LangChain where it simplifies retrieval or orchestration.
- Embedding model for semantic retrieval.
- PostgreSQL with pgvector for vector storage (extension configured; vector storage planned).
- Validated medical information sources.
- Structured response validation.
- Safety and uncertainty handling.

### Planned AI Request Flow

1. Authenticate the user.
2. Validate the incoming question.
3. Retrieve relevant user-specific health information.
4. Retrieve relevant document content and trustworthy medical evidence.
5. Construct the model context.
6. Generate an AI response.
7. Validate the response and apply safety controls.
8. Return the response with appropriate sources and limitations.

## Security Boundaries

- Frontend code must not contain private credentials.
- Backend APIs must enforce authentication and authorization.
- User-specific retrieval must enforce data isolation.
- Uploaded documents must be treated as untrusted input.
- External AI providers must not receive real medical records during development.

## API Conventions

- Versioned REST APIs under `/api/v1`.
- Validated request and response schemas.
- Appropriate HTTP status codes.
- Consistent error responses.

## Deployment

Frontend, backend and database may be deployed independently.

Hosting providers and production infrastructure have not yet been finalized.
