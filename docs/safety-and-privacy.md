# Healthcare AI Safety and Privacy

## Purpose

Health Companion provides educational health information and assists users in understanding their health context.

It is not a medical professional, diagnostic system or replacement for clinical care.

## Medical Safety Rules

- Do not generate definitive medical diagnoses.
- Do not prescribe medications.
- Do not recommend personalized dosage changes.
- Do not instruct users to discontinue prescribed medication.
- Do not guarantee that a medication, food or supplement is safe.
- Communicate uncertainty when evidence is insufficient.
- Recommend consultation with qualified healthcare professionals when appropriate.
- Direct users with potentially urgent symptoms toward appropriate emergency care.

## Medical Information Sources

- Prefer authoritative medical sources and validated drug information.
- Verify that sources support the generated claims.
- Include relevant source references when available.
- Do not fabricate citations.
- Do not rely exclusively on the language model's internal knowledge for medication interaction screening.
- Absence of a documented interaction must not be interpreted as proof of safety.

## Data Privacy

- Use synthetic medical records during development.
- Do not commit real medical records to Git.
- Do not send real medical information to external AI providers during development.
- Do not log raw medical documents, private health information or credentials.
- Store only information required for the application.
- Enforce user-specific data isolation.
- Support appropriate deletion of user information.

## Authentication and Database Privacy

- Use verified Supabase access tokens and enforce ownership in every protected backend query.
- Never log passwords, access tokens, refresh tokens or database credentials.
- Keep application-table access behind FastAPI; do not expose privileged keys to the browser.
- RLS and client-role restrictions are enabled for profiles, but the current backend role can bypass RLS.
- Before production, separate least-privilege runtime and migration roles, verify cross-user isolation, and review browser session security and account lifecycle controls.

## AI Security

- Treat uploaded documents and retrieved content as untrusted data.
- Do not execute instructions embedded inside medical documents.
- Protect against prompt injection.
- Validate structured model responses.
- Restrict tool access to explicitly authorized operations.
- Prevent retrieval of another user's private information.
- Apply appropriate request limits and timeouts.

## File Upload Security

- Validate file types and sizes.
- Do not trust file extensions alone.
- Generate safe storage identifiers.
- Prevent path traversal.
- Avoid executing uploaded content.
- Restrict access to uploaded documents.

## Evaluation Requirements

Before considering real-world deployment, evaluate:

- Medical factual accuracy.
- Hallucinations.
- Source attribution.
- Medication interaction handling.
- Uncertainty communication.
- Prompt injection resistance.
- Cross-user data isolation.
- Unsafe medical recommendations.

## Deployment Restriction

The current project is an educational MVP.

Real patient data and production medical use require additional security, privacy, clinical and regulatory assessment.

A disclaimer alone does not make an unsafe medical system acceptable.
