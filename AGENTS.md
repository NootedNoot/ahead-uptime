# AGENTS.md — ahead-uptime

Guidance for all AI assistants and developers in this repository. Workspace-wide rules live in `../AGENTS.md`.

---

## What this is

External uptime monitor running on GitHub Actions (`.github/workflows/uptime.yml`), independent of Ryan's PC. Probes `https://api.aheadt1d.com/health` every 10 minutes (3 tries, 20 s apart). Since 2026-12-10 the 10 minutes come from a self-restarting chain (each run dispatches the next, which sleeps 540 s first), because GitHub throttled the cron to 10-14 h; the cron is only the backstop that restarts a broken chain. Do not remove `actions: write` or the concurrency group (it keeps the chain single). Repo must stay public (free minutes). Running off the PC means PC power, internet, Postgres, Node service, or Cloudflare tunnel outages are caught even when the PC itself cannot send alerts.

- **Alerts:** Workflow fails when `/health` fails (first failure, then hourly while down); GitHub Actions emails the repo owner on failed workflows. Silent when up.
- **`status.json`:** Tracks `state`, `since`, `last_alert`, `last_checked`. Only commits on state transitions, alerts, or every ~30 days (`2592000 s`) so GitHub Actions does not suspend the cron schedule for inactivity.
- **Safety boundary:** Phone alarms in Ahead NEVER depend on the backend server (`../ALERT_PATH_DEPENDENCIES.md`); only Ahead Lite, Pixel Watch (`WearCloudPollService`), PC (off USB), and the web portal do.
- **No secrets** belong in this repository.

## Patch notes

Every version bump adds a patch-notes entry to `CHANGELOG.md` in the same commit, with a credit line (always Noot first, then any AI that helped: Noot / Claude / Gemini / GPT). Format in `CONTRIBUTING.md`. Push it to the default branch.
