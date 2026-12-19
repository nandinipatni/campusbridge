# SkillSync — Campus Placement Management System

**Repository:** [nandinipatni/campusbridge](https://github.com/nandinipatni/campusbridge)  
**Project type:** Full-stack academic software engineering project  
**Status:** Local implementation with documented manual verification; not deployed as a public production service.

SkillSync is a role-based campus placement management application that brings student profiles, recruiter workflows and placement administration into one platform. The repository is named **CampusBridge**; the application/report title is **SkillSync**.

## Product overview

The application supports three user roles:

- **Students** — maintain a placement profile, upload a PDF resume, review catalogue skills extracted from the resume, browse jobs, view CGPA eligibility and rule-based skill-match information, apply and track application status.
- **Recruiters / company users** — manage recruitment drives, publish job profiles, review applicants and move candidates through a hiring pipeline.
- **Placement administrators** — review company approvals, monitor drives, manage the skill catalogue and view placement-related dashboard information.

## Application screenshots

The following screenshots are taken from the project's final academic report and show the locally demonstrated application interface.

### Landing page

![SkillSync landing page](docs/screenshots/landing-page.png)

### Student experience

| Student dashboard | Student profile and resume workflow |
|---|---|
| ![Student dashboard](docs/screenshots/student-dashboard.png) | ![Student profile and resume upload](docs/screenshots/student-profile-resume.png) |

### Recruiter and administrator experience

| Recruiter dashboard | Placement administrator dashboard |
|---|---|
| ![Recruiter dashboard](docs/screenshots/recruiter-dashboard.png) | ![Placement administrator dashboard](docs/screenshots/placement-admin-dashboard.png) |

### Skill catalogue management

![Administrator skill library](docs/screenshots/skill-library.png)

## Core capabilities

- Role-aware registration, sign-in and access control.
- Password hashing with BCrypt and JWT bearer-token authentication.
- Student profile management and PDF resume upload.
- Resume text extraction using Apache PDFBox.
- Catalogue-based skill identification with student review/confirmation.
- Job discovery with minimum-CGPA eligibility information.
- Rule-based skill matching against job requirements.
- Recruitment-drive and job-posting management.
- Application submission, application history and duplicate-application prevention.
- Recruiter candidate pipeline and application-stage updates.
- Placement-administrator company approvals, drive monitoring and skill-library management.
- MySQL relational schema with views, stored procedures, triggers and indexes.

> **Matching approach:** Resume skill identification uses text matching against a predefined skill catalogue. Job matching uses rule-based comparisons and a database match-score function. These features are not presented as machine-learning or generative-AI functionality.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Client state and routing | Zustand, React Router |
| API communication | Axios, REST APIs |
| Backend | Java 21, Spring Boot 3.5.7, Spring JDBC |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL 8 |
| Resume processing | Apache PDFBox |
| Version control | Git and GitHub |

## Architecture

```mermaid
flowchart LR
    U[Student / Recruiter / Placement Officer] --> FE[React 18 + Vite frontend]
    FE -->|HTTP REST requests + JWT| API[Spring Boot REST API]
    API --> SEC[Spring Security + JWT validation]
    SEC --> JDBC[Spring JDBC]
    JDBC --> DB[(MySQL 8)]
    API --> PDF[Apache PDFBox]
    PDF --> API
```

The React client communicates with the Spring Boot backend through REST endpoints. The backend applies authentication and role-aware authorization, performs application logic and accesses MySQL through Spring JDBC. Apache PDFBox extracts text from uploaded PDF resumes; the extracted text is checked against the platform's skill catalogue.

## Repository structure

```text
CampusBridge/
├── backend-java/
│   ├── src/main/java/com/skillsync/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── exception/
│   │   ├── security/
│   │   └── util/
│   ├── src/main/resources/
│   ├── src/test/
│   ├── .env.example
│   └── pom.xml
├── database/
│   ├── schema.sql
│   ├── views.sql
│   ├── triggers.sql
│   ├── procedures.sql
│   ├── indexes.sql
│   └── seed_demo.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── store/
│   ├── package.json
│   └── vite.config.js
├── scripts/
├── docs/
│   └── screenshots/
└── README.md
```

## Run locally

### Prerequisites

- JDK 21 or later
- Apache Maven 3.9 or later
- MySQL 8 or later
- Node.js 20 or later and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/nandinipatni/campusbridge.git
cd campusbridge
```

### 2. Create and initialise a development database

Create a local MySQL database and a dedicated development user. Execute the scripts against a **fresh development database**, in this order:

```text
database/schema.sql
database/views.sql
database/triggers.sql
database/procedures.sql
database/indexes.sql
database/seed_demo.sql
```

**Warning:** `schema.sql` contains `DROP TABLE IF EXISTS` statements. Running it can delete existing tables and data. Never run it against a database containing information you need to preserve.

### 3. Configure backend environment variables

Use `backend-java/.env.example` as a reference. Set these variables in your local shell/environment; the application does not automatically load a `.env` file unless you configure a loader separately.

| Variable | Purpose |
|---|---|
| `SERVER_PORT` | Backend port (default: `8000`) |
| `DB_URL` | MySQL JDBC connection URL |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | JWT signing secret; use a strong random secret of at least 32 bytes |
| `JWT_EXPIRATION_MS` | Token expiry in milliseconds |
| `UPLOAD_DIR` | Local resume upload directory |

Do not commit real credentials, local `.env` files, personal resumes or production secrets.

### 4. Start the backend

From the repository root:

```bash
cd backend-java
mvn clean test
mvn spring-boot:run
```

The backend uses port `8000` by default.

### 5. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local development URL (typically `http://localhost:5173`). The frontend API client is configured for `http://localhost:8000/api` in `frontend/src/lib/axios.js`.

## Verification notes

The final project report records local browser/API/database checks for the demonstrated workflows. Reported observations include:

| Workflow | Evidence recorded in the project report |
|---|---|
| Student and company sign-in | Successful role-specific sign-in observed |
| Resume upload and extraction | Upload returned HTTP 200; 11 catalogue skills displayed and persisted after refresh |
| Job discovery and eligibility | Five opportunities displayed; CGPA eligibility labels observed |
| Skill matching | A 100% rule-based score displayed for the tested student/job case |
| Application submission | Successful application response observed |
| Duplicate application | Second submission rejected with an “Already applied” response |
| Recruiter pipeline | Four demonstration candidates displayed across application stages |
| Administrator workflows | Dashboard, company approvals, drive monitor and skill library screens captured |

These are **manual demonstration results reported for the local project**, not independent benchmark results or proof of production readiness. The repository's automated test coverage is limited; comprehensive unit, API and database integration tests are future work. The application has not been deployed as a public production service.

## Limitations and future work

- Add comprehensive unit, API and MySQL integration tests.
- Add repeatable end-to-end tests and CI checks.
- Strengthen resume file validation, storage controls and retention handling.
- Improve skill extraction for synonyms and formatting variations.
- Review authorization, resource ownership and file-upload security.
- Add deployment automation, HTTPS, monitoring, backups and operational documentation.
- Improve accessibility and test responsive layouts across devices.

## Team project and attribution

SkillSync was developed as a collaborative academic project. This repository documents the shared implementation. Individual contributions should be described separately and accurately by each contributor; do not interpret the full project feature list as work completed independently by one person.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
