import fs from 'node:fs';
import path from 'node:path';
import { createClient, type Client } from '@libsql/client';
import type { ImageMetadata } from 'astro';
import { cases as seedCases, footer as seedFooter, posts as seedPosts } from '../data/site';
import { url } from '../utils/url';
import {
  mongoAddSubscriber,
  mongoCreateInquiry,
  mongoCreateOrder,
  mongoDeleteCase,
  mongoDeleteInquiry,
  mongoDeleteOrder,
  mongoDeletePost,
  mongoDeleteProduct,
  mongoDeleteSubscriber,
  mongoGetCaseBySlug,
  mongoGetCases,
  mongoGetContactSettings,
  mongoGetInquiries,
  mongoGetOrderByRef,
  mongoGetOrders,
  mongoGetPostBySlug,
  mongoGetPosts,
  mongoGetProductBySlug,
  mongoGetProducts,
  mongoGetSubscribers,
  mongoUpdateContactSettings,
  mongoUpdateInquiryStatus,
  mongoUpdateOrderPayment,
  mongoUpsertCase,
  mongoUpsertPost,
  mongoUpsertProduct,
} from './mongo';
import {
  slugify,
  type CaseRecord,
  type ContactSettings,
  type InquiryRecord,
  type InquiryStatus,
  type OrderRecord,
  type OrderStatus,
  type PostRecord,
  type ProductRecord,
  type ProductStatus,
  type SubscriberRecord,
} from './types';

export {
  slugify,
  type CaseRecord,
  type ContactSettings,
  type InquiryRecord,
  type InquiryStatus,
  type OrderRecord,
  type OrderStatus,
  type PostRecord,
  type ProductRecord,
  type ProductStatus,
  type SubscriberRecord,
};
import case1 from '../assets/photos/case-1.jpg';
import case2 from '../assets/photos/case-2.jpg';
import case3 from '../assets/photos/case-3.jpg';
import case4 from '../assets/photos/case-4.jpg';
import case5 from '../assets/photos/case-5.jpg';
import case6 from '../assets/photos/case-6.jpg';

const caseAssetMap: Record<string, ImageMetadata> = {
  'case-1': case1,
  'case-2': case2,
  'case-3': case3,
  'case-4': case4,
  'case-5': case5,
  'case-6': case6,
};

export const CASE_IMAGE_PRESETS = Object.keys(caseAssetMap);

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

function useMongo(): boolean {
  return Boolean(readEnv('MONGODB_URI'));
}

export function getDbInfo() {
  if (useMongo()) {
    return { url: 'mongodb+srv://***', isRemote: true, label: 'MongoDB Atlas' };
  }
  const rawUrl = readEnv('TURSO_DATABASE_URL') || 'file:./data/studio.db';
  const isRemote = rawUrl.startsWith('libsql://') || rawUrl.startsWith('https://');
  return { url: rawUrl, isRemote, label: isRemote ? 'Turso Cloud DB' : 'Local LibSQL' };
}

let clientSingleton: Client | null = null;
let initPromise: Promise<void> | null = null;

function getClient(): Client {
  if (clientSingleton) return clientSingleton;
  const { url } = getDbInfo();
  const authToken = readEnv('TURSO_AUTH_TOKEN') || undefined;

  if (url.startsWith('file:')) {
    const filePath = url.slice('file:'.length);
    const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    clientSingleton = createClient({ url: `file:${resolved}` });
  } else {
    clientSingleton = createClient({ url, authToken });
  }

  return clientSingleton;
}

async function ensureReady(): Promise<Client> {
  const client = getClient();
  if (!initPromise) {
    initPromise = (async () => {
      await client.batch(
        [
          `CREATE TABLE IF NOT EXISTS posts (
            slug TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            excerpt TEXT NOT NULL,
            color TEXT NOT NULL,
            read_time TEXT NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL,
            content_json TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS cases (
            slug TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            client TEXT NOT NULL,
            year INTEGER NOT NULL,
            category TEXT NOT NULL,
            image_key TEXT NOT NULL,
            summary TEXT NOT NULL,
            stack_json TEXT NOT NULL,
            metrics_json TEXT NOT NULL,
            challenge TEXT NOT NULL,
            solution TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS contact_settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            location TEXT NOT NULL,
            about_text TEXT NOT NULL,
            updated_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS inquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            company TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            service TEXT NOT NULL,
            budget TEXT NOT NULL,
            timeline TEXT NOT NULL DEFAULT '',
            website TEXT NOT NULL DEFAULT '',
            deliverables_json TEXT NOT NULL DEFAULT '[]',
            nda INTEGER NOT NULL DEFAULT 0,
            brief TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'new',
            created_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            created_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS products (
            slug TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            tagline TEXT NOT NULL,
            price TEXT NOT NULL,
            billing_type TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'live',
            image_key TEXT NOT NULL,
            demo_url TEXT NOT NULL,
            buy_url TEXT NOT NULL,
            features_json TEXT NOT NULL,
            stack_json TEXT NOT NULL,
            description TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_ref TEXT NOT NULL UNIQUE,
            product_slug TEXT NOT NULL,
            product_name TEXT NOT NULL,
            plan_id TEXT NOT NULL,
            plan_name TEXT NOT NULL,
            amount_inr INTEGER NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            business_name TEXT NOT NULL,
            business_location TEXT NOT NULL,
            gst_number TEXT NOT NULL DEFAULT '',
            business_type TEXT NOT NULL DEFAULT '',
            deployment TEXT NOT NULL DEFAULT '',
            team_size TEXT NOT NULL DEFAULT '',
            notes TEXT NOT NULL DEFAULT '',
            payment_status TEXT NOT NULL DEFAULT 'pending',
            payment_method TEXT NOT NULL DEFAULT '',
            paid_at TEXT NOT NULL DEFAULT '',
            razorpay_order_id TEXT NOT NULL DEFAULT '',
            razorpay_payment_id TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
          )`,
        ],
        'write',
      );

      const now = new Date().toISOString();

      const postCount = Number((await client.execute('SELECT COUNT(*) AS count FROM posts')).rows[0]?.count ?? 0);
      if (postCount === 0) {
        for (let i = 0; i < seedPosts.length; i++) {
          const p = seedPosts[i];
          await client.execute({
            sql: `INSERT INTO posts (slug, title, excerpt, color, read_time, category, date, content_json, sort_order, updated_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              p.slug,
              p.title,
              p.excerpt,
              p.color,
              p.readTime,
              p.category,
              p.date,
              JSON.stringify(p.content),
              i,
              now,
            ],
          });
        }
      }

      const caseCount = Number((await client.execute('SELECT COUNT(*) AS count FROM cases')).rows[0]?.count ?? 0);
      if (caseCount === 0) {
        const seedImageKeys = ['case-1', 'case-2', 'case-3', 'case-4', 'case-5', 'case-6'];
        for (let i = 0; i < seedCases.length; i++) {
          const c = seedCases[i];
          await client.execute({
            sql: `INSERT INTO cases (slug, title, client, year, category, image_key, summary, stack_json, metrics_json, challenge, solution, sort_order, updated_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              c.slug,
              c.title,
              c.client,
              c.year,
              c.category,
              seedImageKeys[i] ?? 'case-1',
              c.summary,
              JSON.stringify(c.stack),
              JSON.stringify(c.metrics),
              c.challenge,
              c.solution,
              i,
              now,
            ],
          });
        }
      }

      const contactCount = Number(
        (await client.execute('SELECT COUNT(*) AS count FROM contact_settings WHERE id = 1')).rows[0]?.count ?? 0,
      );
      if (contactCount === 0) {
        await client.execute({
          sql: `INSERT INTO contact_settings (id, phone, email, location, about_text, updated_at)
                VALUES (1, ?, ?, ?, ?, ?)`,
          args: [
            seedFooter.contact[0].label,
            seedFooter.contact[1].label,
            seedFooter.contact[2].label,
            seedFooter.about,
            now,
          ],
        });
      }
    })();
  }
  await initPromise;
  return client;
}

export function resolveCaseImage(imageKey: string): { asset?: ImageMetadata; url?: string } {
  if (imageKey in caseAssetMap) {
    return { asset: caseAssetMap[imageKey] };
  }
  return { url: imageKey || url('/images/bg-1.png') };
}

export async function getPosts(): Promise<PostRecord[]> {
  if (useMongo()) return mongoGetPosts();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM posts ORDER BY sort_order ASC, updated_at DESC');
  return res.rows.map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    color: String(row.color),
    readTime: String(row.read_time),
    category: String(row.category),
    date: String(row.date),
    content: JSON.parse(String(row.content_json)) as string[],
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

export async function getPostBySlug(slug: string): Promise<PostRecord | null> {
  if (useMongo()) return mongoGetPostBySlug(slug);
  const client = await ensureReady();
  const res = await client.execute({ sql: 'SELECT * FROM posts WHERE slug = ?', args: [slug] });
  const row = res.rows[0];
  if (!row) return null;
  return {
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    color: String(row.color),
    readTime: String(row.read_time),
    category: String(row.category),
    date: String(row.date),
    content: JSON.parse(String(row.content_json)) as string[],
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export async function upsertPost(input: {
  slug: string;
  originalSlug?: string;
  title: string;
  excerpt: string;
  color: string;
  readTime: string;
  category: string;
  date: string;
  content: string[];
}): Promise<PostRecord> {
  if (useMongo()) return mongoUpsertPost(input);
  const client = await ensureReady();
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const now = new Date().toISOString();
  const existing = await getPostBySlug(input.originalSlug || slug);
  const sortOrder =
    existing?.sortOrder ?? Number((await client.execute('SELECT COUNT(*) AS c FROM posts')).rows[0]?.c ?? 0);

  if (input.originalSlug && input.originalSlug !== slug) {
    await client.execute({ sql: 'DELETE FROM posts WHERE slug = ?', args: [input.originalSlug] });
  }

  await client.execute({
    sql: `INSERT INTO posts (slug, title, excerpt, color, read_time, category, date, content_json, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET
            title = excluded.title,
            excerpt = excluded.excerpt,
            color = excluded.color,
            read_time = excluded.read_time,
            category = excluded.category,
            date = excluded.date,
            content_json = excluded.content_json,
            updated_at = excluded.updated_at`,
    args: [
      slug,
      input.title.trim(),
      input.excerpt.trim(),
      input.color.trim() || 'bg-info',
      input.readTime.trim() || '5 min read',
      input.category.trim() || 'Engineering',
      input.date.trim() || 'December 2026',
      JSON.stringify(input.content.filter(Boolean)),
      sortOrder,
      now,
    ],
  });

  return (await getPostBySlug(slug))!;
}

export async function deletePost(slug: string): Promise<void> {
  if (useMongo()) return mongoDeletePost(slug);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM posts WHERE slug = ?', args: [slug] });
}

export async function getCases(): Promise<CaseRecord[]> {
  if (useMongo()) return mongoGetCases();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM cases ORDER BY sort_order ASC, updated_at DESC');
  return res.rows.map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    client: String(row.client),
    year: Number(row.year),
    category: String(row.category),
    imageKey: String(row.image_key),
    summary: String(row.summary),
    stack: JSON.parse(String(row.stack_json)) as string[],
    metrics: JSON.parse(String(row.metrics_json)) as { label: string; value: string }[],
    challenge: String(row.challenge),
    solution: String(row.solution),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

export async function getCaseBySlug(slug: string): Promise<CaseRecord | null> {
  if (useMongo()) return mongoGetCaseBySlug(slug);
  const client = await ensureReady();
  const res = await client.execute({ sql: 'SELECT * FROM cases WHERE slug = ?', args: [slug] });
  const row = res.rows[0];
  if (!row) return null;
  return {
    slug: String(row.slug),
    title: String(row.title),
    client: String(row.client),
    year: Number(row.year),
    category: String(row.category),
    imageKey: String(row.image_key),
    summary: String(row.summary),
    stack: JSON.parse(String(row.stack_json)) as string[],
    metrics: JSON.parse(String(row.metrics_json)) as { label: string; value: string }[],
    challenge: String(row.challenge),
    solution: String(row.solution),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export async function upsertCase(input: {
  slug: string;
  originalSlug?: string;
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
}): Promise<CaseRecord> {
  if (useMongo()) return mongoUpsertCase(input);
  const client = await ensureReady();
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const now = new Date().toISOString();
  const existing = await getCaseBySlug(input.originalSlug || slug);
  const sortOrder =
    existing?.sortOrder ?? Number((await client.execute('SELECT COUNT(*) AS c FROM cases')).rows[0]?.c ?? 0);

  if (input.originalSlug && input.originalSlug !== slug) {
    await client.execute({ sql: 'DELETE FROM cases WHERE slug = ?', args: [input.originalSlug] });
  }

  await client.execute({
    sql: `INSERT INTO cases (slug, title, client, year, category, image_key, summary, stack_json, metrics_json, challenge, solution, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET
            title = excluded.title,
            client = excluded.client,
            year = excluded.year,
            category = excluded.category,
            image_key = excluded.image_key,
            summary = excluded.summary,
            stack_json = excluded.stack_json,
            metrics_json = excluded.metrics_json,
            challenge = excluded.challenge,
            solution = excluded.solution,
            updated_at = excluded.updated_at`,
    args: [
      slug,
      input.title.trim(),
      input.client.trim(),
      Number(input.year) || new Date().getFullYear(),
      input.category.trim() || 'apps',
      input.imageKey.trim() || 'case-1',
      input.summary.trim(),
      JSON.stringify(input.stack.filter(Boolean)),
      JSON.stringify(input.metrics.filter((m) => m.label && m.value)),
      input.challenge.trim(),
      input.solution.trim(),
      sortOrder,
      now,
    ],
  });

  return (await getCaseBySlug(slug))!;
}

export async function deleteCase(slug: string): Promise<void> {
  if (useMongo()) return mongoDeleteCase(slug);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM cases WHERE slug = ?', args: [slug] });
}

export async function getContactSettings(): Promise<ContactSettings> {
  if (useMongo()) return mongoGetContactSettings();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM contact_settings WHERE id = 1');
  const row = res.rows[0];
  if (!row) {
    return {
      phone: seedFooter.contact[0].label,
      email: seedFooter.contact[1].label,
      location: seedFooter.contact[2].label,
      about: seedFooter.about,
    };
  }
  return {
    phone: String(row.phone),
    email: String(row.email),
    location: String(row.location),
    about: String(row.about_text),
  };
}

export async function updateContactSettings(input: ContactSettings): Promise<ContactSettings> {
  if (useMongo()) return mongoUpdateContactSettings(input);
  const client = await ensureReady();
  const now = new Date().toISOString();
  await client.execute({
    sql: `INSERT INTO contact_settings (id, phone, email, location, about_text, updated_at)
          VALUES (1, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            phone = excluded.phone,
            email = excluded.email,
            location = excluded.location,
            about_text = excluded.about_text,
            updated_at = excluded.updated_at`,
    args: [input.phone.trim(), input.email.trim(), input.location.trim(), input.about.trim(), now],
  });
  return getContactSettings();
}

export async function createInquiry(input: {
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
}): Promise<InquiryRecord> {
  if (useMongo()) return mongoCreateInquiry(input);
  const client = await ensureReady();
  const createdAt = new Date().toISOString();
  const deliverables = (input.deliverables ?? []).filter(Boolean);
  const res = await client.execute({
    sql: `INSERT INTO inquiries (name, email, company, phone, service, budget, timeline, website, deliverables_json, nda, brief, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
    args: [
      input.name.trim(),
      input.email.trim(),
      (input.company ?? '').trim(),
      (input.phone ?? '').trim(),
      input.service.trim(),
      input.budget.trim(),
      (input.timeline ?? '').trim(),
      (input.website ?? '').trim(),
      JSON.stringify(deliverables),
      input.nda ? 1 : 0,
      input.brief.trim(),
      createdAt,
    ],
  });
  const id = Number(res.lastInsertRowid ?? 0);
  return {
    id,
    name: input.name.trim(),
    email: input.email.trim(),
    company: (input.company ?? '').trim(),
    phone: (input.phone ?? '').trim(),
    service: input.service.trim(),
    budget: input.budget.trim(),
    timeline: (input.timeline ?? '').trim(),
    website: (input.website ?? '').trim(),
    deliverables,
    nda: Boolean(input.nda),
    brief: input.brief.trim(),
    status: 'new',
    createdAt,
  };
}

export async function getInquiries(): Promise<InquiryRecord[]> {
  if (useMongo()) return mongoGetInquiries();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM inquiries ORDER BY id DESC');
  return res.rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    company: row.company ? String(row.company) : '',
    phone: row.phone ? String(row.phone) : '',
    service: String(row.service),
    budget: String(row.budget),
    timeline: row.timeline ? String(row.timeline) : '',
    website: row.website ? String(row.website) : '',
    deliverables: row.deliverables_json ? (JSON.parse(String(row.deliverables_json)) as string[]) : [],
    nda: Boolean(row.nda),
    brief: String(row.brief),
    status: (String(row.status) as InquiryStatus) || 'new',
    createdAt: String(row.created_at),
  }));
}

export async function updateInquiryStatus(id: number, status: InquiryStatus): Promise<void> {
  if (useMongo()) return mongoUpdateInquiryStatus(id, status);
  const client = await ensureReady();
  await client.execute({ sql: 'UPDATE inquiries SET status = ? WHERE id = ?', args: [status, id] });
}

export async function deleteInquiry(id: number): Promise<void> {
  if (useMongo()) return mongoDeleteInquiry(id);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM inquiries WHERE id = ?', args: [id] });
}

export async function addSubscriber(email: string): Promise<SubscriberRecord[]> {
  if (useMongo()) return mongoAddSubscriber(email);
  const client = await ensureReady();
  const createdAt = new Date().toISOString();
  await client.execute({
    sql: `INSERT INTO newsletter_subscribers (email, created_at)
          VALUES (?, ?)
          ON CONFLICT(email) DO NOTHING`,
    args: [email.trim().toLowerCase(), createdAt],
  });
  return getSubscribers();
}

export async function getSubscribers(): Promise<SubscriberRecord[]> {
  if (useMongo()) return mongoGetSubscribers();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM newsletter_subscribers ORDER BY id DESC');
  return res.rows.map((row) => ({
    id: Number(row.id),
    email: String(row.email),
    createdAt: String(row.created_at),
  }));
}

export async function deleteSubscriber(id: number): Promise<void> {
  if (useMongo()) return mongoDeleteSubscriber(id);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM newsletter_subscribers WHERE id = ?', args: [id] });
}

export async function getProducts(): Promise<ProductRecord[]> {
  if (useMongo()) return mongoGetProducts();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM products ORDER BY sort_order ASC, updated_at DESC');
  return res.rows.map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    tagline: String(row.tagline),
    price: String(row.price),
    billingType: String(row.billing_type),
    status: (String(row.status) as ProductStatus) || 'live',
    imageKey: String(row.image_key),
    demoUrl: String(row.demo_url),
    buyUrl: String(row.buy_url),
    features: JSON.parse(String(row.features_json)) as string[],
    stack: JSON.parse(String(row.stack_json)) as string[],
    description: String(row.description),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

export async function getProductBySlug(slug: string): Promise<ProductRecord | null> {
  if (useMongo()) return mongoGetProductBySlug(slug);
  const client = await ensureReady();
  const res = await client.execute({ sql: 'SELECT * FROM products WHERE slug = ?', args: [slug] });
  const row = res.rows[0];
  if (!row) return null;
  return {
    slug: String(row.slug),
    title: String(row.title),
    tagline: String(row.tagline),
    price: String(row.price),
    billingType: String(row.billing_type),
    status: (String(row.status) as ProductStatus) || 'live',
    imageKey: String(row.image_key),
    demoUrl: String(row.demo_url),
    buyUrl: String(row.buy_url),
    features: JSON.parse(String(row.features_json)) as string[],
    stack: JSON.parse(String(row.stack_json)) as string[],
    description: String(row.description),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export async function upsertProduct(input: {
  slug: string;
  originalSlug?: string;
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
}): Promise<ProductRecord> {
  if (useMongo()) return mongoUpsertProduct(input);
  const client = await ensureReady();
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const now = new Date().toISOString();
  const existing = await getProductBySlug(input.originalSlug || slug);
  const sortOrder =
    existing?.sortOrder ?? Number((await client.execute('SELECT COUNT(*) AS c FROM products')).rows[0]?.c ?? 0);

  if (input.originalSlug && input.originalSlug !== slug) {
    await client.execute({ sql: 'DELETE FROM products WHERE slug = ?', args: [input.originalSlug] });
  }

  await client.execute({
    sql: `INSERT INTO products (slug, title, tagline, price, billing_type, status, image_key, demo_url, buy_url, features_json, stack_json, description, sort_order, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET
            title = excluded.title,
            tagline = excluded.tagline,
            price = excluded.price,
            billing_type = excluded.billing_type,
            status = excluded.status,
            image_key = excluded.image_key,
            demo_url = excluded.demo_url,
            buy_url = excluded.buy_url,
            features_json = excluded.features_json,
            stack_json = excluded.stack_json,
            description = excluded.description,
            updated_at = excluded.updated_at`,
    args: [
      slug,
      input.title.trim(),
      input.tagline.trim(),
      input.price.trim() || 'Free',
      input.billingType.trim() || 'One-time',
      input.status || 'live',
      input.imageKey.trim() || 'case-1',
      input.demoUrl.trim(),
      input.buyUrl.trim(),
      JSON.stringify(input.features.filter(Boolean)),
      JSON.stringify(input.stack.filter(Boolean)),
      input.description.trim(),
      sortOrder,
      now,
    ],
  });

  return (await getProductBySlug(slug))!;
}

export async function deleteProduct(slug: string): Promise<void> {
  if (useMongo()) return mongoDeleteProduct(slug);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM products WHERE slug = ?', args: [slug] });
}

export async function createOrder(input: Omit<OrderRecord, 'id' | 'createdAt'>): Promise<OrderRecord> {
  if (useMongo()) return mongoCreateOrder(input);
  const client = await ensureReady();
  const createdAt = new Date().toISOString();
  const res = await client.execute({
    sql: `INSERT INTO orders (
            order_ref, product_slug, product_name, plan_id, plan_name, amount_inr,
            name, email, phone, business_name, business_location, gst_number,
            business_type, deployment, team_size, notes, payment_status,
            payment_method, paid_at, razorpay_order_id, razorpay_payment_id, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      input.orderRef,
      input.productSlug,
      input.productName,
      input.planId,
      input.planName,
      input.amountInr,
      input.name,
      input.email,
      input.phone,
      input.businessName,
      input.businessLocation,
      input.gstNumber,
      input.businessType,
      input.deployment,
      input.teamSize,
      input.notes,
      input.paymentStatus,
      input.paymentMethod ?? '',
      input.paidAt ?? '',
      input.razorpayOrderId,
      input.razorpayPaymentId,
      createdAt,
    ],
  });
  return { ...input, id: Number(res.lastInsertRowid ?? 0), createdAt };
}

export async function getOrders(): Promise<OrderRecord[]> {
  if (useMongo()) return mongoGetOrders();
  const client = await ensureReady();
  const res = await client.execute('SELECT * FROM orders ORDER BY id DESC');
  return res.rows.map((row) => ({
    id: Number(row.id),
    orderRef: String(row.order_ref),
    productSlug: String(row.product_slug),
    productName: String(row.product_name),
    planId: String(row.plan_id),
    planName: String(row.plan_name),
    amountInr: Number(row.amount_inr),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    businessName: String(row.business_name),
    businessLocation: String(row.business_location),
    gstNumber: String(row.gst_number ?? ''),
    businessType: String(row.business_type ?? ''),
    deployment: String(row.deployment ?? ''),
    teamSize: String(row.team_size ?? ''),
    notes: String(row.notes ?? ''),
    paymentStatus: (String(row.payment_status) as OrderStatus) || 'pending',
    paymentMethod: String(row.payment_method ?? ''),
    paidAt: String(row.paid_at ?? ''),
    razorpayOrderId: String(row.razorpay_order_id ?? ''),
    razorpayPaymentId: String(row.razorpay_payment_id ?? ''),
    createdAt: String(row.created_at),
  }));
}

export async function getOrderByRef(orderRef: string): Promise<OrderRecord | null> {
  if (useMongo()) return mongoGetOrderByRef(orderRef);
  const all = await getOrders();
  return all.find((o) => o.orderRef === orderRef) ?? null;
}

export async function updateOrderPayment(
  orderRef: string,
  patch: {
    paymentStatus?: OrderStatus;
    paymentMethod?: string;
    paidAt?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  },
): Promise<OrderRecord | null> {
  if (useMongo()) return mongoUpdateOrderPayment(orderRef, patch);
  const client = await ensureReady();
  const sets: string[] = [];
  const args: (string | number)[] = [];
  if (patch.paymentStatus !== undefined) {
    sets.push('payment_status = ?');
    args.push(patch.paymentStatus);
  }
  if (patch.paymentMethod !== undefined) {
    sets.push('payment_method = ?');
    args.push(patch.paymentMethod);
  }
  if (patch.paidAt !== undefined) {
    sets.push('paid_at = ?');
    args.push(patch.paidAt);
  }
  if (patch.razorpayOrderId !== undefined) {
    sets.push('razorpay_order_id = ?');
    args.push(patch.razorpayOrderId);
  }
  if (patch.razorpayPaymentId !== undefined) {
    sets.push('razorpay_payment_id = ?');
    args.push(patch.razorpayPaymentId);
  }
  if (sets.length > 0) {
    args.push(orderRef);
    await client.execute({ sql: `UPDATE orders SET ${sets.join(', ')} WHERE order_ref = ?`, args });
  }
  return getOrderByRef(orderRef);
}

export async function deleteOrder(id: number): Promise<void> {
  if (useMongo()) return mongoDeleteOrder(id);
  const client = await ensureReady();
  await client.execute({ sql: 'DELETE FROM orders WHERE id = ?', args: [id] });
}
