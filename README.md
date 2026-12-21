# NetSettle

NetSettle is a full-stack trip expense and settlement application built with Next.js, React, TypeScript, Express, and MongoDB. It helps groups record shared expenses, track balances, calculate simplified payments, and record when settlements are received.

## Features

- Email/password signup and login
- Google OAuth login
- Password reset with email token
- Create trips and join existing trips with a trip code
- Record shared expenses and view trip totals
- View member balances and settlement suggestions
- Prevent expense changes after a trip is settled
- Confirm incoming and outgoing settlements
- Generate settlement explanations with Google Gemini
- Extract receipt text with Tesseract OCR
- Generate UPI QR codes for pending payments
- Responsive frontend for desktop and mobile

## Tech stack

### Frontend

- Next.js 16 App Router
- React 19
- TypeScript
- Google OAuth for React
- QR Code React
- Tesseract.js

### Backend

- Node.js
- Express 5
- TypeScript
- Mongoose/MongoDB
- JSON Web Tokens
- bcrypt
- Google Auth Library
- Google GenAI
- Nodemailer

## Project structure

```text
NetSettle-TS-Next/
├── app/                  # Next.js pages and shared frontend components
├── public/               # Static frontend assets
├── test/                 # Frontend tests
├── backend/
│   ├── src/
│   │   ├── auth.ts       # Authentication and password-reset routes
│   │   ├── routes.ts     # Trip, expense, balance, and settlement routes
│   │   ├── ai.ts         # Gemini explanation route
│   │   ├── script.ts     # Express application entry point
│   │   ├── db/           # Mongoose models
│   │   └── settletrip/   # Settlement heap and calculation logic
│   └── test/             # Backend settlement tests
├── .env.example          # Frontend environment template
└── backend/.env.example  # Backend environment template
```

## Prerequisites

- Node.js 20 or newer
- npm
- A MongoDB database
- A Google OAuth web client ID for Google login
- Optional: Google Gemini API credentials
- Optional: Gmail address and Gmail app password for password-reset email

## Environment configuration

### Frontend

Copy the frontend template:

```powershell
Copy-Item .env.example .env
```

Set:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

`NEXT_PUBLIC_API_URL` points to the backend. `NEXT_PUBLIC_GOOGLE_CLIENT_ID` must be the Google OAuth web client ID used by the frontend.

### Backend

Copy the backend template:

```powershell
cd backend
Copy-Item .env.example .env
```

Set:

```dotenv
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=use-a-long-random-secret
CLIENT_ID=your-google-oauth-client-id
FRONTEND_URL=http://localhost:3000
PORT=8080

# Optional integrations
GEMINI_API_KEY=your-gemini-api-key
EMAIL=your-email-address
GOOGLE_APP_PASSWORD=your-gmail-app-password
```

The frontend and backend Google client IDs should normally be the same OAuth web client ID.

Never commit `.env` files or real secrets. `.env*` is ignored except for the sanitized `.env.example` templates.

## Installation

From the project root:

```powershell
npm install
cd backend
npm install
cd ..
```

For a clean lockfile-based install:

```powershell
npm ci
cd backend
npm ci
cd ..
```

## Running locally

Start the backend in one terminal:

```powershell
cd C:\path\to\NetSettle-TS-Next\backend
npm run dev
```

The backend normally runs at `http://localhost:8080`.

Start the frontend in another terminal:

```powershell
cd C:\path\to\NetSettle-TS-Next
npm run dev
```

Open `http://localhost:3000`.

## Available scripts

### Frontend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run frontend tests |

### Backend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the TypeScript backend with watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled backend |
| `npm test` | Run backend settlement tests |

## Primary application flows

1. Create an account or sign in with Google.
2. Create a trip or join a trip using its code.
3. Add expenses and identify who paid.
4. Open the trip workspace to review members, expenses, and balances.
5. Settle the trip to generate payment suggestions.
6. Use the settlement view to track outgoing payments and confirm received payments.

After settlement, expense entry is locked and the trip remains in a settled state.

## API overview

The backend exposes the following main route groups:

- `/auth/*` - signup, login, Google login, logout, password reset
- `/routes/*` - users, trips, expenses, balances, and settlements
- `/airoutes/*` - Gemini-powered settlement explanations

The Express root route responds with `SERVER LIVE` for basic backend availability checks.

## Testing

Run the frontend tests:

```powershell
npm test
```

Run the backend tests:

```powershell
cd backend
npm test
```

Run builds and lint:

```powershell
npm run lint
npm run build
cd backend
npm run build
```

Backend tests cover settlement calculation behavior. Frontend tests should be expanded for authentication, trip lifecycle, expense entry, and settlement UI flows.

## Deployment notes

- Configure the frontend's `NEXT_PUBLIC_*` variables in the frontend hosting environment.
- Configure backend secrets and `MONGO_URI` in the backend hosting environment.
- Set CORS/frontend origins and cookie settings appropriately for the deployed domains.
- Ensure the backend Google OAuth client ID and frontend Google OAuth client ID match.
- Use HTTPS and secure cookie settings in production.
- Configure Gmail app-password and Gemini credentials only if those optional integrations are enabled.

## Security

- Do not commit `.env` files or credentials.
- Use a strong, random `JWT_SECRET`.
- Rotate exposed keys immediately.
- Restrict MongoDB network access and OAuth origins.
- Production authentication cookies and CORS settings should be reviewed before public deployment.
