# Backend implementation notes

- Framework: Spring Boot 3.5.7
- Java target: 21
- Build: Maven
- Database access: Spring JDBC / JdbcTemplate and JDBC callable statements
- Authentication: BCrypt + JWT
- Resume extraction: Apache PDFBox

## API groups present in source

- `/api/auth`
- `/api/students`
- `/api/companies`
- `/api/jobs`
- `/api/applications`
- `/api/drives`
- `/api/admin`
- `/api/skills`
- `/api/notifications`

## Verification boundary

The source archive contains the Java backend and MySQL scripts. Its earlier migration notes state that the Maven build/test and MySQL/browser end-to-end testing were not executed when that migration was prepared. The current automated test is only an application-entry-point smoke test. Do not infer full API correctness or Python-backend parity from compilation artifacts included in the ZIP.

The original Python backend is not present in the recovered archive.
