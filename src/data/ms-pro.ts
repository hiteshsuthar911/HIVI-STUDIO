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

export const msPro = {
  name: 'MS Pro',
  version: 'v2.4 · Latest Release',
  platforms: 'Web App · Cloud & Self-Hosted',
  tagline: 'All-in-one management, billing, and workflow software built to eliminate manual operations.',
  heroDescription:
    'Replace scattered spreadsheets and disconnected tools with one fast workspace—combining real-time dashboards, automated billing, role-based access, and exportable reports.',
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
      desc: 'Keep records, invoices, team tasks, and client activity synced inside one single source of truth.',
    },
    {
      icon: 'shield-check' as IconName,
      title: 'Full Data Ownership',
      desc: 'Host on our managed cloud or deploy on your own server with automated backups and full export access.',
    },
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
      headline: 'Clean invoicing, payment tracking, and monthly statements',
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
      title: 'Choose Your Plan',
      desc: 'Pick Cloud Managed or Self-Hosted licensing based on your team size and compliance needs.',
    },
    {
      step: '02',
      title: 'Import Existing Data',
      desc: 'Bring over existing spreadsheets or legacy records via CSV import—or let our team migrate them for you.',
    },
    {
      step: '03',
      title: 'Configure Roles & Branding',
      desc: 'Add your logo, tax/invoice settings, custom fields, and staff access levels in minutes.',
    },
    {
      step: '04',
      title: 'Launch with Ongoing Support',
      desc: 'Go live with direct onboarding support from HIVI STUDIO, regular updates, and priority bug fixes.',
    },
  ],
  specs: [
    { label: 'Deployment', value: 'Managed Cloud or Self-Hosted (Docker / Node)' },
    { label: 'Client Compatibility', value: 'Chrome, Safari, Edge, Mobile Browsers (iOS & Android)' },
    { label: 'Database & Backups', value: 'MongoDB / PostgreSQL with scheduled snapshots' },
    { label: 'Exports & Integrations', value: 'CSV, Excel-ready exports, PDF reports, REST Webhooks' },
    { label: 'Security', value: 'HTTPS/TLS, HTTP-only signed sessions, Role-Based Access' },
    { label: 'Support & Updates', value: 'Direct engineering support from HIVI STUDIO' },
  ],
  pricingTiers: [
    {
      name: 'Starter License',
      price: 'Contact for Quote',
      cadence: 'Single Workspace',
      featured: false,
      summary: 'Ideal for solo operators and small teams replacing manual spreadsheets.',
      features: [
        'Up to 5 team members',
        'Core dashboard, records & PDF reports',
        'CSV import & data exports',
        'Email & portal support',
      ],
      ctaLabel: 'Request Starter',
      productQuery: 'MS Pro - Starter License',
    },
    {
      name: 'Pro Business',
      price: 'Most Popular',
      cadence: 'Growing Teams',
      featured: true,
      summary: 'Full automation, multi-role permissions, and custom branded invoicing.',
      features: [
        'Unlimited team members & roles',
        'Workflow automation & billing module',
        'Custom domain & branded PDF templates',
        'Priority onboarding & WhatsApp/call support',
      ],
      ctaLabel: 'Get MS Pro Business',
      productQuery: 'MS Pro - Pro Business',
    },
    {
      name: 'Enterprise / Source',
      price: 'Custom',
      cadence: 'Self-Hosted / White-Label',
      featured: false,
      summary: 'For organizations needing custom modules, integrations, or source code rights.',
      features: [
        'Self-hosted Docker / private cloud setup',
        'Custom API & ERP integrations',
        'Tailored feature development by HIVI STUDIO',
        'Dedicated SLA & team training',
      ],
      ctaLabel: 'Book Architecture Call',
      productQuery: 'MS Pro - Enterprise / Custom',
    },
  ],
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
      title: 'Automated billing reminders & tax line items',
      notes: 'Introduced customizable invoice templates, tax breakdowns, and scheduled balance reminders.',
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
      q: 'Can MS Pro be customized for our specific business workflow?',
      a: 'Yes. Because MS Pro is engineered in-house by HIVI STUDIO, we can tailor fields, approval flows, invoice templates, and third-party integrations specifically around how your team operates.',
    },
    {
      q: 'Can we run MS Pro on our own server instead of the cloud?',
      a: 'Yes. Our Enterprise / Source tier supports self-hosted deployment via Docker or Node.js connected to your own MongoDB or PostgreSQL database so all data stays inside your infrastructure.',
    },
    {
      q: 'How do we migrate from Excel or our current software?',
      a: 'You can import records directly via CSV templates, or our engineering team handles full data cleanup and migration during onboarding so you launch with zero data loss.',
    },
    {
      q: 'What happens to our data if we ever decide to export or switch?',
      a: 'You always own 100% of your data. Every module supports one-click CSV and PDF exports with zero lock-in fees.',
    },
  ],
  previewVideo: 'https://www.youtube-nocookie.com/embed/zpOULjyy-n8?autoplay=1&rel=0',
};
