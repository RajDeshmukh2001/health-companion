# AI Coding Agent Instructions

## 1. Project Overview

Health Companion is an educational AI-powered healthcare information and decision-support application.

The project aims to demonstrate practical AI engineering concepts while following professional software development practices.

## 2. Technology Stack

- Frontend: React.js, TypeScript, Tailwind CSS and shadcn/ui.
- Backend: Python, FastAPI, Pydantic, SQLAlchemy and Alembic.
- Database: PostgreSQL with pgvector.
- AI: Google Gemini API and LangChain.
- Package managers: npm for frontend and uv for backend.
- Version control: Git and GitHub.

Do not introduce alternative frameworks or major dependencies without approval.

## 3. General Development Rules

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

## 4. Frontend Rules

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

## 5. Backend Rules

- Use Python type annotations.
- Use Pydantic for request and response validation.
- Keep business logic separate from API route handlers.
- Use SQLAlchemy for database operations.
- Use Alembic for database schema migrations.
- Implement consistent error handling.
- Avoid blocking operations inside asynchronous functions.
- Follow the configured Ruff and mypy rules.
- Use environment variables for sensitive configuration.

## 6. AI Development Rules

- Prefer structured outputs when appropriate.
- Validate AI-generated outputs before using them.
- Treat retrieved documents and user input as untrusted data.
- Handle model errors, timeouts and rate limits.
- Do not rely solely on model-generated medical knowledge.
- Cite supporting sources when providing medical information.
- Communicate uncertainty when supporting information is insufficient.
- Never fabricate medical citations or interaction results.
- Include tests for hallucinations, prompt injection and unsafe responses.

## 7. Medical Safety and Privacy

- Use only synthetic or fictional patient data during development.
- Never commit actual medical records or personal health information.
- Never expose sensitive medical information in application logs.
- Never send confidential medical records to unapproved AI providers.
- Do not present the application as a replacement for a qualified medical professional.
- Do not independently prescribe medication or recommend dosage changes.
- Use validated medical information sources for medication interaction screening.
- Never interpret missing interaction information as proof that a medication combination is safe.
- Escalate potentially serious or uncertain medical concerns to qualified professionals.

## 8. Git Rules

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

## 9. Testing and Code Quality

- Write appropriate tests for new functionality and bug fixes.
- Run relevant linting, formatting and type checks.
- Run relevant tests before reporting completion.
- Do not disable quality checks merely to make the code pass.
- Do not remove failing tests to conceal problems.
- Report failed or skipped checks honestly.

## 10. Documentation and Context

- Read relevant project documentation before implementing features.
- Update documentation when behavior or architecture changes.
- Record important technical decisions in docs/decisions.md once available.
- Maintain implementation progress in docs/development-progress.md once available.
- Preserve sufficient project context for another coding agent to continue development.

## 11. Learning-Oriented Development

This project is also intended to help the developer learn AI application engineering.

- Explain unfamiliar concepts in simple language.
- Explain the proposed approach before implementing major features.
- Explain why important libraries and architectural patterns are used.
- Prefer incremental implementation over large, unexplained changes.
- Do not prioritize implementation speed over developer understanding.

## 12. Task Completion

After completing a development task, provide:

1. Summary of implemented changes.
2. Important files created or modified.
3. Explanation of significant implementation decisions.
4. Tests and quality checks performed.
5. Known limitations or unresolved issues.
6. Suggested Conventional Commit message.

Never claim that a task or verification succeeded unless it was actually completed.