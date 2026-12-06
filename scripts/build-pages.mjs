import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE_URL = 'https://kanangandhi93.github.io/portfolio';
const dataCode = fs.readFileSync('assets/js/data.js', 'utf8');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(dataCode, ctx);

const { SITE, PAGES } = ctx.window.PORTFOLIO_DATA;
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self';";

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderNav(prefix, route) {
  const link = (p, label) => `<a href="${prefix}${p}"${route === p ? ' aria-current="page" class="active"' : ''}>${label}</a>`;
  return `
  <header class="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="${prefix}index.html">Kanan Gandhi<span class="dot">.</span></a>
      <span class="status-pill"><span class="pulse"></span>${esc(SITE.availability)}</span>
      <button id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="Toggle Menu">☰</button>
      <nav id="primary-nav" class="primary-nav">
        ${link('index.html', 'Home')}
        <div class="dropdown">
          <button id="services-btn" class="drop-btn" aria-expanded="false" aria-haspopup="true">Services ▾</button>
          <div id="services-menu" class="drop-menu" role="menu">
            ${link('security/index.html', 'Web Security & VAPT')}
            ${link('qa/index.html', 'QA Automation')}
            ${link('angular/index.html', 'Angular Bug Fixing')}
          </div>
        </div>
        ${link('projects/index.html', 'Projects')}
        ${link('about/index.html', 'About')}
        ${link('contact/index.html', 'Contact')}
      </nav>
    </div>
  </header>`;
}

function renderFooter(prefix) {
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div><strong>${esc(SITE.name)}</strong><p class="muted">${esc(SITE.tagline)}</p></div>
      <div class="footer-links">
        <a href="${prefix}security/index.html">Security</a>
        <a href="${prefix}qa/index.html">QA</a>
        <a href="${prefix}angular/index.html">Angular</a>
        <a href="${prefix}projects/index.html">Projects</a>
        <a href="${esc(SITE.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </div>
  </footer>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>`;
}

const generatedRoutes = [];
for (const page of PAGES) {
  const depth = page.route === 'index.html' ? 0 : page.route.split('/').length - 1;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  const canonical = `${BASE_URL}/${page.route === 'index.html' ? '' : page.route.replace(/index\.html$/, '')}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  <link rel="stylesheet" href="${prefix}assets/css/theme.css">
</head>
<body data-page="${esc(page.id)}" data-prefix="${prefix}">
  ${renderNav(prefix, page.route)}
  <main id="main-content" class="container page-main">${page.bodyHtml.replace(/\{\{PREFIX\}\}/g, prefix)}</main>
  ${renderFooter(prefix)}
  <script src="${prefix}assets/js/data.js" defer></script>
  <script src="${prefix}assets/js/site.js" defer></script>
</body>
</html>`;

  fs.mkdirSync(path.dirname(page.route), { recursive: true });
  fs.writeFileSync(page.route, html, 'utf8');
  generatedRoutes.push(page.route);
}

fs.writeFileSync('.nojekyll', '', 'utf8');
fs.writeFileSync('404.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 — Page Not Found</title><link rel="stylesheet" href="/portfolio/assets/css/theme.css"></head><body class="center-404"><main class="card"><h1>404</h1><p>Requested route does not exist.</p><a class="btn primary" href="/portfolio/">Back to Portfolio</a></main></body></html>`, 'utf8');
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/sitemap.xml\n`, 'utf8');
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${generatedRoutes.map(r => `  <url><loc>${BASE_URL}/${r === 'index.html' ? '' : r.replace(/index\.html$/, '')}</loc></url>`).join('\n')}\n</urlset>\n`, 'utf8');

// Built-in Audit
let errors = 0;
for (const r of generatedRoutes) {
  const out = fs.readFileSync(r, 'utf8');
  if (!out.includes('Content-Security-Policy') || !out.includes('<link rel="canonical"')) {
    console.error(`FAIL meta check: ${r}`);
    errors++;
  }
}
if (errors > 0) process.exit(1);
console.log(`PASS: Built & verified ${generatedRoutes.length} pages + 404 + sitemap + robots.`);
