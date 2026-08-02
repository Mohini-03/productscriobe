# ProductScribe
ProductScribe is an AI-powered product description generator that helps small and rural businesses create professional, engaging, and SEO-friendly content.

## Database Choice
We chose MongoDB with Mongoose because it supports flexible schemas and integrates easily with Node.js.

## Schema Diagram
W5_SchenmaDiagrma[26100158].png

## Set up the database
1. Copy `.env.example` → `.env` and fill in real values.
2. Install dependencies: `npm install`
3. Start backend: `npm run dev`
4. Start frontend: `npm run dev`

## Deployment

- **Live frontend URL:** https://productscribe.vercel.app
- **Live backend URL:** https://productscribe.onrender.com

### Tech stack
- **Frontend:** React (Vite), React Router, deployed on Vercel
- **Backend:** Node.js, Express, deployed on Render
- **Database:** MongoDB Atlas (via Mongoose)
- **Auth:** JWT (email/password) and Google OAuth 2.0
- **AI:** Gemini API for product description generation

### Known limitations on free tier
- **Render free tier spins down after 15 minutes of inactivity.** The first request after idle can take 30–60 seconds to respond while the server wakes back up — this is expected, not a bug.
- **MongoDB Atlas free cluster (M0)** has limited storage and shared compute, which is fine for demo/testing traffic but not production scale.
- **Vercel's shared `*.vercel.app` subdomain** can occasionally trigger Google Safe Browsing false-positive warnings due to reputation shared across unrelated projects on the same domain suffix — unrelated to the app's actual code or security.