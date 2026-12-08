const CACHE_NAME = 'aea-shell-v3'
const OFFLINE_URL = '/offline'

const PRECACHE_URLS = [
  '/offline',
  '/logo-crest.png',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/manifest.json',
]

const STATIC_EXACT_PATHS = new Set([
  '/logo-crest.png',
  '/favicon.ico',
  '/manifest.json',
])

const FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offline | Ayushman Educational Academy</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #fafafa;
      --surface: #f4f4f5;
      --border: #e4e4e7;
      --text: #18181b;
      --muted: #71717a;
      --btn-bg: #18181b;
      --btn-fg: #ffffff;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #09090b;
        --surface: #18181b;
        --border: #27272a;
        --text: #f4f4f5;
        --muted: #a1a1aa;
        --btn-bg: #f4f4f5;
        --btn-fg: #09090b;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    main {
      width: 100%;
      max-width: 320px;
      text-align: center;
    }
    .icon-box {
      width: 40px;
      height: 40px;
      margin: 0 auto 14px;
      border-radius: 999px;
      background: var(--surface);
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    h1 {
      margin: 0;
      font-size: 1.25rem;
      line-height: 1.3;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 8px 0 0;
      font-size: 0.875rem;
      line-height: 1.5;
      color: var(--muted);
    }
    .actions {
      margin-top: 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 42px;
      padding: 10px 20px;
      border: none;
      border-radius: 12px;
      background: var(--btn-bg);
      color: var(--btn-fg);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
    }
    .link {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--muted);
      text-decoration: none;
      padding: 4px 8px;
    }
    .footer {
      margin-top: 40px;
      font-size: 0.75rem;
      color: var(--muted);
    }
    .btn-primary:focus-visible, .link:focus-visible {
      outline: 2px solid var(--text);
      outline-offset: 2px;
    }
  </style>
</head>
<body>
  <main>
    <div class="icon-box" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 20h.01" />
        <path d="M8.5 16.429a5 5 0 0 1 7 0" />
        <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
        <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
        <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
        <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
        <path d="m2 2 20 20" />
      </svg>
    </div>
    <h1>You're offline</h1>
    <p class="subtitle">Check your internet connection and try again.</p>
    <div class="actions">
      <button type="button" id="retry-btn" class="btn-primary">Try again</button>
      <a href="/login" class="link">Back to login</a>
    </div>
    <p class="footer">Ayushman Educational Academy</p>
  </main>
  <script>
    document.getElementById('retry-btn')?.addEventListener('click', function () {
      window.location.reload();
    });
    window.addEventListener('online', function () {
      window.location.reload();
    });
  </script>
</body>
</html>`

function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/icons/') ||
    STATIC_EXACT_PATHS.has(pathname)
  )
}

function extractOfflineAssets(html) {
  const matches = html.match(/\/_next\/static\/[^"'\\\s<>)]+/g)
  return matches ? Array.from(new Set(matches)) : []
}

async function precacheUrl(cache, url) {
  const response = await fetch(new Request(url, { cache: 'reload' }))
  if (!response.ok || response.type !== 'basic') return null
  await cache.put(url, response.clone())
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        const offlineAssetsPromise = precacheUrl(cache, OFFLINE_URL).then(
          async (offlineResponse) => {
            if (!offlineResponse) return
            const html = await offlineResponse.text()
            const assetUrls = extractOfflineAssets(html)
            await Promise.allSettled(
              assetUrls.map((assetUrl) => precacheUrl(cache, assetUrl))
            )
          }
        )

        const staticUrls = PRECACHE_URLS.filter((url) => url !== OFFLINE_URL)
        await Promise.allSettled([
          offlineAssetsPromise,
          ...staticUrls.map((url) => precacheUrl(cache, url)),
        ])
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  if (
    event.request.cache === 'only-if-cached' &&
    event.request.mode !== 'same-origin'
  ) {
    return
  }

  const url = new URL(event.request.url)

  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  if (event.request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(event.request)
          return networkResponse
        } catch {
          const cachedOffline = await caches.match(OFFLINE_URL)
          if (cachedOffline) {
            return cachedOffline
          }
          return new Response(FALLBACK_HTML, {
            status: 503,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
            },
          })
        }
      })()
    )
    return
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME)
        const cached = await cache.match(event.request)

        const revalidatePromise = fetch(event.request)
          .then((response) => {
            if (response.ok && response.type === 'basic') {
              return cache.put(event.request, response.clone()).then(() => response)
            }
            return response
          })
          .catch(() => null)

        if (cached) {
          if (!url.pathname.startsWith('/_next/static/')) {
            event.waitUntil(revalidatePromise)
          }
          return cached
        }

        const networkResponse = await revalidatePromise
        if (networkResponse) {
          return networkResponse
        }

        return Response.error()
      })()
    )
  }
})
