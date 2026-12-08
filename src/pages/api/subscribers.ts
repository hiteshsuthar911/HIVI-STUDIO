import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { addSubscriber, deleteSubscriber, getSubscribers } from '../../lib/db';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GET: APIRoute = async ({ cookies }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ subscribers: await getSubscribers() });
};

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const email = String(body.email ?? '').trim();
  if (!EMAIL_RE.test(email)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  await addSubscriber(email);
  return Response.json({ ok: true }, { status: 201 });
};

export const DELETE: APIRoute = async ({ request, cookies, url }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let id = Number(url.searchParams.get('id'));
  if (!id) {
    try {
      const body = (await request.json()) as { id?: unknown };
      id = Number(body.id);
    } catch {
      // ignore
    }
  }

  if (!Number.isInteger(id) || id <= 0) {
    return Response.json({ error: 'Valid subscriber id is required.' }, { status: 400 });
  }

  await deleteSubscriber(id);
  return Response.json({ ok: true, subscribers: await getSubscribers() });
};
