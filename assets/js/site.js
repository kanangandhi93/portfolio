(() => {
  const data = window.PORTFOLIO_DATA || { SITE: {} };
  const page = document.body.dataset.page || '';

  // Navigation
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  navToggle?.addEventListener('click', () => {
    const open = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Close' : 'Menu';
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
      if (status) status.textContent = valid ? 'Valid. Ready to submit.' : 'Not valid yet. Check email format, 8+ char password, and matching confirmation.';
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (primaryNav?.classList.contains('open')) navToggle.click();
    }
  });
})();
