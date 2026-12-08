/* Admin portal interactive CRUD controller for Blog Posts, Case Studies, and Contact Settings. */

type PostItem = {
  slug: string;
  title: string;
  excerpt: string;
  color: string;
  readTime: string;
  category: string;
  date: string;
  content: string[];
};

type CaseItem = {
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
};

type ContactData = {
  phone: string;
  email: string;
  location: string;
  about: string;
};

type InquiryItem = {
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
  status: 'new' | 'replied' | 'archived';
  createdAt: string;
};

type SubscriberItem = {
  id: number;
  email: string;
  createdAt: string;
};

type ProductItem = {
  slug: string;
  title: string;
  tagline: string;
  price: string;
  billingType: string;
  status: 'live' | 'beta' | 'coming-soon';
  imageKey: string;
  demoUrl: string;
  buyUrl: string;
  features: string[];
  stack: string[];
  description: string;
};

type OrderItem = {
  id: number;
  orderRef: string;
  productName: string;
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
  paymentStatus: 'pending' | 'paid' | 'invoice-requested' | 'fulfilled';
  paymentMethod?: string;
  paidAt?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: string;
};

type PortalState = {
  posts: PostItem[];
  cases: CaseItem[];
  products: ProductItem[];
  orders: OrderItem[];
  contact: ContactData;
  inquiries: InquiryItem[];
  subscribers: SubscriberItem[];
  endpoints: {
    posts: string;
    cases: string;
    products: string;
    orders: string;
    contact: string;
    inquiries: string;
    subscribers: string;
    logout: string;
    loginRedirect: string;
    baseUrl: string;
  };
};

const root = document.querySelector<HTMLElement>('[data-portal-root]');
if (root) {
  const initial = JSON.parse(root.dataset.initial ?? '{}') as PortalState;
  let posts = initial.posts;
  let cases = initial.cases;
  let products = initial.products ?? [];
  let orders = initial.orders ?? [];
  let inquiries = initial.inquiries ?? [];
  let subscribers = initial.subscribers ?? [];
  const { endpoints } = initial;

  const setStatus = (el: HTMLElement | null, msg: string, isError = false) => {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('text-danger', isError);
    el.classList.toggle('text-subtle', !isError);
  };

  /* ---------- Tabs ---------- */
  const tabButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-tab-btn]')];
  const tabPanels = [...root.querySelectorAll<HTMLElement>('[data-tab-panel]')];
  const activateTab = (name: string) => {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tabBtn === name;
      btn.classList.toggle('btn-neutral', active);
      btn.classList.toggle('btn-outline-neutral', !active);
      btn.setAttribute('aria-selected', String(active));
    });
    tabPanels.forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== name;
    });
  };
  tabButtons.forEach((btn) => btn.addEventListener('click', () => activateTab(btn.dataset.tabBtn!)));

  /* ---------- Logout ---------- */
  root.querySelector<HTMLButtonElement>('[data-logout-btn]')?.addEventListener('click', async () => {
    await fetch(endpoints.logout, { method: 'POST' });
    window.location.href = endpoints.loginRedirect;
  });

  /* ---------- Blog Posts CRUD ---------- */
  const postList = root.querySelector<HTMLElement>('[data-posts-list]');
  const postForm = root.querySelector<HTMLFormElement>('[data-post-form]');
  const postStatus = root.querySelector<HTMLElement>('[data-post-status]');
  const postHeading = root.querySelector<HTMLElement>('[data-post-heading]');

  const fillPostForm = (post?: PostItem) => {
    if (!postForm) return;
    (postForm.elements.namedItem('originalSlug') as HTMLInputElement).value = post?.slug ?? '';
    (postForm.elements.namedItem('title') as HTMLInputElement).value = post?.title ?? '';
    (postForm.elements.namedItem('slug') as HTMLInputElement).value = post?.slug ?? '';
    (postForm.elements.namedItem('category') as HTMLInputElement).value = post?.category ?? 'Engineering';
    (postForm.elements.namedItem('readTime') as HTMLInputElement).value = post?.readTime ?? '5 min read';
    (postForm.elements.namedItem('date') as HTMLInputElement).value = post?.date ?? 'December 2026';
    (postForm.elements.namedItem('color') as HTMLSelectElement).value = post?.color ?? 'bg-info';
    (postForm.elements.namedItem('excerpt') as HTMLTextAreaElement).value = post?.excerpt ?? '';
    (postForm.elements.namedItem('content') as HTMLTextAreaElement).value = post ? post.content.join('\n\n') : '';
    if (postHeading) postHeading.textContent = post ? `Edit Post: ${post.title}` : 'Create New Blog Post';
    setStatus(postStatus, '');
  };

  const renderPosts = () => {
    if (!postList) return;
    postList.replaceChildren();
    posts.forEach((post) => {
      const card = document.createElement('div');
      card.className =
        'flex flex-col gap-3 rounded-2xl border border-subtle p-4 sm:flex-row sm:items-center sm:justify-between';

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'mb-0 truncate font-semibold text-default';
      title.textContent = post.title;
      const meta = document.createElement('p');
      meta.className = 'mt-1 mb-0 text-xs text-subtle';
      meta.textContent = `${post.category} · ${post.date} · /blog/${post.slug}/`;
      info.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'flex shrink-0 flex-wrap gap-2';

      const viewLink = document.createElement('a');
      viewLink.href = `${endpoints.baseUrl}blog/${post.slug}/`;
      viewLink.target = '_blank';
      viewLink.rel = 'noopener';
      viewLink.className = 'btn btn-sm btn-outline-neutral px-4';
      viewLink.textContent = 'View';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-neutral px-4';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => fillPostForm(post));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral px-4 text-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete "${post.title}"?`)) return;
        const res = await fetch(`${endpoints.posts}?slug=${encodeURIComponent(post.slug)}`, { method: 'DELETE' });
        const json = (await res.json()) as { posts?: PostItem[]; error?: string };
        if (!res.ok) {
          setStatus(postStatus, json.error ?? 'Failed to delete post.', true);
          return;
        }
        posts = json.posts ?? posts.filter((p) => p.slug !== post.slug);
        renderPosts();
        if ((postForm?.elements.namedItem('originalSlug') as HTMLInputElement | null)?.value === post.slug) {
          fillPostForm();
        }
        setStatus(postStatus, 'Blog post deleted.');
      });

      actions.append(viewLink, editBtn, delBtn);
      card.append(info, actions);
      postList.appendChild(card);
    });
  };

  root.querySelector('[data-new-post]')?.addEventListener('click', () => fillPostForm());

  postForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(postForm);
    const payload = {
      originalSlug: String(data.get('originalSlug') ?? '').trim() || undefined,
      title: String(data.get('title') ?? '').trim(),
      slug: String(data.get('slug') ?? '').trim(),
      category: String(data.get('category') ?? '').trim(),
      readTime: String(data.get('readTime') ?? '').trim(),
      date: String(data.get('date') ?? '').trim(),
      color: String(data.get('color') ?? 'bg-info'),
      excerpt: String(data.get('excerpt') ?? '').trim(),
      content: String(data.get('content') ?? ''),
    };

    const res = await fetch(endpoints.posts, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; post?: PostItem; posts?: PostItem[]; error?: string };
    if (!res.ok) {
      setStatus(postStatus, json.error ?? 'Could not save post.', true);
      return;
    }
    posts = json.posts ?? posts;
    renderPosts();
    if (json.post) fillPostForm(json.post);
    setStatus(postStatus, 'Blog post saved and published live.');
  });

  /* ---------- Case Studies CRUD ---------- */
  const caseList = root.querySelector<HTMLElement>('[data-cases-list]');
  const caseForm = root.querySelector<HTMLFormElement>('[data-case-form]');
  const caseStatus = root.querySelector<HTMLElement>('[data-case-status]');
  const caseHeading = root.querySelector<HTMLElement>('[data-case-heading]');

  const fillCaseForm = (item?: CaseItem) => {
    if (!caseForm) return;
    (caseForm.elements.namedItem('originalSlug') as HTMLInputElement).value = item?.slug ?? '';
    (caseForm.elements.namedItem('title') as HTMLInputElement).value = item?.title ?? '';
    (caseForm.elements.namedItem('slug') as HTMLInputElement).value = item?.slug ?? '';
    (caseForm.elements.namedItem('client') as HTMLInputElement).value = item?.client ?? '';
    (caseForm.elements.namedItem('year') as HTMLInputElement).value = String(item?.year ?? new Date().getFullYear());
    (caseForm.elements.namedItem('category') as HTMLSelectElement).value = item?.category ?? 'apps';
    (caseForm.elements.namedItem('imageKey') as HTMLInputElement).value = item?.imageKey ?? 'case-1';
    (caseForm.elements.namedItem('summary') as HTMLTextAreaElement).value = item?.summary ?? '';
    (caseForm.elements.namedItem('stack') as HTMLInputElement).value = item ? item.stack.join(', ') : '';
    (caseForm.elements.namedItem('metrics') as HTMLTextAreaElement).value = item
      ? item.metrics.map((m) => `${m.value} | ${m.label}`).join('\n')
      : '99 / 100 | Lighthouse score\n-45% | Load time';
    (caseForm.elements.namedItem('challenge') as HTMLTextAreaElement).value = item?.challenge ?? '';
    (caseForm.elements.namedItem('solution') as HTMLTextAreaElement).value = item?.solution ?? '';
    if (caseHeading) caseHeading.textContent = item ? `Edit Case Study: ${item.client}` : 'Create New Case Study';
    setStatus(caseStatus, '');
  };

  const renderCases = () => {
    if (!caseList) return;
    caseList.replaceChildren();
    cases.forEach((item) => {
      const card = document.createElement('div');
      card.className =
        'flex flex-col gap-3 rounded-2xl border border-subtle p-4 sm:flex-row sm:items-center sm:justify-between';

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'mb-0 truncate font-semibold text-default';
      title.textContent = item.title;
      const meta = document.createElement('p');
      meta.className = 'mt-1 mb-0 text-xs text-subtle';
      meta.textContent = `${item.client} · ${item.year} · ${item.category} · /work/${item.slug}/`;
      info.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'flex shrink-0 flex-wrap gap-2';

      const viewLink = document.createElement('a');
      viewLink.href = `${endpoints.baseUrl}work/${item.slug}/`;
      viewLink.target = '_blank';
      viewLink.rel = 'noopener';
      viewLink.className = 'btn btn-sm btn-outline-neutral px-4';
      viewLink.textContent = 'View';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-neutral px-4';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => fillCaseForm(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral px-4 text-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete "${item.title}"?`)) return;
        const res = await fetch(`${endpoints.cases}?slug=${encodeURIComponent(item.slug)}`, { method: 'DELETE' });
        const json = (await res.json()) as { cases?: CaseItem[]; error?: string };
        if (!res.ok) {
          setStatus(caseStatus, json.error ?? 'Failed to delete case study.', true);
          return;
        }
        cases = json.cases ?? cases.filter((c) => c.slug !== item.slug);
        renderCases();
        if ((caseForm?.elements.namedItem('originalSlug') as HTMLInputElement | null)?.value === item.slug) {
          fillCaseForm();
        }
        setStatus(caseStatus, 'Case study deleted.');
      });

      actions.append(viewLink, editBtn, delBtn);
      card.append(info, actions);
      caseList.appendChild(card);
    });
  };

  root.querySelector('[data-new-case]')?.addEventListener('click', () => fillCaseForm());

  caseForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(caseForm);
    const metricsLines = String(data.get('metrics') ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [value, ...rest] = line.split('|');
        return { value: (value ?? '').trim(), label: rest.join('|').trim() };
      })
      .filter((m) => m.value && m.label);

    const payload = {
      originalSlug: String(data.get('originalSlug') ?? '').trim() || undefined,
      title: String(data.get('title') ?? '').trim(),
      slug: String(data.get('slug') ?? '').trim(),
      client: String(data.get('client') ?? '').trim(),
      year: Number(data.get('year') ?? new Date().getFullYear()),
      category: String(data.get('category') ?? 'apps'),
      imageKey: String(data.get('imageKey') ?? 'case-1').trim(),
      summary: String(data.get('summary') ?? '').trim(),
      stack: String(data.get('stack') ?? ''),
      metrics: metricsLines,
      challenge: String(data.get('challenge') ?? '').trim(),
      solution: String(data.get('solution') ?? '').trim(),
    };

    const res = await fetch(endpoints.cases, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; caseItem?: CaseItem; cases?: CaseItem[]; error?: string };
    if (!res.ok) {
      setStatus(caseStatus, json.error ?? 'Could not save case study.', true);
      return;
    }
    cases = json.cases ?? cases;
    renderCases();
    if (json.caseItem) fillCaseForm(json.caseItem);
    setStatus(caseStatus, 'Case study saved and published live.');
  });

  /* ---------- Contact Details Update ---------- */
  const contactForm = root.querySelector<HTMLFormElement>('[data-portal-contact-form]');
  const contactStatus = root.querySelector<HTMLElement>('[data-portal-contact-status]');
  contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const payload = {
      phone: String(data.get('phone') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      location: String(data.get('location') ?? '').trim(),
      about: String(data.get('about') ?? '').trim(),
    };

    const res = await fetch(endpoints.contact, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setStatus(contactStatus, json.error ?? 'Could not update contact details.', true);
      return;
    }
    setStatus(contactStatus, 'Contact & footer details updated across the live site.');
  });

  /* ---------- Inquiries & Subscribers ---------- */
  const inquiriesList = root.querySelector<HTMLElement>('[data-inquiries-list]');
  const inquiriesStatus = root.querySelector<HTMLElement>('[data-inquiries-status]');
  const inquiriesCount = root.querySelector<HTMLElement>('[data-inquiries-count]');
  const subscribersList = root.querySelector<HTMLElement>('[data-subscribers-list]');
  const subscribersStatus = root.querySelector<HTMLElement>('[data-subscribers-status]');

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return iso;
    }
  };

  const renderInquiries = () => {
    if (inquiriesCount) inquiriesCount.textContent = String(inquiries.length);
    if (!inquiriesList) return;
    inquiriesList.replaceChildren();

    if (inquiries.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'mb-0 rounded-2xl border border-subtle p-6 text-center text-sm text-subtle';
      empty.textContent = 'No contact inquiries yet. Submissions from /contact/ will appear here.';
      inquiriesList.appendChild(empty);
      return;
    }

    inquiries.forEach((inq) => {
      const card = document.createElement('article');
      card.className = 'rounded-2xl border border-subtle p-5';

      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-start justify-between gap-3';

      const who = document.createElement('div');
      const nameEl = document.createElement('p');
      nameEl.className = 'mb-0 font-semibold text-default';
      nameEl.textContent = inq.company ? `${inq.name} · ${inq.company}` : inq.name;
      const contactLine = document.createElement('div');
      contactLine.className = 'mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-subtle';
      const emailLink = document.createElement('a');
      emailLink.href = `mailto:${inq.email}`;
      emailLink.className = 'text-subtle hover:text-default';
      emailLink.textContent = inq.email;
      contactLine.appendChild(emailLink);
      if (inq.phone) {
        const phoneSpan = document.createElement('span');
        phoneSpan.textContent = `· ${inq.phone}`;
        contactLine.appendChild(phoneSpan);
      }
      if (inq.website) {
        const rawSite = inq.website.trim();
        const candidate = /^https?:\/\//i.test(rawSite) ? rawSite : `https://${rawSite}`;
        let safeSite = '';
        try {
          const parsed = new URL(candidate);
          if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            if (parsed.protocol === 'http:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
              parsed.protocol = 'https:';
            }
            safeSite = parsed.toString();
          }
        } catch {
          safeSite = '';
        }
        if (safeSite) {
          const siteLink = document.createElement('a');
          siteLink.href = safeSite;
          siteLink.target = '_blank';
          siteLink.rel = 'noopener noreferrer';
          siteLink.className = 'text-subtle underline hover:text-default';
          siteLink.textContent = inq.website;
          contactLine.appendChild(siteLink);
        } else {
          const siteSpan = document.createElement('span');
          siteSpan.textContent = `· ${inq.website}`;
          contactLine.appendChild(siteSpan);
        }
      }
      const metaParts = [inq.service, `Budget: ${inq.budget}`];
      if (inq.timeline) metaParts.push(`Timeline: ${inq.timeline}`);
      metaParts.push(formatDate(inq.createdAt));
      const meta = document.createElement('p');
      meta.className = 'mt-1 mb-0 text-xs text-subtle';
      meta.textContent = metaParts.join(' · ');
      who.append(nameEl, contactLine, meta);

      const controls = document.createElement('div');
      controls.className = 'flex flex-wrap items-center gap-2';

      const select = document.createElement('select');
      select.className = 'form-select h-9 rounded-full border-subtle bg-muted px-3 text-xs font-semibold';
      select.setAttribute('aria-label', `Status for ${inq.name}`);
      (['new', 'replied', 'archived'] as const).forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s.charAt(0).toUpperCase() + s.slice(1);
        opt.selected = inq.status === s;
        select.appendChild(opt);
      });
      select.addEventListener('change', async () => {
        const res = await fetch(endpoints.inquiries, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: inq.id, status: select.value }),
        });
        const json = (await res.json()) as { inquiries?: InquiryItem[]; error?: string };
        if (!res.ok) {
          setStatus(inquiriesStatus, json.error ?? 'Failed to update status.', true);
          return;
        }
        inquiries = json.inquiries ?? inquiries;
        setStatus(inquiriesStatus, `Marked inquiry from ${inq.name} as ${select.value}.`);
      });

      const replyLink = document.createElement('a');
      replyLink.href = `mailto:${inq.email}?subject=${encodeURIComponent(`Re: Your HIVI STUDIO inquiry (${inq.service})`)}`;
      replyLink.className = 'btn btn-sm btn-neutral px-4';
      replyLink.textContent = 'Reply';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral px-3 text-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete inquiry from "${inq.name}"?`)) return;
        const res = await fetch(`${endpoints.inquiries}?id=${inq.id}`, { method: 'DELETE' });
        const json = (await res.json()) as { inquiries?: InquiryItem[]; error?: string };
        if (!res.ok) {
          setStatus(inquiriesStatus, json.error ?? 'Failed to delete inquiry.', true);
          return;
        }
        inquiries = json.inquiries ?? inquiries.filter((item) => item.id !== inq.id);
        renderInquiries();
        setStatus(inquiriesStatus, 'Inquiry deleted.');
      });

      controls.append(select, replyLink, delBtn);
      top.append(who, controls);

      const brief = document.createElement('p');
      brief.className = 'mt-4 mb-0 whitespace-pre-line rounded-xl bg-muted/60 p-3.5 text-sm leading-[1.6] text-default';
      brief.textContent = inq.brief;

      card.append(top, brief);
      if ((inq.deliverables && inq.deliverables.length > 0) || inq.nda) {
        const tags = document.createElement('div');
        tags.className = 'mt-3 flex flex-wrap gap-1.5';
        if (inq.nda) {
          const ndaBadge = document.createElement('span');
          ndaBadge.className = 'rounded-full bg-primary/30 px-2.5 py-0.5 text-xs font-semibold text-ink';
          ndaBadge.textContent = 'NDA Requested';
          tags.appendChild(ndaBadge);
        }
        (inq.deliverables ?? []).forEach((d) => {
          const badge = document.createElement('span');
          badge.className = 'rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-default';
          badge.textContent = d;
          tags.appendChild(badge);
        });
        card.appendChild(tags);
      }
      inquiriesList.appendChild(card);
    });
  };

  const renderSubscribers = () => {
    if (!subscribersList) return;
    subscribersList.replaceChildren();

    if (subscribers.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'mb-0 rounded-2xl border border-subtle p-5 text-center text-sm text-subtle';
      empty.textContent = 'No newsletter subscribers yet.';
      subscribersList.appendChild(empty);
      return;
    }

    subscribers.forEach((sub) => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-2 rounded-2xl border border-subtle px-4 py-3';
      const left = document.createElement('div');
      left.className = 'min-w-0';
      const emailEl = document.createElement('p');
      emailEl.className = 'mb-0 truncate text-sm font-medium text-default';
      emailEl.textContent = sub.email;
      const dateEl = document.createElement('p');
      dateEl.className = 'mb-0 text-xs text-subtle';
      dateEl.textContent = formatDate(sub.createdAt);
      left.append(emailEl, dateEl);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral shrink-0 px-3 text-danger';
      delBtn.textContent = 'Remove';
      delBtn.addEventListener('click', async () => {
        const res = await fetch(`${endpoints.subscribers}?id=${sub.id}`, { method: 'DELETE' });
        const json = (await res.json()) as { subscribers?: SubscriberItem[]; error?: string };
        if (!res.ok) {
          setStatus(subscribersStatus, json.error ?? 'Failed to remove subscriber.', true);
          return;
        }
        subscribers = json.subscribers ?? subscribers.filter((item) => item.id !== sub.id);
        renderSubscribers();
        setStatus(subscribersStatus, 'Subscriber removed.');
      });

      row.append(left, delBtn);
      subscribersList.appendChild(row);
    });
  };

  /* ---------- Software Products CRUD ---------- */
  const productList = root.querySelector<HTMLElement>('[data-products-list]');
  const productForm = root.querySelector<HTMLFormElement>('[data-product-form]');
  const productStatus = root.querySelector<HTMLElement>('[data-product-status]');
  const productHeading = root.querySelector<HTMLElement>('[data-product-heading]');
  const productsCount = root.querySelector<HTMLElement>('[data-products-count]');

  const fillProductForm = (item?: ProductItem) => {
    if (!productForm) return;
    (productForm.elements.namedItem('originalSlug') as HTMLInputElement).value = item?.slug ?? '';
    (productForm.elements.namedItem('title') as HTMLInputElement).value = item?.title ?? '';
    (productForm.elements.namedItem('slug') as HTMLInputElement).value = item?.slug ?? '';
    (productForm.elements.namedItem('status') as HTMLSelectElement).value = item?.status ?? 'live';
    (productForm.elements.namedItem('price') as HTMLInputElement).value = item?.price ?? '';
    (productForm.elements.namedItem('billingType') as HTMLInputElement).value = item?.billingType ?? 'One-time';
    (productForm.elements.namedItem('tagline') as HTMLInputElement).value = item?.tagline ?? '';
    (productForm.elements.namedItem('buyUrl') as HTMLInputElement).value = item?.buyUrl ?? '';
    (productForm.elements.namedItem('demoUrl') as HTMLInputElement).value = item?.demoUrl ?? '';
    (productForm.elements.namedItem('imageKey') as HTMLInputElement).value = item?.imageKey ?? 'case-1';
    (productForm.elements.namedItem('stack') as HTMLInputElement).value = item ? item.stack.join(', ') : '';
    (productForm.elements.namedItem('features') as HTMLTextAreaElement).value = item ? item.features.join('\n') : '';
    (productForm.elements.namedItem('description') as HTMLTextAreaElement).value = item?.description ?? '';
    if (productHeading) productHeading.textContent = item ? `Edit Product: ${item.title}` : 'Create New Product';
    setStatus(productStatus, '');
  };

  const renderProducts = () => {
    if (productsCount) productsCount.textContent = String(products.length);
    if (!productList) return;
    productList.replaceChildren();

    if (products.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'mb-0 rounded-2xl border border-subtle p-6 text-center text-sm text-subtle';
      empty.textContent = 'No software products added yet. Use the form to publish your first product.';
      productList.appendChild(empty);
      return;
    }

    products.forEach((item) => {
      const card = document.createElement('div');
      card.className =
        'flex flex-col gap-3 rounded-2xl border border-subtle p-4 sm:flex-row sm:items-center sm:justify-between';

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'mb-0 truncate font-semibold text-default';
      title.textContent = item.title;
      const meta = document.createElement('p');
      meta.className = 'mt-1 mb-0 text-xs text-subtle';
      meta.textContent = `${item.price} · ${item.billingType} · ${item.status} · /products/${item.slug}/`;
      info.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'flex shrink-0 flex-wrap gap-2';

      const viewLink = document.createElement('a');
      viewLink.href = `${endpoints.baseUrl}products/${item.slug}/`;
      viewLink.target = '_blank';
      viewLink.rel = 'noopener';
      viewLink.className = 'btn btn-sm btn-outline-neutral px-4';
      viewLink.textContent = 'View';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-neutral px-4';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => fillProductForm(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral px-4 text-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete "${item.title}"?`)) return;
        const res = await fetch(`${endpoints.products}?slug=${encodeURIComponent(item.slug)}`, { method: 'DELETE' });
        const json = (await res.json()) as { products?: ProductItem[]; error?: string };
        if (!res.ok) {
          setStatus(productStatus, json.error ?? 'Failed to delete product.', true);
          return;
        }
        products = json.products ?? products.filter((p) => p.slug !== item.slug);
        renderProducts();
        if ((productForm?.elements.namedItem('originalSlug') as HTMLInputElement | null)?.value === item.slug) {
          fillProductForm();
        }
        setStatus(productStatus, 'Product deleted.');
      });

      actions.append(viewLink, editBtn, delBtn);
      card.append(info, actions);
      productList.appendChild(card);
    });
  };

  root.querySelector('[data-new-product]')?.addEventListener('click', () => fillProductForm());

  productForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(productForm);
    const payload = {
      originalSlug: String(data.get('originalSlug') ?? '').trim() || undefined,
      title: String(data.get('title') ?? '').trim(),
      slug: String(data.get('slug') ?? '').trim(),
      status: String(data.get('status') ?? 'live'),
      price: String(data.get('price') ?? '').trim(),
      billingType: String(data.get('billingType') ?? '').trim(),
      tagline: String(data.get('tagline') ?? '').trim(),
      buyUrl: String(data.get('buyUrl') ?? '').trim(),
      demoUrl: String(data.get('demoUrl') ?? '').trim(),
      imageKey: String(data.get('imageKey') ?? 'case-1').trim(),
      stack: String(data.get('stack') ?? ''),
      features: String(data.get('features') ?? ''),
      description: String(data.get('description') ?? '').trim(),
    };

    const res = await fetch(endpoints.products, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      product?: ProductItem;
      products?: ProductItem[];
      error?: string;
    };
    if (!res.ok) {
      setStatus(productStatus, json.error ?? 'Could not save product.', true);
      return;
    }
    products = json.products ?? products;
    renderProducts();
    if (json.product) fillProductForm(json.product);
    setStatus(productStatus, 'Product saved and published live.');
  });

  /* ---------- Software Orders ---------- */
  const ordersList = root.querySelector<HTMLElement>('[data-orders-list]');
  const ordersStatus = root.querySelector<HTMLElement>('[data-orders-status]');
  const ordersCount = root.querySelector<HTMLElement>('[data-orders-count]');

  const renderOrders = () => {
    if (ordersCount) ordersCount.textContent = String(orders.length);
    if (!ordersList) return;
    ordersList.replaceChildren();

    if (orders.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'mb-0 rounded-2xl border border-subtle p-6 text-center text-sm text-subtle';
      empty.textContent = 'No software orders yet. Purchases from /products/ms-pro/ will appear here.';
      ordersList.appendChild(empty);
      return;
    }

    orders.forEach((ord) => {
      const card = document.createElement('article');
      card.className = 'rounded-2xl border border-subtle p-5';

      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-start justify-between gap-3';

      const info = document.createElement('div');
      const title = document.createElement('p');
      title.className = 'mb-0 font-semibold text-default';
      title.textContent = `${ord.orderRef} · ${ord.planName} (₹${ord.amountInr.toLocaleString('en-IN')})`;
      const buyer = document.createElement('p');
      buyer.className = 'mt-1 mb-0 text-sm text-default';
      buyer.textContent = `${ord.name} (${ord.businessName} · ${ord.businessLocation})`;
      const contact = document.createElement('p');
      contact.className = 'mt-0.5 mb-0 text-xs text-subtle';
      const parts = [ord.email, ord.phone];
      if (ord.gstNumber) parts.push(`GSTIN: ${ord.gstNumber}`);
      if (ord.paymentMethod) parts.push(`Mode: ${ord.paymentMethod}`);
      if (ord.razorpayPaymentId) parts.push(`RZP Payment: ${ord.razorpayPaymentId}`);
      parts.push(formatDate(ord.paidAt || ord.createdAt));
      contact.textContent = parts.join(' · ');
      info.append(title, buyer, contact);

      const controls = document.createElement('div');
      controls.className = 'flex flex-wrap items-center gap-2';

      const invoiceLink = document.createElement('a');
      const basePrefix = endpoints.baseUrl.replace(/\/$/, '');
      invoiceLink.href = `${basePrefix}/api/orders/invoice?orderRef=${encodeURIComponent(ord.orderRef)}`;
      invoiceLink.download = `HIVI-STUDIO-Invoice-${ord.orderRef}.pdf`;
      invoiceLink.className = 'btn btn-sm btn-outline-neutral px-3';
      invoiceLink.textContent = 'Invoice PDF';

      const select = document.createElement('select');
      select.className = 'form-select h-9 rounded-full border-subtle bg-muted px-3 text-xs font-semibold';
      select.setAttribute('aria-label', `Order status for ${ord.orderRef}`);
      (['pending', 'invoice-requested', 'paid', 'fulfilled'] as const).forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        opt.selected = ord.paymentStatus === s;
        select.appendChild(opt);
      });
      select.addEventListener('change', async () => {
        const res = await fetch(endpoints.orders, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderRef: ord.orderRef, paymentStatus: select.value }),
        });
        const json = (await res.json()) as { orders?: OrderItem[]; error?: string };
        if (!res.ok) {
          setStatus(ordersStatus, json.error ?? 'Failed to update order.', true);
          return;
        }
        orders = json.orders ?? orders;
        setStatus(ordersStatus, `Updated ${ord.orderRef} to ${select.value}.`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-neutral px-3 text-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete order "${ord.orderRef}"?`)) return;
        const res = await fetch(`${endpoints.orders}?id=${ord.id}`, { method: 'DELETE' });
        const json = (await res.json()) as { orders?: OrderItem[]; error?: string };
        if (!res.ok) {
          setStatus(ordersStatus, json.error ?? 'Failed to delete order.', true);
          return;
        }
        orders = json.orders ?? orders.filter((item) => item.id !== ord.id);
        renderOrders();
        setStatus(ordersStatus, 'Order deleted.');
      });

      controls.append(invoiceLink, select, delBtn);
      top.append(info, controls);
      card.appendChild(top);

      const details = [ord.businessType, ord.deployment, ord.teamSize].filter(Boolean);
      if (details.length > 0 || ord.notes) {
        const meta = document.createElement('p');
        meta.className = 'mt-3 mb-0 rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-subtle';
        meta.textContent = [details.join(' · '), ord.notes].filter(Boolean).join(' — ');
        card.appendChild(meta);
      }

      ordersList.appendChild(card);
    });
  };

  renderPosts();
  renderCases();
  renderProducts();
  renderInquiries();
  renderSubscribers();
  renderOrders();
  if (posts[0]) fillPostForm(posts[0]);
  if (cases[0]) fillCaseForm(cases[0]);
  if (products[0]) fillProductForm(products[0]);
}
