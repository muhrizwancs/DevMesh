# DevMesh Backend (C# / ASP.NET Core / .NET 10 LTS)

This directory contains the authentic **Clean Architecture** modular monolith backend for **DevMesh – Developer Integration Studio**.

> **Note on AI Studio Preview Environment:** Google AI Studio executes the Node.js/Vite React frontend preview. It cannot execute the `.NET 10` runtime or SQL Server directly. Use this solution locally with the .NET 10 SDK and connect the frontend via **Settings → Live ASP.NET Core API**.

## Solution Structure

- `src/DevMesh.Domain` — Entities, enums, and domain exceptions (zero infrastructure dependencies).
- `src/DevMesh.Application` — DTOs, interfaces, FluentValidation validators, `AuthService`, and `ProjectService`.
- `src/DevMesh.Infrastructure` — EF Core SQL Server `DevMeshDbContext`, repositories, PBKDF2 password hashing, JWT issuance, and AES-256-GCM credential encryption.
- `src/DevMesh.Execution` — Workflow execution engine abstractions (`IWorkflowEngine`, `INodeHandler`, `ExecutionContext`).
- `src/DevMesh.API` — Thin ASP.NET Core Web API controllers, middleware, Swagger/OpenAPI, Serilog, CORS, and JWT configuration.
- `tests/DevMesh.UnitTests` — xUnit unit tests.
- `tests/DevMesh.IntegrationTests` — xUnit API integration tests.

## Local Setup

### 1. Prerequisites
- .NET 10 LTS SDK (`dotnet --version`)
- Docker Desktop (for SQL Server 2022) or local SQL Server instance
- `dotnet-ef` CLI tool: `dotnet tool install --global dotnet-ef`

### 2. Start SQL Server
Create `backend/.env` with a strong password:
```env
MSSQL_SA_PASSWORD=Your_Strong_Password_Here!
```
Then run:
```bash
cd backend
docker compose up -d
```

### 3. Configure Secrets (Do Not Commit)
Using User Secrets in `src/DevMesh.API`:
```bash
cd backend/src/DevMesh.API
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=DevMeshDb;User Id=sa;Password=Your_Strong_Password_Here!;TrustServerCertificate=True;"
dotnet user-secrets set "Jwt:SigningKey" "REPLACE_WITH_A_64_CHAR_CRYPTOGRAPHICALLY_RANDOM_SECRET"
dotnet user-secrets set "Encryption:MasterKeyBase64" "REPLACE_WITH_BASE64_ENCODED_32_BYTE_KEY"
```

### 4. Create Initial Migration & Update Database
```bash
cd backend
dotnet ef migrations add InitialCreate --project src/DevMesh.Infrastructure --startup-project src/DevMesh.API
dotnet ef database update --project src/DevMesh.Infrastructure --startup-project src/DevMesh.API
```

### 5. Run the API & Tests
```bash
dotnet run --project src/DevMesh.API
dotnet test
```

Open Swagger UI at `https://localhost:7142/swagger` and configure that URL in the frontend under **Settings**.
