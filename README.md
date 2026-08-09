# ProductScribe

AI-powered product description generator that turns a product's ingredients, weight, and features into a polished, keyword-rich e-commerce listing.

## Live Demo

**[productscribe.vercel.app](https://productscribe.vercel.app)**

> Backend runs on Render's free tier, so the first request after a period of inactivity can take 30–60 seconds while the server wakes up.

## Screenshots

| Home | Dashboard |
|---|---|
| ![Home page](./docs/screenshots/home.png) | ![Dashboard with saved descriptions](./docs/screenshots/dashboard.png) |

| New description form | AI-generated preview |
|---|---|
| ![New description form with tone selector](./docs/screenshots/new-description.png) | ![Gemini-generated description preview](./docs/screenshots/ai-preview.png) |

## Features

- Generate a keyword-rich, e-commerce-ready product description from a product's name, key ingredients, weight, and a brief feature list
- Three tone presets — **premium**, **traditional**, **health-focused** — that shape how Gemini writes the copy
- Edit or fully regenerate any AI output before saving it
- Full CRUD dashboard for saved descriptions: search, filter by tone, edit, delete
- Email/password authentication plus "Sign in with Google" (OAuth 2.0)
- Forgot-password flow with expiring, single-use reset links
- Account deletion (with password confirmation for local accounts) that also removes all of that seller's saved descriptions

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router, hand-rolled CSS design system |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, via Mongoose |
| AI | Google Gemini API |
| Auth | JWT (email/password) + Google OAuth 2.0 |
| Email | Nodemailer (Gmail SMTP) for password-reset links |
| Deployment | Frontend on Vercel, backend on Render |

## Setup Instructions

### Prerequisites
- Node.js 18+
- A MongoDB Atlas connection string
- A Gemini API key
- A Google OAuth 2.0 client ID/secret (for "Sign in with Google")
- (Optional) A Gmail account with an App Password, for real password-reset emails

### 1. Clone the repo

git clone https://github.com/Mohini-03/productscribe.git
cd productscribe


### 2. Backend

cd backend
npm install
cp .env.example .env   # then fill in the values below
npm run dev             # starts on http://localhost:5000


**`backend/.env`**

MONGO_URI=your-mongodb-atlas-connection-string
JWT_SECRET=any-long-random-string
GEMINI_API_KEY=your-gemini-api-key
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_ORIGIN=http://localhost:5173
PORT=5000

# Optional — without these, password-reset links are printed to this
# terminal instead of emailed
EMAIL_USER=your-gmail-address
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=your-gmail-address


### 3. Frontend
In a second terminal, from the repo root:

npm install
npm run dev              # starts on http://localhost:5173


**`.env`** (repo root, optional — defaults to `http://localhost:5000/api`)

VITE_API_URL=http://localhost:5000/api


Open `http://localhost:5173`, create an account, and start generating descriptions.

## API Documentation

Base URL: `/api`. All routes except `/auth/*` require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Create a seller account |
| POST | `/auth/login` | Log in, returns a JWT |
| GET | `/auth/google` | Redirects to Google's consent screen |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/me` | Get the logged-in seller's profile |
| DELETE | `/auth/me` | Delete account and all owned descriptions |
| POST | `/auth/forgot-password` | Request a password-reset email |
| POST | `/auth/reset-password/:token` | Set a new password using the emailed token |
| POST | `/ai/generate-description` | Preview an AI-generated description (does not save) |
| GET | `/descriptions` | List the seller's saved descriptions (optional `?tone=` filter) |
| GET | `/descriptions/search?q=` | Search descriptions by product name / notes |
| POST | `/descriptions` | Save a new description |
| PUT | `/descriptions/:id` | Update a saved description |
| DELETE | `/descriptions/:id` | Delete a saved description |

**Example — `POST /ai/generate-description`**

Request:

{
  "productName": "Cold-Pressed Mustard Oil",
  "keyIngredients": "100% mustard seeds, no additives",
  "weight": "1L bottle",
  "features": "cold-pressed, unrefined, rich aroma",
  "tone": "traditional"
}


Response:

{
  "data": {
    "generatedDescription": "Pressed the traditional way from 100% mustard seeds with no additives, this 1L bottle keeps its sharp, rich aroma and unrefined character intact — the way your kitchen remembers it.",
    "tone": "traditional"
  }
}


## Architecture / Folder Structure

productscribe/
├── src/                     # Frontend (React + Vite)
│   ├── components/          # Navbar, Hero, Card, Footer, GoogleButton, ui/
│   ├── context/              # AuthContext, ThemeContext
│   ├── pages/                # Home, Login, Signup, ForgotPassword,
│   │                          # ResetPassword, Dashboard, Profile, About
│   └── api.js                 # Single fetch wrapper for all backend calls
├── backend/
│   ├── models/                # Seller, Description (Mongoose schemas)
│   ├── routes/                 # auth.js, descriptions.js, ai.js
│   ├── services/                # geminiService.js, mailer.js
│   ├── middleware/               # auth.js (JWT check), rateLimiter.js
│   └── server.js                  # Express app entry point
├── docs/screenshots/               # Images embedded in this README
├── SAMPLES.md                       # 10 sample generated descriptions
└── PROMPTS.md                        # Prompt design notes and iterations


Each seller (`Seller`) owns many descriptions (`Description`, via a `seller` reference) — a straightforward one-to-many relationship enforced on every route by scoping every query to `req.sellerId` from the JWT.

## Known Limitations

- **Render free tier** spins down after 15 minutes of inactivity — first request after idle takes 30–60 seconds.
- **MongoDB Atlas free cluster (M0)** has limited storage and shared compute — fine for demo traffic, not production scale.
- **Vercel's shared `*.vercel.app` subdomain** can occasionally trigger a Google Safe Browsing false-positive warning, unrelated to this app's code.
- **Password-reset emails require Gmail SMTP credentials** to be configured (`EMAIL_USER`/`EMAIL_PASS`); without them, the reset link is logged to the backend console instead of emailed — fine for local development, not for real users.
- No image upload for products yet — descriptions are text-only.
- No pagination on the dashboard — all of a seller's descriptions load at once.

## Credits & Acknowledgements

- [Google Gemini API](https://ai.google.dev/) — AI description generation
- [MongoDB Atlas](https://www.mongodb.com/atlas) — managed database hosting
- Built with assistance from **Claude** (Anthropic) for debugging, code review, and documentation