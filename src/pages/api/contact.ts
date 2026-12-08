import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { getContactSettings, updateContactSettings } from '../../lib/db';

export const GET: APIRoute = async () => {
  const contact = await getContactSettings();
  return Response.json({ contact });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const phone = String(body.phone ?? '').trim();
  const email = String(body.email ?? '').trim();
  const location = String(body.location ?? '').trim();
  const about = String(body.about ?? '').trim();

  if (!phone || !email || !location || !about) {
    return Response.json({ error: 'Phone, email, location, and footer bio are all required.' }, { status: 400 });
  }

  const contact = await updateContactSettings({ phone, email, location, about });
  return Response.json({ ok: true, contact });
};
