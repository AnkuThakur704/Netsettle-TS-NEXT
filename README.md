# NetSettle TypeScript / Next.js

This is a source translation of the NetSettle React/Express application. The frontend is Next.js with TypeScript and the backend is Express with TypeScript.

## Run frontend

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

## Run backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_ID`, and optional email/Gemini settings before using those integrations.
