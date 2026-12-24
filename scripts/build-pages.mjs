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

function cleanRoute(p) {
  return p === 'index.html' ? '' : p.replace(/index\.html$/, '');
}

function renderSchema(page, canonical) {
  const schemas = [];
  if (page.route === 'index.html' || page.route === 'about/index.html') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: SITE.name,
      url: `${BASE_URL}/`,
      email: SITE.email,
      jobTitle: 'Web Application Security, QA Automation & Angular Consultant',
      sameAs: [SITE.github, SITE.linkedin]
    });
  }
  if (page.route === 'index.html') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: `${BASE_URL}/`,
      description: page.description
    });
  } else {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.title.split('|')[0].trim(), item: canonical }
      ]
    });
  }
  return schemas.map(s => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
}

const STOPS = [['security', 'Security'], ['qa', 'QA'], ['hackathons', 'Hackathons'], ['work', 'Other work'], ['about', 'About'], ['contact', 'Contact']];

function renderNav(prefix) {
  return `
  <header class="site-header">
    <a class="brand" href="${prefix}">Kanan Gandhi</a>
    <button id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="primary-nav">Menu</button>
    <nav id="primary-nav" class="primary-nav" aria-label="Main">
      ${STOPS.map(([id, name]) => `<a href="${prefix}#${id}">${name}</a>`).join('\n      ')}
    </nav>
  </header>`;
}

function renderFooter(prefix) {
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div><strong>${esc(SITE.name)}</strong><p class="muted">${esc(SITE.tagline)}</p></div>
      <div class="footer-links">
        <a href="${prefix}#contact">Contact</a>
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
  const canonical = `${BASE_URL}/${cleanRoute(page.route)}`;
  let body = page.bodyHtml
    .replace(/\{\{PREFIX\}\}/g, prefix)
    .replace(/(href="[^"]*?)\/index\.html"/g, '$1/"');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="icon" href="${prefix}favicon.ico">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${esc(page.title)}">
  <meta name="twitter:description" content="${esc(page.description)}">
  <link rel="stylesheet" href="${prefix}assets/css/theme.css">
${renderSchema(page, canonical)}
</head>
<body data-page="${esc(page.id)}" data-prefix="${prefix}">
  ${renderNav(prefix)}
  <main id="main-content" class="container page-main">${body}</main>
  ${renderFooter(prefix)}
  <script src="${prefix}assets/js/data.js" defer></script>
  <script src="${prefix}assets/js/site.js" defer></script>
</body>
</html>`;

  fs.mkdirSync(path.dirname(page.route), { recursive: true });
  fs.writeFileSync(page.route, html, 'utf8');
  generatedRoutes.push(page.route);
}

// These used to be pages of their own. They are floors of the home page now, so old links forward there.
const MOVED = { security: 'security', qa: 'qa', angular: 'work', projects: 'hackathons', about: 'about', contact: 'contact' };
for (const [dir, floor] of Object.entries(MOVED)) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Moved | Kanan Gandhi</title>
  <meta http-equiv="refresh" content="0; url=../#${floor}">
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${BASE_URL}/">
  <link rel="stylesheet" href="../assets/css/theme.css">
</head>
<body class="center-404"><main class="card"><h1>This moved upstairs</h1><p>It’s now part of the main page.</p><a class="btn primary" href="../#${floor}">Take me there</a></main></body>
</html>
`, 'utf8');
}

const extraRoutes = [
  ...fs.readdirSync('cases').filter(f => f.endsWith('.html')).sort().map(f => `cases/${f}`),
  'angular/reactive-forms-validation.html',
  'angular/rxjs-race-condition.html'
].filter(r => fs.existsSync(r));
const allSitemapRoutes = ['index.html', ...generatedRoutes, ...extraRoutes];

fs.writeFileSync('.nojekyll', '', 'utf8');
fs.writeFileSync('404.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="referrer" content="strict-origin-when-cross-origin"><title>Page not found | Kanan Gandhi</title><link rel="stylesheet" href="/portfolio/assets/css/theme.css"></head><body class="center-404"><main class="card"><h1>No key fits this door</h1><p>That page doesn’t exist, or it has moved.</p><a class="btn primary" href="/portfolio/">Go to the home page</a></main></body></html>`, 'utf8');
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/sitemap.xml\n`, 'utf8');
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allSitemapRoutes.map(r => `  <url><loc>${BASE_URL}/${cleanRoute(r)}</loc></url>`).join('\n')}\n</urlset>\n`, 'utf8');

// Built-in Security & SEO Audit
let errors = 0;
for (const r of [...generatedRoutes, ...extraRoutes, '404.html']) {
  const out = fs.readFileSync(r, 'utf8');
  if (!out.includes('Content-Security-Policy') || (r !== '404.html' && !out.includes('<link rel="canonical"'))) {
    console.error(`FAIL security/meta check: ${r}`);
    errors++;
  }
}
if (errors > 0) process.exit(1);
console.log(`PASS: Built & verified ${generatedRoutes.length} pages + 404 + sitemap + robots.`);
