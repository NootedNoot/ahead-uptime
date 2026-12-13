# Ahead Uptime — Cloudflare Worker (Every 10 Minutes)

Replaces the throttled GitHub Actions cron with a free Cloudflare Workers Cron Trigger (`*/10 * * * *`).

## One-time deploy (PowerShell)

```powershell
Set-Location C:\Users\singe\Projects\ahead-uptime\worker
npx wrangler login
npx wrangler kv namespace create UPTIME_STATE
# Paste the returned id into wrangler.toml (replacing REPLACE_WITH_KV_NAMESPACE_ID)
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put ALERT_TO_EMAIL
npx wrangler secret put ALERT_FROM_EMAIL
npx wrangler deploy
```

## Run unit tests locally

```powershell
node --test C:\Users\singe\Projects\ahead-uptime\worker\test\worker.test.js
```
