import type { APIRoute } from 'astro';
import { getSession, verifyReceiptToken } from '../../../lib/auth';
import { getOrderByRef } from '../../../lib/db';
import type { OrderRecord } from '../../../lib/types';

function pdfSafeText(input: string): string {
  const normalized = input
    .replaceAll('₹', 'INR ')
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('·', '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return ['—'];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatInrAmount(amountInr: number): string {
  const formatted = Number.isFinite(amountInr) ? amountInr.toLocaleString('en-IN') : '0';
  return `INR ${formatted}.00`;
}

function formatDateUtc(iso?: string): string {
  if (!iso) return 'N/A';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return (
    d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST'
  );
}

function buildInvoicePdf(order: OrderRecord): Buffer {
  const ops: string[] = [];

  const setFill = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`);
  const setStroke = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`);
  const rectFill = (x: number, y: number, w: number, h: number) => ops.push(`${x} ${y} ${w} ${h} re f`);
  const rectStroke = (x: number, y: number, w: number, h: number, lw = 0.75) => {
    ops.push(`${lw} w`);
    ops.push(`${x} ${y} ${w} ${h} re S`);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, lw = 0.75) => {
    ops.push(`${lw} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };
  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    bold = false,
    rgb: [number, number, number] = [17, 24, 39],
  ) => {
    setFill(rgb[0], rgb[1], rgb[2]);
    ops.push(`BT ${bold ? '/F2' : '/F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${pdfSafeText(text)}) Tj ET`);
  };

  // Page dimensions: A4 = 595 x 842 pt
  // Top dark header banner
  setFill(1, 2, 5);
  rectFill(0, 742, 595, 100);
  // Signature lime accent stripe (#99ea48)
  setFill(153, 234, 72);
  rectFill(0, 738, 595, 4);

  drawText('HIVI STUDIO', 40, 798, 20, true, [255, 255, 255]);
  drawText('Software Engineering & Custom Product Studio', 40, 779, 9.5, false, [200, 205, 215]);
  drawText(
    'Mumbai, Maharashtra, India | hiteshjagdishsuthar@gmail.com | +91 8657980421',
    40,
    763,
    8.5,
    false,
    [160, 170, 185],
  );

  drawText('PAYMENT INVOICE', 405, 798, 15, true, [153, 234, 72]);
  const statusLabel = order.paymentStatus === 'paid' ? 'STATUS: PAID' : `STATUS: ${order.paymentStatus.toUpperCase()}`;
  drawText(statusLabel, 405, 779, 9.5, true, [255, 255, 255]);
  drawText(`Ref: ${order.orderRef}`, 405, 763, 8.5, false, [210, 215, 225]);

  // Invoice metadata summary strip
  setFill(245, 247, 246);
  rectFill(40, 672, 515, 50);
  setStroke(225, 228, 226);
  rectStroke(40, 672, 515, 50);

  drawText('INVOICE / ORDER REF', 54, 706, 7.5, true, [100, 110, 120]);
  drawText(order.orderRef, 54, 688, 10.5, true, [1, 2, 5]);

  drawText('PAYMENT DATE', 230, 706, 7.5, true, [100, 110, 120]);
  drawText(formatDateUtc(order.paidAt || order.createdAt), 230, 688, 9.5, false, [1, 2, 5]);

  drawText('SELECTED PLAN', 415, 706, 7.5, true, [100, 110, 120]);
  drawText(`${order.planName} License`, 415, 688, 10.5, true, [1, 2, 5]);

  // Two-column boxes: Billed To & Payment Details
  setStroke(220, 224, 222);
  rectStroke(40, 492, 250, 162);
  rectStroke(305, 492, 250, 162);

  // Box headers
  setFill(248, 250, 249);
  rectFill(40, 630, 250, 24);
  rectFill(305, 630, 250, 24);
  line(40, 630, 290, 630);
  line(305, 630, 555, 630);

  drawText('BILLED TO (CUSTOMER & BUSINESS)', 52, 638, 8, true, [55, 65, 81]);
  drawText('PAYMENT & TRANSACTION DETAILS', 317, 638, 8, true, [55, 65, 81]);

  // Left Box Content
  let leftY = 612;
  const leftLines: Array<[string, boolean, [number, number, number]]> = [
    [order.businessName || order.name, true, [1, 2, 5]],
    [`Contact: ${order.name}`, false, [31, 41, 55]],
    [`Email: ${order.email}`, false, [55, 65, 81]],
    [`Phone: ${order.phone}`, false, [55, 65, 81]],
    ...wrapLines(`Location: ${order.businessLocation || 'Not Provided'}`, 40).map(
      (ln): [string, boolean, [number, number, number]] => [ln, false, [55, 65, 81]],
    ),
    [`GSTIN: ${order.gstNumber || 'Unregistered / Not Provided'}`, false, [55, 65, 81]],
    [`Category: ${order.businessType || 'General Business'}`, false, [75, 85, 99]],
  ];
  for (const [text, bold, color] of leftLines.slice(0, 8)) {
    drawText(text, 52, leftY, 8.8, bold, color);
    leftY -= 14;
  }

  // Right Box Content
  let rightY = 612;
  const paymentMode =
    order.paymentMethod || (order.paymentStatus === 'paid' ? 'Razorpay Checkout' : 'Pending / Offline');
  const rightRows: Array<[string, string]> = [
    ['Payment Mode:', paymentMode],
    ['Transaction ID:', order.razorpayPaymentId || 'Not yet captured'],
    ['Razorpay Order ID:', order.razorpayOrderId || 'Not yet created'],
    ['Deployment Mode:', order.deployment || 'Standard'],
    ['Team / Terminals:', order.teamSize || 'Standard'],
    ['Payment Status:', order.paymentStatus.toUpperCase()],
  ];
  for (const [label, val] of rightRows) {
    drawText(label, 317, rightY, 7.8, true, [100, 110, 120]);
    drawText(val.slice(0, 36), 317, rightY - 10, 9, false, [1, 2, 5]);
    rightY -= 24;
  }

  // Line Items Table
  setFill(1, 2, 5);
  rectFill(40, 444, 515, 26);
  drawText('DESCRIPTION', 54, 453, 8.5, true, [255, 255, 255]);
  drawText('QTY', 375, 453, 8.5, true, [255, 255, 255]);
  drawText('AMOUNT (INR)', 460, 453, 8.5, true, [255, 255, 255]);

  setStroke(220, 224, 222);
  rectStroke(40, 368, 515, 76);
  drawText(`${order.productName} - ${order.planName} Plan`, 54, 422, 10.5, true, [1, 2, 5]);
  drawText('Business Billing, GST Invoicing & Inventory Software License', 54, 405, 8.8, false, [75, 85, 99]);
  drawText(
    `Config: ${order.deployment || 'Desktop'} | Scale: ${order.teamSize || 'Single-branch'}`,
    54,
    389,
    8.5,
    false,
    [100, 110, 120],
  );
  drawText('1', 382, 412, 10, false, [1, 2, 5]);
  drawText(formatInrAmount(order.amountInr), 455, 412, 10, true, [1, 2, 5]);

  // Total Summary Card (Right-aligned)
  setFill(245, 247, 246);
  rectFill(320, 286, 235, 66);
  setStroke(200, 210, 205);
  rectStroke(320, 286, 235, 66);

  drawText('Subtotal', 334, 333, 9, false, [75, 85, 99]);
  drawText(formatInrAmount(order.amountInr), 455, 333, 9, false, [1, 2, 5]);
  line(334, 322, 542, 322);

  const totalHeading = order.paymentStatus === 'paid' ? 'Total Paid' : 'Total Amount';
  drawText(totalHeading, 334, 300, 11, true, [1, 2, 5]);
  drawText(formatInrAmount(order.amountInr), 445, 300, 11, true, [1, 2, 5]);

  // Customer Notes if provided
  if (order.notes) {
    drawText('NOTES / REQUIREMENTS:', 40, 254, 8, true, [100, 110, 120]);
    let noteY = 240;
    for (const ln of wrapLines(order.notes, 85).slice(0, 3)) {
      drawText(ln, 40, noteY, 8.5, false, [55, 65, 81]);
      noteY -= 12;
    }
  }

  // Footer
  line(40, 95, 555, 95, 0.5);
  drawText(
    'Thank you for choosing HIVI STUDIO. Keep this receipt for licensing verification and onboarding support.',
    40,
    78,
    8.5,
    true,
    [55, 65, 81],
  );
  drawText(
    'This is an electronically generated invoice. Queries: hiteshjagdishsuthar@gmail.com | +91 8657980421',
    40,
    63,
    8,
    false,
    [107, 114, 128],
  );

  const contentStream = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'utf8')} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

export const GET: APIRoute = async ({ url, cookies }) => {
  const orderRef = url.searchParams.get('orderRef')?.trim() ?? '';
  const token = url.searchParams.get('token')?.trim() ?? '';
  if (!orderRef) {
    return Response.json({ error: 'Missing orderRef parameter.' }, { status: 400 });
  }

  const session = getSession(cookies);
  const tokenOk = token ? verifyReceiptToken(orderRef, token) : false;
  if (!session && !tokenOk) {
    return Response.json({ error: 'Unauthorized invoice request.' }, { status: 401 });
  }

  const order = await getOrderByRef(orderRef);
  if (!order) {
    return Response.json({ error: 'Order not found.' }, { status: 404 });
  }

  const pdfBuffer = buildInvoicePdf(order);
  const safeFilename = orderRef.replace(/[^A-Za-z0-9_-]/g, '');

  return new Response(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="HIVI-STUDIO-Invoice-${safeFilename}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
};
