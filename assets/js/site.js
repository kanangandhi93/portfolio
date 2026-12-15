(() => {
  const data = window.PORTFOLIO_DATA || { SITE: {}, FINDINGS: [] };
  const prefix = document.body.dataset.prefix || './';
  const page = document.body.dataset.page || '';

  // Navigation & Dropdown
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const servicesBtn = document.getElementById('services-btn');
  const servicesMenu = document.getElementById('services-menu');

  navToggle?.addEventListener('click', () => {
    const open = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  servicesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = servicesMenu.classList.toggle('open');
    servicesBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', () => {
    servicesMenu?.classList.remove('open');
    servicesBtn?.setAttribute('aria-expanded', 'false');
  });

  // Copy Email + Toast
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2400);
  }
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const email = data.SITE.email || 'kanangandhi62@gmail.com';
      try { await navigator.clipboard.writeText(email); } catch {}
      showToast(`Copied: ${email}`);
    });
  });

  // Security Findings Explorer & Modal
  if (page === 'security') {
    const listEl = document.getElementById('findings-list');
    const countEl = document.getElementById('visible-count');
    const searchEl = document.getElementById('finding-search');
    const modal = document.getElementById('case-modal');
    const modalBody = document.getElementById('modal-body');
    let activeSev = 'ALL';
    let lastFocus = null;

    function openModal(item) {
      if (!modal || !modalBody || !item) return;
      lastFocus = document.activeElement;
      modalBody.replaceChildren();
      const h = document.createElement('h2');
      h.textContent = `${item.id}: ${item.title}`;
      const meta = document.createElement('p');
      meta.className = 'muted';
      meta.textContent = `${item.sev} • ${item.cat} • ${item.owasp}`;
      const makeSec = (label, val) => {
        const p = document.createElement('p');
        const b = document.createElement('strong');
        b.textContent = `${label}: `;
        p.append(b, document.createTextNode(val));
        return p;
      };
      modalBody.append(h, meta, makeSec('Summary', item.summary), makeSec('Impact', item.impact), makeSec('Remediation', item.fix));
      if (item.caseUrl) {
        const a = document.createElement('a');
        a.href = `${prefix}${item.caseUrl}`;
        a.className = 'btn primary';
        a.textContent = 'Open Full Case Study';
        modalBody.append(a);
      }
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      history.replaceState(null, '', `#finding-${item.slug}`);
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (location.hash.startsWith('#finding-')) history.replaceState(null, '', location.pathname);
      lastFocus?.focus?.();
    }

    document.getElementById('modal-close')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    function renderFindings() {
      if (!listEl) return;
      const q = (searchEl?.value || '').trim().toLowerCase();
      const filtered = (data.FINDINGS || []).filter(f =>
        (activeSev === 'ALL' || f.sev === activeSev) &&
        (!q || `${f.id} ${f.title} ${f.cat} ${f.owasp} ${f.summary}`.toLowerCase().includes(q))
      );
      if (countEl) countEl.textContent = String(filtered.length);
      listEl.replaceChildren();
      filtered.forEach(f => {
        const card = document.createElement('article');
        card.className = 'card';
        const badge = document.createElement('span');
        badge.className = `badge sev-${f.sev.toLowerCase()}`;
        badge.textContent = f.sev;
        const h3 = document.createElement('h3');
        h3.textContent = `${f.id} — ${f.title}`;
        const p = document.createElement('p');
        p.className = 'muted';
        p.textContent = f.summary;
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = 'Inspect Finding';
        btn.addEventListener('click', () => openModal(f));
        card.append(badge, h3, p, btn);
        listEl.append(card);
      });
    }

    document.querySelectorAll('[data-sev]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-sev]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeSev = btn.dataset.sev;
        renderFindings();
      });
    });
    searchEl?.addEventListener('input', renderFindings);
    renderFindings();

    if (location.hash.startsWith('#finding-')) {
      const slug = location.hash.replace('#finding-', '');
      const found = (data.FINDINGS || []).find(f => f.slug === slug);
      if (found) openModal(found);
    }
  }

  // Demo 1: RxJS Race Condition Simulator
  if (page === 'demo-rxjs') {
    const input = document.getElementById('rxjs-query');
    const modeSel = document.getElementById('rxjs-mode');
    const logEl = document.getElementById('rxjs-log');
    const outEl = document.getElementById('rxjs-result');
    let reqId = 0, activeToken = 0;
    input?.addEventListener('input', () => {
      const q = input.value;
      const mode = modeSel?.value || 'switchMap';
      const id = ++reqId;
      activeToken = id;
      const delay = Math.floor(250 + Math.random() * 950);
      const appendLog = (line) => {
        if (!logEl) return;
        const lines = (logEl.textContent + line + '\n').split('\n').slice(-50);
        logEl.textContent = lines.join('\n');
      };
      appendLog(`[#${id}] Sent "${q}" (${delay}ms)`);
      setTimeout(() => {
        if (mode === 'switchMap' && id !== activeToken) {
          appendLog(`[#${id}] Cancelled stale response for "${q}"`);
          return;
        }
        if (outEl) outEl.textContent = `Rendered (${mode}): "${q}" [Req #${id}]`;
        appendLog(`[#${id}] Applied "${q}"`);
      }, delay);
    });
  }

  // Demo 2: Reactive Forms Validator Sandbox
  if (page === 'demo-forms') {
    const form = document.getElementById('rf-form');
    const status = document.getElementById('rf-status');
    form?.addEventListener('input', () => {
      const email = form.email.value.trim();
      const p1 = form.password.value;
      const p2 = form.confirm.value;
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && p1.length >= 8 && p1 === p2;
      if (status) status.textContent = valid ? 'VALID — Ready to submit' : 'INVALID — Check email format, 8+ char password, and matching confirmation';
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      servicesMenu?.classList.remove('open');
      primaryNav?.classList.remove('open');
      const modal = document.getElementById('case-modal');
      if (modal?.classList.contains('open')) document.getElementById('modal-close')?.click();
    }
  });
})();
