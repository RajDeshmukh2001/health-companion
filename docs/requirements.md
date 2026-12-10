# Project Requirements

## 1. Project Objective

Build an AI-powered personal health information assistant that uses a user's health context to provide understandable, relevant and evidence-informed health information.

## 2. Problem Statement

Health information is often scattered across medical reports, prescriptions, medication lists and personal records.

Users may find it difficult to understand how their existing health conditions, allergies and medications relate to everyday health questions.

Health Companion aims to organize this information and make it easier to understand.

## 3. Target Users

- Individuals who want to organize personal health information.
- Individuals who want to understand medical reports.
- Individuals seeking general information about medications, food and health conditions.

## 4. MVP Functional Requirements

### User Management

- Email/password registration and login through Supabase Auth.
- Registration requires a full name (2–100 characters after trimming).
- Session persistence, refresh, protected navigation and logout.
- Retrieve the current user profile through the authenticated backend API.
- Secure access to personal information.
- User-specific data isolation.

### Health Profile

- Manage existing health conditions.
- Manage allergies.
- Manage current medications.
- Maintain relevant medical history.

### Medical Records

- Upload supported medical documents.
- Extract readable document content.
- Associate documents with the correct user.
- Retrieve and delete uploaded records.

### AI Assistant

- Accept natural-language health questions.
- Retrieve relevant user health context.
- Explain medical information in simple language.
- Provide trustworthy source references where available.
- Communicate uncertainty and limitations.
- Recommend professional consultation when appropriate.

### Health Information Screening

- Identify potential medication interaction concerns using validated information.
- Identify potential allergy-related concerns.
- Explain possible food and medication considerations.
- Clearly distinguish known risks from insufficient information.

### Conversation Management

- Maintain user-specific conversation history.
- Retrieve previous conversations.
- Allow users to start new conversations.

## 5. Non-Functional Requirements

- Responsive and accessible user interface.
- Secure authentication and authorization.
- User-specific data isolation.
- Input validation.
- Consistent error handling.
- Maintainable code structure.
- Reliable AI output handling.
- Privacy-conscious logging.

## 6. Out of Scope for Initial MVP

- OAuth, MFA, password reset and account deletion UI for the initial authentication feature.
- Medical diagnosis.
- Prescription generation.
- Medication dosage recommendations.
- Emergency medical treatment.
- Hospital and pharmacy integrations.
- Wearable device integrations.
- Payment systems.
- Native mobile applications.
- Advanced autonomous medical agents.
- Production use with real patient records.

## 7. MVP Acceptance Criteria

- Users can register, log in, access their own profile and log out.
- Missing, expired or invalid access tokens cannot access protected endpoints.
- Users can manage synthetic health information.
- Users can upload and retrieve supported synthetic medical records.
- The assistant can retrieve relevant user context.
- AI responses clearly communicate their limitations.
- Medical claims are grounded in appropriate evidence.
- Users cannot access another user's private information.
- Configured code quality checks pass.

## 8. Project Status

Educational MVP under development. Requirements may evolve through approved technical and product decisions.
