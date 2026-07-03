# Event-Driven GitHub Automation Bot

A production-ready SaaS-style starter for connecting GitHub repositories, receiving verified webhook events, executing automation rules, notifying Slack, and monitoring everything from a realtime dashboard.

## Features

- GitHub OAuth login with JWT sessions
- Repository discovery and webhook provisioning
- Verified GitHub webhooks with replay and duplicate protection
- Rule engine for issues, pull requests, and push events
- GitHub actions: add label, comment on issue, comment on pull request
- Slack incoming webhook notifications with retry
- Optional Gemini issue/PR summaries
- Socket.io realtime dashboard updates
- React dashboard with dark mode, responsive layout, loading states, search, sorting, pagination-ready API calls, and toast notifications
- Prisma models and SQL migration for PostgreSQL/Neon
- Render and Vercel deployment config

## Project Structure

```text
client/      React + Vite dashboard
server/      Express + TypeScript API
prisma/      Prisma schema and SQL migration
docs/        Setup and deployment notes
```

## Installation

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend runs on `http://localhost:8080`.

## Environment Variables

Create `.env` from `.env.example`.

- `DATABASE_URL`: Neon PostgreSQL connection string
- `JWT_SECRET`: long random signing secret
- `ENCRYPTION_KEY`: 32-byte base64 key for token encryption
- `GITHUB_CLIENT_ID`: GitHub OAuth app client id
- `GITHUB_CLIENT_SECRET`: GitHub OAuth app secret
- `GITHUB_WEBHOOK_SECRET`: webhook signing secret
- `GITHUB_WEBHOOK_CALLBACK_URL`: public backend webhook URL
- `CLIENT_URL`: frontend URL for redirects and CORS
- `GEMINI_API_KEY`: optional Gemini API key

Generate an encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Database Setup

1. Create a Neon PostgreSQL database.
2. Put the connection string in `DATABASE_URL`.
3. Run:

```bash
npm run prisma:deploy
```

For local development use:

```bash
npm run prisma:migrate
```

## GitHub OAuth Setup

1. Create a GitHub OAuth App.
2. Homepage URL: `http://localhost:5173`
3. Authorization callback URL: `http://localhost:8080/auth/callback`
4. Add the client id and secret to `.env`.

Production callback example:

```text
https://your-render-app.onrender.com/auth/callback
```

## GitHub Webhook Setup

Connected repositories are provisioned automatically with the GitHub REST API. The webhook URL must be public HTTPS in production:

```text
https://your-render-app.onrender.com/webhooks/github
```

The app verifies `X-Hub-Signature-256`, deduplicates `X-GitHub-Delivery`, and stores every valid event.

## Slack Setup

Create a Slack Incoming Webhook and paste it on the dashboard Settings page. Rule-level Slack toggles decide when notifications are sent.

## Gemini Setup

Add `GEMINI_API_KEY` to enable issue and pull request summaries. If omitted, the app skips AI enrichment cleanly.

## Deployment

### Backend on Render

- Root directory: repository root
- Build command: `npm install && npm run prisma:deploy && npm run build --workspace server`
- Start command: `npm run start --workspace server`
- Add all backend environment variables from `.env.example`

### Frontend on Vercel

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_API_URL` and `VITE_SOCKET_URL`

### Database on Neon

Use the pooled connection string for app traffic and direct connection string for migrations when desired.

## Screenshots

Run the app locally and capture:

- Dashboard statistics
- Repository connection page
- Rule builder
- Activity timeline
- Settings page

## API Endpoints

- `POST /auth/github`
- `GET /auth/callback`
- `GET /auth/me`
- `GET /repositories`
- `POST /repositories/connect`
- `DELETE /repositories/:id`
- `POST /webhooks/github`
- `GET /events`
- `POST /rules`
- `PUT /rules/:id`
- `DELETE /rules/:id`
- `GET /stats`
- `PUT /settings/slack`

