import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { createReceiptToken } from '../../../lib/auth';
import { updateOrderPayment } from '../../../lib/db';

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

interface RazorpayPaymentDetails {
  method?: string;
  vpa?: string;
  bank?: string;
  wallet?: string;
  card?: {
    network?: string;
    last4?: string;
    type?: string;
  };
}

function formatPaymentMethod(p: RazorpayPaymentDetails): string {
  const rawMethod = (p.method ?? '').trim().toLowerCase();
  if (!rawMethod) return 'Razorpay';
  if (rawMethod === 'upi') return p.vpa ? `UPI (${p.vpa})` : 'UPI';
  if (rawMethod === 'card') {
    const net = p.card?.network ? `${p.card.network} ` : '';
    const last4 = p.card?.last4 ? `****${p.card.last4}` : '';
    const suffix = `${net}${last4}`.trim();
    return suffix ? `Card (${suffix})` : 'Card';
  }
  if (rawMethod === 'netbanking') return p.bank ? `NetBanking (${p.bank})` : 'NetBanking';
  if (rawMethod === 'wallet') return p.wallet ? `Wallet (${p.wallet})` : 'Wallet';
  if (rawMethod === 'emi') return 'EMI';
  return rawMethod.charAt(0).toUpperCase() + rawMethod.slice(1);
}

async function fetchPaymentMethod(keyId: string, keySecret: string, paymentId: string): Promise<string> {
  if (!keyId || !keySecret) return 'Razorpay';
  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!res.ok) return 'Razorpay';
    const data = (await res.json()) as RazorpayPaymentDetails;
    return formatPaymentMethod(data);
  } catch {
    return 'Razorpay';
  }
}

export const POST: APIRoute = async ({ request }) => {
  const keyId = readEnv('RAZORPAY_KEY_ID');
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

  const paymentMethod = await fetchPaymentMethod(keyId, keySecret, rzpPaymentId);
  const paidAt = new Date().toISOString();

  const order = await updateOrderPayment(orderRef, {
    paymentStatus: 'paid',
    paymentMethod,
    paidAt,
    razorpayOrderId: rzpOrderId,
    razorpayPaymentId: rzpPaymentId,
  });

  return Response.json({
    ok: true,
    order,
    receiptToken: createReceiptToken(orderRef),
  });
};
