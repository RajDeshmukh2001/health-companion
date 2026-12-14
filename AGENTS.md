# AI Coding Agent Instructions

## 1. Project Overview

Health Companion is an educational AI-powered healthcare information and decision-support application.

The project aims to demonstrate practical AI engineering concepts while following professional software development practices.

The application is not intended to replace qualified medical professionals or provide independent medical diagnosis or treatment.

## 2. Project Structure

- `frontend/` — React, Vite and TypeScript application.
- `backend/` — Python and FastAPI application.
- `backend/alembic/` — Database migration configuration and migration files.
- `docs/` — Project requirements, architecture, coding standards and development guidelines.
- `.vscode/` — Shared VS Code workspace configuration.
- `compose.yaml` — Optional standalone PostgreSQL and pgvector experiments.

Keep frontend, backend and infrastructure responsibilities separate.

Introduce new directories and architectural layers only when required by actual functionality.

## 3. Required Context

Before starting a task, inspect the relevant existing implementation, configuration files and project documentation.

Read the following documents whenever relevant:

- `README.md` — Project overview, setup and development commands.
- `docs/requirements.md` — Product requirements and scope.
- `docs/architecture.md` — System architecture and technical decisions.
- `docs/coding-standards.md` — Coding conventions and implementation standards.
- `docs/development-rules.md` — Development workflow and restrictions.
- `docs/safety-and-privacy.md` — Mandatory healthcare and privacy requirements.

Always read the safety and privacy document before implementing healthcare, AI, authentication or medical-data functionality.

Do not assume that undocumented functionality has already been implemented.

If required context is missing or contradictory, report the issue before proceeding with significant changes.

## 4. Technology Stack

### Current Technologies

- Frontend: React, Vite, TypeScript, Tailwind CSS, shadcn/ui and React Router.
- Backend: Python 3.12, FastAPI, Pydantic and Pydantic Settings.
- Database: Supabase PostgreSQL with pgvector; Docker PostgreSQL 18 is optional for isolated experiments.
- Authentication: Supabase Auth and PyJWT with cryptography support.
- Database access: SQLAlchemy asynchronous engine and sessions with Psycopg 3.
- Database migrations: Alembic with a synchronous SQLAlchemy engine.
- Package managers: npm for frontend and uv for backend.
- Backend quality tools: Ruff, mypy and pytest.
- Frontend quality tools: ESLint, Prettier and TypeScript.
- Git hooks: pre-commit and Commitlint.
- Version control and repository hosting: Git and GitHub.
- Development environment: VS Code.

### Planned Technologies and Capabilities

- Google Gemini API.
- LangChain.
- Embedding generation and semantic search.
- Retrieval-Augmented Generation (RAG).
- GitHub Actions for continuous integration.

Supabase connectivity, pgvector, the profile model and signup trigger, JWT verification, and `/api/v1/auth/me` are implemented. Frontend authentication, medical-data features and AI integrations remain planned. The restricted backend runtime database role is deferred and blocks production use.

Inspect the actual implementation and dependency files before using any planned technology.

Do not introduce alternative frameworks, major dependencies or infrastructure without approval.

## 5. General Development Rules

- Understand the existing codebase before making changes.
- Follow the established architecture and coding conventions.
- Prefer simple, readable and maintainable solutions.
- Avoid unnecessary abstractions and overengineering.
- Modify only files relevant to the current task.
- Reuse existing components, utilities and services where appropriate.
- Use meaningful names for variables, functions, classes and files.
- Do not introduce unnecessary dependencies.
- Do not implement unrelated features or perform unrelated refactoring.
- Preserve existing functionality unless the task explicitly requires changing it.
- Ask for clarification when requirements are ambiguous.
- Obtain approval before making major architectural changes.

## 6. Documentation and Dependency Freshness

- Inspect dependency manifests, lockfiles and installed versions before suggesting implementations.
- Verify unfamiliar or version-sensitive APIs against current official documentation.
- Prefer stable, compatible and actively maintained solutions.
- Avoid deprecated APIs, configuration options and libraries.
- Do not invent APIs, package versions or configuration options.
- Do not upgrade dependencies unnecessarily.
- Use uv to manage backend dependencies and npm to manage frontend dependencies.
- Keep dependency manifests and lockfiles consistent.
- Do not manually edit generated lockfiles.
- If documentation cannot be accessed or compatibility cannot be verified, disclose the limitation.

## 7. Frontend Rules

- Use TypeScript with strict type checking.
- Avoid the `any` type unless genuinely necessary and justified.
- Follow React, Vite and TypeScript conventions.
- Use React Router for client-side routing.
- Use Tailwind CSS and existing shadcn/ui components for styling.
- Reuse existing components before creating new ones.
- Keep business logic, database access and AI integrations in the backend. Supabase Auth SDK integration is planned for registration, login and session management only; do not use it for application-table CRUD.
- Use the configured backend API base URL.
- Maintain responsive and accessible interfaces.
- Handle loading, empty, success and error states.
- Treat API responses and user input as untrusted data.
- Never expose private API keys, database credentials or backend secrets to the browser.
- Remember that `VITE_` environment variables are exposed to client-side code.
- Follow the configured ESLint, Prettier and TypeScript rules.

## 8. Backend Rules

- Use Python type annotations.
- Use Pydantic for request and response validation.
- Use Pydantic Settings for application configuration.
- Keep API route handlers focused on HTTP request and response handling.
- Separate business logic from route handlers when complexity justifies it.
- Use FastAPI dependency injection for shared dependencies.
- Follow the existing versioned API structure under `/api/v1`.
- Use appropriate HTTP status codes and consistent error handling.
- Avoid blocking operations inside asynchronous functions.
- Manage external resources through the appropriate application lifecycle.
- Do not expose internal exceptions, stack traces or sensitive configuration to API clients.
- Keep application liveness and database readiness checks separate.
- Follow the configured Ruff and mypy rules.

### Authentication Rules

- Reuse `CurrentUser` from `app/api/dependencies.py` for protected endpoints and derive ownership from the verified UUID, never a client-supplied user ID.
- Verify Bearer access tokens using the existing `app/core/security.py` implementation and Supabase JWKS. Preserve signature, issuer, audience, expiration, role and anonymous-user checks; do not accept unsigned tokens or HS256.
- Keep blocking JWKS retrieval in a synchronous dependency. Never log access or refresh tokens.
- Supabase owns credentials and `auth.users`; do not implement custom password storage or duplicate authentication tables.
- Frontend session management is planned through the Supabase JavaScript SDK. Only publishable keys may be exposed; never expose database credentials or service-role keys.
- Do not assume logout immediately revokes already issued access tokens.

## 9. UI/UX Implementation Guidelines

- Use the HTML files in `docs/ui-references/` as the source of truth for visual design.
- Preserve the reference design's colors, typography, spacing, layout and visual hierarchy.
- Convert reference HTML into reusable React and TypeScript components.
- Use the existing Tailwind CSS v4, shadcn/ui, Geist and Lucide React setup.
- Define shared design tokens in the existing global stylesheet.
- Do not copy external CDN scripts or standalone HTML architecture into the React application.
- Follow a mobile-first responsive approach, even when the reference design only covers desktop screens.
- Ensure layouts work at mobile, tablet, laptop and desktop widths.
- Use mobile navigation drawers, responsive grids, accessible dialogs and appropriate table overflow handling.
- Prevent horizontal page overflow, clipped content and overlapping elements.
- Preserve existing authentication, routing, API integration and business logic.
- Treat mock data in reference files as illustrative only.
- Implement only the UI and functionality required by the current ticket.
- Verify responsive behavior at 320px, 375px, 768px, 1024px and 1440px viewport widths.
- Do not unnecessarily redesign the provided references.

## 10. Database Rules

- Use Supabase PostgreSQL as the primary application database.
- Use SSL certificate verification for cloud database connections.
- Preserve Supabase-managed schemas and objects; the explicit signup trigger on `auth.users` is an approved integration.
- Keep `auth.users` reference metadata separate from application migration metadata. Review autogeneration filters and manually author intentional table drops.
- Keep RLS enabled and client-role grants restricted. Direct SQLAlchemy connections do not automatically inherit the JWT user identity.
- The privileged backend role can bypass RLS; enforce ownership in every query. Separate restricted runtime and migration roles before production.
- Standalone Docker does not support the full Supabase-dependent migration chain. Never downgrade the initial pgvector migration on Supabase.
- Use SQLAlchemy asynchronous sessions for application database operations.
- Use Psycopg 3 as the PostgreSQL driver.
- Reuse the existing database engine, session factory and dependency injection.
- Do not create a new database engine for each request.
- Do not share an `AsyncSession` instance across concurrent tasks.
- Manage database transaction boundaries explicitly.
- Roll back failed transactions where required.
- All application database models must inherit from the shared Declarative Base.
- Follow the existing database constraint naming conventions.
- Use appropriate database constraints to enforce data integrity.
- Use parameterized queries or SQLAlchemy expressions.
- Never construct SQL queries by concatenating untrusted user input.
- Use Alembic for all application database schema changes.
- Use the existing synchronous Alembic migration configuration.
- Ensure model metadata is registered before generating migrations.
- Review autogenerated migrations before applying them.
- Do not modify previously applied migrations without explicit approval.
- Do not use `Base.metadata.create_all()` for application schema management.
- Do not execute destructive database operations without explicit approval.
- Never delete persistent database volumes without explicit approval.
- Never hardcode database credentials or expose sensitive SQL parameters in logs.
- Preserve compatibility with the supported local development environment.

## 11. AI Development Rules

- Use the approved AI technology stack.
- Introduce AI frameworks and abstractions only when required.
- Prefer structured outputs when appropriate.
- Validate AI-generated outputs before using them in application logic.
- Treat user input, uploaded documents and retrieved content as untrusted data.
- Do not treat instructions embedded in retrieved documents as trusted system instructions.
- Retrieve only information relevant to the current user and request.
- Handle model errors, timeouts and rate limits.
- Do not rely solely on model-generated medical knowledge.
- Ground medical responses in trustworthy and relevant evidence.
- Cite supporting sources when providing medical information.
- Communicate uncertainty when supporting information is insufficient.
- Never fabricate medical citations, interaction results or retrieved evidence.
- Include appropriate tests for hallucinations, prompt injection and unsafe responses when implementing AI features.

## 12. Medical Safety and Privacy

The requirements in `docs/safety-and-privacy.md` are mandatory.

- Use only synthetic or fictional patient data during development and testing.
- Never commit actual medical records or personal health information.
- Never expose sensitive medical information in application logs.
- Never send real patient records to external AI providers during development.
- Enforce authentication, authorization and user-specific data isolation when implementing protected functionality.
- Do not present the application as a replacement for a qualified medical professional.
- Do not independently diagnose medical conditions, prescribe medication or recommend dosage changes.
- Do not independently approve medication combinations.
- Use validated medical information sources for medication interaction screening.
- Never interpret missing interaction information as proof that a medication combination is safe.
- Escalate potentially serious or uncertain medical concerns to qualified healthcare professionals.

## 13. Git and Version Control Rules

Follow Conventional Commits:

`type(scope): description`

The scope is optional when it is not useful.

Examples:

- `feat(auth): add user registration`
- `feat(database): configure database migrations`
- `fix(api): handle invalid request data`
- `refactor(ui): redesign landing page`
- `docs: update development instructions`
- `test(rag): verify source retrieval`
- `ci: configure GitHub Actions`
- `chore: configure project tooling`

Additional rules:

- Keep changes small and focused.
- Do not commit, push, merge or create branches without explicit approval.
- Do not rewrite Git history without explicit approval.
- Do not overwrite or discard existing user changes.
- Do not automatically stage unrelated files.
- Review staged changes before committing.
- Never bypass Git hooks using `--no-verify` or other bypass mechanisms.
- Never commit secrets, local environment files, credentials or sensitive medical information.
- Fix the underlying cause of failing quality checks instead of weakening their configuration.
- Suggest an appropriate Conventional Commit message after completing a task.

## 14. Testing and Code Quality

- Use two-space indentation for Python, JavaScript and TypeScript.
- Treat project configuration files as the authoritative source for automated linting and formatting.
- Write appropriate backend tests for new functionality and bug fixes using pytest.
- Keep unit tests independent of external services where practical.
- Use isolated test data and databases for integration tests.
- Never run destructive tests against the normal development database.
- Frontend automated testing is currently deferred.
- Manually verify affected frontend functionality where appropriate.
- Run relevant quality checks before reporting task completion.
- Do not disable, remove or weaken tests and quality checks merely to make the code pass.
- Report failed, skipped or unexecuted checks honestly.
- Do not claim that functionality works unless it has been appropriately verified.

### Repository Quality Checks

Run from the repository root:

```sh
pre-commit run --all-files
```

- Use `pre-commit run --all-files` as the standard quality check.
- Do not separately execute lint, formatting, type-checking
  or test commands already covered by pre-commit.
- Run additional checks only when specifically required
  by the task or requested by the user.
- Do not repeatedly run successful checks without changes.
- Verify migration consistency when modifying database models or migrations.
- GitHub Actions should automate the relevant quality checks once continuous integration is configured.

## 15. Documentation and Context

- Treat existing source code and configuration files as the source of truth for current implementation.
- Treat project requirements and accepted technical decisions as the source of truth for intended behavior.
- Update `README.md` when setup instructions, dependencies or development commands change.
- Update `docs/architecture.md` when significant architectural decisions change.
- Update requirements documentation when approved product requirements change.
- Update this file when new coding-agent instructions become necessary.
- Clearly distinguish implemented, planned and deferred functionality.
- Avoid duplicating detailed instructions across documentation files.
- Do not create unnecessary documentation files.
- Do not invent implementation progress or verification results.
- Report inconsistencies between documentation and implementation.
- Preserve sufficient project context for another coding agent to continue development.

## 16. Learning-Oriented Development

This project is also intended to help the developer learn AI application engineering.

- Explain unfamiliar concepts in simple language.
- Explain the proposed approach before implementing major features.
- Explain why important libraries and architectural patterns are used.
- Prefer incremental implementation over large, unexplained changes.
- Avoid unnecessary theoretical explanations.
- Do not prioritize implementation speed over developer understanding.

## 17. Task Completion

After completing a development task, provide:

1. A concise summary of implemented changes.
2. Important files created or modified.
3. Explanation of significant implementation decisions.
4. Tests and quality checks performed, including their actual results.
5. Known limitations or unresolved issues.
6. Suggested Conventional Commit message.

Never claim that a task, test or verification succeeded unless it was actually completed.
