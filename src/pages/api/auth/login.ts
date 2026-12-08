import type { APIRoute } from 'astro';
import { isAuthConfigured, setSessionCookie, verifyAdminCredentials } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies, url }) => {
  if (!isAuthConfigured()) {
    return Response.json(
      { error: 'Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in .env.' },
      { status: 503 },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const email = String(body.email ?? '');
  const password = String(body.password ?? '');

  if (!verifyAdminCredentials(email, password)) {
    return Response.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  setSessionCookie(cookies, email, url, request);
  return Response.json({ ok: true });
};
