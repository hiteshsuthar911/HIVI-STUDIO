import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { deleteCase, getCases, upsertCase } from '../../lib/db';

export const GET: APIRoute = async () => {
  const cases = await getCases();
  return Response.json({ cases });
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

  const title = String(body.title ?? '').trim();
  const client = String(body.client ?? '').trim();
  const summary = String(body.summary ?? '').trim();

  if (!title || !client || !summary) {
    return Response.json({ error: 'Title, client, and summary are required.' }, { status: 400 });
  }

  const stack = Array.isArray(body.stack)
    ? body.stack.map((s) => String(s).trim()).filter(Boolean)
    : String(body.stack ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const metricsRaw = Array.isArray(body.metrics) ? body.metrics : [];
  const metrics = metricsRaw
    .map((m) => {
      const rec = m as { label?: unknown; value?: unknown };
      return { label: String(rec.label ?? '').trim(), value: String(rec.value ?? '').trim() };
    })
    .filter((m) => m.label && m.value);

  try {
    const caseItem = await upsertCase({
      slug: String(body.slug ?? ''),
      originalSlug: body.originalSlug ? String(body.originalSlug) : undefined,
      title,
      client,
      year: Number(body.year ?? new Date().getFullYear()),
      category: String(body.category ?? 'apps'),
      imageKey: String(body.imageKey ?? 'case-1'),
      summary,
      stack,
      metrics,
      challenge: String(body.challenge ?? '').trim(),
      solution: String(body.solution ?? '').trim(),
    });
    return Response.json({ ok: true, caseItem, cases: await getCases() });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Failed to save case study.' }, { status: 400 });
  }
};

export const DELETE: APIRoute = async ({ request, cookies, url }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let slug = url.searchParams.get('slug') ?? '';
  if (!slug) {
    try {
      const body = (await request.json()) as { slug?: string };
      slug = String(body.slug ?? '');
    } catch {
      // ignore
    }
  }

  if (!slug.trim()) {
    return Response.json({ error: 'Case study slug is required.' }, { status: 400 });
  }

  await deleteCase(slug.trim());
  return Response.json({ ok: true, cases: await getCases() });
};
