import { defineMiddleware } from 'astro:middleware';

function isHttpsRequest(url: URL, headers: Headers): boolean {
  if (url.protocol === 'https:') return true;
  const forwarded = headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  return forwarded === 'https';
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const hostHeader = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host)
    .split(',')[0]
    .trim();
  const effectiveHostname = hostHeader.split(':')[0].toLowerCase();
  const isLocal =
    effectiveHostname === 'localhost' || effectiveHostname === '127.0.0.1' || effectiveHostname === '[::1]';
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();

  // Upgrade plain HTTP traffic to HTTPS in production behind a reverse proxy (keep /api/health accessible for probe)
  if (!isLocal && forwardedProto === 'http' && url.pathname !== '/api/health' && hostHeader) {
    const target = new URL(`${url.pathname}${url.search}`, `https://${hostHeader}`);
    return Response.redirect(target.toString(), 301);
  }

  const response = await next();
  const headers = new Headers(response.headers);

  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  if (isHttpsRequest(url, request.headers)) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
