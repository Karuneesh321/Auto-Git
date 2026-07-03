# AI Notes

This project is structured as a deployable starter for an event-driven GitHub automation SaaS.

## Architecture choices

- `server/` owns HTTP APIs, GitHub OAuth, webhook validation, automation execution, Slack/Gemini integrations, Socket.io, logging, and retry behavior.
- `client/` owns the authenticated dashboard, repository/rule/activity/settings workflows, realtime UI updates, and responsive dark-mode styling.
- `prisma/` is kept at the repository root so server and deployment scripts share one schema.
- Tokens are encrypted before storage with AES-256-GCM. JWTs contain only the user id and username.
- GitHub webhook payloads are stored raw as JSON and deduplicated by `X-GitHub-Delivery`.

## Production notes

- Use HTTPS for OAuth callbacks and webhook URLs in production.
- Rotate `JWT_SECRET`, `ENCRYPTION_KEY`, and `GITHUB_WEBHOOK_SECRET` if exposed.
- Neon requires `sslmode=require` in `DATABASE_URL`.
- Render should run `npm run prisma:deploy && npm run build --workspace server && npm run start --workspace server`.
- Vercel should build the `client` workspace with `npm run build`.
