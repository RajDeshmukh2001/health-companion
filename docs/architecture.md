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
- PostgreSQL — planned
- SQLAlchemy — planned
- Alembic — planned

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

PostgreSQL is the planned primary database.

Expected data includes:

- Users.
- Health profiles.
- Medical conditions.
- Allergies.
- Medications.
- Medical record metadata.
- Conversations and messages.
- Document embeddings.

pgvector is planned for vector similarity search. The final database schema will be designed during feature implementation.

## AI Architecture

Planned components:

- Gemini API for language-model integration.
- LangChain where it simplifies retrieval or orchestration.
- Embedding model for semantic retrieval.
- PostgreSQL with pgvector for vector storage.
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
