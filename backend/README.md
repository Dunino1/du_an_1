# Task Manager Backend

Spring Boot 3 REST API for Taskflow, configured for Microsoft SQL Server.

## Requirements

- JDK 21
- SQL Server Express / Developer / Standard with TCP/IP enabled

The Maven Wrapper is included; a separate Maven installation is not required.

## Connect to SQL Server Express

For the `.\SQLEXPRESS` instance shown in SSMS:

1. In SSMS, connect to `.\SQLEXPRESS` and create the database:

   ```sql
   IF DB_ID(N'task_manager') IS NULL
       CREATE DATABASE [task_manager];
   ```

2. Ensure SQL Server Authentication (Mixed Mode) is enabled and know the
   `sa` password. Do not send that password in chat or commit it to Git.
3. In `backend\.env`, set:

   ```dotenv
   DB_URL=jdbc:sqlserver://localhost:1433;databaseName=task_manager;encrypt=true;trustServerCertificate=true
   DB_USERNAME=sa
   DB_PASSWORD=your-local-sa-password
   JWT_SECRET_BASE64=your-random-base64-secret
   ```

   `JWT_SECRET_BASE64` must decode to at least 32 bytes. To generate one in
   PowerShell:

   ```powershell
   $bytes = [byte[]]::new(32)
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($bytes)
   $rng.Dispose()
   [Convert]::ToBase64String($bytes)
   ```

4. Run from this directory:

   ```powershell
   $env:DB_URL = 'jdbc:sqlserver://localhost:1433;databaseName=task_manager;encrypt=true;trustServerCertificate=true'
   $env:DB_USERNAME = 'sa'
   $env:DB_PASSWORD = 'your-local-sa-password'
   $env:JWT_SECRET_BASE64 = 'your-generated-base64-secret'
   .\mvnw.cmd spring-boot:run
   ```

   For IntelliJ, put the same values in **Run > Edit Configurations >
   Environment variables**. IntelliJ does not automatically read `.env`.

Flyway applies versioned schema migrations when the application starts.
Hibernate uses `ddl-auto=validate`; it checks the entity mappings and does not
alter the schema. The API listens at `http://localhost:8080`.

The application account needs permission to create tables, indexes, and
constraints in the `task_manager` database on its first run. For local learning,
the `sa` account has those permissions. For deployment, use a dedicated SQL
login with only the required database permissions.

## Troubleshooting SQL Server connections

- If connection fails, verify the SQL Server service `SQL Server (SQLEXPRESS)`
  is running.
- In **SQL Server Configuration Manager**, enable **TCP/IP** for
  `SQLEXPRESS`, then restart the SQL Server service.
- Ensure SQL Server Authentication / Mixed Mode is enabled if connecting as
  `sa`.
- If SQL Server uses a different TCP port, replace `1433` in `DB_URL` with the
  port configured for `SQLEXPRESS`. Using a fixed port avoids relying on SQL
  Server Browser for named-instance discovery.
- Confirm the `task_manager` database already exists. Flyway creates the
  tables, not the database itself.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout` with `Authorization: Bearer <access-token>`
- `/api/tasks`: create, list/search/filter, read, update, and delete tasks
- `GET /api/tasks/statistics`: dashboard statistics for the authenticated user

Tasks are always scoped to the authenticated user. Never accept a client-owned
user ID. Access tokens expire after 15 minutes; logout revokes the presented
token in the database.

## OpenAPI

With the local development profile, open
`http://localhost:8080/swagger-ui.html` or
`http://localhost:8080/v3/api-docs`. The `prod` profile disables both endpoints.

## Tests

Tests use H2 in SQL Server compatibility mode and do not require a running SQL
Server:

```powershell
.\mvnw.cmd test
```
