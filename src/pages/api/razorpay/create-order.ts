import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { msPro } from '../../../data/ms-pro';
import { createReceiptToken } from '../../../lib/auth';
import { createOrder, updateOrderPayment } from '../../../lib/db';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const businessName = String(body.businessName ?? '').trim();
  const businessLocation = String(body.businessLocation ?? '').trim();
  const gstNumber = String(body.gstNumber ?? '')
    .trim()
    .toUpperCase();
  const businessType = String(body.businessType ?? '').trim();
  const deployment = String(body.deployment ?? '').trim();
  const teamSize = String(body.teamSize ?? '').trim();
  const notes = String(body.notes ?? '').trim();
  const planId = String(body.planId ?? 'business').trim();

  const plan = msPro.pricingTiers.find((p) => p.id === planId);
  if (!plan) {
    return Response.json({ error: 'Please select a valid licensing plan.' }, { status: 400 });
  }

  if (!name || !EMAIL_RE.test(email) || !phone || !businessName || !businessLocation) {
    return Response.json(
      { error: 'Please fill in Full Name, Email, Phone, Business Name, and Business Location.' },
      { status: 400 },
    );
  }

  const orderRef = `MSPRO-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const keyId = readEnv('RAZORPAY_KEY_ID');
  const keySecret = readEnv('RAZORPAY_KEY_SECRET');
  const razorpayReady = Boolean(keyId && keySecret);

  const createdOrder = await createOrder({
    orderRef,
    productSlug: 'ms-pro',
    productName: msPro.name,
    planId: plan.id,
    planName: plan.name,
    amountInr: plan.amountInr,
    name,
    email,
    phone,
    businessName,
    businessLocation,
    gstNumber,
    businessType,
    deployment,
    teamSize,
    notes,
    paymentStatus: razorpayReady ? 'pending' : 'invoice-requested',
    paymentMethod: '',
    paidAt: '',
    razorpayOrderId: '',
    razorpayPaymentId: '',
  });
  const receiptToken = createReceiptToken(orderRef);

  if (!razorpayReady) {
    return Response.json(
      {
        ok: true,
        mode: 'recorded',
        orderRef,
        receiptToken,
        order: createdOrder,
        planName: plan.name,
        amountInr: plan.amountInr,
        message:
          'Order details saved! Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env / Render to launch live Razorpay checkout.',
      },
      { status: 201 },
    );
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: plan.amountInr * 100,
      currency: 'INR',
      receipt: orderRef,
      notes: {
        product: msPro.name,
        plan: plan.name,
        businessName,
        businessLocation,
        gstNumber,
      },
    }),
  });

  const rzpJson = (await rzpRes.json()) as {
    id?: string;
    amount?: number;
    currency?: string;
    error?: { description?: string };
  };
  if (!rzpRes.ok || !rzpJson.id) {
    return Response.json(
      { error: rzpJson.error?.description ?? 'Razorpay order creation failed. Check your Razorpay keys.' },
      { status: 502 },
    );
  }

  await updateOrderPayment(orderRef, { razorpayOrderId: rzpJson.id });

  return Response.json(
    {
      ok: true,
      mode: 'razorpay',
      orderRef,
      receiptToken,
      keyId,
      razorpayOrderId: rzpJson.id,
      amount: rzpJson.amount ?? plan.amountInr * 100,
      currency: rzpJson.currency ?? 'INR',
      planName: plan.name,
      amountInr: plan.amountInr,
    },
    { status: 201 },
  );
};
