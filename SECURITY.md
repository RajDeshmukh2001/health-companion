# Security Policy

## Project Status

Health Companion is an educational project under active development.

It is not approved for production medical use or processing real patient records.

## Reporting Vulnerabilities

Report security vulnerabilities privately to the repository maintainer.

Use GitHub private vulnerability reporting if enabled.

Do not publish sensitive vulnerability details in public issues.

Include:

- A description of the vulnerability.
- Affected functionality.
- Steps to reproduce.
- Potential impact.
- Suggested mitigation, if available.

Do not include real medical information, passwords, tokens or other secrets.

## Security Requirements

- Protect credentials and API keys.
- Enforce authentication and authorization.
- Validate external input.
- Protect user-specific data.
- Use secure database access.
- Treat uploaded documents as untrusted.
- Review dependency vulnerabilities.
- Avoid exposing sensitive information through logs or error responses.

## Known Development Limitations

The backend currently connects using a privileged Supabase PostgreSQL role that can bypass RLS. Application-level ownership checks are mandatory. Separate restricted runtime and migration roles, verify data isolation and review session security before production. Only synthetic data is permitted; the development backend must not be publicly exposed.

## Sensitive Data

Real patient information must not be used during development.

Use synthetic records for development, testing and demonstrations.

Refer to `docs/safety-and-privacy.md` for additional healthcare AI safety requirements.

## Responsible Disclosure

Allow the maintainer reasonable time to investigate and resolve reported vulnerabilities before publicly disclosing technical details.
