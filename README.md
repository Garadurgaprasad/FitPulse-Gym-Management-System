# FitPulse Gym - Gym Management App

Built in the **Vite + React + React Router + Axios + Redux Toolkit + JSON Server** architecture.

## Folder Structure

```text
├── db.json
├── public/_redirects
├── .env.example
└── src
    ├── app/store.js
    ├── components/
    │   ├── MemberCard.jsx
    │   ├── Navbar.jsx
    │   ├── SessionWatcher.jsx
    │   └── TrainerCard.jsx
    ├── features/
    │   ├── authSlice.js
    │   └── favoriteTrainersSlice.js
    ├── pages/
    │   ├── AddMember.jsx
    │   ├── EditMember.jsx
    │   ├── FavoriteTrainers.jsx
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── Logout.jsx
    │   ├── MemberDetails.jsx
    │   ├── Members.jsx
    │   ├── Register.jsx
    │   ├── TrainerDetails.jsx
    │   └── Trainers.jsx
    ├── routes/
    │   ├── AppRoutes.jsx
    │   └── ProtectedRoute.jsx
    ├── services/api.js
    ├── utils/security.js
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

## Features

- **Authentication**: Signup (`Register.jsx`), Login (`Login.jsx`), Logout (`Logout.jsx`), and `ProtectedRoute` guards.
- **Security**:
  - Salted **PBKDF2-SHA256** password hashing via Web Crypto API (`src/utils/security.js`)—no plaintext passwords stored in `db.json` or `localStorage`.
  - **Brute-force lockout** (30s cooldown after 5 consecutive failed logins).
  - **Session token + 15-minute idle timeout** (`SessionWatcher.jsx`) and automatic session expiry cleanup.
  - **Role-Based Access Control (RBAC)**: `admin` / `staff` roles can add/edit/delete members; `member` role has read-only member access and Favorite Trainers.
  - **Axios Interceptors** (`src/services/api.js`): Attaches `Authorization: Bearer` and `X-CSRF-Token` headers.
  - **Input Sanitization & Safe URLs**: Prevents `<`/`>` injection and blocks non-HTTP(S) image URLs.
- **Member CRUD**: View list, view member details (`/members/:id`), add (`/add-member`), edit (`/edit-member/:id`), and delete members.
- **Search & Filter**: Search by name/email/goal/trainer, filter by plan, status, and budget tier, and sort by fee or name.
- **Favorite Trainers**: Browse trainers, filter by specialty/tier, sort by rating, and save/remove favorites in Redux Toolkit persisted to `localStorage`.

## Run Locally

Start JSON Server (port `3000`) in terminal 1:
```bash
npm run server
```

Start Vite React app in terminal 2:
```bash
npm run dev
```

## Demo Accounts

- **Admin (Full Member CRUD + Trainers)**: `admin@fitpulse.com` / `Admin@123`
- **Member (Read-Only + Favorite Trainers)**: `member@fitpulse.com` / `Member@123`
