// Node ESM preload for @_davideast/stitch-mcp. Three responsibilities:
//
// 1. Register a global undici ProxyAgent so that the package's built-in
//    fetch can reach the network through the system HTTP proxy.
//    Node 18+ / undici do NOT honor HTTP_PROXY / HTTPS_PROXY env vars
//    for fetch by default; setting a global dispatcher is the supported
//    workaround.
//
// 2. Fetch an OAuth access token from the bundled gcloud and inject it
//    into process.env.STITCH_ACCESS_TOKEN at startup, so the
//    StitchProxy constructor's startup-time check is satisfied.
//
// 3. Keep the access token fresh for the lifetime of the process.
//    Stitch's MCP client captures the token once in its own config and
//    uses it for every request, so updating process.env alone is not
//    enough. We wrap globalThis.fetch and overwrite the Authorization
//    header on every request to a Google API host with a token from a
//    refreshable in-memory store. A background timer refreshes the
//    token before it expires, and a 401 response triggers an immediate
//    refresh + retry.
//
// Loaded via NODE_OPTIONS=--import in .mcp.json → stitch → env.

import { setGlobalDispatcher, ProxyAgent } from 'undici';
import { execFileSync } from 'node:child_process';

// --- Configuration ---------------------------------------------------

const PROXY_URL =
  process.env.STITCH_PROXY_URL ||
  process.env.HTTPS_PROXY ||
  process.env.HTTP_PROXY ||
  'http://127.0.0.1:19828';

const GCLOUD_CMD =
  process.env.STITCH_GCLOUD_CMD ||
  `${process.env.USERPROFILE || ''}\\.stitch-mcp\\google-cloud-sdk\\bin\\gcloud.cmd`;

const STITCH_HOST_SUFFIX = '.googleapis.com';
// Refresh when the token has less than 10 minutes of life left.
const REFRESH_HEADROOM_MS = 10 * 60 * 1000;
// Force a periodic refresh every 30 minutes even if the token claims
// to be valid for longer (gcloud access tokens default to 60 minutes).
const MAX_TOKEN_AGE_MS = 30 * 60 * 1000;

// --- 1. Global proxy dispatcher -------------------------------------

setGlobalDispatcher(new ProxyAgent({ uri: PROXY_URL }));

// --- 2 + 3. Refreshable access token --------------------------------

const tokenStore = {
  token: null,
  acquiredAt: 0,
  refreshPromise: null,
};

function log(...args) {
  // Use stderr so the output doesn't interfere with stdio MCP transport.
  console.error('[stitch-preload]', ...args);
}

function fetchTokenFromGcloud() {
  // `gcloud auth print-access-token` prints a single line, no JSON, no
  // expiry timestamp. The token is valid for 60 minutes by default.
  return execFileSync(GCLOUD_CMD, ['auth', 'print-access-token'], {
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
    .toString()
    .trim();
}

async function refreshToken() {
  // Coalesce concurrent refresh attempts.
  if (tokenStore.refreshPromise) return tokenStore.refreshPromise;

  tokenStore.refreshPromise = (async () => {
    try {
      const token = fetchTokenFromGcloud();
      if (!token) throw new Error('gcloud returned an empty token');
      tokenStore.token = token;
      tokenStore.acquiredAt = Date.now();
      process.env.STITCH_ACCESS_TOKEN = token;
      log('access token refreshed');
      return token;
    } catch (err) {
      log('failed to refresh access token:', err.message);
      throw err;
    } finally {
      tokenStore.refreshPromise = null;
    }
  })();

  return tokenStore.refreshPromise;
}

function scheduleNextRefresh() {
  setTimeout(async () => {
    try {
      await refreshToken();
    } catch {
      // Try again sooner if refresh failed.
    } finally {
      scheduleNextRefresh();
    }
  }, MAX_TOKEN_AGE_MS).unref?.();
}

function ensureInitialToken() {
  if (process.env.STITCH_API_KEY) {
    // API key path: no token management needed.
    return;
  }
  if (!tokenStore.token) {
    try {
      const token = fetchTokenFromGcloud();
      tokenStore.token = token;
      tokenStore.acquiredAt = Date.now();
      process.env.STITCH_ACCESS_TOKEN = token;
      process.env.STITCH_PROJECT_ID ||= 'stitch-498116';
      log('initial access token loaded');
    } catch (err) {
      log('initial token load failed (will retry on first request):', err.message);
    }
  }
  scheduleNextRefresh();
}

ensureInitialToken();

// --- 3b. fetch wrapper: inject fresh token on every request --------

const originalFetch = globalThis.fetch;

function isStitchHost(url) {
  try {
    const host = new URL(url, 'http://placeholder').hostname;
    return host === 'googleapis.com' || host.endsWith(STITCH_HOST_SUFFIX);
  } catch {
    return false;
  }
}

function getTokenSync() {
  // Synchronous accessor for request hot path. If the token is missing
  // or older than MAX_TOKEN_AGE_MS, kick off a refresh but use what we
  // have so the request doesn't block. The 401-retry path covers the
  // case where the in-flight token was already expired.
  if (!tokenStore.token || Date.now() - tokenStore.acquiredAt > MAX_TOKEN_AGE_MS) {
    refreshToken().catch(() => {});
  }
  return tokenStore.token || process.env.STITCH_ACCESS_TOKEN;
}

async function fetchWithTokenRefresh(input, init) {
  // Normalize to a Request so we can read url/method/headers/body uniformly.
  const req = init === undefined && input instanceof Request
    ? input
    : new Request(input, init);

  if (!isStitchHost(req.url)) {
    return originalFetch(req);
  }
  if (process.env.STITCH_API_KEY) {
    // API key auth path: nothing to refresh, pass through.
    return originalFetch(req);
  }

  // Build a new Request that preserves method, body, redirect, signal,
  // referrer, credentials, mode, cache, integrity — everything the
  // caller set — while letting us mutate headers. We must do this on
  // every send because Request bodies are single-use streams.
  const buildInit = () => {
    const headers = new Headers(req.headers);
    const token = getTokenSync();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    const init = {
      method: req.method,
      headers,
      body: req.body,
      redirect: req.redirect,
      signal: req.signal,
      referrer: req.referrer,
      referrerPolicy: req.referrerPolicy,
      credentials: req.credentials,
      mode: req.mode,
      cache: req.cache,
      integrity: req.integrity,
      keepalive: req.keepalive,
    };
    // Node 18+ requires `duplex: 'half'` whenever a streaming body is
    // present, so undici can pipe it through. Safe to always set when
    // a body is present.
    if (req.body) {
      init.duplex = 'half';
    }
    return init;
  };

  let response = await originalFetch(req.url, buildInit());
  if (response.status !== 401) return response;

  // Stale token. Refresh and try once more.
  try {
    await refreshToken();
  } catch {
    return response; // Surface the original 401 if refresh fails.
  }
  response = await originalFetch(req.url, buildInit());
  return response;
}

globalThis.fetch = fetchWithTokenRefresh;
log('fetch wrapper installed');
