# Chain-IQ Frontend

## Overview
Chain-IQ is a comprehensive web-based platform for cryptocurrency management. It features:
- A user-facing wallet/dashboard for managing crypto assets (BTC, ETH, USDT, etc.), virtual/physical crypto cards, trades, and withdrawals.
- A multi-layered administrative CRM ("Super Admin Panel") for managing leads, agents, team leaders, office managers, audit logs, and performance tracking.

## Tech Stack
- **Framework:** React 19 (Create React App)
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v3 + custom CSS modules
- **State:** React Context API (DataContext, NotificationContext)
- **Icons:** FontAwesome v6
- **Other:** qrcode.react, react-datepicker, react-paginate
- **Package Manager:** npm

## Backend Status
This project is currently a **frontend-only template** — there is no backend or database wired up. All data flows through `src/api.js`, which returns locally seeded mock data (with light `localStorage` persistence so admin edits survive a reload). When a real backend is added later, replace the function bodies in `src/api.js` with `fetch(...)` calls; the function signatures already document the expected contract so the rest of the app does not need to change.

External public APIs that are not "a backend" (e.g. CoinGecko price feeds in `src/pages/Trades.js`) are kept as-is.

## Project Structure
The codebase is split into clearly separated **user** and **admin** sections so their CSS, components, and routes never collide.

- `src/` — CRA entry only
  - `index.js`, `index.css` — App bootstrap
  - `App.js` — Root router; lazy-loads user and admin bundles separately
  - `api.js` — Shared local mock data layer (used by both user and admin)
  - `user/` — User-facing wallet/dashboard
    - `App.css` — User-only styles (loaded only on user routes)
    - `LandingPage.js`, `LoginPage.js`, `Dashboard.js`, `Header.js`, `Sidebar.js`
    - `pages/` — User dashboard pages
    - `components/` — User-only shared components (modals, tables, etc.)
    - `contexts/` — User state providers (DataContext)
    - `navigation.js`, `users.js`, `utils.js`, `knowledgeBase.js`
  - `admin/` — Full admin CRM (loaded only on `/admin/*`)
    - `App.jsx` — Admin routing, top-level state, `RolePage`, `BackofficeLanding`, root `App`
    - `shared.jsx` — Constants (`ROLE`, `LEAD_STATUSES`), contexts (`DataContext`, `NotificationContext`), helpers (`getOfficeName`, `statusClass`, etc.), `initialData`, shared modals (`EditLeadModal`, `KycReviewModal`)
    - `panels/` — One file per role panel
      - `SuperAdminPanel.jsx` (also contains `AllLeadsTable`, `RecycleBin`)
      - `OfficeManagerPanel.jsx` (also contains `OfficeLeadsTable`)
      - `TeamLeaderPanel.jsx`
      - `AgentPanel.jsx` (also exports `AgentLeadDetail`)
    - `admin.css` — **Single, consolidated admin stylesheet** (only CSS file in admin); every selector scoped under `.admin-app`
    - `components/` — Admin-specific UI components (Dashboard, Settings, etc.)
    - `data/` — Admin data mocks
    - `navigation.js`

### Bundle separation
`src/App.js` lazy-loads `LandingPage`, `LoginPage`, `Dashboard`, and `AdminApp` via `React.lazy`. CRA splits each into its own JS+CSS chunk, so visiting `/admin/*` never loads user CSS and vice versa. This is what keeps the two design systems from overriding each other.

## Key Routes
- `/` — Landing page
- `/login` — User login
- `/dashboard/*` — User wallet/dashboard
- `/admin/*` — Admin CRM panel

## Development
```bash
npm start   # Starts dev server on port 5000
npm build   # Builds for production
```

## Deployment
- Type: Static site
- Build command: `npm run build`
- Output directory: `build/`

## App Isolation (April 2026)
The Admin and User UIs are now fully style-isolated:
- **Admin**: All 591 custom CSS classes use the `aax-` prefix; every selector in `src/admin/admin.css` is scoped under `.aax-admin-app`. Bare element selectors (`body`, `input[type="checkbox"]`, `::-webkit-scrollbar`, `::selection`, etc.) are also scoped.
- **User**: All 517 custom CSS classes use the `uux-` prefix; every selector across `src/user/**/*.css` is scoped under `.uux-app`. The wrapper is added in `src/App.js` around all user routes.
- **Zero overlap** between admin and user custom classes. The only shared tokens are 6 Tailwind utility classes (`grid`, `hidden`, `gap-6`, `grid-cols-2/3/4`) which are legitimately framework-generated, not authored by either app.
- Verified: re-running the CSS audit script reports 0 unscoped admin selectors and 0 unscoped user selectors.

## Admin Panel Architecture
The admin app was split (April 2026) from a single ~5,800-line `App.jsx` into one file per panel under `src/admin/panels/`, plus a `shared.jsx` for constants/helpers/contexts/modals. `App.jsx` is now ~570 lines and only handles routing + top-level state.

### Panel Roles & Components
| Role | Component | Route |
|------|-----------|-------|
| Super Admin | `SuperAdminPanel` | `/admin/super-admin/:id` |
| Office Manager | `OfficeManagerPanel` | `/admin/office-manager/:id` |
| Team Leader | `TeamLeaderPanel` | `/admin/team-leader/:id` |
| Agent | `AgentPanel` | `/admin/agent/:id` |

### Admin CSS Architecture (April 2026 Consolidation)
- All 8 prior admin CSS files (`index.css`, `styles.css`, `theme-overrides.css`, `AdminComponents.css`, `SuperAdminPanel.css`, `SuperAdminPanel-Advanced.css`, `Modal.css`, `NotificationToast.css`) were deleted and merged into a single `src/admin/admin.css`.
- Every selector is automatically scoped under `.admin-app` (the wrapper div on the admin App return) so admin styles cannot leak into the User UI under any circumstance — even if both bundles were ever loaded together.
- The token layer at the top of `admin.css` mirrors the User UI design system 1:1 (Binance dark palette: `#0B0E11`, `#1E2026`, `#2B3139`, `#F0B90B`, `#EAECEF`). Legacy token names (`--bg`, `--ciq-*`, `--bg-dark`, `--accent-yellow`, etc.) are kept as aliases pointing to the same User UI hex values, so all historical admin selectors keep rendering correctly without any rewrites.
- The User UI imports nothing from the admin CSS layer (verified). The only cross-import between sides is `globalAddressData` from `src/admin/data/data.js`.

#### User-UI Alignment Layer (sole source of truth for component visuals)
The bottom of `admin.css` contains a **User-UI Alignment Layer** that owns 234 component classes (cards, buttons, inputs, tables, tabs, modals, toasts, badges, dropdowns, sidebar, topbar, lead profile timeline, status workflow, settings cards/grids/fields/toggles, etc.). For each owned class:
- Every legacy rule was **deleted from the file entirely** — not overridden. The script removed 497 legacy rules and 665 selectors (~60KB / 24% of the file).
- Every `!important` declaration in legacy CSS was stripped (292 total). The override layer never uses `!important`.
- Override selectors use `.admin-app.admin-app .X` (specificity 0,3,0) to beat any remaining compound legacy rules from non-owned classes.
- A dedicated structural block at the very end declares the admin shell layout (`.app-shell` flex column, `.body-grid` grid with sidebar/main columns, `.topbar` sticky header, `.body-grid.no-sidebar` collapse rule), since these structural rules were also removed during the legacy purge.

Net result: for every styled admin component, the User-UI Alignment Layer is the only definition in the file. Visual consistency with the User UI is mechanical (same tokens, same treatments) rather than maintained by overrides fighting overrides.

### Design System (legacy class names, still active inside admin.css)
- Classes: `super-admin-card`, `super-admin-table`, `super-admin-table-wrapper`, `super-admin-btn`, `super-admin-input`, `super-admin-select`, `staff-action-btn`, `badge`, `status-indicator`
- Colors: `#F0B90B` (gold), `#45d2a0` (success), `#ff6464` (danger), `#0B0E11` (bg), `#1E2026` (card), `#2B3139` (border), `#EAECEF` (text), `#848E9C` (muted)

### Completed Redesigns
- **SuperAdminPanel — Offices tab**: Collapsible "New Office" form, super-admin-table with inline manager assignment, icon-only action buttons (🔒✏️🔐👁️) with tooltips
- **SuperAdminPanel — Teams tab**: Same pattern — collapsible create form + clean table with icon actions
- **SuperAdminPanel — Lead Upload tab**: CSV drag-drop zone, template download, 10-row preview table, manual entry form, office/team/agent assignment dropdowns, import results display
- **OfficeManagerPanel**: 5-tab layout (Overview/Teams/Agents/Leads/Create) with `omTab` state; always-visible super-admin-card tables, team performance ranking, lead status distribution
- **TeamLeaderPanel**: 4-tab layout (Overview/Agents/Leads/Assign) with `activeTab` state; agent performance table, lead table with search/filter/pagination/bulk-assign, agent workload view

## Notes
- The backend API is a PHP service at `/api.php` (not included in this repo)
- Fallback/mock data is included for offline/development use
- The proxy in package.json points to `http://127.0.0.1:8000` for API requests

## Recent Updates (2026-04-21)
- CRM enhancements pass: status workflow timeline + 60/40 lead profile redesign, Transaction History removed from lead detail
- New Recycle Bin tab in Super Admin (deleted leads + offices/teams/agents)
- Tab reorder: Dashboard first across panels; removed create UI from Office Manager (super-admin-only)
- Comment author tagging now uses currentUser.name; status changes recorded in lead.statusHistory
- Login session tracking (loginSessions array) added to setUserLoginState
- Team Leader: agent table buttons labeled (View / Login·Logout) + Last Login column
- Super Admin row delete button labeled "🗑 Bin"
- Super Admin only: delete buttons for individual comments and status timeline entries on lead profile
