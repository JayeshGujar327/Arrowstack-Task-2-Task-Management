# TaskFlow

**Personal Kanban board** · Arrowstack Full Stack Development · Task 2

Organize work across Pending, In progress and Completed. Move a card by dragging it or selecting a status. Filter by priority, search titles and check completion and overdue counts.

## Run locally

Use a JDK targeting Java 21, Maven 3.9+, Node.js 24 and npm. Run these PowerShell commands from this repository’s root.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd start
```

Open [TaskFlow](http://127.0.0.1:8082) when Tomcat starts. Use fictional test data and a unique password of at least 10 characters and at most 72 UTF-8 bytes. Stop the server with Ctrl+C before starting another instance.

The start script bundles React with esbuild, runs Maven tests and launches Spring Boot. The server serves the frontend and the REST API on one port. No separate frontend server is required.

## Try it

Add a high-priority task with yesterday’s date. Check the overdue count, move the card to Completed and confirm that the count drops. Edit its title, sign out and sign back in to verify persistence. Use a second test account to check that the first account’s cards stay private.

## Implementation

- React 19 in [frontend/main.jsx](frontend/main.jsx) calls the API with fetch.
- [Spring Boot 3.5.7](backend/src/main/java/in/arrowstack/Application.java) uses Spring Security, BCrypt, signed JWTs and Spring JDBC.
- [Flyway migrations](backend/src/main/resources/db/migration) initialize the H2 database. Local records live under `backend/local-data`.
- [Local setup](docs/LOCAL-RUN.md) also describes the optional MySQL profile. The demonstrated setup used H2.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/register` | Create a user with an email and password |
| POST | `/api/login` | Obtain a bearer token |
| GET | `/api/me` | Read the current profile |
| GET | `/api/admin/members` | List accounts with the administrator role required |
| GET / POST | `/api/items` | List or create your own tasks |
| PUT / DELETE | `/api/items/{id}` | Update or remove an owned record |

Use `Authorization: Bearer <token>` for protected requests. Registration and login are public.

## Tests and limitations

Run `mvn -f backend/pom.xml test` from the repository root. [FlowTest](backend/src/test/java/in/arrowstack/FlowTest.java) uses an isolated H2 database. See the [verification notes](docs/VERIFICATION.md) for observed results.

Each board belongs to one account. Cards have a title, status, priority and optional deadline. The browser compares dates with its local calendar. The top summary covers all cards even when the columns are filtered.

This local demo keeps the token in browser memory. Refreshing requires a new sign-in. Tokens expire after 30 minutes and restarting the server rotates the signing key. Signing out clears the browser token. Production use would require persistent key management, HTTPS and abuse controls.

## Author

[Jayesh Abhaysingh Gujar](https://github.com/JayeshGujar327) · [LinkedIn](https://www.linkedin.com/in/jayesh-gujar-943626315/)
