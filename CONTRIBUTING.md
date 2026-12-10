# Contributing Guidelines

## Prerequisites

- Git
- Node.js and npm
- Python 3.12 (managed by uv)
- uv
- VS Code or another suitable editor
- Dedicated Supabase development project (see [README](README.md))

## Local Setup

Clone the repository and open its root directory.

### Backend

From the backend directory:

- Run `uv sync --locked`.
- Create `.env` from `.env.example` if absent and configure Supabase database, SSL and Auth settings as described in README.
- Apply reviewed migrations with `uv run alembic upgrade head`.
- Run `uv run fastapi dev app/main.py`.

### Frontend

From the frontend directory:

- Run `npm install`.
- Create `.env` from `.env.example`.
- Run `npm run dev`.

### Git Hooks

From the repository root:

- Run `uv tool install pre-commit`.
- Run `pre-commit install --install-hooks`.
- Run `pre-commit install --hook-type commit-msg`.

## Development Workflow

- Read the relevant project documentation.
- Keep changes focused.
- Follow existing coding standards.
- Use meaningful branch names when working on separate branches.
- Run relevant checks.
- Review staged changes before committing.
- Keep `main` stable; use focused branches and pull requests. Review AI-generated review comments before applying changes.

## Branch Naming

- `feat/feature-name`
- `fix/issue-name`
- `refactor/component-name`
- `docs/document-name`
- `chore/task-name`

## Commit Messages

Follow Conventional Commits.

Format: `type(scope): description`

Examples:

- `feat(auth): add login endpoint`
- `fix(frontend): resolve navigation issue`
- `docs: update architecture`
- `chore: configure development tools`
- `refactor(backend): simplify configuration`

## Quality Verification

Run `pre-commit run --all-files` from the repository root.

Git hooks automatically execute configured checks before commits.

Do not bypass failing checks.

## AI-Assisted Contributions

AI coding agents must follow AGENTS.md and relevant project documentation.

Review AI-generated changes before committing them.

## Privacy

Use synthetic medical information only. Never commit secrets or private medical records.
