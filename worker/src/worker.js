/**
 * Ahead Uptime Cloudflare Worker (Cron Trigger: every 10 minutes).
 *
 * Replaces GitHub Actions' throttled cron with a reliable edge check of
 * https://api.aheadt1d.com/health. Alerts immediately when the backend goes down,
 * repeats at most once per hour while still down, and sends a recovery email when
 * it comes back up.
 *
 * Required secrets (set via `wrangler secret put`):
 *   RESEND_API_KEY   - Resend API key
 *   ALERT_TO_EMAIL   - Owner email address to alert
 *   ALERT_FROM_EMAIL - Verified sender (e.g. alerts@aheadt1d.com)
 */

const STATE_KEY = 'ahead_uptime_state_v1';
const DEFAULT_HEALTH_URL = 'https://api.aheadt1d.com/health';
const DEFAULT_REPEAT_SEC = 3600;
const PROBE_TRIES = 3;
const PROBE_RETRY_DELAY_MS = 10_000;
const PROBE_TIMEOUT_MS = 15_000;

export async function probeHealth(healthUrl, fetchImpl = fetch, sleepImpl = sleep) {
  let lastDetail = 'no answer';
  for (let i = 1; i <= PROBE_TRIES; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
    try {
      const res = await fetchImpl(healthUrl, {
        method: 'GET',
        headers: { 'User-Agent': 'ahead-uptime-worker/1.0' },
        signal: controller.signal,
      });
      const text = await res.text();
      let okJson = false;
      try {
        const parsed = JSON.parse(text);
        okJson = parsed && parsed.status === 'ok';
      } catch {
        okJson = false;
      }
      if (res.status === 200 && okJson) {
        return { state: 'up', detail: 'HTTP 200 ok' };
      }
      lastDetail = `HTTP ${res.status}: ${text.slice(0, 120)}`;
    } catch (err) {
      lastDetail = err && err.message ? String(err.message) : 'network error';
    } finally {
      clearTimeout(timer);
    }
    if (i < PROBE_TRIES) await sleepImpl(PROBE_RETRY_DELAY_MS);
  }
  return { state: 'down', detail: lastDetail };
}

export function decideTransition(prev, currentState, nowSec, repeatSec = DEFAULT_REPEAT_SEC) {
  const prevState = prev && prev.state ? prev.state : 'up';
  let since = prev && Number.isFinite(prev.since) ? prev.since : nowSec;
  let lastAlert = prev && Number.isFinite(prev.lastAlert) ? prev.lastAlert : 0;
  let action = 'none'; // 'none' | 'down' | 'recovered'

  if (currentState === 'down') {
    if (prevState === 'up') {
      since = nowSec;
      lastAlert = nowSec;
      action = 'down';
    } else if (nowSec - lastAlert >= repeatSec) {
      lastAlert = nowSec;
      action = 'down';
    }
  } else {
    if (prevState === 'down') {
      action = 'recovered';
      since = nowSec;
    }
  }

  return {
    action,
    downMinutes: prevState === 'down' && prev && Number.isFinite(prev.since)
      ? Math.max(0, Math.round((nowSec - prev.since) / 60))
      : 0,
    next: {
      state: currentState,
      since,
      lastAlert,
      lastChecked: new Date(nowSec * 1000).toISOString(),
    },
  };
}

export async function sendResendEmail(env, subject, text, fetchImpl = fetch) {
  if (!env.RESEND_API_KEY || !env.ALERT_TO_EMAIL || !env.ALERT_FROM_EMAIL) {
    return { sent: false, reason: 'missing_secrets' };
  }
  const res = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.ALERT_FROM_EMAIL,
      to: [env.ALERT_TO_EMAIL],
      subject,
      text,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Resend HTTP ${res.status}: ${body.slice(0, 120)}`);
  }
  return { sent: true };
}

export async function runCheck(env, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const sleepImpl = deps.sleepImpl || sleep;
  const nowSec = deps.nowSec ?? Math.floor(Date.now() / 1000);
  const healthUrl = env.HEALTH_URL || DEFAULT_HEALTH_URL;
  const repeatSec = Math.max(300, parseInt(env.ALERT_REPEAT_SECONDS || String(DEFAULT_REPEAT_SEC), 10) || DEFAULT_REPEAT_SEC);

  const probe = await probeHealth(healthUrl, fetchImpl, sleepImpl);
  let prev = { state: 'up', since: nowSec, lastAlert: 0 };
  if (env.UPTIME_STATE) {
    try {
      const raw = await env.UPTIME_STATE.get(STATE_KEY);
      if (raw) prev = JSON.parse(raw);
    } catch {
      // ignore corrupted KV state; default to 'up'
    }
  }

  const decision = decideTransition(prev, probe.state, nowSec, repeatSec);
  if (env.UPTIME_STATE) {
    await env.UPTIME_STATE.put(STATE_KEY, JSON.stringify(decision.next));
  }

  if (decision.action === 'down') {
    const mins = Math.max(0, Math.round((nowSec - decision.next.since) / 60));
    await sendResendEmail(
      env,
      'Ahead backend is DOWN',
      `${healthUrl} failed ${PROBE_TRIES} checks (${probe.detail}). Down for about ${mins} min.\n\nAhead Lite, the watch cloud poll, and the web portal are not updating. Phone Bluetooth alarms still work.\nCheck the PC: power, sleep, internet, Ahead service, and Cloudflare tunnel.`,
      fetchImpl,
    );
  } else if (decision.action === 'recovered') {
    await sendResendEmail(
      env,
      'Ahead backend is back UP',
      `${healthUrl} is healthy again (${probe.detail}) after about ${decision.downMinutes} min down.`,
      fetchImpl,
    );
  }

  return { probe, decision };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runCheck(env));
  },
  async fetch(_request, env) {
    let state = null;
    if (env.UPTIME_STATE) {
      try {
        const raw = await env.UPTIME_STATE.get(STATE_KEY);
        if (raw) state = JSON.parse(raw);
      } catch {
        state = null;
      }
    }
    return new Response(JSON.stringify({ ok: true, state }), {
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
