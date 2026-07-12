# Enhanzer Full Stack Assignment — Angular + ASP.NET Core

A 2-page web application built for the Enhanzer Full Stack Developer screening assignment.

- **Task 1:** Login page authenticating against the Enhanzer external POS API, persisting the returned `User_Locations` to SQL Server (`Location_Details` table), and issuing a JWT for session management.
- **Task 2:** Purchase Bill form (route-protected) with item autocomplete, batch dropdown populated from the saved locations, live Total Cost / Total Selling calculations, and an item summary table.

## Live Demo

- Frontend: `<https://your-app.netlify.app>`
- API: `<https://yoursite.monsterasp.net>`

> Note: hosted on free tiers — the first request after idle may take a few seconds (cold start).

**Test credentials:** `info@enhanzer.com` / `Welcome#3`

## Tech Stack

| Layer     | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | Angular <version> (standalone components, signals), Angular Material, SCSS |
| Backend   | ASP.NET Core 8 Web API, C#                                        |
| Database  | SQL Server, Entity Framework Core 8                               |
| Auth      | JWT Bearer tokens                                                 |

## Architecture

```
Angular (login form)
   → Enhanzer.Api  POST /api/auth/login
        → External Enhanzer POS API (GetLoginData)
        → Save User_Locations → SQL Server (Location_Details)
   ← JWT + locations
Angular (purchase bill, guarded route)
   → Enhanzer.Api  GET /api/locations  [Authorize]
```

The external API is proxied through the backend (rather than called from the browser) so that the login call and the database save happen as one atomic operation, and no external API contract is exposed to the client.

### Key decisions

- **Explicit JSON serialization** for the external API call — the payload requires exact field names (`API_Action`, `Pw`), so the default camelCase naming policy is bypassed.
- **Route guard + HTTP interceptor** — the Purchase Bill page is protected by a functional `CanActivateFn` guard; a functional interceptor attaches the JWT to outgoing requests.
- **Signals + `computed()`** for the live bill calculations and summary — Total Cost, Total Selling, Total Items, and Total Quantity derive automatically from form/table state.
- **Calculations** per the spec: `Total Cost = (StandardCost × Qty) − Discount% of subtotal`, `Total Selling = StandardPrice × Qty`.

## Project Structure

```
├── Enhanzer.Api/            # ASP.NET Core 8 Web API
│   ├── Controllers/         # AuthController, LocationsController
│   ├── Services/            # AuthService (external API + persistence + JWT)
│   ├── Models/              # Entities, DTOs, External API contracts
│   └── Data/                # AppDbContext (EF Core)
├── enhanzer-client/         # Angular app
│   └── src/app/
│       ├── core/            # services, guards, interceptors, models
│       ├── features/        # login, purchase-bill
│       └── shared/
└── database.sql             # SQL Server schema script
```

## Running Locally

### Prerequisites

- .NET 8 SDK
- Node.js <version> + Angular CLI
- SQL Server (Express or LocalDB)

### 1. Database

Either run the script:

1. Create an empty database named `EnhanzerDb`
2. Execute `database.sql` against it

Or let EF Core do it:

```bash
cd Enhanzer.Api
dotnet ef database update
```

### 2. Backend

Update the connection string in `Enhanzer.Api/appsettings.json` for your SQL Server instance, then:

```bash
cd Enhanzer.Api
dotnet run
```

API starts on `http://localhost:<port>`.

### 3. Frontend

```bash
cd enhanzer-client
npm install
ng serve
```

Open `http://localhost:4200`. If your API port differs, update the API URL in `src/app/core/services/`.

## Features Checklist

- [x] Login via external Enhanzer API (exact request contract)
- [x] Locations persisted to SQL Server `Location_Details` on successful login
- [x] Meaningful validation and error messages (invalid credentials vs. network errors)
- [x] JWT session, stored in sessionStorage
- [x] Purchase Bill route protected by auth guard
- [x] Item autocomplete (Mango, Apple, Banana, Orange, Grapes, Kiwi, Strawberry)
- [x] Batch dropdown populated from `Location_Details`
- [x] Live Total Cost / Total Selling calculations
- [x] Items table with running Total Items / Total Quantity summary
- [x] Loading indicators, responsive layout, strong typing throughout

## Notes

- Session storage was chosen for the JWT for simplicity in an assignment context; httpOnly cookies would be the production-grade choice.
- Production secrets (connection string, JWT key) should be supplied via environment configuration rather than committed settings; noted here for transparency.

---

Built by **ViroKalu** — <https://github.com/virokalu/EnhanzerWeb>