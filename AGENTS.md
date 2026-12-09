# AI Coding Agent Instructions

## 1. Project Overview

Health Companion is an educational AI-powered healthcare information and decision-support application.

The project aims to demonstrate practical AI engineering concepts while following professional software development practices.

## 2. Project Structure

- **frontend/** — React, Vite and TypeScript application.
- **backend/** — Python and FastAPI application.
- **docs/** — Project requirements, architecture, standards and development context.

## 3. Required Context

Before starting a task, inspect the relevant existing implementation and read docs/development-progress.md.

Read the following documents whenever relevant:

- **docs/requirements.md** — Product requirements and scope.
- **docs/architecture.md** — System architecture.
- **docs/coding-standards.md** — Coding conventions.
- **docs/development-rules.md** — Development rules.
- **docs/safety-and-privacy.md** — Mandatory healthcare and privacy requirements.
- **docs/decisions.md** — Existing technical decisions.

Always read the safety and privacy document before implementing healthcare, AI, authentication or medical-data functionality.

## 4. Technology Stack

#### Current Technologies

- Frontend: React.js, Vite, TypeScript, Tailwind CSS, shadcn/ui and React Router.
- Backend: Python 3.12, FastAPI and Pydantic.
- Package managers: npm for frontend and uv for backend.
- Backend quality tools: Ruff, mypy and pytest.
- Frontend quality tools: ESLint, Prettier and TypeScript.
- Git hooks: pre-commit and Commitlint.
- Version control: Git and GitHub.

#### Planned Technologies

- Database: PostgreSQL with pgvector.
- ORM: SQLAlchemy.
- Database migrations: Alembic.
- AI: Google Gemini API and LangChain.

Planned technologies must not be assumed to be installed or configured. Inspect the existing implementation and dependency files before using them.

Do not introduce alternative frameworks or major dependencies without approval.

## 5. General Development Rules

- Understand the existing codebase before making changes.
- Follow the established project architecture and conventions.
- Prefer simple, readable and maintainable solutions.
- Avoid unnecessary abstractions and overengineering.
- Modify only files relevant to the current task.
- Reuse existing components, utilities and services.
- Use meaningful names for variables, functions, classes and files.
- Do not introduce unnecessary dependencies.
- Do not invent library APIs, configuration options or package versions.
- Prefer official documentation when verifying technical information.
- Ask for clarification when requirements are ambiguous.
- Obtain approval before making major architectural changes.

## 6. Documentation and Dependency Freshness

- Inspect installed dependency versions and lockfiles before suggesting implementations.
- Verify unfamiliar or version-sensitive APIs against current official documentation.
- Avoid deprecated APIs, configuration options and libraries.
- Prefer stable, compatible and maintained solutions.
- Do not invent APIs or claim compatibility without verification.
- If documentation cannot be accessed, disclose the limitation.

## 7. Frontend Rules

- Use TypeScript with strict type checking.
- Avoid unnecessary use of the any type.
- Follow React, Vite and TypeScript conventions.
- Use React Router for client-side routing.
- Keep business logic and AI integrations in the FastAPI backend.
- Never expose sensitive environment variables through VITE_ variables.
- Prefer reusable components where appropriate.
- Maintain responsive and accessible interfaces.
- Handle loading, empty, success and error states.
- Never expose backend secrets or private API keys to the browser.
- Follow the configured ESLint and Prettier rules.

## 8. Backend Rules

- Use Python type annotations.
- Use Pydantic for request and response validation.
- Keep business logic separate from API route handlers.
- Use SQLAlchemy for database operations.
- Use Alembic for database schema migrations.
- Implement consistent error handling.
- Avoid blocking operations inside asynchronous functions.
- Follow the configured Ruff and mypy rules.
- Use environment variables for sensitive configuration.

## 9. AI Development Rules

- Prefer structured outputs when appropriate.
- Validate AI-generated outputs before using them.
- Treat retrieved documents and user input as untrusted data.
- Handle model errors, timeouts and rate limits.
- Do not rely solely on model-generated medical knowledge.
- Cite supporting sources when providing medical information.
- Communicate uncertainty when supporting information is insufficient.
- Never fabricate medical citations or interaction results.
- Include tests for hallucinations, prompt injection and unsafe responses.

## 10. Medical Safety and Privacy

- Use only synthetic or fictional patient data during development.
- Never commit actual medical records or personal health information.
- Never expose sensitive medical information in application logs.
- Never send confidential medical records to unapproved AI providers.
- Do not present the application as a replacement for a qualified medical professional.
- Do not independently prescribe medication or recommend dosage changes.
- Use validated medical information sources for medication interaction screening.
- Never interpret missing interaction information as proof that a medication combination is safe.
- Escalate potentially serious or uncertain medical concerns to qualified professionals.

## 11. Git Rules

Follow Conventional Commits:

`type(scope): description`

Examples:

- `feat(auth): add user registration`
- `fix(api): handle invalid request data`
- `docs: update development instructions`
- `test(rag): verify source retrieval`
- `chore: configure project tooling`

Additional rules:

- Keep changes small and focused.
- Do not commit, push, merge or create branches without explicit approval.
- Do not rewrite Git history without approval.
- Do not overwrite or discard existing user changes.
- Suggest an appropriate commit message after completing a task.
- Never bypass Git hooks using `--no-verify` or other bypass mechanisms.
- Never commit secrets, local environment files, credentials or sensitive medical information.
- Review staged changes before committing.
- Do not automatically stage unrelated files.
- Fix the underlying cause of failing quality checks instead of weakening their configuration.

## 12. Testing and Code Quality

- Use two-space indentation for Python, JavaScript and TypeScript.
- Follow existing project linting and formatting configurations.
- Treat project configuration files as the authoritative source for automated formatting and linting.
- Write appropriate backend tests for new functionality and bug fixes using pytest.
- Frontend automated testing is currently deferred.
- Manually verify affected frontend functionality where appropriate.
- Run relevant quality checks before reporting task completion.
- Use `pre-commit run --all-files` for complete repository quality verification.
- Use the existing Git hooks for automatic code quality and commit message validation.
- Do not disable or weaken quality checks merely to make the code pass.
- Preserve existing quality checks.
- Do not remove failing tests to conceal problems.
- Report failed, skipped or unexecuted checks honestly.
- Do not claim that functionality works unless it has been appropriately verified.

#### Backend Quality Checks

- Ruff linting.
- Ruff formatting.
- mypy type checking.
- pytest automated testing.

#### Frontend Quality Checks

- ESLint.
- Prettier formatting.
- TypeScript type checking.
- Production build verification when appropriate.

## 13. Documentation and Context

- Read relevant project documentation before implementing features.
- Treat the existing source code and configuration files as the source of truth for the current implementation.
- Treat project requirements and accepted technical decisions as the source of truth for intended behavior.
- Update documentation when behavior or architecture changes.
- Record important technical decisions in `docs/decisions.md`.
- Maintain implementation progress in `docs/development-progress.md`.
- Update development progress after completing significant features or milestones.
- Clearly distinguish completed, ongoing, planned and deferred work.
- Avoid duplicating instructions across documentation files.
- If documentation conflicts with the implementation or another project document, report the inconsistency before making significant changes.
- Preserve sufficient project context for another coding agent to continue development.

## 14. Learning-Oriented Development

This project is also intended to help the developer learn AI application engineering.

- Explain unfamiliar concepts in simple language.
- Explain the proposed approach before implementing major features.
- Explain why important libraries and architectural patterns are used.
- Prefer incremental implementation over large, unexplained changes.
- Do not prioritize implementation speed over developer understanding.

## 15. Task Completion

After completing a development task, provide:

1. Summary of implemented changes.
2. Important files created or modified.
3. Explanation of significant implementation decisions.
4. Tests and quality checks performed.
5. Known limitations or unresolved issues.
6. Suggested Conventional Commit message.

Never claim that a task or verification succeeded unless it was actually completed.
