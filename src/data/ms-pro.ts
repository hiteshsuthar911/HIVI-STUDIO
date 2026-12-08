import type { ImageMetadata } from 'astro';
import type { IconName } from './icons';
import case1 from '../assets/photos/case-1.jpg';
import case2 from '../assets/photos/case-2.jpg';
import case3 from '../assets/photos/case-3.jpg';
import case6 from '../assets/photos/case-6.jpg';

export type MsProModule = {
  id: string;
  label: string;
  icon: IconName;
  headline: string;
  description: string;
  bullets: string[];
  image: ImageMetadata;
  caption: string;
};

export type MsProDocPage = {
  pageNumber: number;
  id: string;
  title: string;
  subtitle: string;
  sections: {
    heading: string;
    rows: { item: string; detail: string }[];
  }[];
  note?: string;
};

export type MsProPlan = {
  id: 'starter' | 'business' | 'enterprise';
  name: string;
  price: string;
  amountInr: number;
  cadence: string;
  featured: boolean;
  summary: string;
  features: string[];
};

export const msPro = {
  name: 'MS Pro',
  version: 'v2.4 · Published & Ready to Buy',
  platforms: 'Web App · Cloud & Self-Hosted',
  pdfPath: '/docs/ms-pro-guide.pdf',
  tagline: 'All-in-one management, GST billing, and workflow software built to eliminate manual operations.',
  heroDescription:
    'Replace scattered spreadsheets and disconnected tools with one fast workspace—combining real-time dashboards, automated GST billing, role-based access, and exportable reports.',
  stats: [
    { value: '10 min', label: 'Guided workspace setup' },
    { value: '99.9%', label: 'Cloud uptime target' },
    { value: 'RBAC', label: 'Granular team permissions' },
    { value: 'API + CSV', label: 'Instant data portability' },
  ],
  highlights: [
    {
      icon: 'zap' as IconName,
      title: 'Built for Speed',
      desc: 'Keyboard-friendly tables, instant filtering, and sub-second page transitions even on large records.',
    },
    {
      icon: 'layers' as IconName,
      title: 'Unified Operations',
      desc: 'Keep records, GST invoices, team tasks, and client activity synced inside one single source of truth.',
    },
    {
      icon: 'shield-check' as IconName,
      title: 'Full Data Ownership',
      desc: 'Host on our managed cloud or deploy on your own server with automated backups and full export access.',
    },
  ],
  pdfDocuments: [
    {
      pageNumber: 1,
      id: 'doc-overview',
      title: '01 · Software Overview & Core Capabilities',
      subtitle: 'Simple breakdown of what MS Pro does and who it is built for',
      sections: [
        {
          heading: 'What MS Pro Solves',
          rows: [
            {
              item: 'Unified Workspace',
              detail: 'Replaces Excel sheets, WhatsApp task threads, and disconnected billing tools.',
            },
            {
              item: 'Real-Time Operations',
              detail: 'Track orders, client jobs, staff tasks, and pending dues in one dashboard.',
            },
            {
              item: 'GST-Ready Billing',
              detail: 'Generate clean branded PDF invoices with GSTIN, tax splits, and payment history.',
            },
            {
              item: 'Zero Lock-In',
              detail: 'Export all records anytime to CSV, Excel-compatible sheets, or PDF reports.',
            },
          ],
        },
        {
          heading: 'Included Core Modules',
          rows: [
            { item: 'Operations Hub', detail: 'Live KPI cards, filterable tables, and quick search.' },
            {
              item: 'Workflow Automation',
              detail: 'Status stages, recurring schedules, reminders, and activity audit logs.',
            },
            {
              item: 'Billing & Reports',
              detail: 'Invoices, partial payment tracking, balance alerts, and monthly summaries.',
            },
            { item: 'Roles & Webhooks', detail: 'Admin/Manager/Staff/Viewer permissions plus REST API integration.' },
          ],
        },
      ],
      note: 'All modules work on desktop browsers, tablets, and mobile phones with no app store install required.',
    },
    {
      pageNumber: 2,
      id: 'doc-tech',
      title: '02 · Technologies & Stack Used Inside MS Pro',
      subtitle: 'Exact languages, frameworks, database, and security layers powering the software',
      sections: [
        {
          heading: 'Application & Frontend Layer',
          rows: [
            { item: 'Language', detail: 'TypeScript (strict static typing across UI, APIs, and data schemas)' },
            { item: 'UI & Styling', detail: 'React / Astro components + Tailwind CSS responsive mobile-first design' },
            {
              item: 'Document Engine',
              detail: 'Built-in printable PDF invoice & report templates + CSV batch exporter',
            },
          ],
        },
        {
          heading: 'Backend, Database & Security Layer',
          rows: [
            { item: 'Server Runtime', detail: 'Node.js LTS REST API & server-rendered routes' },
            { item: 'Database Engine', detail: 'MongoDB Atlas (Managed Cloud) or PostgreSQL / Docker (Self-Hosted)' },
            {
              item: 'Authentication',
              detail: 'Signed HTTP-only session cookies, timing-safe checks & RBAC permissions',
            },
            {
              item: 'Transport & Backups',
              detail: 'HTTPS/TLS encryption, input sanitization & automated daily DB snapshots',
            },
          ],
        },
      ],
      note: 'Zero bloated legacy plugins—engineered cleanly in-house by HIVI STUDIO for long-term speed and maintainability.',
    },
    {
      pageNumber: 3,
      id: 'doc-requirements',
      title: '03 · What Is Required to Buy & Run MS Pro',
      subtitle: 'Checklist of details needed during purchase and system requirements',
      sections: [
        {
          heading: 'Required Buyer & Business Details',
          rows: [
            {
              item: 'Full Name & Contact',
              detail: 'Authorized buyer name, active work email, and phone/WhatsApp number.',
            },
            { item: 'Business Name', detail: 'Registered company, firm, or studio name for license issuance.' },
            { item: 'Business Location', detail: 'City, State, and Country for billing and regional tax compliance.' },
            {
              item: 'GST Number (Optional)',
              detail: '15-digit GSTIN if you want a GST tax invoice for input tax credit.',
            },
          ],
        },
        {
          heading: 'Technical & Setup Requirements',
          rows: [
            {
              item: 'Cloud Plan',
              detail: 'Only a modern browser (Chrome, Safari, Edge) + internet connection needed.',
            },
            { item: 'Self-Hosted Plan', detail: 'Linux VPS / Docker host with Node.js 20+ and MongoDB or PostgreSQL.' },
            {
              item: 'Data Migration',
              detail: 'Optional CSV/Excel exports of your existing records if migrating data.',
            },
          ],
        },
      ],
      note: 'After Razorpay payment, HIVI STUDIO provisions your workspace or Docker setup within 24 business hours.',
    },
    {
      pageNumber: 4,
      id: 'doc-licensing',
      title: '04 · Licensing, Payment & Support Terms',
      subtitle: 'Clear summary of payment flow, updates, and after-sales support',
      sections: [
        {
          heading: 'Payment & Activation',
          rows: [
            {
              item: 'Payment Gateway',
              detail: 'Razorpay (UPI, RuPay, Visa/Mastercard, NetBanking & Wallets supported).',
            },
            {
              item: 'Invoice & Receipt',
              detail: 'Instant Razorpay payment reference + GST invoice sent to your work email.',
            },
            {
              item: 'License Scope',
              detail: 'Valid for your registered business workspace per selected user/tier limit.',
            },
          ],
        },
        {
          heading: 'Updates & Engineering Support',
          rows: [
            {
              item: 'Software Updates',
              detail: 'Security patches and minor version releases included in your license.',
            },
            {
              item: 'Onboarding Help',
              detail: 'Guided setup, role configuration, and CSV import assistance included.',
            },
            {
              item: 'Custom Modules',
              detail: 'Custom fields or ERP/CRM integrations available on Enterprise or add-on.',
            },
          ],
        },
      ],
      note: 'Direct support: hiteshjagdishsuthar@gmail.com | +91 8657980421 (Mon–Sat, 10 AM – 7 PM IST).',
    },
  ] satisfies MsProDocPage[],
  buyingChecklist: [
    { label: 'Full Name, Email & Phone', detail: 'For workspace activation, license delivery & Razorpay receipt' },
    { label: 'Business Name & Location', detail: 'Registered company name, city & state for your license' },
    { label: 'GST Number (Optional)', detail: 'Provide your 15-character GSTIN if you require a GST tax invoice' },
    { label: 'Deployment & Team Size', detail: 'Choose Managed Cloud or Self-Hosted + select your plan below' },
  ],
  modules: [
    {
      id: 'dashboard',
      label: 'Operations Hub',
      icon: 'layout-template',
      headline: 'Monitor orders, active work, and KPIs in real time',
      description:
        'See daily revenue, pending tasks, and bottlenecks at a glance without stitching together multiple spreadsheets.',
      bullets: [
        'Live summary metrics and status pipelines',
        'Multi-filter search across clients, items, and dates',
        'Mobile-responsive interface for on-the-go checks',
        'Printable views and instant CSV / PDF exports',
      ],
      image: case1,
      caption: 'Unified Operations Dashboard',
    },
    {
      id: 'automation',
      label: 'Workflow Automation',
      icon: 'zap',
      headline: 'Automate repetitive follow-ups, reminders, and approvals',
      description: 'Turn multi-step manual checklists into repeatable templates with status triggers and audit logs.',
      bullets: [
        'Customizable status stages and automated alerts',
        'Recurring task and invoice schedules',
        'Complete activity timeline for every record',
        'Zero-hassle onboarding for non-technical staff',
      ],
      image: case2,
      caption: 'Automated Workflow & Triggers',
    },
    {
      id: 'billing',
      label: 'Billing & Reports',
      icon: 'chart-no-axes-combined',
      headline: 'Clean GST invoicing, payment tracking, and monthly statements',
      description:
        'Generate tax-ready invoices, track partial or pending balances, and export clean financial summaries in one click.',
      bullets: [
        'Branded PDF invoices and receipts',
        'GST / tax line-item support and discount rules',
        'Pending balance reminders and payment history',
        'Monthly & quarterly revenue breakdowns',
      ],
      image: case6,
      caption: 'Invoicing & Financial Reporting',
    },
    {
      id: 'security',
      label: 'Roles & API',
      icon: 'shield-check',
      headline: 'Granular team permissions and clean REST / webhook APIs',
      description:
        'Control exactly who can view, edit, or export sensitive records—and integrate with your existing tools.',
      bullets: [
        'Admin, Manager, Staff, and Read-Only role presets',
        'Signed session security & encrypted data in transit',
        'REST API & webhooks for ERP/CRM integrations',
        'Automated daily database snapshots',
      ],
      image: case3,
      caption: 'Access Control & API Settings',
    },
  ] satisfies MsProModule[],
  steps: [
    {
      step: '01',
      title: 'Read Docs & Pick Plan',
      desc: 'Review the interactive software documentation, verify requirements, and pick your licensing tier.',
    },
    {
      step: '02',
      title: 'Enter Business & GST Details',
      desc: 'Fill in your name, business details, location, and optional GSTIN in the checkout form below.',
    },
    {
      step: '03',
      title: 'Pay Securely via Razorpay',
      desc: 'Complete instant payment via UPI, Cards, NetBanking, or Wallets using Razorpay checkout.',
    },
    {
      step: '04',
      title: 'Workspace & Onboarding Live',
      desc: 'Receive your license, data import support, and direct onboarding from HIVI STUDIO.',
    },
  ],
  specs: [
    { label: 'Frontend Stack', value: 'TypeScript, React / Astro, Tailwind CSS (Mobile-First)' },
    { label: 'Backend & API', value: 'Node.js LTS REST APIs, Webhooks & Signed Sessions' },
    { label: 'Database & Backups', value: 'MongoDB Atlas or PostgreSQL with daily snapshots' },
    { label: 'Client Compatibility', value: 'Chrome, Safari, Edge, Mobile Browsers (iOS & Android)' },
    { label: 'Exports & Billing', value: 'GST PDF Invoices, CSV/Excel-ready Reports' },
    { label: 'Support & Updates', value: 'Direct engineering support from HIVI STUDIO' },
  ],
  pricingTiers: [
    {
      id: 'starter',
      name: 'Starter License',
      price: '₹4,999',
      amountInr: 4999,
      cadence: 'Single Workspace',
      featured: false,
      summary: 'Ideal for solo operators and small teams replacing manual spreadsheets.',
      features: [
        'Up to 5 team members',
        'Core dashboard, records & PDF reports',
        'CSV import & data exports',
        'Email & portal support',
      ],
    },
    {
      id: 'business',
      name: 'Pro Business',
      price: '₹14,999',
      amountInr: 14999,
      cadence: 'Most Popular · Growing Teams',
      featured: true,
      summary: 'Full automation, multi-role permissions, and custom branded GST invoicing.',
      features: [
        'Unlimited team members & roles',
        'Workflow automation & GST billing module',
        'Custom domain & branded PDF templates',
        'Priority onboarding & WhatsApp/call support',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise / Source',
      price: '₹39,999',
      amountInr: 39999,
      cadence: 'Self-Hosted / White-Label',
      featured: false,
      summary: 'For organizations needing self-hosting, custom modules, or private deployments.',
      features: [
        'Self-hosted Docker / private cloud setup',
        'Custom API & ERP integrations',
        'Tailored feature development by HIVI STUDIO',
        'Dedicated SLA & team training',
      ],
    },
  ] satisfies MsProPlan[],
  changelog: [
    {
      version: 'v2.4',
      date: 'December 2026',
      title: 'Faster reporting exports & granular role presets',
      notes: 'Added instant CSV/PDF batch exports, keyboard-first search shortcuts, and read-only audit roles.',
    },
    {
      version: 'v2.2',
      date: 'October 2026',
      title: 'Automated billing reminders & GST tax line items',
      notes: 'Introduced customizable invoice templates, GSTIN fields, and scheduled balance reminders.',
    },
    {
      version: 'v2.0',
      date: 'August 2026',
      title: 'Mobile-first UI redesign & REST webhooks',
      notes: 'Rebuilt the interface for sub-second navigation on desktop and mobile plus outbound event webhooks.',
    },
  ],
  faqs: [
    {
      q: 'What details do I need before buying MS Pro?',
      a: 'Just your full name, work email, phone number, registered business name, business location (city & state), and your 15-digit GSTIN if you want a GST tax invoice.',
    },
    {
      q: 'How does Razorpay payment and activation work?',
      a: 'Choose your plan at the bottom of this page and click Pay with Razorpay. You can pay via UPI, Credit/Debit Card, NetBanking, or Wallets. Once verified, your order ID is recorded immediately and our team activates your workspace.',
    },
    {
      q: 'Can we run MS Pro on our own server instead of the cloud?',
      a: 'Yes. The Enterprise / Source tier supports self-hosted deployment via Docker or Node.js connected to your own MongoDB or PostgreSQL database.',
    },
    {
      q: 'Can MS Pro be customized for our specific business workflow?',
      a: 'Yes. Because MS Pro is engineered in-house by HIVI STUDIO, we can tailor fields, approval flows, invoice templates, and third-party integrations around how your team operates.',
    },
  ],
  previewVideo: 'https://www.youtube-nocookie.com/embed/zpOULjyy-n8?autoplay=1&rel=0',
};
