# Activa — System Admin Backoffice (Angular 21 Standalone)

**Activa**: Centralized Platform Governance, Moderation, and Telemetry Command Center  
**Target Persona**: **Super Administrator** (Platform Governance Lead, Trust & Safety Officer, System Admin)  
**Location**: `C:\Development\ACTIVA\Activa-backoffice`  
**Framework**: Modern Angular (v21 / Standalone Architecture / Signals / Tailwind CSS)

---

## 🏛️ Enterprise Angular Architecture

This project strictly adheres to the modern Angular enterprise structure modeled after [`POS_SAAS/POS_Portal`](file:///C:/Development/POS_SAAS/POS_Portal):

- **Standalone Components & Signals**: Zero legacy `NgModule` boilerplate. Full reactive state management powered by Angular Signals (`signal<T>`, `computed()`, `effect()`) in `BackofficeService`, `ThemeService`, and `AuthService`.
- **App Shell & Layout**: Centralized `LayoutComponent` coordinating `<app-sidebar>`, `<app-header>`, `<router-outlet>`, and `<app-toast-container>`.
- **Modular Directory Organization**:
  - `src/app/models/`: Strongly typed TypeScript interfaces conforming directly to ASP.NET Core `BackofficeController.cs` DTOs.
  - `src/app/services/`: Injectable services with Signals and HTTP operations (`BackofficeService`, `ThemeService`, `AuthService`, `SidebarService`, `ToastService`).
  - `src/app/interceptors/`: Functional `auth.interceptor.ts` attaching JWT bearer tokens.
  - `src/app/guards/`: `admin.guard.ts` ensuring SuperAdmin authorization.
  - `src/app/shared/`: Header, Sidebar, BanModal, DiffModal, ToastContainer.
  - `src/app/pages/`: Dedicated feature views with lazy loading (`loadComponent`).

---

## 📄 Dedicated Administrative Modules

| Route | Component | Purpose & Backend Wiring |
| :--- | :--- | :--- |
| `/dashboard` | `DashboardComponent` | Live telemetry (`PlatformMetricsDto`), active retention rates, top communities, and system health status |
| `/users` | `UsersComponent` | User directory table with search, role filters, suspension modal (`POST /users/{id}/ban`), restoration, role elevation, and CSV export |
| `/groups` | `GroupsComponent` | Multi-tenant community oversight, category filters, verified badges toggle, and freeze/resume controls |
| `/moderation` | `ModerationComponent` | Trust & Safety inbox for crowdsourced flags on questions and answers, reason review, and censorship/removal (`DELETE /discussions/{targetType}/{id}`) |
| `/surveys` | `SurveysComponent` | Interactive onboarding survey question builder (`POST /surveys/questions`) with option-to-category-tag mapping |
| `/audit-logs` | `AuditLogsComponent` | Regulatory event log (`GET /audit-logs`) with entity/action filtering, IP tracking, CSV export, and an interactive **JSON Diff Viewer** inspecting `oldValueJson` vs `newValueJson` |
| `/settings` | `SettingsComponent` | BRD reputation point weighting formulas (+15 accepted answer, +10 upvote, +5 question, -2 downvote), live API endpoint switcher & test ping |

---

## 🔌 Dual Data Engine (Signals Mock Store & Live ASP.NET Core API)

- **Mock Mode**: Pre-populated with realistic seed data in `mock-data.ts` and persists changes reactively in `localStorage('activa_backoffice_state_v1')`.
- **Live Mode**: Easily toggled from the Settings page. Calls ASP.NET Core API at `http://localhost:5000/api/v1/backoffice/*` with JWT authorization.

---

## 🚀 Development & Preview

```powershell
# Navigate to the backoffice directory
cd C:\Development\ACTIVA\Activa-backoffice

# Install dependencies (if not already installed)
npm install

# Start the Angular development server
npm start
# or: ng serve --port 4200
```
Open `http://localhost:4200` in your web browser.

> [!NOTE]
> The previous standalone static HTML build has been archived safely to `Activa-backoffice/static-legacy/`.
