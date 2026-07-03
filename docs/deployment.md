# Deployment Guide

## Render Backend

1. Create a new Render Web Service.
2. Connect the repository.
3. Set build command:

```bash
npm install && npm run prisma:generate && npm run prisma:deploy && npm run build --workspace server
```

4. Set start command:

```bash
npm run start --workspace server
```

5. Configure environment variables from `.env.example`.
6. Set `API_BASE_URL` to your Render backend URL:

```text
https://auto-git-p04w.onrender.com
```

7. Set `CLIENT_URL` to your primary frontend URL:

```text
https://auto-git-client-hab3-pink.vercel.app
```

8. Set `CLIENT_URLS` to every allowed browser origin, comma-separated:

```text
https://auto-git-client-hab3-pink.vercel.app,http://localhost:5173
```

9. Set `GITHUB_WEBHOOK_CALLBACK_URL` to:

```text
https://auto-git-p04w.onrender.com/webhooks/github
```

## Vercel Frontend

1. Import the repository in Vercel.
2. Set root directory to `client`.
3. Set build command to `npm run build`.
4. Set output directory to `dist`.
5. Configure `VITE_API_URL` and `VITE_SOCKET_URL`:

```text
VITE_API_URL=https://auto-git-p04w.onrender.com
VITE_SOCKET_URL=https://auto-git-p04w.onrender.com
```

## Neon PostgreSQL

1. Create a Neon project.
2. Copy the PostgreSQL connection string.
3. Set `DATABASE_URL` on Render.
4. Run Prisma migrations during Render build or from CI.

## GitHub

OAuth callback:

```text
https://auto-git-p04w.onrender.com/auth/callback
```

Set this exact value as the GitHub OAuth App "Authorization callback URL".

Webhook callback:

```text
https://auto-git-p04w.onrender.com/webhooks/github
```
