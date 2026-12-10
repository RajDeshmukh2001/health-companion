# Coding Standards

## General Standards

- Write readable, maintainable and self-explanatory code.
- Use meaningful names for variables, functions, classes and files.
- Keep functions focused on a clear responsibility.
- Avoid unnecessary duplication.
- Avoid premature optimization and abstraction.
- Add comments when they explain non-obvious reasoning.
- Follow the existing project structure.

## Python Standards

- Use two-space indentation as a project-specific convention.
- Use snake_case for variables, functions and modules.
- Use PascalCase for classes.
- Use UPPER_SNAKE_CASE for constants.
- Add type annotations to function parameters and return values.
- Use Pydantic for API request and response validation.
- Keep business logic separate from HTTP request handling.
- Use specific exceptions instead of broad exception handling where possible.
- Do not silently ignore exceptions.
- Avoid blocking operations inside asynchronous functions.
- Follow Ruff and mypy configurations.

## FastAPI Standards

- Organize endpoints by feature.
- Use appropriate HTTP methods and status codes.
- Validate all external input.
- Define response models where appropriate.
- Use dependency injection for shared dependencies.
- Enforce authorization on protected resources using the shared `CurrentUser` dependency and verified user UUID.
- Never trust client-supplied ownership identifiers.
- Avoid returning sensitive internal fields.
- Do not expose internal exception details to clients.

## TypeScript Standards

- Use strict TypeScript.
- Avoid explicit `any`.
- Use `unknown` for untrusted values and validate them.
- Use camelCase for variables and functions.
- Use PascalCase for components, interfaces and types.
- Use UPPER_SNAKE_CASE for constants.
- Use kebab-case for application filenames.
- Preserve conventional framework entry-point filenames.

## React Standards

- Use functional components and hooks.
- Follow React's rules of hooks.
- Keep components focused and reusable.
- Use local state when sufficient.
- Introduce shared state management only when necessary.
- Avoid unnecessary effects and memoization.
- Use accessible semantic HTML.
- Handle loading, empty, error and success states.
- Keep API communication outside presentation components.

## UI Standards

- Use Tailwind CSS for styling.
- Reuse shadcn/ui components where appropriate.
- Maintain consistent spacing, typography and colors.
- Ensure responsive layouts.
- Provide accessible labels and keyboard interactions.
- Do not introduce additional UI libraries without justification.

## Database Standards

- Use descriptive table and column names.
- Use migrations for schema changes.
- Define appropriate constraints and relationships.
- Preserve Supabase-managed schemas; review Alembic migrations and keep RLS enabled.
- Use parameterized queries or ORM operations.
- Never concatenate untrusted input into SQL.
- Introduce indexes based on actual query requirements.

## Testing Standards

- Use pytest for backend automated tests.
- Cover important business rules and failure scenarios.
- Use synthetic test data.
- Frontend automated testing is deferred.
- Never remove or weaken tests merely to make checks pass.

## Formatting and Quality

The project's configuration files are authoritative for automated formatting and linting.

Use Ruff, mypy, ESLint, Prettier and TypeScript checks as configured.

Run `pre-commit run --all-files` for complete local quality verification.
