# webPro 🛒

An online shop: **React (Vite)** on the client, **Express + MongoDB (Mongoose)** on the server,
with sign-in by email/password or **Google**, and deployment to **Vercel** for free.

```
webPro/
├── api/index.js          # Vercel serverless entry -> loads the Express app
├── server/
│   ├── .env.example      # template for the server's secrets (the real .env is NOT in git)
│   └── src/
│       ├── app.js        # Express app (routes under /api)
│       ├── server.js     # local run (npm run server)
│       ├── config/db.js  # MongoDB connection (cached for serverless)
│       ├── middlewares/  # auth (JWT + admin), logger
│       ├── user/         # model, controller, routes (sign up / sign in / Google)
│       └── order/        # model, controller, routes
├── client/               # React app (Vite)
│   ├── .env.example
│   └── src/ (pages, components, context, styles)
├── vercel.json
└── package.json          # server deps + scripts that run everything
```

---

## 1. Local setup

```bash
npm run install:all                 # installs the server and the client
cp server/.env.example server/.env  # fill in the real values
cp client/.env.example client/.env  # fill in VITE_GOOGLE_CLIENT_ID
npm run dev                         # server on :4000 + client on :5173
```

Open http://localhost:5173

> Vite forwards (proxies) every `/api/...` request to `localhost:4000`, so the code has no hard-coded URLs.

### Server environment variables (`server/.env`)

| Variable | What it is |
|---|---|
| `MONGO_URI` | The full connection string from Atlas (`mongodb+srv://user:pass@cluster0.xxx.mongodb.net/`) |
| `MONGO_DB_NAME` | Database name (default `webpro`) |
| `JWT_SECRET` | A long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `GOOGLE_CLIENT_ID` | The Client ID from Google Cloud (identical to the client's) |
| `ADMIN_EMAILS` | Emails that get admin rights (comma separated) |
| `CLIENT_URL` | For CORS in local development: `http://localhost:5173` |

---

## 2. MongoDB Atlas

1. **Database Access** → create a user with a password (this goes into `MONGO_URI`).
2. **Network Access** → for Vercel you need `0.0.0.0/0` (Allow access from anywhere), because Vercel's IP addresses change.
3. **Connect → Drivers** → copy the connection string into `MONGO_URI`.

> Users from the old version (whose passwords were stored as plain text) can still sign in; on their first sign-in the password is automatically hashed with bcrypt.

---

## 3. Sign in with Google (Google Identity Services)

1. Go to https://console.cloud.google.com → create a project.
2. **APIs & Services → OAuth consent screen** → External, fill in the app name and an email, and add yourself as a Test user (or Publish).
3. **Credentials → Create credentials → OAuth client ID → Web application**.
4. Under **Authorized JavaScript origins** add:
   - `http://localhost`
   - `http://localhost:5173`
   - `https://<your-project-name>.vercel.app` (once the site is live)
   - No Redirect URI is needed.
5. Copy the Client ID into **both** places: `VITE_GOOGLE_CLIENT_ID` (client) and `GOOGLE_CLIENT_ID` (server).

How it works: the Google button returns an ID token → the server verifies it against Google with `google-auth-library` → if the user doesn't exist, it creates one (sign-up); if they exist, it signs them in → it returns our own JWT.

---

## 4. Deploying to Vercel (free)

1. Sign in to https://vercel.com with your GitHub account → **Add New → Project** → choose `webPro`.
2. Leave Framework Preset = **Other** (`vercel.json` already sets the build and the output).
3. **Environment Variables** – add:
   `MONGO_URI`, `MONGO_DB_NAME`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `ADMIN_EMAILS`, `VITE_GOOGLE_CLIENT_ID`
4. **Deploy**. After that, every push to `main` redeploys automatically.
5. Add the final address (`https://xxx.vercel.app`) to the Authorized JavaScript origins in Google Cloud.

Check: `https://xxx.vercel.app/api/health` should return `{"ok":true}`.

---

## API

| Method | Route | Permission |
|---|---|---|
| POST | `/api/users` | Public – sign up |
| POST | `/api/users/sign-in` | Public |
| POST | `/api/users/google` | Public – `{ credential }` |
| GET | `/api/users/me` | Signed in |
| GET/PUT/DELETE | `/api/users`, `/api/users/:id` | Admin |
| POST | `/api/orders` | Signed in (the total is calculated on the server) |
| GET | `/api/orders/mine` | Signed in |
| GET | `/api/orders/all` | Admin |
| GET | `/api/orders/:id` | The order's owner or an admin |
| DELETE | `/api/orders/:id` | Admin |
