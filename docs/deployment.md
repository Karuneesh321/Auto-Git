# Deployment Guide

## Render Backend

1. Create a new Render Web Service.
2. Connect the repository.
3. Set build command:

```bash
npm install && npm run prisma:deploy && npm run build --workspace server
```

4. Set start command:

```bash
npm run start --workspace server
```

5. Configure environment variables from `.env.example`.

## Vercel Frontend

1. Import the repository in Vercel.
2. Set root directory to `client`.
3. Set build command to `npm run build`.
4. Set output directory to `dist`.
5. Configure `VITE_API_URL` and `VITE_SOCKET_URL`.

## Neon PostgreSQL

1. Create a Neon project.
2. Copy the PostgreSQL connection string.
3. Set `DATABASE_URL` on Render.
4. Run Prisma migrations during Render build or from CI.

## GitHub

OAuth callback:

```text
https://your-render-app.onrender.com/auth/callback
```

Webhook callback:

```text
https://your-render-app.onrender.com/webhooks/github
```

