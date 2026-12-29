/**
 * ============================================================================
 * OFICIOS AHOME - PROXY ANTI-SCRAPING (CLOUDFLARE WORKER)
 * ============================================================================
 * Despliega este script gratis en Cloudflare Workers para:
 * 1. Ocultar la URL real de Google Apps Script.
 * 2. Aplicar Rate Limiting por IP y caché de 60s en GET.
 * 3. Validar Cloudflare Turnstile en registros (POST) o consultas de contacto.
 *
 * Variables de entorno requeridas en Cloudflare:
 * - APPS_SCRIPT_URL: URL de tu implementación de Google Apps Script (/exec)
 * - ALLOWED_ORIGIN:  Tu dominio (ej. https://oficiosahome.com)
 * - TURNSTILE_SECRET (opcional): Secreto de Cloudflare Turnstile para validar POST
 * ============================================================================
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 45;
const ipHits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    ipHits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

function corsHeaders(origin, allowedOrigin) {
  const allow = allowedOrigin && origin === allowedOrigin ? origin : (allowedOrigin || '*');
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Turnstile-Token',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  };
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin, env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (isRateLimited(clientIp)) {
      return new Response(JSON.stringify({ success: false, error: 'Demasiadas solicitudes. Intenta en un minuto.' }), {
        status: 429,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (!env.APPS_SCRIPT_URL) {
      return new Response(JSON.stringify({ success: false, error: 'APPS_SCRIPT_URL no configurada' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const url = new URL(request.url);
    const targetUrl = new URL(env.APPS_SCRIPT_URL);
    targetUrl.search = url.search;

    // GET: Usar caché de Cloudflare (60s) para proteger Apps Script de picos y scraping
    if (request.method === 'GET') {
      const cache = caches.default;
      const cacheKey = new Request(url.toString(), { method: 'GET' });
      const cached = await cache.match(cacheKey);
      if (cached) {
        const resp = new Response(cached.body, cached);
        Object.entries(headers).forEach(([k, v]) => resp.headers.set(k, v));
        return resp;
      }

      const upstream = await fetch(targetUrl.toString(), { redirect: 'follow' });
      const body = await upstream.text();
      const response = new Response(body, {
        status: upstream.status,
        headers: {
          ...headers,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60'
        }
      });

      if (upstream.ok) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      return response;
    }

    // POST: Validar Turnstile si está configurado y reenviar registro a Apps Script
    if (request.method === 'POST') {
      const rawBody = await request.text();
      if (env.TURNSTILE_SECRET) {
        const token = request.headers.get('X-Turnstile-Token') || '';
        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            secret: env.TURNSTILE_SECRET,
            response: token,
            remoteip: clientIp
          })
        });
        const verifyData = await verifyRes.json();
        if (!verifyData.success) {
          return new Response(JSON.stringify({ success: false, error: 'Verificación anti-bot fallida.' }), {
            status: 403,
            headers: { ...headers, 'Content-Type': 'application/json' }
          });
        }
      }

      const upstream = await fetch(targetUrl.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: rawBody,
        redirect: 'follow'
      });

      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    return new Response('Method Not Allowed', { status: 405, headers });
  }
};
