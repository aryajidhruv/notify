<div align="center">

# 🔔 Notify

**Tell us what you're waiting for. We'll email you when it shows up.**

Paste a link to any web page, describe what you care about in plain English,<br/>
and get an email the moment something on that page matches.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.x-5A29E4?logo=axios&logoColor=white)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

</div>

> This repository is the **React frontend**. The backend is a separate **FastAPI** service
> hosted at `https://notifyme.fastapicloud.dev` (base path `/api/v1`).

---

## 📑 Table of Contents

- [What is Notify?](#-what-is-notify)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [How It Works](#-how-it-works)
- [Routes](#-routes)
- [API Reference](#-api-reference)
- [Scripts](#-scripts)
- [Deployment](#-deployment)
- [Status & Roadmap](#-status--roadmap)
- [Development Notes](#-development-notes)

---

## 💡 What is Notify?

Many useful pages (college notice boards, government portals, job listings, announcement
pages) have no "notify me" button. You have to keep checking them by hand.

With Notify you:

1. **Paste** the page link.
2. **Describe** what you care about, e.g. *"Tell me when driving licence renewal appointments open up."*
3. **Get an email** when something on the page matches.

## ✨ Features

- 📧 **Email-OTP signup**: a 3-step flow (email → OTP → password) with an expiry timer and a resend cooldown
- 🔐 **Sign in** with email and password, or **Continue with Google**
- ♻️ **Silent session restore**: reopen the site and you are still logged in
- 🛡️ **Protected routes**: private pages redirect to sign-in, then bring you back
- 🎯 **Interest chips**: add several plain-English interests per source (5–200 characters each)
- 📡 **Live source tracking**: the dashboard polls the backend and shows each source as *Being set up* or *Active*
- 📱 **Responsive** glass-style UI with a dark theme

## 🧰 Tech Stack

| Layer | Tool | Why |
|---|---|---|
| UI | **React 19** | Component-based interface |
| Build / dev server | **Vite 8** | Fast startup and hot reload |
| Routing | **React Router 7** | Page navigation without full reloads |
| Styling | **Tailwind CSS 4** | Utility classes written directly in JSX |
| HTTP | **Axios** | Shared client with interceptors for tokens |
| Linting | **oxlint** | Quick checks for common mistakes |
| Hosting | **Vercel** | Static hosting plus API rewrites |

Written in plain JavaScript (JSX), without TypeScript.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (a recent LTS version) and npm
- An internet connection (the app talks to the hosted backend)

### Install and run

```bash
# 1. Install dependencies
npm install

# 2. Create a .env file next to package.json (see below)

# 3. Start the dev server
npm run dev
```

Open the URL Vite prints, normally **http://localhost:5173**.

### Environment variables

Create a `.env` file in the project root:

```env
VITE_API_URL=/api/v1
```

> ⚠️ Vite reads `.env` and `vite.config.js` only at startup. **Restart `npm run dev` after changing either.**

If `VITE_API_URL` is missing, requests go to `/auth/refresh` instead of `/api/v1/auth/refresh` and the dev server answers 404.

## 🗂️ Project Structure

```text
.
├── index.html                 # The single HTML page; loads src/main.jsx
├── vite.config.js             # Vite config + dev proxy: /api → backend
├── vercel.json                # Production rewrites (API + SPA fallback)
├── .env                       # VITE_API_URL=/api/v1
├── docs/
│   └── DEVELOPMENT_NOTES.md   # Original learning notes
├── public/                    # Static files (favicon, icons)
└── src/
    ├── main.jsx               # Entry point
    ├── App.jsx                # Route table
    ├── index.css              # Tailwind entry
    │
    ├── api/                   # Everything that talks to the backend
    │   ├── client.js          # Shared axios instance + auto token refresh
    │   ├── auth.js            # sendOtp, verifyOtp, register, signin, refresh, getMe, logout
    │   └── interests.js       # addInterests, getUserDetails, removeInterest
    │
    ├── context/
    │   └── AuthContext.jsx    # Global auth state: user, loading, login, logout
    │
    ├── hooks/
    │   └── useCountdown.js    # Timer for OTP expiry and resend cooldown
    │
    ├── utils/
    │   └── getName.js         # "dhruv@gmail.com" → "dhruv"
    │
    ├── pages/                 # One file per screen
    │   ├── Landing.jsx        # Public home page
    │   ├── Signup.jsx         # 3-step OTP signup
    │   ├── Signin.jsx         # Email/password + Google
    │   ├── AuthCallback.jsx   # Where Google sign-in returns to
    │   ├── Dashboard.jsx      # Add a source + see your sources (private)
    │   └── NotFound.jsx       # 404
    │
    └── components/            # Reusable pieces
        ├── Button, Input, OtpInput, Spinner, Toast, InterestChips
        ├── Navbar, Backdrop, AuthLayout, ProtectedRoute
        ├── Hero, AlertDemo, Guide, Faq        # Landing sections
        └── SourcesList.jsx                    # "Your sources" with live status
```

## ⚙️ How It Works

### Startup

```text
index.html
   └─ src/main.jsx
        └─ StrictMode
             └─ BrowserRouter        (URL navigation)
                  └─ AuthProvider    (restores the session)
                       └─ App        (routes)
```

On load, `AuthProvider` calls `/auth/refresh`. If the browser holds a valid refresh cookie, the app
gets a fresh access token and loads the user. If not, the user is treated as logged out. While this
check runs, `loading` is `true`, so private pages don't flash the wrong content.

### Authentication and tokens

| Token | Where it lives | Purpose |
|---|---|---|
| **Access token** | In memory only (a variable in `client.js`) | Sent as `Authorization: Bearer …` on every request |
| **Refresh token** | HTTP-only cookie set by the backend | Gets a new access token when the old one expires |

Keeping the access token in memory, and the refresh token in a cookie JavaScript can't read, makes it harder for scripts to steal either one.

```text
Browser                                              Backend
   │── 1. Sign in (email + password) ───────────────────▶│
   │◀── 2. Access token (JSON) + refresh cookie ─────────│
   │                                                     │
   │        … the access token expires …                 │
   │                                                     │
   │── 3. GET /usr/me (expired token) ──────────────────▶│
   │◀── 4. 401 Unauthorized ─────────────────────────────│
   │── 5. POST /auth/refresh (cookie) ──────────────────▶│
   │◀── 6. New access token ─────────────────────────────│
   │── 7. Retry GET /usr/me (new token) ────────────────▶│
   │◀── 8. 200 OK ───────────────────────────────────────│
```

`client.js` does steps 3–7 automatically through an axios response interceptor:

- It retries each failed request **only once**, so there are no infinite loops.
- If many requests fail together, they **share a single refresh call**.
- If the refresh fails, it fires an `auth:logout` event and the app logs the user out.

### Protected routes

```text
User opens /dashboard
        │
 ProtectedRoute ── loading? ──▶ show spinner
        │
   ┌────┴─────┐
 user exists  no user
   │            │
 show page   redirect to /signin (remembers where you were going)
```

### Signup flow

```text
Step 1: Email ──▶ Step 2: 6-digit OTP (60 s expiry) ──▶ Step 3: Password ──▶ auto-login ──▶ /dashboard
                  └─ resend cooldown: 120 s
```

### Google sign-in

```text
"Continue with Google" ──▶ backend /auth/google ──▶ Google consent
        ──▶ backend sets refresh cookie ──▶ redirect to /auth/callback
        ──▶ AuthProvider silent refresh ──▶ success: /dashboard
                                            failure: /signin with an error message
```

### Dashboard

1. You enter a **page URL** (http/https only) and at least one **interest**.
2. The app calls `POST /usr/add_interests`. A `200` only means the job is **queued**.
3. `SourcesList` polls `GET /usr/usr/details` every 10 seconds.
4. Sources show as **Being set up** until the backend finishes, then **Active**.

## 🧭 Routes

| Path | Page | Access |
|---|---|---|
| `/` | Landing | Public |
| `/signup` | Signup | Public |
| `/signin` | Signin | Public |
| `/auth/callback` | AuthCallback | Public (Google return) |
| `/dashboard` | Dashboard | 🔒 Logged-in users only |
| `*` | NotFound | Public |

## 🔌 API Reference

All paths are relative to `/api/v1`.

| Method | Path | Used for |
|---|---|---|
| POST | `/auth/signup/send-otp` | Email a 6-digit code |
| POST | `/auth/signup/verify-otp` | Check the code, returns a token |
| POST | `/auth/signup/register` | Create the account |
| POST | `/auth/signin` | Sign in (form-encoded, email goes in `username`) |
| POST | `/auth/refresh` | New access token from the cookie |
| GET | `/auth/google` | Start Google sign-in (full-page redirect) |
| GET | `/usr/me` | Current user `{ user_id, email }` |
| GET | `/usr/logout` | Clear the refresh token and cookie |
| POST | `/usr/add_interests` | Add a source URL and its interests |
| GET | `/usr/usr/details` | List your sources (`saved` and `non_saved`) |
| POST | `/usr/remove_interest` | Remove one interest *(not yet tested)* |

> The backend really does use `usr` (not `user`), and `usr/usr/details` has it twice. `logout` is a `GET`.

### Why a proxy?

Browsers block pages from calling a different domain unless that server allows it (**CORS**).
So the app calls its own origin at `/api/...` and something forwards the request:

```text
React app ──▶ /api/v1/...  ──▶  Vite dev server (dev)  ──▶  notifyme.fastapicloud.dev
                            └─▶  Vercel rewrite  (prod)  ──▶  notifyme.fastapicloud.dev
```

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

## ☁️ Deployment

The project is set up for **Vercel**. `vercel.json` does two things:

- Forwards `/api/*` to the backend, the production equivalent of the dev proxy.
- Sends every other path to `index.html`, so client-side routes like `/dashboard` work on refresh.

Set `VITE_API_URL=/api/v1` in the Vercel project's environment variables.

## 🧪 Status & Roadmap

**Working**

- [x] OTP signup
- [x] Email/password sign-in
- [x] Silent session restore and automatic token refresh
- [x] Google sign-in redirect and callback page
- [x] Add a source with interests
- [x] Live source status list

**To do**

- [ ] Fill in the FAQ answers and the contact email on the landing page (`TODO` markers remain)
- [ ] Test and finish `removeInterest` (the request field name is still a guess)
- [ ] Remove the temporary `SHOW_DEBUG` panel in `SourcesList.jsx`
- [ ] Finish the Google backend callback: create the user if new, set the refresh cookie, then redirect to the frontend
- [ ] Add tests

## 📝 Development Notes

My original file-by-file learning notes, with extra diagrams and the changelog, are kept in
[`docs/DEVELOPMENT_NOTES.md`](docs/DEVELOPMENT_NOTES.md).
