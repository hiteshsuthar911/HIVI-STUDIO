import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { createInquiry, deleteInquiry, getInquiries, updateInquiryStatus, type InquiryStatus } from '../../lib/db';
import { safeHref } from '../../utils/url';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = new Set<InquiryStatus>(['new', 'replied', 'archived']);

export const GET: APIRoute = async ({ cookies }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ inquiries: await getInquiries() });
};

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const company = String(body.company ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const service = String(body.service ?? 'web-app').trim();
  const budget = String(body.budget ?? '10k-25k').trim();
  const timeline = String(body.timeline ?? '').trim();
  const website = safeHref(String(body.website ?? ''));
  const deliverables = Array.isArray(body.deliverables)
    ? body.deliverables.map((d) => String(d).trim()).filter(Boolean)
    : [];
  const nda = Boolean(body.nda);
  const brief = String(body.brief ?? '').trim();

  if (!name || !EMAIL_RE.test(email) || !brief) {
    return Response.json({ error: 'Please provide your name, a valid email, and project details.' }, { status: 400 });
  }

  const inquiry = await createInquiry({
    name,
    email,
    company,
    phone,
    service,
    budget,
    timeline,
    website,
    deliverables,
    nda,
    brief,
  });
  return Response.json({ ok: true, id: inquiry.id }, { status: 201 });
};

export const PATCH: APIRoute = async ({ request, cookies }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const id = Number(body.id);
  const status = String(body.status ?? '') as InquiryStatus;
  if (!Number.isInteger(id) || id <= 0 || !VALID_STATUSES.has(status)) {
    return Response.json({ error: 'Valid inquiry id and status are required.' }, { status: 400 });
  }

  await updateInquiryStatus(id, status);
  return Response.json({ ok: true, inquiries: await getInquiries() });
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
    return Response.json({ error: 'Valid inquiry id is required.' }, { status: 400 });
  }

  await deleteInquiry(id);
  return Response.json({ ok: true, inquiries: await getInquiries() });
};
