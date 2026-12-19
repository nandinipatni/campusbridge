# CampusBridge API

Spring Boot REST API for CampusBridge. See the repository-root `README.md` for the full local setup and verification boundary.

## Requirements
- JDK 21+
- Maven 3.9+
- MySQL 8+

## Configuration
Set the following environment variables before starting the API:

- `SERVER_PORT` (default `8000`)
- `DB_URL` (default points to local `campusbridge` database)
- `DB_USER` (default `campusbridge_user`)
- `DB_PASSWORD` (required)
- `JWT_SECRET` (required; use a cryptographically random value of at least 32 bytes)
- `JWT_EXPIRATION_MS` (default `86400000`)
- `UPLOAD_DIR` (default `uploads/resumes`)

Do not commit credentials or uploaded resumes.

## Run

```bash
mvn clean test
mvn spring-boot:run
```

The API listens on port 8000 by default. Database-backed routes require the SQL scripts in `../database/` to be loaded into a fresh local development database. The schema script contains destructive DROP statements; do not run it against valuable data.

## Current limitations

The recovered archive's original migration notes state that Maven and end-to-end MySQL/browser testing were not performed at migration time. The current automated test is only a smoke test. Treat the API as an unverified baseline until meaningful tests and local end-to-end checks pass.
