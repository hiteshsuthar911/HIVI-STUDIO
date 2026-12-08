import { MongoClient, type Db } from 'mongodb';
import { cases as seedCases, footer as seedFooter, posts as seedPosts } from '../data/site';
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

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

const g = globalThis as typeof globalThis & {
  __hiviMongoClient?: MongoClient;
  __hiviMongoReady?: Promise<Db>;
};

async function getMongoDb(): Promise<Db> {
  if (g.__hiviMongoReady) return g.__hiviMongoReady;

  const uri = readEnv('MONGODB_URI');
  if (!uri) throw new Error('MONGODB_URI is not configured.');
  const dbName = readEnv('MONGODB_DB') || 'hivi_studio';

  g.__hiviMongoReady = (async () => {
    if (!g.__hiviMongoClient) {
      g.__hiviMongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
      await g.__hiviMongoClient.connect();
    }
    const db = g.__hiviMongoClient.db(dbName);

    const postsCol = db.collection<PostRecord & { updatedAt: string }>('posts');
    const casesCol = db.collection<CaseRecord & { updatedAt: string }>('cases');
    const contactCol = db.collection<ContactSettings & { _id: string; updatedAt: string }>('contact_settings');
    const inquiriesCol = db.collection<InquiryRecord>('inquiries');
    const subsCol = db.collection<SubscriberRecord>('newsletter_subscribers');
    const productsCol = db.collection<ProductRecord & { updatedAt: string }>('products');
    const ordersCol = db.collection<OrderRecord>('orders');

    await Promise.all([
      postsCol.createIndex({ slug: 1 }, { unique: true }),
      casesCol.createIndex({ slug: 1 }, { unique: true }),
      inquiriesCol.createIndex({ id: -1 }),
      subsCol.createIndex({ email: 1 }, { unique: true }),
      productsCol.createIndex({ slug: 1 }, { unique: true }),
      ordersCol.createIndex({ orderRef: 1 }, { unique: true }),
      ordersCol.createIndex({ id: -1 }),
    ]);

    const now = new Date().toISOString();

    if ((await postsCol.countDocuments()) === 0) {
      await postsCol.insertMany(
        seedPosts.map((p, i) => ({
          ...p,
          sortOrder: i,
          updatedAt: now,
        })),
      );
    }

    if ((await casesCol.countDocuments()) === 0) {
      const seedImageKeys = ['case-1', 'case-2', 'case-3', 'case-4', 'case-5', 'case-6'];
      await casesCol.insertMany(
        seedCases.map((c, i) => ({
          slug: c.slug,
          title: c.title,
          client: c.client,
          year: c.year,
          category: c.category,
          imageKey: seedImageKeys[i] ?? 'case-1',
          summary: c.summary,
          stack: c.stack,
          metrics: c.metrics,
          challenge: c.challenge,
          solution: c.solution,
          sortOrder: i,
          updatedAt: now,
        })),
      );
    }

    if ((await contactCol.countDocuments({ _id: 'default' })) === 0) {
      await contactCol.insertOne({
        _id: 'default',
        phone: seedFooter.contact[0].label,
        email: seedFooter.contact[1].label,
        location: seedFooter.contact[2].label,
        about: seedFooter.about,
        updatedAt: now,
      });
    }

    return db;
  })().catch((err) => {
    g.__hiviMongoReady = undefined;
    throw err;
  });

  return g.__hiviMongoReady;
}

async function nextSeq(db: Db, name: string): Promise<number> {
  const counters = db.collection<{ _id: string; seq: number }>('counters');
  const res = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' },
  );
  return res?.seq ?? Date.now();
}

export async function mongoGetPosts(): Promise<PostRecord[]> {
  const db = await getMongoDb();
  const docs = await db
    .collection<PostRecord>('posts')
    .find({}, { projection: { _id: 0 } })
    .sort({ sortOrder: 1 })
    .toArray();
  return docs;
}

export async function mongoGetPostBySlug(slug: string): Promise<PostRecord | null> {
  const db = await getMongoDb();
  return db.collection<PostRecord>('posts').findOne({ slug }, { projection: { _id: 0 } });
}

export async function mongoUpsertPost(input: {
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
  const db = await getMongoDb();
  const col = db.collection<PostRecord & { updatedAt: string }>('posts');
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const existing = await mongoGetPostBySlug(input.originalSlug || slug);
  const sortOrder = existing?.sortOrder ?? (await col.countDocuments());

  if (input.originalSlug && input.originalSlug !== slug) {
    await col.deleteOne({ slug: input.originalSlug });
  }

  const doc: PostRecord & { updatedAt: string } = {
    slug,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    color: input.color.trim() || 'bg-info',
    readTime: input.readTime.trim() || '5 min read',
    category: input.category.trim() || 'Engineering',
    date: input.date.trim() || 'December 2026',
    content: input.content.filter(Boolean),
    sortOrder,
    updatedAt: new Date().toISOString(),
  };

  await col.updateOne({ slug }, { $set: doc }, { upsert: true });
  return (await mongoGetPostBySlug(slug))!;
}

export async function mongoDeletePost(slug: string): Promise<void> {
  const db = await getMongoDb();
  await db.collection('posts').deleteOne({ slug });
}

export async function mongoGetCases(): Promise<CaseRecord[]> {
  const db = await getMongoDb();
  return db
    .collection<CaseRecord>('cases')
    .find({}, { projection: { _id: 0 } })
    .sort({ sortOrder: 1 })
    .toArray();
}

export async function mongoGetCaseBySlug(slug: string): Promise<CaseRecord | null> {
  const db = await getMongoDb();
  return db.collection<CaseRecord>('cases').findOne({ slug }, { projection: { _id: 0 } });
}

export async function mongoUpsertCase(input: {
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
  const db = await getMongoDb();
  const col = db.collection<CaseRecord & { updatedAt: string }>('cases');
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const existing = await mongoGetCaseBySlug(input.originalSlug || slug);
  const sortOrder = existing?.sortOrder ?? (await col.countDocuments());

  if (input.originalSlug && input.originalSlug !== slug) {
    await col.deleteOne({ slug: input.originalSlug });
  }

  const doc: CaseRecord & { updatedAt: string } = {
    slug,
    title: input.title.trim(),
    client: input.client.trim(),
    year: Number(input.year) || new Date().getFullYear(),
    category: input.category.trim() || 'apps',
    imageKey: input.imageKey.trim() || 'case-1',
    summary: input.summary.trim(),
    stack: input.stack.filter(Boolean),
    metrics: input.metrics.filter((m) => m.label && m.value),
    challenge: input.challenge.trim(),
    solution: input.solution.trim(),
    sortOrder,
    updatedAt: new Date().toISOString(),
  };

  await col.updateOne({ slug }, { $set: doc }, { upsert: true });
  return (await mongoGetCaseBySlug(slug))!;
}

export async function mongoDeleteCase(slug: string): Promise<void> {
  const db = await getMongoDb();
  await db.collection('cases').deleteOne({ slug });
}

export async function mongoGetContactSettings(): Promise<ContactSettings> {
  const db = await getMongoDb();
  const doc = await db
    .collection<ContactSettings & { _id: string }>('contact_settings')
    .findOne({ _id: 'default' }, { projection: { _id: 0, updatedAt: 0 } });
  if (!doc) {
    return {
      phone: seedFooter.contact[0].label,
      email: seedFooter.contact[1].label,
      location: seedFooter.contact[2].label,
      about: seedFooter.about,
    };
  }
  return doc;
}

export async function mongoUpdateContactSettings(input: ContactSettings): Promise<ContactSettings> {
  const db = await getMongoDb();
  await db.collection<{ _id: string } & ContactSettings & { updatedAt: string }>('contact_settings').updateOne(
    { _id: 'default' },
    {
      $set: {
        phone: input.phone.trim(),
        email: input.email.trim(),
        location: input.location.trim(),
        about: input.about.trim(),
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true },
  );
  return mongoGetContactSettings();
}

export async function mongoCreateInquiry(input: {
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
  const db = await getMongoDb();
  const id = await nextSeq(db, 'inquiries');
  const record: InquiryRecord = {
    id,
    name: input.name.trim(),
    email: input.email.trim(),
    company: (input.company ?? '').trim(),
    phone: (input.phone ?? '').trim(),
    service: input.service.trim(),
    budget: input.budget.trim(),
    timeline: (input.timeline ?? '').trim(),
    website: (input.website ?? '').trim(),
    deliverables: (input.deliverables ?? []).filter(Boolean),
    nda: Boolean(input.nda),
    brief: input.brief.trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  await db.collection<InquiryRecord>('inquiries').insertOne(record);
  return record;
}

export async function mongoGetInquiries(): Promise<InquiryRecord[]> {
  const db = await getMongoDb();
  return db
    .collection<InquiryRecord>('inquiries')
    .find({}, { projection: { _id: 0 } })
    .sort({ id: -1 })
    .toArray();
}

export async function mongoUpdateInquiryStatus(id: number, status: InquiryStatus): Promise<void> {
  const db = await getMongoDb();
  await db.collection<InquiryRecord>('inquiries').updateOne({ id }, { $set: { status } });
}

export async function mongoDeleteInquiry(id: number): Promise<void> {
  const db = await getMongoDb();
  await db.collection<InquiryRecord>('inquiries').deleteOne({ id });
}

export async function mongoAddSubscriber(email: string): Promise<SubscriberRecord[]> {
  const db = await getMongoDb();
  const cleanEmail = email.trim().toLowerCase();
  const col = db.collection<SubscriberRecord>('newsletter_subscribers');
  const existing = await col.findOne({ email: cleanEmail });
  if (!existing) {
    const id = await nextSeq(db, 'subscribers');
    await col.insertOne({ id, email: cleanEmail, createdAt: new Date().toISOString() });
  }
  return mongoGetSubscribers();
}

export async function mongoGetSubscribers(): Promise<SubscriberRecord[]> {
  const db = await getMongoDb();
  return db
    .collection<SubscriberRecord>('newsletter_subscribers')
    .find({}, { projection: { _id: 0 } })
    .sort({ id: -1 })
    .toArray();
}

export async function mongoDeleteSubscriber(id: number): Promise<void> {
  const db = await getMongoDb();
  await db.collection<SubscriberRecord>('newsletter_subscribers').deleteOne({ id });
}

export async function mongoGetProducts(): Promise<ProductRecord[]> {
  const db = await getMongoDb();
  return db
    .collection<ProductRecord>('products')
    .find({}, { projection: { _id: 0 } })
    .sort({ sortOrder: 1 })
    .toArray();
}

export async function mongoGetProductBySlug(slug: string): Promise<ProductRecord | null> {
  const db = await getMongoDb();
  return db.collection<ProductRecord>('products').findOne({ slug }, { projection: { _id: 0 } });
}

export async function mongoUpsertProduct(input: {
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
  const db = await getMongoDb();
  const col = db.collection<ProductRecord & { updatedAt: string }>('products');
  const slug = slugify(input.slug || input.title);
  if (!slug) throw new Error('A valid slug or title is required.');

  const existing = await mongoGetProductBySlug(input.originalSlug || slug);
  const sortOrder = existing?.sortOrder ?? (await col.countDocuments());

  if (input.originalSlug && input.originalSlug !== slug) {
    await col.deleteOne({ slug: input.originalSlug });
  }

  const doc: ProductRecord & { updatedAt: string } = {
    slug,
    title: input.title.trim(),
    tagline: input.tagline.trim(),
    price: input.price.trim() || 'Free',
    billingType: input.billingType.trim() || 'One-time',
    status: input.status || 'live',
    imageKey: input.imageKey.trim() || 'case-1',
    demoUrl: input.demoUrl.trim(),
    buyUrl: input.buyUrl.trim(),
    features: input.features.filter(Boolean),
    stack: input.stack.filter(Boolean),
    description: input.description.trim(),
    sortOrder,
    updatedAt: new Date().toISOString(),
  };

  await col.updateOne({ slug }, { $set: doc }, { upsert: true });
  return (await mongoGetProductBySlug(slug))!;
}

export async function mongoDeleteProduct(slug: string): Promise<void> {
  const db = await getMongoDb();
  await db.collection('products').deleteOne({ slug });
}

export async function mongoCreateOrder(input: Omit<OrderRecord, 'id' | 'createdAt'>): Promise<OrderRecord> {
  const db = await getMongoDb();
  const id = await nextSeq(db, 'orders');
  const doc: OrderRecord = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
  };
  await db.collection<OrderRecord>('orders').insertOne(doc);
  return doc;
}

export async function mongoGetOrders(): Promise<OrderRecord[]> {
  const db = await getMongoDb();
  return db
    .collection<OrderRecord>('orders')
    .find({}, { projection: { _id: 0 } })
    .sort({ id: -1 })
    .toArray();
}

export async function mongoGetOrderByRef(orderRef: string): Promise<OrderRecord | null> {
  const db = await getMongoDb();
  return db.collection<OrderRecord>('orders').findOne({ orderRef }, { projection: { _id: 0 } });
}

export async function mongoUpdateOrderPayment(
  orderRef: string,
  patch: {
    paymentStatus?: OrderStatus;
    paymentMethod?: string;
    paidAt?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  },
): Promise<OrderRecord | null> {
  const db = await getMongoDb();
  const col = db.collection<OrderRecord>('orders');
  await col.updateOne({ orderRef }, { $set: patch });
  return col.findOne({ orderRef }, { projection: { _id: 0 } });
}

export async function mongoDeleteOrder(id: number): Promise<void> {
  const db = await getMongoDb();
  await db.collection<OrderRecord>('orders').deleteOne({ id });
}
