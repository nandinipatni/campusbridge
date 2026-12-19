# CampusBridge

CampusBridge is a campus placement management application designed to connect students, recruiters, and placement administrators through role-based workflows. It provides a centralised platform for managing student profiles, recruitment drives, job applications, and placement activities.

## Current Implementation

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Zustand, Axios
- **Backend:** Java 21, Spring Boot 3.5.7, Spring JDBC, Spring Security
- **Database:** MySQL 8 with schema definitions, views, triggers, stored procedures, functions, and indexes
- **Authentication:** BCrypt password hashing and JWT-based bearer-token authentication
- **Resume Processing:** Apache PDFBox for extracting text from uploaded PDF resumes
- **Skill Matching:** Catalogue-based skill extraction and rule-based job matching

**Note:** Skill extraction and job matching in the current implementation use predefined catalogues and rule-based comparisons. They are not powered by machine-learning models.

## Key Workflows

### Students
- Register and manage their profiles.
- Upload PDF resumes.
- Browse available jobs and recruitment drives.
- View skill-match information and eligibility.
- Apply for opportunities and track application progress.

### Recruiters
- Manage company profiles and recruitment activities.
- Create and manage job postings.
- Review applicants and their profiles.
- Track candidates through the recruitment pipeline.

### Placement Administrators
- Review and approve company registrations.
- Monitor recruitment drives and placement activities.
- Manage the skill catalogue.
- Access placement-related administrative information.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| State Management | Zustand |
| API Communication | Axios, REST APIs |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL 8, Spring JDBC |
| Resume Processing | Apache PDFBox |
| Version Control | Git |

## Repository Structure

```text
CampusBridge/
|
|-- backend-java/
|   |-- src/
|   |   |-- main/
|   |   |-- test/
|   |-- pom.xml
|   |-- .env.example
|   |-- README.md
|
|-- database/
|   |-- schema.sql
|   |-- views.sql
|   |-- triggers.sql
|   |-- procedures.sql
|   |-- indexes.sql
|   |-- seed_demo.sql
|
|-- frontend/
|   |-- src/
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|
|-- scripts/
|   |-- run-java-backend.cmd
|   |-- run-react-frontend.cmd
|
|-- .gitignore
|-- LICENSE
|-- README.md
```

## Prerequisites

Ensure the following tools are installed:

- JDK 21 or later
- Apache Maven 3.9 or later
- MySQL 8 or later
- Node.js 20 or later
- npm
- Git

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CampusBridge.git
cd CampusBridge
```

Replace `YOUR_USERNAME` with the GitHub account hosting the repository.

### 2. Configure the Database

Create a local MySQL database and a dedicated database user.

Run the SQL scripts against a **fresh development database** in the following order:

```text
database/schema.sql
database/views.sql
database/triggers.sql
database/procedures.sql
database/indexes.sql
database/seed_demo.sql
```

**Important:** `schema.sql` contains destructive `DROP TABLE IF EXISTS` statements. Running it may delete existing tables and their data. Do not execute it against a database containing information you need to preserve.

### 3. Configure Backend Environment Variables

Refer to:

```text
backend-java/.env.example
```

Set the required environment variables in your local environment:

| Variable | Purpose |
|---|---|
| `SERVER_PORT` | Backend server port |
| `DB_URL` | MySQL JDBC connection URL |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret used for JWT signing |
| `JWT_EXPIRATION_MS` | JWT expiration duration |
| `UPLOAD_DIR` | Resume upload directory |

Use a unique database password and a cryptographically secure JWT secret of at least 32 bytes.

Do not commit real credentials, local `.env` files, or production secrets.

### 4. Start the Backend

Open a terminal in the project root and run:

```bash
cd backend-java
mvn clean test
mvn spring-boot:run
```

The backend is configured to use port `8000` by default.

### 5. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite will print the local development URL in the terminal.

### 6. Connect the Frontend and Backend

The frontend currently targets:

```text
http://localhost:8000/api
```

If the backend host or port changes, update:

```text
frontend/src/lib/axios.js
```

## Verification Status

CampusBridge was recovered from an earlier ZIP backup and cleaned for source control.

The available archive contained frontend source files, a Java Spring Boot backend, MySQL scripts, compiled Java output, frontend dependencies, and uploaded resume files. Generated dependencies, compiled output, and uploaded/private files have been excluded from the cleaned source repository.

The accompanying Java migration notes indicate that Maven builds and end-to-end MySQL/browser verification had not been completed. The current test suite contains an application-entry-point smoke test; comprehensive unit, API, and database integration tests remain outstanding.

The backup does not contain the original Python backend, despite an older README referring to one. The available implementation is therefore documented as a Java Spring Boot application. No claim of verified Python-to-Java migration parity is made.

**Build and runtime status must be updated after the project has been successfully built and tested in a local environment.**

## Security and Privacy

- Never commit `.env` files, database passwords, JWT secrets, or other private credentials.
- Do not commit personal resumes, uploaded documents, or real student data.
- Demo seed accounts are intended only for local development.
- Review authentication, authorisation, file-upload validation, storage, and data-retention policies before deployment.
- Configure secure database access, backups, logging, and monitoring before handling real user information.
- This repository represents an academic/local application baseline and is not a production-hardened placement service.

## Roadmap

- Add comprehensive service and controller unit tests.
- Introduce MySQL-backed integration testing.
- Validate role-based authorisation and resource ownership across sensitive endpoints.
- Improve resume-upload validation, storage, and retention.
- Add reproducible local infrastructure and automated CI checks.
- Complete and verify end-to-end workflows.
- Document tested functionality with screenshots and demonstration data.

## Contributors

CampusBridge was developed as a collaborative academic project.

## License

This project is licensed under the [MIT License](LICENSE).