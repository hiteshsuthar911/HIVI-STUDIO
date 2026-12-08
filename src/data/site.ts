import type { ImageMetadata } from 'astro';
import type { IconName } from './icons';
import { url } from '../utils/url';

import avatar1 from '../assets/photos/avatar-1.jpg';
import avatar2 from '../assets/photos/avatar-2.jpg';
import avatar3 from '../assets/photos/avatar-3.jpg';
import avatar4 from '../assets/photos/avatar-4.jpg';
import avatar5 from '../assets/photos/avatar-5.jpg';
import avatar6 from '../assets/photos/avatar-6.jpg';
import case1 from '../assets/photos/case-1.jpg';
import case2 from '../assets/photos/case-2.jpg';
import case3 from '../assets/photos/case-3.jpg';
import case4 from '../assets/photos/case-4.jpg';
import case5 from '../assets/photos/case-5.jpg';
import case6 from '../assets/photos/case-6.jpg';

export const site = {
  name: 'HIVI STUDIO',
  title: 'HIVI STUDIO – Web Development & Digital Engineering Agency',
  description:
    'An award-winning web development agency specializing in custom web applications, frontend engineering, e-commerce, and scalable cloud architecture.',
};

export type NavLink = { label: string; href: string; icon: IconName; desc: string };
export type NavItem = {
  label: string;
  href: string;
  children?: NavLink[];
  promo?: { title: string; text: string; href: string };
};

export const nav: NavItem[] = [
  {
    label: 'Service',
    href: url('/services/'),
    children: [
      {
        label: 'Custom web applications',
        href: url('/services/#web-apps'),
        icon: 'code-xml',
        desc: 'Scalable React, Next.js, and Astro apps',
      },
      {
        label: 'UI/UX & frontend engineering',
        href: url('/services/#frontend'),
        icon: 'layout-template',
        desc: 'Accessible, responsive interfaces',
      },
      {
        label: 'E-commerce & headless CMS',
        href: url('/services/#ecommerce'),
        icon: 'shopping-bag',
        desc: 'Fast storefronts built to convert',
      },
      {
        label: 'APIs, cloud & performance',
        href: url('/services/#cloud'),
        icon: 'server',
        desc: 'Reliable backends and Core Web Vitals',
      },
    ],
    promo: {
      title: 'Free technical audit',
      text: 'Uncover speed, UX, and architecture bottlenecks',
      href: url('/contact/'),
    },
  },
  {
    label: 'Agency',
    href: url('/about/'),
    children: [
      { label: 'About us', href: url('/about/'), icon: 'users', desc: 'The engineers and designers behind the code' },
      {
        label: 'How we work',
        href: url('/about/#process'),
        icon: 'route',
        desc: 'From discovery sprint to production launch',
      },
      {
        label: 'Testimonials',
        href: url('/about/#testimonials'),
        icon: 'message-square-quote',
        desc: 'What our clients say',
      },
    ],
  },
  {
    label: 'Case study',
    href: url('/work/'),
    children: [
      {
        label: 'Web applications',
        href: url('/work/?category=apps'),
        icon: 'code-xml',
        desc: 'Full-stack platforms built to scale',
      },
      {
        label: 'UI/UX & design systems',
        href: url('/work/?category=design'),
        icon: 'layout-template',
        desc: 'Products users love to navigate',
      },
      {
        label: 'E-commerce & cloud',
        href: url('/work/?category=ecommerce'),
        icon: 'zap',
        desc: 'High-speed storefronts and APIs',
      },
    ],
    promo: {
      title: 'Featured: Ai Wave',
      text: 'How we engineered an AI web & mobile platform',
      href: url('/work/ai-wave/'),
    },
  },
  {
    label: 'Products',
    href: url('/products/'),
    children: [
      {
        label: 'MS Pro',
        href: url('/products/ms-pro/'),
        icon: 'layers',
        desc: 'All-in-one management, billing & workflows',
      },
      {
        label: 'MS Pro Pricing',
        href: url('/products/ms-pro/#pricing'),
        icon: 'zap',
        desc: 'Starter, Business & self-hosted licensing',
      },
      {
        label: 'All Software Products',
        href: url('/products/'),
        icon: 'shopping-bag',
        desc: 'Explore the HIVI STUDIO store',
      },
    ],
    promo: {
      title: 'Flagship: MS Pro',
      text: 'See modules, specs & licensing options',
      href: url('/products/ms-pro/'),
    },
  },
  {
    label: 'Resources',
    href: url('/blog/'),
    children: [
      { label: 'Blog', href: url('/blog/'), icon: 'book-open', desc: 'Insights on web architecture and performance' },
      {
        label: 'FAQs',
        href: url('/#faq'),
        icon: 'circle-help',
        desc: 'Answers on tech stacks, timelines, and pricing',
      },
    ],
  },
  { label: 'Contact', href: url('/contact/') },
];

export const team: ImageMetadata[] = [avatar1, avatar2, avatar3, avatar4];

export const founder = {
  name: 'Hitesh Suthar',
  role: 'Founder & Full-Stack Web Developer',
  bio: 'I lead engineering and product architecture at HIVI STUDIO—partnering directly with founders and teams to design, build, and launch fast, reliable web applications from idea to production.',
  avatar: avatar3,
  specialties: ['Full-Stack Web Apps', 'Frontend Architecture', 'Performance & Core Web Vitals', 'Headless & Cloud'],
};

export const techStack: { name: string; icon: IconName; color: string; bg: string }[] = [
  { name: 'TypeScript', icon: 'tech-typescript', color: '#3178C6', bg: 'rgb(49 120 198 / 0.14)' },
  { name: 'React', icon: 'tech-react', color: '#0891B2', bg: 'rgb(6 182 212 / 0.14)' },
  { name: 'Next.js', icon: 'tech-nextjs', color: '#FFFFFF', bg: '#09090B' },
  { name: 'Astro', icon: 'tech-astro', color: '#FF5D01', bg: 'rgb(255 93 1 / 0.14)' },
  { name: 'Tailwind CSS', icon: 'tech-tailwind', color: '#0284C7', bg: 'rgb(56 189 248 / 0.16)' },
  { name: 'Node.js', icon: 'tech-nodejs', color: '#339933', bg: 'rgb(51 153 51 / 0.14)' },
  { name: 'PostgreSQL', icon: 'tech-postgres', color: '#336791', bg: 'rgb(51 103 145 / 0.14)' },
  { name: 'GraphQL', icon: 'tech-graphql', color: '#E10098', bg: 'rgb(225 0 152 / 0.13)' },
  { name: 'Docker', icon: 'tech-docker', color: '#2496ED', bg: 'rgb(36 150 237 / 0.14)' },
  { name: 'Cloudflare', icon: 'tech-cloudflare', color: '#F38020', bg: 'rgb(243 128 32 / 0.14)' },
];

export type ServiceItem = {
  id: string;
  icon: IconName;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  stack: string[];
};

export const servicesList: ServiceItem[] = [
  {
    id: 'web-apps',
    icon: 'code-xml',
    title: 'Custom Web Applications',
    tagline: 'End-to-end SaaS platforms, portals, and internal tools',
    description:
      'We architect and ship full-stack TypeScript applications built for long-term maintainability—combining clean state management, role-based auth, real-time updates, and automated testing.',
    deliverables: [
      'Product architecture & technical specification',
      'Multi-tenant SaaS & customer dashboards',
      'Authentication, billing & third-party integrations',
      'Automated E2E & CI/CD deployment pipelines',
    ],
    stack: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL'],
  },
  {
    id: 'frontend',
    icon: 'layout-template',
    title: 'UI/UX & Frontend Engineering',
    tagline: 'Accessible design systems and sub-second interfaces',
    description:
      'From interactive marketing sites to complex design systems, we translate Figma prototypes into responsive, WCAG-compliant code with zero layout shift and crisp motion.',
    deliverables: [
      'Component libraries & design token systems',
      'Astro & React marketing sites built for speed',
      'WCAG 2.1 AA accessibility & keyboard navigation',
      'Core Web Vitals optimization (95+ Lighthouse)',
    ],
    stack: ['Astro', 'Tailwind CSS', 'Figma', 'Playwright', 'Storybook'],
  },
  {
    id: 'ecommerce',
    icon: 'shopping-bag',
    title: 'E-Commerce & Headless CMS',
    tagline: 'High-converting storefronts with flexible editorial control',
    description:
      'Decouple content and commerce from slow legacy templates. We build bespoke headless storefronts and editorial platforms that empower marketing teams without sacrificing page speed.',
    deliverables: [
      'Headless Shopify & Stripe checkout flows',
      'Sanity, Contentful & Strapi CMS modeling',
      'Multi-region localization & currency support',
      'Structured schema & technical SEO foundations',
    ],
    stack: ['Shopify Storefront', 'Sanity', 'Stripe', 'Astro', 'Next.js'],
  },
  {
    id: 'cloud',
    icon: 'server',
    title: 'APIs, Cloud & Performance',
    tagline: 'Resilient backends, migrations, and edge infrastructure',
    description:
      'We design fault-tolerant REST and GraphQL APIs, modernize slow monoliths, and optimize caching and database queries so traffic spikes never degrade user experience.',
    deliverables: [
      'REST & GraphQL API architecture',
      'Zero-downtime legacy stack migrations',
      'Edge caching, CDN & database query tuning',
      'Observability, logging & security hardening',
    ],
    stack: ['AWS', 'Cloudflare Workers', 'Docker', 'Redis', 'GraphQL'],
  },
];

export const processSteps = [
  {
    step: '01',
    title: 'Discovery & Audit',
    desc: 'We align on business KPIs, audit existing systems or bottlenecks, and map user flows into a concrete technical scope.',
  },
  {
    step: '02',
    title: 'Architecture & UI',
    desc: 'Our architects and UI engineers design the component system, data models, and API contracts before writing feature code.',
  },
  {
    step: '03',
    title: 'Weekly Sprint Delivery',
    desc: 'You get a live staging preview every week backed by code reviews, automated tests, and transparent progress demos.',
  },
  {
    step: '04',
    title: 'Launch & Scale',
    desc: 'Zero-downtime deployment, Core Web Vitals verification, team handoff docs, and optional post-launch engineering retainers.',
  },
];

export const engagementModels = [
  {
    name: 'MVP & Launch Sprint',
    timeline: '4–6 weeks',
    idealFor: 'Startups and teams shipping a new marketing site or v1 web app',
    points: ['Dedicated lead engineer + UI designer', 'Weekly staging demos', 'Production launch & analytics setup'],
  },
  {
    name: 'Full-Stack Product Build',
    timeline: '8–14 weeks',
    idealFor: 'Growing companies building custom SaaS, marketplaces, or headless commerce',
    points: ['Cross-functional engineering squad', 'Custom APIs, auth & integrations', 'Automated test suite & CI/CD'],
  },
  {
    name: 'Engineering Retainer',
    timeline: 'Ongoing monthly',
    idealFor: 'Teams needing continuous feature velocity, audits, and scaling support',
    points: ['Guaranteed sprint capacity', 'Performance & security monitoring', 'Direct Slack & GitHub collaboration'],
  },
];

export const categories = [
  { id: 'all', label: 'All Work', count: 20 },
  { id: 'apps', label: 'Web Apps', count: 10 },
  { id: 'design', label: 'UI/UX & Systems', count: 5 },
  { id: 'ecommerce', label: 'Cloud & E-Commerce', count: 5 },
];

export type Case = {
  slug: string;
  title: string;
  client: string;
  year: number;
  category: string;
  image: ImageMetadata;
  summary: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
};

export const cases: Case[] = [
  {
    slug: 'studio-flow',
    title: 'Studio Flow – Collaborative SaaS Web App',
    client: 'Flow Studio',
    year: 2024,
    category: 'apps',
    image: case1,
    summary:
      'A real-time collaborative workspace enabling distributed product teams to plan sprints, annotate files, and ship specs in one fast browser app.',
    stack: ['Next.js', 'TypeScript', 'WebSockets', 'PostgreSQL', 'Tailwind CSS'],
    metrics: [
      { label: 'Interaction latency', value: '< 45ms' },
      { label: 'Daily active teams', value: '12,400+' },
      { label: 'Lighthouse score', value: '99 / 100' },
    ],
    challenge:
      'Flow Studio outgrew their prototype SPA—multi-user canvas updates lagged on large boards and onboarding drop-off was climbing.',
    solution:
      'We re-architected the frontend with optimistic state sync over WebSockets, moved heavy rendering off the main thread, and streamlined workspace provisioning into a 30-second flow.',
  },
  {
    slug: 'ai-wave',
    title: 'Ai Wave – Full-Stack AI Assistant Platform',
    client: 'Ai Corporation',
    year: 2024,
    category: 'apps',
    image: case2,
    summary:
      'An enterprise-ready AI assistant web platform with streaming responses, team prompt libraries, and granular usage billing.',
    stack: ['React', 'Node.js', 'Streaming APIs', 'Redis', 'Stripe'],
    metrics: [
      { label: 'Time to first token', value: '320ms' },
      { label: 'Uptime SLA', value: '99.98%' },
      { label: 'Trial-to-paid lift', value: '+41%' },
    ],
    challenge:
      'Ai Corporation needed to unify three separate internal tools into a single responsive web platform capable of handling concurrent streaming sessions.',
    solution:
      'We engineered a unified TypeScript monorepo with edge-streamed SSE responses, role-based workspace permissions, and metered Stripe subscription billing.',
  },
  {
    slug: 'app-lancer',
    title: 'App Lancer – Real-Time Talent Marketplace',
    client: 'Lancer Corporation',
    year: 2024,
    category: 'apps',
    image: case3,
    summary:
      'A two-sided freelance engineering marketplace featuring instant search, milestone escrow workflows, and verified portfolio profiles.',
    stack: ['Next.js', 'GraphQL', 'PostgreSQL', 'Typesense', 'AWS'],
    metrics: [
      { label: 'Search query speed', value: '18ms' },
      { label: 'Match conversion', value: '+29%' },
      { label: 'Monthly GMV', value: '$1.8M+' },
    ],
    challenge:
      'Slow database-backed filtering and fragmented messaging made it difficult for hiring managers to shortlist vetted developers quickly.',
    solution:
      'We introduced faceted instant search with Typesense, rebuilt profile pages with SSR for organic discovery, and integrated milestone-based payout tracking.',
  },
  {
    slug: 'palette-design-system',
    title: 'Palette – Multi-Brand Component Library',
    client: 'Palette Co',
    year: 2023,
    category: 'design',
    image: case4,
    summary:
      'A themeable React and Astro UI component system powering four distinct consumer web properties from a single accessible codebase.',
    stack: ['React', 'Tailwind CSS', 'Storybook', 'Playwright', 'Figma Tokens'],
    metrics: [
      { label: 'UI dev velocity', value: '2.6x faster' },
      { label: 'Accessibility score', value: '100 / 100' },
      { label: 'Bundle size drop', value: '-48%' },
    ],
    challenge:
      'Four engineering squads were duplicating buttons, modals, and form controls across repositories with inconsistent branding and accessibility gaps.',
    solution:
      'We delivered a versioned design system synced with Figma variables, complete with automated visual regression tests and interactive Storybook docs.',
  },
  {
    slug: 'sketchbook-portal',
    title: 'Sketchbook – Interactive Product Portal',
    client: 'Northwind',
    year: 2023,
    category: 'design',
    image: case5,
    summary: 'A self-serve developer documentation and interactive API sandbox built for enterprise onboarding.',
    stack: ['Astro', 'TypeScript', 'MDX', 'Tailwind CSS', 'Cloudflare Pages'],
    metrics: [
      { label: 'Support tickets', value: '-37%' },
      { label: 'First-contentful paint', value: '0.4s' },
      { label: 'Time to first API call', value: '4 min' },
    ],
    challenge:
      'Prospects struggled to evaluate Northwind’s API due to static PDFs and outdated code samples scattered across wikis.',
    solution:
      'We built a static-first Astro + MDX portal featuring live request builders, copyable SDK snippets, and instant keyboard-first search.',
  },
  {
    slug: 'metric-commerce',
    title: 'Metric – Headless Commerce & API Migration',
    client: 'Metric Labs',
    year: 2024,
    category: 'ecommerce',
    image: case6,
    summary:
      'A zero-downtime migration from a legacy monolithic store to an edge-rendered headless commerce architecture.',
    stack: ['Shopify Headless', 'Astro', 'Cloudflare Workers', 'Sanity CMS', 'Stripe'],
    metrics: [
      { label: 'Page load time', value: '-54%' },
      { label: 'Checkout conversion', value: '+34%' },
      { label: 'Core Web Vitals', value: '99 / 100' },
    ],
    challenge:
      'Heavy third-party scripts and slow server templates caused 4-second mobile load times and high cart abandonment during product drops.',
    solution:
      'We moved product pages to edge-cached hybrid rendering, trimmed client JS by 72%, and gave editors instant preview control via Sanity CMS.',
  },
];

export const testimonials = [
  {
    quote:
      'They thoroughly audited our legacy stack and target workflows, allowing them to engineer a custom web platform that scales effortlessly. Their clean TypeScript architecture and modern tooling put us years ahead of the competition.',
    name: 'Michael Kaizer',
    role: 'CEO of Basecamp Corp',
    avatar: avatar3,
  },
  {
    quote:
      'Working with this web development agency has been a true engineering partnership. They rebuilt our storefront on a modern static-first architecture, cutting page load times in half and boosting checkout conversion by 34%.',
    name: 'Sophia Martinez',
    role: 'VP of Engineering at Afterpay',
    avatar: avatar2,
  },
  {
    quote:
      'What sets them apart is their commitment to code quality and transparency. Every sprint ships tested pull requests, automated CI checks, and clear documentation. We finally have a codebase our internal team loves maintaining.',
    name: 'Daniel Brooks',
    role: 'Founder of Maze Labs',
    avatar: avatar4,
  },
  {
    quote:
      'From the first architecture workshop to zero-downtime launch, the team was sharp, fast, and genuinely invested in our product. Our new design system and web application transformed how customers interact with us.',
    name: 'Amelia Chen',
    role: 'COO of Palette Co',
    avatar: avatar5,
  },
  {
    quote:
      'They re-architected our API layer and frontend from the ground up. Core Web Vitals hit 99 across the board, and their weekly demo calls meant we were never left guessing about what shipped next.',
    name: 'Robert Hale',
    role: 'CTO at Northwind',
    avatar: avatar6,
  },
];

export const faqs = [
  {
    q: 'What technologies and frameworks do you build with?',
    a: 'We specialize in modern TypeScript ecosystems including React, Next.js, Astro, Node.js, Tailwind CSS, and headless CMS platforms. For backends and infrastructure, we build REST and GraphQL APIs backed by PostgreSQL, serverless edge functions, and cloud platforms like AWS, Vercel, and Cloudflare.',
  },
  {
    q: 'How long does it take to design and launch a custom website or web app?',
    a: 'A marketing site or custom landing experience typically launches in 3 to 5 weeks. Full-stack web applications, customer portals, and custom e-commerce builds usually take 6 to 12 weeks depending on integrations. We work in weekly sprints so you see live staging progress from week one.',
  },
  {
    q: 'Will our website be fast, mobile-friendly, and optimized for SEO?',
    a: 'Yes. Every site and web app we ship is responsive across mobile, tablet, and desktop, meets WCAG accessibility standards, and is engineered for top Core Web Vitals scores—with semantic HTML, structured metadata, and fast asset delivery built in from day one.',
  },
  {
    q: 'Do you provide ongoing maintenance, hosting support, and post-launch scaling?',
    a: 'Absolutely. After launch we offer flexible retainer plans covering dependency updates, uptime and error monitoring, performance tuning, security patches, and iterative feature development as your user base grows.',
  },
];

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  color: string;
  readTime: string;
  category: string;
  date: string;
  content: string[];
};

export const posts: Post[] = [
  {
    slug: 'accelerating-product-launches',
    title: 'How a Modern Web Development Agency Accelerates Product Launches',
    excerpt:
      'From modular design systems to edge-cached frontends, learn how the right engineering partner turns product roadmaps into fast, reliable web software.',
    color: 'bg-info',
    readTime: '5 min read',
    category: 'Engineering',
    date: 'November 2026',
    content: [
      'Shipping a modern web product quickly is rarely about typing faster—it is about removing architectural friction before it compounds. Teams that delay defining shared tokens, API contracts, and CI checks end up spending half of every sprint fixing regressions.',
      'At HIVI STUDIO, every build starts with a focused technical discovery sprint. We lock down core data models, select the minimal set of dependencies needed for v1, and scaffold a component library so design and engineering move in parallel.',
      'Weekly staging deployments keep stakeholders close to real software instead of static slide decks. By the time launch week arrives, performance budgets, error monitoring, and rollback paths have already been verified in production-like environments.',
    ],
  },
  {
    slug: 'core-web-vitals-architecture',
    title: 'Core Web Vitals & Architecture Patterns That Drive Higher Conversion',
    excerpt:
      'Sub-second page loads directly impact user retention and revenue. We break down the rendering and asset strategies we use in production.',
    color: 'bg-danger',
    readTime: '5 min read',
    category: 'Performance',
    date: 'October 2026',
    content: [
      'Every extra second of Largest Contentful Paint (LCP) costs conversions, especially on mid-tier mobile devices. Yet many modern sites still ship megabytes of hydration JavaScript for pages that are mostly static content.',
      'Our default strategy is zero-JS-by-default where interactivity is localized—using frameworks like Astro for content-heavy surfaces and selective client islands or React Server Components where rich application state is genuinely required.',
      'Combined with responsive WebP/AVIF image sizing, preconnected font loading, and edge cache headers, our builds consistently hit 95–100 Lighthouse performance scores without sacrificing visual polish.',
    ],
  },
  {
    slug: 'headless-cms-vs-fullstack',
    title: 'Choosing Between Headless CMS, Static Sites, and Full-Stack Web Apps',
    excerpt:
      'Not every product needs the same architecture. Here is how we help teams pick a maintainable stack that scales without unnecessary complexity.',
    color: 'bg-secondary',
    readTime: '5 min read',
    category: 'Architecture',
    date: 'September 2026',
    content: [
      'Choosing the right web architecture comes down to who updates the content, how dynamic the user experience is, and how fast your team needs to iterate.',
      'Marketing sites, documentation hubs, and high-traffic editorial platforms thrive on static or hybrid rendering paired with a headless CMS—giving marketers instant publishing while keeping infrastructure costs near zero.',
      'Interactive SaaS products, customer portals, and marketplaces benefit from full-stack frameworks with server-side rendering, typed database schemas, and edge APIs. We help you avoid over-engineering today while leaving clean seams for tomorrow.',
    ],
  },
];

export const footer = {
  about:
    'We help ambitious brands design, engineer, and scale custom websites, web applications, and cloud platforms — fast, maintainable, and built around your users.',
  social: [
    { label: 'Facebook', icon: 'facebook-f', href: '#' },
    { label: 'Twitter', icon: 'twitter', href: '#' },
    { label: 'LinkedIn', icon: 'linkedin-in', href: '#' },
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/hivistudio.in/' },
  ],
  columns: [
    {
      title: 'Navigation',
      links: [
        { label: 'Service', href: url('/services/') },
        { label: 'Agency', href: url('/about/') },
        { label: 'Case Study', href: url('/work/') },
        { label: 'Products', href: url('/products/') },
        { label: 'Resource', href: url('/blog/') },
        { label: 'Contact', href: url('/contact/') },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'Custom Web Apps', href: url('/services/#web-apps') },
        { label: 'Frontend Engineering', href: url('/services/#frontend') },
        { label: 'E-Commerce Builds', href: url('/services/#ecommerce') },
        { label: 'API & Cloud', href: url('/services/#cloud') },
        { label: 'Performance Audits', href: url('/contact/') },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: url('/privacy/') },
        { label: 'Terms of Service', href: url('/terms/') },
        { label: 'Cookie Policy', href: url('/privacy/#cookies') },
        { label: 'Copyright', href: url('/terms/#copyright') },
      ],
    },
  ],
  contact: [
    { icon: 'phone', label: '8657980421', href: 'tel:8657980421' },
    { icon: 'envelope', label: 'hiteshjagdishsuthar@gmail.com', href: 'mailto:hiteshjagdishsuthar@gmail.com' },
    { icon: 'location-dot', label: 'Mumbai, Maharashtra' },
  ],
} as const;

// "How we work" video – replace with your own YouTube embed URL
export const video = 'https://www.youtube-nocookie.com/embed/zpOULjyy-n8?autoplay=1&rel=0';
