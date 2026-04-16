# KV Setup

Connect a KV database so analytics and feedback are stored persistently instead of just in function logs.

1. Go to your Vercel project dashboard → **Storage** → **Create** → **KV**
2. Link it to your project
3. Run locally to pull the credentials:
   ```bash
   vercel env pull .env.local
   ```

That's it. The `@vercel/kv` package picks up `KV_URL`, `KV_REST_API_URL`, and `KV_REST_API_TOKEN` automatically — no code changes needed.

## Viewing stored data

- **Analytics events** are stored in the KV list `analytics:events` (newest first, capped at 50 000)
- **Feedback submissions** are stored in the KV list `feedback:submissions` (newest first, capped at 10 000)

Without KV connected, both are written as structured JSON to Vercel function logs (Vercel dashboard → your deployment → **Logs**).
