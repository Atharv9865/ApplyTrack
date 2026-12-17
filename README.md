# ApplyTrack – Personal Job Application Tracker

ApplyTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to help students and job seekers organize, monitor, and analyze their job and internship applications from a single dashboard.

---

## 1. Problem Statement & Project Objective

When applying for internships and full-time roles across multiple company portals, job boards, and campus drives, tracking application stages in scattered spreadsheets or notes quickly becomes error-prone. Important details—such as which assessment is pending, when an application was submitted, or which job URL corresponds to an upcoming interview—are easy to lose.

**Objective:** Build a reliable, secure, single-user-isolated job application tracking platform where authenticated users can:
- Record and maintain structured job applications in MongoDB.
- Track progress across five hiring stages (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`).
- Search, filter, and sort applications quickly.
- View real-time, database-driven dashboard statistics calculated solely from their own records.

---

## 2. Key Features

- **Authentication & Session Management:** User registration, login, logout, and automatic session restoration (`GET /api/auth/me`) using JWTs stored in secure HTTP-only cookies.
- **Strict Data Isolation:** Every database query is scoped to the authenticated user; non-existent and unauthorized records both return `404` to prevent resource enumeration.
- **Database-Driven Dashboard:** Displays counts for Total Applications, Applied, Assessments, Interviews, Selected, and Rejected, along with a status distribution breakdown and recent applications list.
- **Full Application Lifecycle (CRUD):** Create, list, view details, edit, and delete applications (with confirmation modal before deletion).
- **Search, Filter & Sort:** Debounced search by company name or job role, filtering by status and job type (`Full-time`, `Internship`, `Part-time`), date sorting (`Newest First` / `Oldest First`), and clear empty states.
- **Responsive SaaS Interface:** Clean light theme with a dark slate sidebar, indigo primary accent, inline form validation, loading indicators, and toast notifications.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, JavaScript (ES Modules), React Router DOM 7, Axios, CSS3 |
| **Backend** | Node.js, Express.js 4, JavaScript (ES Modules), Mongoose 8 |
| **Database** | MongoDB Atlas (and `mongodb-memory-server` for isolated automated tests) |
| **Security & Auth** | `jsonwebtoken` (JWT), `bcryptjs`, HTTP-only cookies (`cookie-parser`), strict CORS & Origin/Referer CSRF checks |
| **Testing & API Tools** | Node.js Test Runner (`node:test`), Supertest, Postman |

---

## 4. Application Architecture

ApplyTrack separates the React client (`client/`) from the REST API (`server/`). Browser requests authenticate via an HTTP-only cookie (`token`) sent automatically by Axios (`withCredentials: true`). On the server, requests pass through CORS, JSON parsing, cookie parsing, CSRF origin validation, route-level JWT verification (`protect`), controller logic, and centralized error handling before reaching MongoDB.

```mermaid
flowchart LR
    U["Browser (React + Vite :5173)"] -->|"Axios (withCredentials: true)"| C["CORS + Cookie Parser + CSRF Origin Check"]
    C --> R["Express Routes (/api/auth, /api/applications)"]
    R -->|"Private routes"| M["authMiddleware (Verify JWT Cookie)"]
    M --> CTRL["Controllers (Validation + Ownership Scope)"]
    R -->|"Public auth routes"| CTRL
    CTRL --> DB[("MongoDB Atlas (Users & Applications)")]
    CTRL -->|"Errors"| ERR["errorMiddleware (400 / 401 / 403 / 404 / 409 / 500)"]
```

---

## 5. Folder Structure

```text
ApplyTrack/
├── .gitignore
├── CODE0_LOG.md
├── README.md
├── docs/
│   └── screenshots/
│       ├── add-application.png
│       ├── application-details.png
│       ├── applications-list.png
│       ├── dashboard.png
│       ├── edit-application.png
│       └── mobile-navigation.png
├── postman/
│   └── ApplyTrack.postman_collection.json
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── ApplicationForm.jsx
│       │   ├── ApplicationTable.jsx
│       │   ├── ConfirmDialog.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   └── Toast.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useDebounce.js
│       │   └── useToast.js
│       ├── layouts/
│       │   ├── AuthLayout.jsx
│       │   └── DashboardLayout.jsx
│       ├── pages/
│       │   ├── AddApplicationPage.jsx
│       │   ├── ApplicationDetailsPage.jsx
│       │   ├── ApplicationsPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── EditApplicationPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── NotFoundPage.jsx
│       │   └── RegisterPage.jsx
│       ├── services/
│       │   ├── api.js
│       │   ├── applicationService.js
│       │   └── authService.js
│       ├── styles/
│       │   ├── app.css
│       │   ├── global.css
│       │   └── variables.css
│       ├── utils/
│       │   ├── constants.js
│       │   ├── formatDate.js
│       │   └── validators.js
│       ├── App.jsx
│       └── main.jsx
└── server/
    ├── .env.example
    ├── app.js
    ├── package.json
    ├── server.js
    ├── config/
    │   ├── db.js
    │   └── env.js
    ├── controllers/
    │   ├── applicationController.js
    │   └── authController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── csrfMiddleware.js
    │   └── errorMiddleware.js
    ├── models/
    │   ├── Application.js
    │   └── User.js
    ├── routes/
    │   ├── applicationRoutes.js
    │   └── authRoutes.js
    ├── tests/
    │   ├── applications.test.js
    │   └── auth.test.js
    └── utils/
        ├── ApiError.js
        ├── asyncHandler.js
        ├── token.js
        └── validators.js
```

---

## 6. Screenshots

Actual screenshots captured from the running local application (`http://localhost:5173`):

### Dashboard Overview
![Dashboard Overview](docs/screenshots/dashboard.png)

### Applications List, Search & Filters
![Applications List](docs/screenshots/applications-list.png)

### Add Application Form
![Add Application Form](docs/screenshots/add-application.png)

### Application Details
![Application Details](docs/screenshots/application-details.png)

### Edit Application Form
![Edit Application Form](docs/screenshots/edit-application.png)

### Responsive Mobile Navigation
![Responsive Mobile Navigation](docs/screenshots/mobile-navigation.png)

> Note: Screenshots of `/login` and `/register` (`docs/screenshots/login.png` and `docs/screenshots/register.png`) are omitted from automated capture because password-entry pages are treated as sensitive by the browser host. You can add manual screenshots of those pages to `docs/screenshots/` if desired.

---

## 7. Prerequisites & Installation

### Prerequisites
- **Node.js** v20+ (developed and tested on Node.js `v24.16.0` and npm `11.13.0`)
- **MongoDB Atlas** account (or a local MongoDB instance)
- **Git**

### Install Dependencies
```bash
# Install backend dependencies
npm install --prefix server

# Install frontend dependencies
npm install --prefix client
```

---

## 8. Environment Configuration

Never commit `.env` files or real credentials. Create local `.env` files from the provided examples:

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` (for example, `cp server/.env.example server/.env` or `Copy-Item server/.env.example server/.env` in PowerShell) and fill in your local values:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/applytrack?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_64_byte_hex_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Required backend variables:
- `PORT`: Express server port (default `5000`).
- `MONGODB_URI`: MongoDB Atlas SRV connection string.
- `JWT_SECRET`: Secret key used to sign and verify JWT cookies.
- `JWT_EXPIRES_IN`: JWT and cookie lifetime (default `7d`).
- `CLIENT_URL`: Allowed frontend origin(s) for strict CORS and CSRF origin checks (default `http://localhost:5173`).
- `NODE_ENV`: Runtime mode (`development`, `test`, or `production`).

Generate a secure random `JWT_SECRET` using Node.js:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env` (optional for local development; defaults to `http://localhost:5000/api`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. MongoDB Atlas Setup

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free cluster (`M0`).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and save the username and password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` temporarily for testing).
4. Click **Connect** → **Drivers**, copy the Node.js SRV connection string, and paste it into `MONGODB_URI` inside `server/.env` (with `/applytrack` as the database name).

---

## 10. Running the Application Locally

Open two terminals from the project root (`ApplyTrack/`):

**Terminal 1 — Start the Express Backend (`:5000`):**
```bash
npm run dev --prefix server
```

**Terminal 2 — Start the Vite React Frontend (`:5173`):**
```bash
npm run dev --prefix client
```

Then open `http://localhost:5173` in your browser.

---

## 11. Authentication & Security Design

- **Password Hashing (`bcryptjs`):** `User` pre-save middleware hashes passwords with a salt cost factor of `10`. The `password` field has `select: false` and `toJSON`/`toObject` transforms strip `password` and `__v` so hashes are never returned in API responses. Only `login` explicitly calls `.select('+password')` during credential verification.
- **JWT & HTTP-Only Cookies:** Tokens are signed with `JWT_SECRET` and expiration (`JWT_EXPIRES_IN`) and stored in an `httpOnly`, `sameSite: 'lax'`, `path: '/'` cookie (`secure: true` in production). Because JavaScript cannot read `httpOnly` cookies, tokens are protected from XSS theft and are never stored in `localStorage`. Logout clears the cookie with matching options (`getClearCookieOptions()`).
- **CORS & CSRF Protection:** CORS strictly allows configured `CLIENT_URL` origins with `credentials: true`. Additionally, `verifyCsrfOrigin` checks `Origin` and `Referer` headers on state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) and rejects untrusted browser origins with `403 Forbidden`.
- **Ownership Enforcement (`404` Non-Enumeration):** All application endpoints run behind `protect`, derive `user` strictly from `req.user._id` (never `req.body.user`), and query with `{ _id: req.params.id, user: req.user._id }`. Both missing records and records owned by another user return `404 Application not found.`.
- **Mass-Assignment & Input Validation:** Request bodies are filtered through an explicit field allowlist (`validateApplicationInput`), and unexpected or internal fields are ignored.

---

## 12. API Documentation

Base URL: `http://localhost:5000/api`  
All JSON responses follow `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

### Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Verify API server status (`200`) |

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user, set `token` HTTP-only cookie (`201` / `400` / `409`) |
| `POST` | `/api/auth/login` | Public | Authenticate user, set `token` HTTP-only cookie (`200` / `400` / `401`) |
| `POST` | `/api/auth/logout` | Public | Clear `token` cookie (`200`) |
| `GET` | `/api/auth/me` | Private | Return currently authenticated user (`200` / `401`) |

**Example `POST /api/auth/register` body:**
```json
{
  "name": "Atharv Sharma",
  "email": "atharv@example.com",
  "password": "Password123!"
}
```

### Job Applications
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/applications` | Private | Create a job application (`201` / `400`) |
| `GET` | `/api/applications` | Private | List user's applications with optional `?search=&status=&jobType=&sort=newest\|oldest` (`200` / `400`) |
| `GET` | `/api/applications/stats` | Private | Aggregated status counts (`total`, `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`) and 5 recent applications (`200`) |
| `GET` | `/api/applications/:id` | Private | Fetch single application owned by user (`200` / `400` / `404`) |
| `PUT` | `/api/applications/:id` | Private | Update allowlisted fields on user's application (`200` / `400` / `404`) |
| `DELETE` | `/api/applications/:id` | Private | Delete user's application (`200` / `400` / `404`) |

**Example `POST /api/applications` body:**
```json
{
  "companyName": "Stripe",
  "jobRole": "Software Engineer Intern",
  "jobType": "Internship",
  "location": "Bengaluru",
  "salary": "80,000/month",
  "applicationDate": "2026-12-15",
  "status": "Interview",
  "description": "Completed online assessment; technical round scheduled.",
  "jobUrl": "https://stripe.com/jobs"
}
```

---

## 13. Database Models & Relationships

### `User` (`server/models/User.js`)
- `name` (`String`, required, 2–80 chars)
- `email` (`String`, required, unique index, lowercase, trimmed)
- `password` (`String`, required, min 6 chars, `select: false`, bcrypt-hashed)
- `createdAt`, `updatedAt` (Mongoose `timestamps: true`)

### `Application` (`server/models/Application.js`)
- `user` (`ObjectId`, ref `'User'`, required, indexed — **one-to-many** relationship: one user owns many applications)
- `companyName` (`String`, required, max 120 chars)
- `jobRole` (`String`, required, max 120 chars)
- `jobType` (`String`, enum `['Full-time', 'Internship', 'Part-time']`, default `'Full-time'`)
- `location` (`String`, default `''`)
- `salary` (`String`, default `''`)
- `applicationDate` (`Date`, default `Date.now`)
- `status` (`String`, enum `['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected']`, default `'Applied'`)
- `description` (`String`, default `''`, max 3000 chars)
- `jobUrl` (`String`, default `''`, validated `http://`/`https://` URL when provided)
- `createdAt`, `updatedAt` (Mongoose `timestamps: true`)
- **Compound Indexes:** `{ user: 1, applicationDate: -1 }` and `{ user: 1, status: 1 }`

---

## 14. Testing Instructions & Results

### Backend Automated Tests
Automated tests run in isolation using Node's built-in test runner (`node:test`), Supertest, and `mongodb-memory-server` (no Atlas connection required):
```bash
npm test --prefix server
```

**Verified Test Results:**
- **Suites:** `2` (`tests/auth.test.js`, `tests/applications.test.js`)
- **Total Tests:** `18` passed, `0` failed, `0` skipped
- Covers registration, duplicate email (`409` + MongoDB `11000`), login/invalid login, expired/missing JWT handling, logout cookie clearing, CSRF origin blocking, CRUD operations, search/filter/sort, MongoDB aggregation stats, malformed ObjectIds (`400`), and cross-user isolation (`404`).

### Frontend Production Build
```bash
npm run build --prefix client
```
**Verified Build Result:** `vite build` transformed `133` modules and built `client/dist/` cleanly with zero errors.

### MongoDB Atlas Connectivity
- Verified `server/.env` loads via `server/config/env.js` regardless of working directory and connects cleanly to MongoDB Atlas (`atlas_connected: true`), with live data persistence verified locally.

---

## 15. Postman Collection

A ready-to-use collection is included at [`postman/ApplyTrack.postman_collection.json`](postman/ApplyTrack.postman_collection.json).

### How to Import & Run
1. Start the backend server (`npm run dev --prefix server`).
2. Open Postman → **Import** → select `postman/ApplyTrack.postman_collection.json`.
3. Verify collection variable `baseUrl` is set to `http://localhost:5000/api`.
4. Run requests in order (or use **Run Collection**):
   - `Register User` or `Login Valid User` receives `Set-Cookie: token=...; HttpOnly`.
   - Postman's Cookie Jar automatically stores `token` for `localhost` and attaches it to `/auth/me` and all `/api/applications` requests.
   - `Create Job Application` saves the created `_id` to `{{applicationId}}` for the Get/Update/Delete requests.
   - Built-in `pm.test(...)` scripts assert status codes and response fields.

> Note: The Postman collection JSON is validated, while execution inside the Postman desktop application is pending until you run it against your local server.

---

## 16. Known Limitations & Future Improvements

- **No Pagination Yet:** `GET /api/applications` returns all matching applications for a user, which works well for personal job searches but would benefit from cursor/page pagination if a user tracks hundreds of applications.
- **Future Enhancements:** Password reset via email, application deadline/interview reminder notifications, resume version tagging per application, and CSV export.

---

## 17. Code0 AI Development Experience

Code0 VS Code Extension activities are tracked separately in [`CODE0_LOG.md`](CODE0_LOG.md).

- **Current Status:** All 5 activity slots in `CODE0_LOG.md` are marked **Pending** until genuinely executed using the Code0 VS Code Extension. No Code0 sessions have been fabricated or pre-filled.

---

## 18. Repository & Deployment Links

- **GitHub Repository:** _[Add your public GitHub repository URL after pushing]_
- **Live Demo (Optional):** _[Add deployment URL if deployed]_
