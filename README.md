# ahead-uptime

Watches `https://api.aheadt1d.com/health` every 10 minutes from GitHub's servers (not the PC that
hosts the backend), so an outage of the PC, its internet, the Ahead service, Postgres or the
Cloudflare tunnel is noticed even when the PC itself can't report anything.

- **Down:** the run fails, and GitHub emails the owner. While it stays down it fails once an hour.
- **Up:** silent.
- `status.json` holds the last known state (updated only on a change, an alert, or monthly so
  GitHub doesn't pause the schedule after 60 quiet days).

No secrets live here. To get the emails, GitHub → Settings → Notifications → Actions:
"Send notifications for failed workflows only", email on.

Phone alarms in Ahead never depend on this server; only Ahead Lite, the Pixel Watch and the web
portal do. See `ALERT_PATH_DEPENDENCIES.md` in the workspace.
