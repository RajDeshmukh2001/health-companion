# Development Rules

## Do's

- Understand the requirement before implementing it.
- Inspect existing code and configurations.
- Check current official documentation for version-sensitive implementations.
- Verify installed dependency versions.
- Prefer stable and compatible solutions.
- Make small, focused changes.
- Reuse existing functionality.
- Validate external input and API responses.
- Handle errors explicitly.
- Consider security and privacy during implementation.
- Keep dependencies and lockfiles consistent.
- Run relevant quality checks.
- Document important technical decisions.
- Update the existing Notion ticket and relevant documentation after meaningful milestones.
- Explain unfamiliar concepts in simple language.
- Ask for clarification when necessary.

## Don'ts

- Do not implement features outside the requested scope.
- Do not use deprecated APIs without an explicitly justified compatibility requirement.
- Do not invent library methods or configuration options.
- Do not introduce unnecessary dependencies.
- Do not overengineer simple requirements.
- Do not create unused folders, classes or abstractions.
- Do not duplicate existing functionality.
- Do not hardcode secrets or environment-specific values.
- Do not expose private credentials in frontend code.
- Do not ignore errors or suppress warnings without justification.
- Do not disable linting, type checking or tests to hide problems.
- Do not bypass Git hooks.
- Do not overwrite unrelated user changes.
- Do not commit, push or merge without permission.
- Do not claim successful execution without verification.
- Do not use real patient information during development.
- Do not modify Supabase-managed objects except approved integration migrations.
- Do not treat RLS as sufficient protection for privileged backend connections.

## Dependency Management

- Use npm for frontend dependencies.
- Use uv for backend dependencies.
- Commit dependency lockfiles.
- Verify compatibility before adding dependencies.
- Avoid unrelated dependency upgrades.
- Obtain approval before major dependency changes.

## Implementation Workflow

1. Understand the task.
2. Read relevant project documentation.
3. Inspect existing implementation.
4. Verify technical requirements and current APIs.
5. Implement the smallest complete solution.
6. Run relevant checks.
7. Review the changes.
8. Update documentation when necessary.
9. Suggest an appropriate commit message.

## Definition of Done

A task is complete when:

- The requested functionality is implemented.
- Relevant acceptance criteria are satisfied.
- Existing behavior is preserved.
- Applicable quality checks pass.
- Security and privacy concerns are addressed.
- Relevant documentation is updated.
- Remaining limitations are communicated.
