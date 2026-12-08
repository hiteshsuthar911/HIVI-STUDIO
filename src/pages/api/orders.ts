import type { APIRoute } from 'astro';
import { getSession } from '../../lib/auth';
import { deleteOrder, getOrders, updateOrderPayment, type OrderStatus } from '../../lib/db';

const VALID_STATUSES = new Set<OrderStatus>(['pending', 'paid', 'invoice-requested', 'fulfilled']);

export const GET: APIRoute = async ({ cookies }) => {
  if (!getSession(cookies)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ orders: await getOrders() });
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

  const orderRef = String(body.orderRef ?? '').trim();
  const paymentStatus = String(body.paymentStatus ?? '') as OrderStatus;
  if (!orderRef || !VALID_STATUSES.has(paymentStatus)) {
    return Response.json({ error: 'Valid orderRef and paymentStatus are required.' }, { status: 400 });
  }

  await updateOrderPayment(orderRef, { paymentStatus });
  return Response.json({ ok: true, orders: await getOrders() });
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
    return Response.json({ error: 'Valid order id is required.' }, { status: 400 });
  }

  await deleteOrder(id);
  return Response.json({ ok: true, orders: await getOrders() });
};
