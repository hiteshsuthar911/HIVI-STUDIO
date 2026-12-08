import type { Post } from '../data/site';

export type CaseRecord = {
  slug: string;
  title: string;
  client: string;
  year: number;
  category: string;
  imageKey: string;
  summary: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
  sortOrder: number;
};

export type PostRecord = Post & {
  sortOrder: number;
};

export type ContactSettings = {
  phone: string;
  email: string;
  location: string;
  about: string;
};

export type InquiryStatus = 'new' | 'replied' | 'archived';

export type InquiryRecord = {
  id: number;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  service: string;
  budget: string;
  timeline?: string;
  website?: string;
  deliverables?: string[];
  nda?: boolean;
  brief: string;
  status: InquiryStatus;
  createdAt: string;
};

export type SubscriberRecord = {
  id: number;
  email: string;
  createdAt: string;
};

export type ProductStatus = 'live' | 'beta' | 'coming-soon';

export type ProductRecord = {
  slug: string;
  title: string;
  tagline: string;
  price: string;
  billingType: string;
  status: ProductStatus;
  imageKey: string;
  demoUrl: string;
  buyUrl: string;
  features: string[];
  stack: string[];
  description: string;
  sortOrder: number;
};

export type OrderStatus = 'pending' | 'paid' | 'invoice-requested' | 'fulfilled';

export type OrderRecord = {
  id: number;
  orderRef: string;
  productSlug: string;
  productName: string;
  planId: string;
  planName: string;
  amountInr: number;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessLocation: string;
  gstNumber: string;
  businessType: string;
  deployment: string;
  teamSize: string;
  notes: string;
  paymentStatus: OrderStatus;
  paymentMethod?: string;
  paidAt?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: string;
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
