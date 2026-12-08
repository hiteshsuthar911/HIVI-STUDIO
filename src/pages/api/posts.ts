import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { deletePost, getPosts, upsertPost } from '../../lib/db';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  return Response.json({ posts });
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
  const excerpt = String(body.excerpt ?? '').trim();
  const contentRaw = body.content;
  const content = Array.isArray(contentRaw)
    ? contentRaw.map((p) => String(p).trim()).filter(Boolean)
    : String(contentRaw ?? '')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

  if (!title || !excerpt || content.length === 0) {
    return Response.json({ error: 'Title, excerpt, and at least one paragraph are required.' }, { status: 400 });
  }

  try {
    const post = await upsertPost({
      slug: String(body.slug ?? ''),
      originalSlug: body.originalSlug ? String(body.originalSlug) : undefined,
      title,
      excerpt,
      color: String(body.color ?? 'bg-info'),
      readTime: String(body.readTime ?? '5 min read'),
      category: String(body.category ?? 'Engineering'),
      date: String(body.date ?? 'December 2026'),
      content,
    });
    return Response.json({ ok: true, post, posts: await getPosts() });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Failed to save post.' }, { status: 400 });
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
      // ignore empty body
    }
  }

  if (!slug.trim()) {
    return Response.json({ error: 'Post slug is required.' }, { status: 400 });
  }

  await deletePost(slug.trim());
  return Response.json({ ok: true, posts: await getPosts() });
};
