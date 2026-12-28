# System Architecture

## Architecture Style

The project uses a modular monolith backend with a separate frontend, maintained in a single Git repository.

Microservices are not required for the initial MVP.

## Frontend

UI-02 mounts one global Base UI Toast renderer at the application root, using shadcn's Base UI Toast component alongside the existing Radix components. Transient feedback calls the supported global manager's `toast.add()` API directly; inline validation, persistent query failures with retry controls, and medical safety warnings remain in place. Semantic colors apply only to status icons.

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
- PyJWT with cryptography support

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

HEALTH-12: `POST /api/v1/health-profile/history` creates a medical history entry owned by the verified user through `profiles.id`. Event types are free text; the form sends either a preset or the custom value. RLS and client-role restrictions follow the other health tables.

HEALTH-13: `GET /api/v1/health-profile/history?page=1` counts and returns only the verified user's non-deleted entries in pages of 20, ordered by `event_date DESC NULLS LAST, id DESC`. Out-of-range pages have empty items; an empty collection has zero pages. Creation invalidates the user's cached history pages and returns the timeline to page one. Editing and deletion remain deferred.

HEALTH-01 adds `health_profiles`, keyed by the authenticated user's `profiles.id` with cascade deletion. Named check constraints validate demographics and measurement ranges. RLS is enabled and client-role grants are revoked, following the backend-only access pattern. `POST /api/v1/health-profile` inserts and commits through the existing request-scoped session; the primary key enforces uniqueness even for concurrent requests. The protected frontend form uses the existing authenticated Axios client, React Hook Form, Zod and a non-retrying TanStack Query mutation. HEALTH-02 adds `GET /api/v1/health-profile`, selecting only by the verified user's UUID and returning 200 or 404. The frontend treats a missing profile as an empty form.

HEALTH-03 adds `PUT /api/v1/health-profile` for the verified user's existing profile. It reuses creation validation, returns 404 for a missing profile and skips writes for unchanged values. The form compares normalized values before submitting and uses the saved response to reset its defaults and update the user-specific `["health-profile", userId]` cache.

Supabase PostgreSQL is the primary development database, accessed through the Session pooler with SSL certificate verification. Backend settings construct a `postgresql+psycopg` URL using `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL_MODE` and `DB_SSL_ROOT_CERT`. Secrets remain in `backend/.env`.

The asynchronous SQLAlchemy engine uses connection pre-ping and hidden SQL parameters. Request-scoped sessions come from `async_sessionmaker` through FastAPI dependency injection. The application lifespan disposes of the engine. Shared declarative metadata defines constraint naming conventions.

Alembic uses a separate synchronous engine with `NullPool`. Autogeneration filters reflected tables to application metadata; intentional table drops require explicit migration review. The initial migration enables pgvector; the profile migration creates `public.profiles`, RLS and the signup trigger. Do not downgrade the initial extension migration on Supabase.

The optional root Docker Compose configuration provides standalone PostgreSQL 18 with pgvector for isolated experiments. It has no Supabase Auth schema and cannot run the complete authentication migration chain. Local and cloud databases are independent.

`GET /api/v1/health` checks liveness. `GET /api/v1/ready` checks connectivity and pgvector, returning 503 on failure. The Windows development command `uv run fastapi dev app/main.py` has been used successfully.

### User Profile (Implemented)

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | UUID | Primary key and foreign key to `auth.users.id`, ON DELETE CASCADE |
| `full_name` | VARCHAR(100) | Application display name |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Update timestamp |

Supabase owns authentication identities and credentials. The application does not duplicate passwords or email in the profile table. The `public.handle_new_user()` security-definer function runs after insertion into `auth.users`, validates and trims `full_name` metadata, and creates the profile in the same transaction. Invalid metadata prevents registration. SQLAlchemy references `auth.users` through separate metadata, not an application-managed model.

HEALTH-08 adds `allergies`, linked directly to `profiles.id` rather than `health_profiles`. Its migration follows the existing health-profile migration and does not depend on the unmerged HEALTH-04 condition migration. Named check constraints validate text lengths and enum values, RLS is enabled, and PUBLIC/anon/authenticated grants are revoked. `POST /api/v1/health-profile/allergies` derives ownership from `CurrentUser` and returns only the public allergy fields after committing. Severity is stored as optional user-reported information, not inferred by the application. The frontend uses a create dialog with a non-retrying mutation. Allergy editing and deletion are deferred.

HEALTH-09 adds `GET /api/v1/health-profile/allergies?page=1`, following HEALTH-05's fixed five-item pagination, verified-owner and soft-delete filters, deterministic `created_at DESC, id DESC` ordering, and empty out-of-range responses. The frontend keys allergy queries by user and page, resets to page one and invalidates the user's pages after creation, and reuses the existing Badge/Pagination components and equal-height layout. Mild/moderate/severe severities use semantic success/warning/destructive colors; unknown and absent severities are neutral. No schema migration is needed.

HEALTH-05 adds `GET /api/v1/health-profile/conditions?page=1` with a fixed page size of five. Both count and item queries filter by the verified user UUID and `deleted_at IS NULL`; items are ordered by `created_at DESC, id DESC`. The response includes items and pagination metadata, with empty items for out-of-range pages and zero pages for an empty collection. The frontend caches each user's conditions by page and invalidates that user's pages after creation, returning to page one. The existing equal-height conditions/allergies grid is preserved. Condition editing and deletion remain deferred.

MED-01: `POST /api/v1/medications` creates an active medication for the verified account, independently of a personal health profile. Frequency is free text. The API accepts a null purpose and stores “Not specified” in the non-null column. RLS and client-role restrictions follow the health tables. Medication retrieval and changes are deferred.

MED-02: `GET /api/v1/medications?page=1` returns only the verified user's non-deleted medications in fixed pages of ten, ordered by `created_at DESC, id DESC`. The frontend caches pages by user, refreshes page one after creation, and displays a horizontally scrollable five-column table with keyboard-accessible read-only details. Medication changes remain deferred.

Planned application data includes medical record metadata, conversations, messages and document embeddings. Vector similarity search in application code remains planned.

## Authentication Architecture

Backend authentication is implemented; frontend authentication is planned.

```mermaid
flowchart LR
  UI[React frontend - planned auth] -->|Registration and login| SA[Supabase Auth]
  SA -->|Access and refresh tokens| UI
  UI -->|Bearer access token| API[FastAPI]
  API -->|Public signing keys| JWKS[Supabase JWKS]
  API -->|SQLAlchemy over SSL| DB[Supabase PostgreSQL]
  SA -->|Signup trigger| DB
```

The backend validates tokens using PyJWT, allowing ES256 and RS256. It checks signature, issuer, audience, expiration, issued-at, UUID subject, authenticated role, nonempty email and non-anonymous identity. JWKS sets are cached for 300 seconds with a five-second retrieval timeout. The synchronous authentication dependency avoids blocking the asynchronous event loop.

`CurrentUser` provides the verified identity. `GET /api/v1/auth/me` queries the profile using that UUID and returns `id`, `full_name`, `email` and `created_at`. Invalid or missing credentials return 401, absent profiles return 404, and database or JWKS connection failures return 503. Email comes from the verified token.

Planned frontend integration uses the Supabase JavaScript SDK for email/password registration, login, session persistence and refresh. Application data requests go exclusively through FastAPI. Browser session storage is acceptable only for this synthetic development MVP; review XSS and session security before production. Logout will clear the local session but does not guarantee immediate revocation of issued access tokens.

### Database Authorization

RLS is enabled on `public.profiles` and access is revoked from PUBLIC, anon and authenticated roles. No client-facing profile policies are needed for the current backend-only access model. The Data API is disabled in the development project.

The current runtime connection uses a privileged database role that can bypass RLS. JWT identity is not automatically propagated to PostgreSQL. Every protected query must enforce ownership using the verified user UUID. Separate least-privilege runtime and migration credentials and verify cross-user isolation before production or real-data use.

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
