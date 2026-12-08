/* Page behaviour for MAC. Hummingbird (Bootstrap JS) handles dropdowns, the offcanvas menu,
 * the FAQ accordion and the video modal; this file adds the small custom pieces. */

import { Collapse, Dropdown, Offcanvas } from '@hummingbirdui/hummingbird';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* demo links (href="#") shouldn't jump to the top */
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a[href="#"]');
  if (link) event.preventDefault();
});

/* show focus rings only while the keyboard is in use */
window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' || event.key.startsWith('Arrow')) document.documentElement.classList.add('using-keyboard');
});
window.addEventListener('pointerdown', () => document.documentElement.classList.remove('using-keyboard'));

/* ---------- mobile offcanvas menu: ensure route navigation works & close on same-page anchors ---------- */
const mobileMenu = document.getElementById('menu');
if (mobileMenu) {
  const offcanvas = Offcanvas.getOrCreateInstance(mobileMenu);
  mobileMenu.querySelectorAll<HTMLElement>('[data-bs-toggle="collapse"]').forEach((btn) => {
    const targetSel = btn.getAttribute('data-bs-target');
    const targetEl = targetSel ? document.querySelector<HTMLElement>(targetSel) : null;
    if (targetEl) Collapse.getOrCreateInstance(targetEl, { toggle: false });
  });
  mobileMenu.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetUrl = new URL(link.href, window.location.origin);
      if (targetUrl.pathname === window.location.pathname && targetUrl.hash) {
        offcanvas.hide();
      }
    });
  });
}

/* ---------- header menus: open on hover with a mouse (click and keyboard still work) ---------- */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const menus = [...document.querySelectorAll<HTMLElement>('[data-hover-dropdown]')].map((wrap) => {
    const toggle = wrap.querySelector<HTMLElement>('[data-bs-toggle="dropdown"]')!;
    return { wrap, toggle, dropdown: Dropdown.getOrCreateInstance(toggle), timer: 0 };
  });
  const isOpen = (toggle: HTMLElement) => toggle.getAttribute('aria-expanded') === 'true';

  /* a click on a menu that hover already opened shouldn't close it again.
   * Bootstrap listens on document in the capture phase, so this guard sits on window. */
  window.addEventListener(
    'click',
    (event) => {
      const menu = menus.find((m) => m.toggle.contains(event.target as Node));
      if (menu && isOpen(menu.toggle) && menu.wrap.matches(':hover')) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );

  for (const menu of menus) {
    menu.wrap.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(menu.timer);
      menu.timer = window.setTimeout(() => {
        for (const other of menus) if (other !== menu && isOpen(other.toggle)) other.dropdown.hide();
        if (!isOpen(menu.toggle)) menu.dropdown.show();
      }, 60);
    });
    menu.wrap.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(menu.timer);
      menu.timer = window.setTimeout(() => {
        if (isOpen(menu.toggle) && !menu.wrap.querySelector('.dropdown-menu :focus-visible')) menu.dropdown.hide();
      }, 180);
    });
  }
}

/* ---------- reveal on scroll ---------- */
const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- video modals: load on open, stop on close ---------- */
document.querySelectorAll<HTMLElement>('[data-video]').forEach((videoModal) => {
  const videoFrame = videoModal.querySelector<HTMLElement>('[data-video-frame]');
  if (!videoFrame) return;
  videoModal.addEventListener('show.bs.modal', () => {
    const iframe = document.createElement('iframe');
    iframe.src = videoModal.dataset.video ?? '';
    iframe.title = videoModal.getAttribute('aria-label') ?? 'Product walkthrough';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.className = 'size-full';
    videoFrame.replaceChildren(iframe);
  });
  videoModal.addEventListener('hidden.bs.modal', () => videoFrame.replaceChildren());
});

/* ---------- MS Pro feature module tabs ---------- */
document.querySelectorAll<HTMLElement>('[data-ms-tabs]').forEach((tabsRoot) => {
  const buttons = [...tabsRoot.querySelectorAll<HTMLButtonElement>('[data-ms-tab-btn]')];
  const panels = [...tabsRoot.querySelectorAll<HTMLElement>('[data-ms-tab-panel]')];
  const activate = (id: string, moveFocus = false) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.msTabBtn === id;
      btn.classList.toggle('btn-neutral', active);
      btn.classList.toggle('btn-outline-neutral', !active);
      btn.setAttribute('aria-selected', String(active));
      if (active && moveFocus) btn.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.msTabPanel !== id;
    });
  };
  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activate(btn.dataset.msTabBtn!));
    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        activate(buttons[(idx + 1) % buttons.length]!.dataset.msTabBtn!, true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        activate(buttons[(idx - 1 + buttons.length) % buttons.length]!.dataset.msTabBtn!, true);
      }
    });
  });
});

/* ---------- case studies: filter, featured circle, drag to scroll ---------- */
const cases = document.querySelector<HTMLElement>('[data-cases]');
if (cases) {
  const track = cases.querySelector<HTMLElement>('[data-cases-track]')!;
  const items = [...track.querySelectorAll<HTMLElement>('[data-category]')];
  const filters = [...cases.querySelectorAll<HTMLButtonElement>('[data-filter]')];

  const apply = (filter: string) => {
    let first = true;
    for (const item of items) {
      const show = filter === 'all' || item.dataset.category === filter;
      item.hidden = !show;
      item.toggleAttribute('data-featured', show && first);
      if (show) first = false;
    }
    track.scrollTo({ left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  for (const button of filters) {
    button.addEventListener('click', () => {
      filters.forEach((b) => {
        b.classList.toggle('active', b === button);
        b.setAttribute('aria-pressed', String(b === button));
      });
      apply(button.dataset.filter!);
    });
  }
  const initialCategory = new URLSearchParams(window.location.search).get('category');
  const activeFilter =
    filters.find((b) => b.dataset.filter === initialCategory) ?? filters.find((b) => b.classList.contains('active'));
  if (activeFilter) {
    filters.forEach((b) => {
      b.classList.toggle('active', b === activeFilter);
      b.setAttribute('aria-pressed', String(b === activeFilter));
    });
  }
  apply(activeFilter?.dataset.filter ?? 'all');

  /* the green "See Details" disc follows the pointer inside the featured circle */
  track.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const link = (event.target as Element).closest<HTMLElement>('[data-featured] [data-case-link]');
    const cursor = link?.querySelector<HTMLElement>('[data-case-cursor]');
    if (!link || !cursor) return;
    const box = link.getBoundingClientRect();
    cursor.style.left = `${event.clientX - box.left}px`;
    cursor.style.top = `${event.clientY - box.top}px`;
  });
  track.addEventListener('pointerout', (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-case-link]');
    if (!link || link.contains(event.relatedTarget as Node)) return;
    link.querySelector<HTMLElement>('[data-case-cursor]')?.style.removeProperty('left');
    link.querySelector<HTMLElement>('[data-case-cursor]')?.style.removeProperty('top');
  });

  /* drag with the mouse (touch scrolls natively) */
  let startX = 0;
  let startScroll = 0;
  let dragged = false;
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    dragged = false;
    const move = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5 && !dragged) {
        dragged = true;
        track.style.scrollSnapType = 'none';
        track.style.cursor = 'grabbing';
      }
      if (dragged) track.scrollLeft = startScroll - dx;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      track.style.removeProperty('scroll-snap-type');
      track.style.removeProperty('cursor');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
  });
  track.addEventListener('click', (event) => dragged && event.preventDefault(), true);
  track.addEventListener('dragstart', (event) => event.preventDefault());
}

/* ---------- testimonials ---------- */
const testimonials = document.querySelector<HTMLElement>('[data-testimonials]');
if (testimonials) {
  const slides = [...testimonials.querySelectorAll<HTMLElement>('[data-slide]')];
  const current = testimonials.querySelector<HTMLElement>('[data-current]')!;
  let index = 0;
  const show = (next: number) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.toggleAttribute('data-hidden', i !== index);
      if (i === index) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    current.textContent = String(index + 1).padStart(2, '0');
  };
  testimonials.querySelector('[data-prev]')?.addEventListener('click', () => show(index - 1));
  testimonials.querySelector('[data-next]')?.addEventListener('click', () => show(index + 1));
  testimonials.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
}

/* ---------- footer newsletter ---------- */
const newsletter = document.querySelector<HTMLFormElement>('[data-newsletter]');
if (newsletter) {
  const status = newsletter.querySelector<HTMLElement>('[data-newsletter-status]')!;
  const email = newsletter.querySelector<HTMLInputElement>('input[type="email"]')!;
  const submitBtn = newsletter.querySelector<HTMLButtonElement>('button[type="submit"]');
  newsletter.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!email.checkValidity()) {
      status.textContent = 'Please enter a valid email address.';
      email.focus();
      return;
    }
    const endpoint = newsletter.dataset.endpoint;
    if (!endpoint) return;
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value.trim() }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        status.textContent = json.error ?? 'Could not subscribe right now.';
        return;
      }
      status.textContent = "Thanks! You're on the list.";
      newsletter.reset();
    } catch {
      status.textContent = 'Network error. Please try again.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* ---------- custom select dropdowns ---------- */
const customSelects = [...document.querySelectorAll<HTMLElement>('[data-custom-select]')];
if (customSelects.length > 0) {
  const closeAll = (except?: HTMLElement) => {
    for (const root of customSelects) {
      if (root === except) continue;
      const trigger = root.querySelector<HTMLButtonElement>('[data-select-trigger]');
      const menu = root.querySelector<HTMLElement>('[data-select-menu]');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (menu) menu.hidden = true;
    }
  };

  for (const root of customSelects) {
    const trigger = root.querySelector<HTMLButtonElement>('[data-select-trigger]')!;
    const menu = root.querySelector<HTMLElement>('[data-select-menu]')!;
    const input = root.querySelector<HTMLInputElement>('[data-select-input]')!;
    const labelEl = root.querySelector<HTMLElement>('[data-select-label]')!;
    const options = [...menu.querySelectorAll<HTMLElement>('[role="option"]')];

    const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';

    const setOpen = (open: boolean, focusSelected = false) => {
      if (open) closeAll(root);
      trigger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      if (open && focusSelected) {
        const selectedOpt = options.find((o) => o.getAttribute('aria-selected') === 'true') ?? options[0];
        selectedOpt?.focus();
      }
    };

    const selectOption = (opt: HTMLElement, returnFocus = true) => {
      const value = opt.dataset.value ?? '';
      const label = opt.dataset.label ?? opt.textContent?.trim() ?? '';
      input.value = value;
      labelEl.textContent = label;
      options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
      setOpen(false);
      if (returnFocus) trigger.focus();
    };

    trigger.addEventListener('click', () => setOpen(!isOpen()));
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true, true);
      } else if (event.key === 'Escape' && isOpen()) {
        event.preventDefault();
        setOpen(false);
      }
    });

    options.forEach((opt, idx) => {
      opt.addEventListener('click', () => selectOption(opt));
      opt.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          options[(idx + 1) % options.length]?.focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          options[(idx - 1 + options.length) % options.length]?.focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          options[0]?.focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          options[options.length - 1]?.focus();
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectOption(opt);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          setOpen(false);
          trigger.focus();
        } else if (event.key === 'Tab') {
          setOpen(false);
        }
      });
    });

    root.closest('form')?.addEventListener('reset', () => {
      const defVal = root.dataset.defaultValue ?? options[0]?.dataset.value ?? '';
      const defOpt = options.find((o) => o.dataset.value === defVal) ?? options[0];
      if (defOpt) selectOption(defOpt, false);
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (!target.closest('[data-custom-select]')) closeAll();
  });
}

/* ---------- contact inquiry form ---------- */
const contactForm = document.querySelector<HTMLFormElement>('[data-contact-form]');
if (contactForm) {
  const status = contactForm.querySelector<HTMLElement>('[data-contact-status]')!;
  const submitBtn = contactForm.querySelector<HTMLButtonElement>('button[type="submit"]');
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      const firstInvalid = contactForm.querySelector<HTMLElement>(':invalid');
      status.textContent = 'Please fill in all required fields with a valid email.';
      firstInvalid?.focus();
      return;
    }
    const endpoint = contactForm.dataset.endpoint;
    if (!endpoint) return;
    const data = new FormData(contactForm);
    if (submitBtn) submitBtn.disabled = true;
    status.textContent = 'Sending inquiry...';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') ?? '').trim(),
          email: String(data.get('email') ?? '').trim(),
          company: String(data.get('company') ?? '').trim(),
          phone: String(data.get('phone') ?? '').trim(),
          service: String(data.get('service') ?? '').trim(),
          budget: String(data.get('budget') ?? '').trim(),
          timeline: String(data.get('timeline') ?? '').trim(),
          website: String(data.get('website') ?? '').trim(),
          deliverables: data.getAll('deliverables').map((v) => String(v)),
          nda: data.get('nda') === 'true',
          brief: String(data.get('brief') ?? '').trim(),
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        status.textContent = json.error ?? 'Could not submit inquiry.';
        return;
      }
      status.textContent = 'Thanks! Your project inquiry has been saved — we reply within 1 business day.';
      contactForm.reset();
    } catch {
      status.textContent = 'Network error. Please try again.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
