import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { updateOrderPayment } from '../../../lib/db';

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

export const POST: APIRoute = async ({ request }) => {
  const keySecret = readEnv('RAZORPAY_KEY_SECRET');
  if (!keySecret) {
    return Response.json({ error: 'Razorpay secret is not configured.' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const orderRef = String(body.orderRef ?? '').trim();
  const rzpOrderId = String(body.razorpay_order_id ?? '').trim();
  const rzpPaymentId = String(body.razorpay_payment_id ?? '').trim();
  const signature = String(body.razorpay_signature ?? '').trim();

  if (!orderRef || !rzpOrderId || !rzpPaymentId || !signature) {
    return Response.json({ error: 'Missing Razorpay verification fields.' }, { status: 400 });
  }

  const expected = crypto.createHmac('sha256', keySecret).update(`${rzpOrderId}|${rzpPaymentId}`).digest('hex');
  const bufA = Buffer.from(expected);
  const bufB = Buffer.from(signature);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return Response.json({ error: 'Invalid Razorpay signature.' }, { status: 400 });
  }

  const order = await updateOrderPayment(orderRef, {
    paymentStatus: 'paid',
    razorpayOrderId: rzpOrderId,
    razorpayPaymentId: rzpPaymentId,
  });

  return Response.json({ ok: true, order });
};
