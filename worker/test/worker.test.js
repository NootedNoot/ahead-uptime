import test from 'node:test';
import assert from 'node:assert/strict';
import { probeHealth, decideTransition, runCheck } from '../src/worker.js';

const noSleep = async () => {};

test('probeHealth returns up only on HTTP 200 with JSON status=ok', async () => {
  const okFetch = async () => new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
  const r1 = await probeHealth('https://api.aheadt1d.com/health', okFetch, noSleep);
  assert.equal(r1.state, 'up');

  const badBodyFetch = async () => new Response(JSON.stringify({ status: 'degraded' }), { status: 200 });
  const r2 = await probeHealth('https://api.aheadt1d.com/health', badBodyFetch, noSleep);
  assert.equal(r2.state, 'down');

  const html502Fetch = async () => new Response('<html>502</html>', { status: 502 });
  const r3 = await probeHealth('https://api.aheadt1d.com/health', html502Fetch, noSleep);
  assert.equal(r3.state, 'down');
});

test('decideTransition alerts immediately on down, hourly while down, and once on recovery', () => {
  const t0 = 1_800_000_000;
  const d1 = decideTransition({ state: 'up', since: t0 - 600, lastAlert: 0 }, 'down', t0, 3600);
  assert.equal(d1.action, 'down');
  assert.equal(d1.next.since, t0);

  const d2 = decideTransition(d1.next, 'down', t0 + 600, 3600);
  assert.equal(d2.action, 'none', 'must not spam before repeat window');

  const d3 = decideTransition(d2.next, 'down', t0 + 3600, 3600);
  assert.equal(d3.action, 'down', 'must re-alert after 1 hour');

  const d4 = decideTransition(d3.next, 'up', t0 + 4200, 3600);
  assert.equal(d4.action, 'recovered');
  assert.equal(d4.downMinutes, 70);
});

test('runCheck persists KV state and sends Resend alert on outage + recovery', async () => {
  const kvStore = new Map();
  const kv = {
    get: async (k) => kvStore.get(k) ?? null,
    put: async (k, v) => { kvStore.set(k, v); },
  };
  const emails = [];
  let backendUp = false;
  const fakeFetch = async (url, opts) => {
    if (String(url).includes('api.resend.com')) {
      emails.push(JSON.parse(opts.body));
      return new Response(JSON.stringify({ id: 'em_1' }), { status: 200 });
    }
    return backendUp
      ? new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
      : new Response('bad gateway', { status: 502 });
  };
  const env = {
    UPTIME_STATE: kv,
    HEALTH_URL: 'https://api.aheadt1d.com/health',
    RESEND_API_KEY: 're_test',
    ALERT_TO_EMAIL: 'owner@example.com',
    ALERT_FROM_EMAIL: 'alerts@aheadt1d.com',
  };

  await runCheck(env, { fetchImpl: fakeFetch, sleepImpl: noSleep, nowSec: 1000 });
  assert.equal(emails.length, 1);
  assert.match(emails[0].subject, /DOWN/);

  backendUp = true;
  await runCheck(env, { fetchImpl: fakeFetch, sleepImpl: noSleep, nowSec: 1600 });
  assert.equal(emails.length, 2);
  assert.match(emails[1].subject, /UP/);
});
