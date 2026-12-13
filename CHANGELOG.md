# Ahead uptime check changelog

Built from this repo's own git history on 2026-12-13 by Claude, newest first. Every line is one commit; nothing here was rewritten or guessed.

"Who" says who committed it: **Ryan** = committed from Ryan's PC (this also covers work done there by other AI helpers that did not sign the commit), **Ryan + Claude** = Ryan's commit with Claude marked as co-author, **Claude** = committed by Claude in the cloud.

To go back to any version, use the commit shown next to it (see `/mnt/project-files/ahead-repo-backups/README.md` in the Ahead project, or: `git switch -c restore-<version> <commit>`).

Default branch `main`, 8 commits, 2026-11-13 to 2026-12-12.

## 2026-12 (month)

- 2026-12-12 `bf7dd7b` Add Cloudflare Worker 10-min cron uptime monitor (worker/) with unit tests (Ryan)
- 2026-12-12 `14b1472` Uptime: commit status before next dispatch, check status ok, retries, 20 min timeout (Ryan)
- 2026-12-12 `8c64e5c` status: up (bot)
- 2026-12-11 `3d4cd64` status: down (bot)
- 2026-12-10 `616a4f8` AGENTS.md: fix a sentence (Ryan + Claude)
- 2026-12-10 `c8e44e7` Uptime: really check every 10 minutes (self-restarting chain) (Ryan + Claude)

## 2026-11 (month)

- 2026-11-21 `d8ddb70` Docs: unify AI instructions in AGENTS.md with CLAUDE.md shim (Ryan)
- 2026-11-13 `c11e97d` Ahead uptime watcher (GitHub Actions, emails on outage) (Ryan + Claude)
