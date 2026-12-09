# Contributing Guidelines

## Prerequisites

- Git
- Node.js and npm
- Python
- uv
- VS Code or another suitable editor

## Local Setup

Clone the repository and open its root directory.

### Backend

From the backend directory:

- Run `uv sync --locked`.
- Create `.env` from `.env.example`.
- Run `uv run fastapi dev app/main.py`.

### Frontend

From the frontend directory:

- Run `npm ci`.
- Create `.env` from `.env.example`.
- Run `npm run dev`.

### Git Hooks

From the repository root:

- Run `uv tool install pre-commit`.
- Run `pre-commit install --install-hooks`.

## Development Workflow

- Read the relevant project documentation.
- Keep changes focused.
- Follow existing coding standards.
- Use meaningful branch names when working on separate branches.
- Run relevant checks.
- Review staged changes before committing.

## Branch Naming

- `feature/feature-name`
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
