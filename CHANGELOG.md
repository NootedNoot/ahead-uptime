# Ahead uptime check patch notes

Every change ever pushed, newest first, rebuilt from the full git history on 2026-12-13. Credits come from who committed each change, the co-author lines in it, and the test-run log. **Noot** means it was committed from Ryan's PC; an AI helper that worked there without signing its work is not credited, so check the commit if it matters.

Going back to a version: each one shows its restore point. On the PC: `git switch -c restore-<version> <restore point>`.

## Update 2026-12-13
- Patch notes: rebuild CHANGELOG.md Steam-style with credits
- Add CONTRIBUTING.md

*Claude / Gemini / GPT*
Restore point: `09a188c554`

## Update 2026-12-12
- Add Cloudflare Worker 10-min cron uptime monitor (worker/) with unit tests
- Uptime: commit status before next dispatch, check status ok, retries, 20 min timeout
- Status: up

*Noot*
Restore point: `bf7dd7b24f`

## Update 2026-12-11
- Status: down

*Noot*
Restore point: `3d4cd648dc`

## Update 2026-12-10
- AGENTS.md: fix a sentence
- Uptime: really check every 10 minutes (self-restarting chain)

*Noot / Claude*
Restore point: `616a4f8f85`

## Update 2026-11-21
- Docs: unify AI instructions in AGENTS.md with CLAUDE.md shim

*Noot*
Restore point: `d8ddb70e08`

## Update 2026-11-13
- Ahead uptime watcher (GitHub Actions, emails on outage)

*Noot / Claude*
Restore point: `c11e97d003`
