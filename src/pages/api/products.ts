import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { deleteProduct, getProducts, upsertProduct, type ProductStatus } from '../../lib/db';
import { safeHref } from '../../utils/url';

const VALID_STATUSES = new Set<ProductStatus>(['live', 'beta', 'coming-soon']);

export const GET: APIRoute = async () => {
  const products = await getProducts();
  return Response.json({ products });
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
  const tagline = String(body.tagline ?? '').trim();

  if (!title || !tagline) {
    return Response.json({ error: 'Product title and tagline are required.' }, { status: 400 });
  }

  const statusRaw = String(body.status ?? 'live') as ProductStatus;
  const status: ProductStatus = VALID_STATUSES.has(statusRaw) ? statusRaw : 'live';

  const features = Array.isArray(body.features)
    ? body.features.map((f) => String(f).trim()).filter(Boolean)
    : String(body.features ?? '')
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean);

  const stack = Array.isArray(body.stack)
    ? body.stack.map((s) => String(s).trim()).filter(Boolean)
    : String(body.stack ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const rawDemoUrl = String(body.demoUrl ?? '').trim();
  const rawBuyUrl = String(body.buyUrl ?? '').trim();
  const demoUrl = safeHref(rawDemoUrl);
  const buyUrl = safeHref(rawBuyUrl);
  if ((rawDemoUrl && !demoUrl) || (rawBuyUrl && !buyUrl)) {
    return Response.json({ error: 'Demo and Checkout URLs must use HTTPS or an internal path.' }, { status: 400 });
  }

  try {
    const product = await upsertProduct({
      slug: String(body.slug ?? ''),
      originalSlug: body.originalSlug ? String(body.originalSlug) : undefined,
      title,
      tagline,
      price: String(body.price ?? 'Free'),
      billingType: String(body.billingType ?? 'One-time'),
      status,
      imageKey: String(body.imageKey ?? 'case-1'),
      demoUrl,
      buyUrl,
      features,
      stack,
      description: String(body.description ?? ''),
    });
    return Response.json({ ok: true, product, products: await getProducts() });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Failed to save product.' }, { status: 400 });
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
    return Response.json({ error: 'Product slug is required.' }, { status: 400 });
  }

  await deleteProduct(slug.trim());
  return Response.json({ ok: true, products: await getProducts() });
};
