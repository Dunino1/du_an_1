# Taskflow — Task Manager

A full-stack task management application built as a Java Backend Developer
portfolio project with a React client and Spring Boot REST API.

## Technology

- **Backend:** Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA,
  Flyway, Microsoft SQL Server, Maven
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Containers:** Docker Compose for SQL Server, Spring Boot, and React

## Features

- User registration, BCrypt password hashing, JWT login, and server-side
  logout revocation
- Owner-scoped task API with search, status/priority filters, sorting, and
  pagination
- Dashboard statistics, including overdue tasks
- OpenAPI documentation and backend tests
- Frontend registration/login, protected routes, profile, task CRUD, search,
  status/priority filters, sorting, pagination, and dashboard
- Frontend interaction tests for query parameters, pagination, create/update
  request bodies, and confirmed deletion

## Run locally with the SQL Server Express shown in SSMS

Prerequisites: JDK 21, Node.js 22.12 or newer, and SQL Server Express with
TCP/IP enabled. The screenshot shows the `SQLEXPRESS` instance.

### 1. Create the database

In SSMS, connect to `.\SQLEXPRESS`, click **New Query**, and run:

```sql
IF DB_ID(N'task_manager') IS NULL
    CREATE DATABASE [task_manager];
```

The application runs Flyway migrations at startup to create the tables. Do not
manually create the application tables.

### 2. Configure and run the backend

Copy the example environment file and edit the password to the SQL Server
`sa` password configured on your machine:

```powershell
Set-Location 'E:\laptrinh\CV\duan1\backend'
Copy-Item .env.example .env
```

Generate a Base64 JWT secret containing 32 random bytes:

```powershell
$bytes = [byte[]]::new(32)
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)
```

Paste that value into `JWT_SECRET_BASE64` in `backend\.env`. Keep `.env`
private; it is excluded from Git. IntelliJ does not automatically load `.env`:
add the four environment variables to the `TaskManagerApplication` Run
Configuration (Run > Edit Configurations > Environment variables), or start
the app from the PowerShell terminal after setting them. Then open the project
in IntelliJ, select JDK 21, and run
[TaskManagerApplication.java](./backend/src/main/java/com/example/taskmanager/TaskManagerApplication.java).
PowerShell example:

```powershell
$env:DB_URL = 'jdbc:sqlserver://localhost:1433;databaseName=duan1;encrypt=true;trustServerCertificate=true'
$env:DB_USERNAME = 'sa'
$env:DB_PASSWORD = '0395632230'
$env:JWT_SECRET_BASE64 = 'your-generated-base64-secret'
.\mvnw.cmd spring-boot:run
```

Flyway creates and versions the schema; Hibernate validates the mappings
against it. The API listens at `http://localhost:8080`.

### 3. Run the frontend

In another PowerShell terminal:

```powershell
Set-Location 'E:\laptrinh\CV\duan1\frontend'
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to Spring Boot.
Register a user, then sign in to use the task manager.

## Docker Compose alternative

Docker Desktop is required. The Compose SQL Server container uses port `1433`;
stop any local SQL Server instance using that port first. Copy and edit the
backend `.env` as above, then:

```powershell
Set-Location 'E:\laptrinh\CV\duan1\backend'
docker compose up -d db
docker compose ps
```

Connect in SSMS to `localhost,1433` using login `sa` and the `DB_PASSWORD` from
`.env`, then run the database-creation SQL above. Once `task_manager` exists:

```powershell
docker compose up --build -d
```

The UI is at `http://localhost:5173`. The containerized backend uses the
`prod` profile, so Swagger/OpenAPI is disabled. Local development with the
installed `SQLEXPRESS` instance is the recommended option for the setup in the
screenshot.

## Checks

Backend tests use H2 in SQL Server compatibility mode:

```powershell
Set-Location 'E:\laptrinh\CV\duan1\backend'
.\mvnw.cmd test
```

Frontend tests, build, and lint:

```powershell
Set-Location 'E:\laptrinh\CV\duan1\frontend'
npm ci
npm test
npm run build
npm run lint
```

## API documentation

When running the backend locally, open
[`http://localhost:8080/swagger-ui.html`](http://localhost:8080/swagger-ui.html).
The `prod` profile disables Swagger and OpenAPI endpoints.
