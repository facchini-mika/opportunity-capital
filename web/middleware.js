import { next } from '@vercel/functions'

const COOKIE = 'oc_session'
const MAX_AGE = 60 * 60 * 24 * 14
const LOGIN_PATH = '/__login'

const enc = new TextEncoder()

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(value))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// The cookie carries a hash of the password, never the password itself, so a
// stolen cookie reveals nothing and cannot be forged without knowing the secret.
function sessionToken(secret) {
  return sha256(`${secret}::oc-explorer-v1`)
}

function readCookie(header, name) {
  if (!header) return null
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

// Only same-site absolute paths, so a crafted ?next= cannot bounce visitors offsite.
function safeRedirect(target) {
  if (typeof target !== 'string') return '/'
  if (!target.startsWith('/') || target.startsWith('//')) return '/'
  return target
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

function loginPage({ error = false, redirectTo = '/' } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>Opportunity Capital Explorer</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;600&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet" />
<style>
:root {
  --teal: #29b6a4; --teal-dark: #168376; --teal-deep: #00929f; --teal-light: #e6f6f3;
  --ink: #231f20; --muted: #747577; --border: #e3e6e7; --card: #ffffff; --bg: #fafbfb;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: 'Source Sans 3', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 15.5px; line-height: 1.55; color: var(--ink);
}
.lock {
  min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px;
  background:
    radial-gradient(1100px 460px at 50% -10%, var(--teal-light), transparent 70%),
    var(--bg);
}
.lock-card {
  background: var(--card); border: 1px solid var(--border); border-radius: 12px;
  box-shadow: 0 8px 30px rgba(35, 31, 32, 0.06);
  padding: 34px 34px 26px; width: 100%; max-width: 400px; text-align: center;
}
.lock-rule { width: 46px; height: 4px; border-radius: 2px; background: var(--teal); margin: 0 auto 18px; }
.lock-card h1 {
  margin: 0 0 8px; font-size: 22px; font-weight: 600; color: var(--ink);
  font-family: 'Lora', Georgia, serif; letter-spacing: 0.1px;
}
.lock-sub { margin: 0 0 20px; font-size: 13.5px; color: var(--muted); line-height: 1.5; }
.lock-input {
  width: 100%; padding: 11px 13px; font-size: 15px; font-family: inherit;
  border: 1.5px solid var(--border); border-radius: 8px; background: #fff; color: var(--ink);
  outline: none; transition: border-color 0.15s;
}
.lock-input:focus { border-color: var(--teal); }
.lock-input.error { border-color: #d9534f; }
.lock-error { margin: 8px 0 0; font-size: 12.5px; color: #d9534f; text-align: left; }
.lock-btn {
  width: 100%; margin-top: 14px; padding: 11px 13px; font-size: 15px; font-weight: 600;
  font-family: inherit; color: #fff; background: var(--teal-dark); border: none;
  border-radius: 8px; cursor: pointer; transition: background 0.15s;
}
.lock-btn:hover { background: var(--teal-deep); }
.lock-disclaimer {
  margin: 22px 0 0; padding-top: 16px; border-top: 1px solid var(--border);
  font-size: 12px; color: var(--muted); line-height: 1.5; text-align: left;
}
</style>
</head>
<body>
<div class="lock">
  <form class="lock-card" method="POST" action="${LOGIN_PATH}">
    <input type="hidden" name="next" value="${escapeHtml(redirectTo)}" />
    <div class="lock-rule"></div>
    <h1>Opportunity Capital Explorer</h1>
    <p class="lock-sub">
      Measuring and financing the impact of workforce-training programs. This
      preview is password protected, enter the password to continue.
    </p>
    <input
      type="password"
      name="password"
      class="lock-input${error ? ' error' : ''}"
      placeholder="Password"
      aria-label="Password"
      autocomplete="current-password"
      autofocus
    />
    ${error ? '<div class="lock-error">Incorrect password, please try again.</div>' : ''}
    <button type="submit" class="lock-btn">Enter</button>
    <p class="lock-disclaimer">
      This is a personal student project by Mika Facchini and is not affiliated
      with or endorsed by Opportunity Insights. It is an independent, interactive
      companion to their Opportunity Markets research; see Methods &amp; About inside
      for sources and details.
    </p>
  </form>
</div>
</body>
</html>`
}

function htmlResponse(body, status, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  })
}

export default async function middleware(request) {
  const secret = process.env.SITE_PASSWORD

  // Fail closed: a missing env var must never leave the site wide open.
  if (!secret) {
    return htmlResponse('<h1>503</h1><p>SITE_PASSWORD is not configured.</p>', 503)
  }

  const url = new URL(request.url)
  const expected = await sessionToken(secret)

  if (request.method === 'POST' && url.pathname === LOGIN_PATH) {
    const form = await request.formData()
    const submitted = String(form.get('password') ?? '')
    const redirectTo = safeRedirect(form.get('next'))

    // Compare digests so the comparison runs over a fixed length regardless of input.
    const ok = timingSafeEqual(await sha256(submitted), await sha256(secret))
    if (!ok) return htmlResponse(loginPage({ error: true, redirectTo }), 401)

    return new Response(null, {
      status: 303,
      headers: {
        location: redirectTo,
        'cache-control': 'no-store',
        'set-cookie': `${COOKIE}=${expected}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`,
      },
    })
  }

  const token = readCookie(request.headers.get('cookie'), COOKIE)
  if (token && timingSafeEqual(token, expected)) return next()

  const redirectTo = safeRedirect(url.pathname + url.search)
  return htmlResponse(loginPage({ redirectTo }), 401)
}
