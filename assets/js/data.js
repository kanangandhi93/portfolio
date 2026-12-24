window.PORTFOLIO_DATA = {
  SITE: {
    name: "Kanan Gandhi",
    availability: "Open for VAPT & Angular Audits",
    tagline: "Security testing, QA automation and Angular bug fixing",
    email: "kanangandhi62@gmail.com",
    github: "https://github.com/kanangandhi93",
    linkedin: "https://www.linkedin.com/in/kanan-gandhi-159449a2/"
  },

  FINDINGS: [
    {
      id: "F-01",
      slug: "broken-access-control",
      title: "Broken Access Control in Supplier Insights API",
      sev: "HIGH",
      cat: "API Security / BOLA",
      owasp: "OWASP API1:2023 (CVSS 8.5)",
      summary: "Authorization relied on a client-controlled Supplier-Id HTTP header, allowing authenticated suppliers to read competing suppliers' sales metrics.",
      impact: "Complete breakdown of multi-tenant isolation across the e-commerce marketplace.",
      fix: "Derive supplier identity strictly from validated server-side session tokens and verify ownership.",
      caseUrl: "cases/broken-access-control.html"
    },
    {
      id: "F-02",
      slug: "cloud-storage-exfiltration",
      title: "File Storage API Complete Data Exposure",
      sev: "CRITICAL",
      cat: "Cloud & Storage Security",
      owasp: "OWASP A01:2021 / IDOR + CORS (CVSS 9.1)",
      summary: "Unauthenticated /api/v1/files/{uuid} endpoint combined with Access-Control-Allow-Origin: * enabled zero-interaction exfiltration of KYC documents.",
      impact: "Cross-origin exfiltration of driver licenses, KYC identity scans, and receipts.",
      fix: "Enforce authentication and authorization checks, remove wildcard CORS, and use short-lived pre-signed URLs.",
      caseUrl: "cases/cloud-storage-exfiltration.html"
    },
    {
      id: "F-03",
      slug: "pki-infrastructure-exposure",
      title: "Public Exposure of Internal PKI Trust Chain",
      sev: "CRITICAL",
      cat: "PKI & Cryptography",
      owasp: "OWASP A02:2021 / Recon (CVSS 9.3)",
      summary: "Public JWKS x5c parameter leaked internal CA URLs; Root CA, Sub CA, 15KB CRL, and OCSP responder were publicly downloadable.",
      impact: "Exposure of internal trust hierarchy, corporate hostnames, and TLS architecture.",
      fix: "Strip x5c chains from public JWKS responses and restrict internal PKI/OCSP endpoints behind corporate VPN.",
      caseUrl: "cases/pki-infrastructure-exposure.html"
    },
    {
      id: "F-04",
      slug: "oauth-secrets",
      title: "Hardcoded OAuth2 Client Credentials in SPA",
      sev: "HIGH",
      cat: "Authentication & Secrets",
      owasp: "OWASP A07:2021 (CVSS 8.2)",
      summary: "Compiled React frontend bundle exposed a production OAuth2 client_secret, client_id, and PingFederate SSO gateway endpoints.",
      impact: "Enables unauthorized token exchange and internal SSO infrastructure mapping.",
      fix: "Migrate SPAs to OAuth 2.0 PKCE (RFC 7636), rotate exposed credentials, and add CI/CD secret scanning.",
      caseUrl: "cases/oauth-secrets.html"
    },
    {
      id: "F-05",
      slug: "session-integrity",
      title: "Session Replay & Dynamic Account Switching",
      sev: "HIGH",
      cat: "Session & Integrity QA",
      owasp: "OWASP A07:2021 (CVSS 8.0)",
      summary: "Session cookies lacked client context binding; swapping sessionid caused the server to overwrite the active browser cookie and switch accounts.",
      impact: "Direct account takeover and dynamic session hijacking without fixation protection.",
      fix: "Bind sessions to device/TLS context, regenerate session IDs on login, and reject client-supplied session switching.",
      caseUrl: "cases/session-integrity.html"
    },
    {
      id: "F-06",
      slug: "graphql-open-registration",
      title: "Open GraphQL User Registration & JWT Minting",
      sev: "HIGH",
      cat: "API & GraphQL Security",
      owasp: "OWASP API5:2023 (CVSS 7.5)",
      summary: "Unrestricted Strapi GraphQL register mutation created auto-confirmed accounts and minted valid production JWT bearer tokens.",
      impact: "Unauthorized authenticated foothold on production financial CMS endpoints.",
      fix: "Disable public self-registration mutations, enforce email verification, and restrict CMS endpoints by IP/VPN.",
      caseUrl: "cases/graphql-open-registration.html"
    },
    {
      id: "F-07",
      slug: "terms-acceptance-validation",
      title: "Missing Server-Side Enforcement of Terms Acceptance",
      sev: "LOW",
      cat: "Business Logic & Compliance QA",
      owasp: "CWE-20 / CWE-840",
      summary: "Submitting has_accepted_terms_and_condition: false to POST /api/users/register/ still created the user and issued valid JWTs.",
      impact: "GDPR/CCPA compliance exposure from processing user accounts without verifiable consent.",
      fix: "Enforce server-side schema validation requiring explicit boolean true and add negative QA regression tests.",
      caseUrl: "cases/terms-acceptance-validation.html"
    },
    {
      id: "F-08",
      slug: "waf-bypass-origin-disclosure",
      title: "Direct Origin Access & WAF Bypass via Header IP Disclosure",
      sev: "HIGH",
      cat: "Infrastructure & WAF Bypass",
      owasp: "OWASP A05:2021 (CVSS 7.5)",
      summary: "CDN latency headers leaked backend origin IPs, allowing direct connections that bypassed Akamai WAF and triggered HTTP 500 DoS via Client-IP.",
      impact: "Complete WAF circumvention and persistent backend crash vector on vehicle APIs.",
      fix: "Restrict origin security groups to verified CDN IP CIDRs and strip profiling/proxy headers at the edge.",
      caseUrl: "cases/waf-bypass-origin-disclosure.html"
    },
    {
      id: "F-09",
      slug: "outdated-framework-known-cves",
      title: "Exposure of EOL Apache Cocoon Framework & Unpatched CVEs",
      sev: "LOW",
      cat: "Perimeter & Component Security",
      owasp: "OWASP A06:2021 (CVSS 5.3 / P5)",
      summary: "Facility portals exposed retired Apache Cocoon 2.0.4 headers with unpatched XXE/SQLi CVEs and inconsistent cluster WAF enforcement.",
      impact: "Exposes perimeter portals to known XXE, SQL injection, and predictable session ID CVEs.",
      fix: "Decommission EOL Apache Cocoon, unify edge WAF rules across nodes, and strip version headers.",
      caseUrl: "cases/outdated-framework-known-cves.html"
    },
    {
      id: "F-10",
      slug: "plaintext-login-siteminder-exposure",
      title: "Cleartext Credential Transmission via Hardcoded HTTP Form Action",
      sev: "MEDIUM",
      cat: "Authentication & Transport",
      owasp: "OWASP A02:2021 (CVSS 6.5 / P4)",
      summary: "HTTPS login page submitted credentials to a hardcoded http:// CA SiteMinder action URL over port 80 prior to edge 302 redirect.",
      impact: "Plaintext credential interception on untrusted networks plus SSO metadata disclosure.",
      fix: "Enforce HTTPS form action, deploy HSTS preload, add CSP form-action, and implement anti-CSRF + rate limiting.",
      caseUrl: "cases/plaintext-login-siteminder-exposure.html"
    }
  ],

  PAGES: [
    {
      id: "home",
      route: "index.html",
      title: "Kanan Gandhi | AppSec, QA Automation & Angular",
      description: "Portfolio of Kanan Gandhi — Web Application Security & VAPT, Playwright QA Automation, and Angular Bug Fixing for global remote teams.",
      bodyHtml: `
<section class="hero">
  <h1>I break into web apps, then lock the door behind me.</h1>
  <p class="muted">I help teams solve software problems through application security, QA automation and Angular development.</p>
  <div class="btn-row">
    <a class="btn primary" href="#services">Explore Services</a>
    <a class="btn" href="{{PREFIX}}projects/index.html">View Projects</a>
    <a class="btn" href="{{PREFIX}}Kanan_Gandhi_Security_Assessment_Report_2026.pdf" download="Kanan_Gandhi_Security_Assessment_Report_2026.pdf">Audit Report (PDF)</a>
  </div>
</section>

<section id="services">
  <h2>Three Focused Services</h2>
  <div class="grid-3">
    <article class="card">
      <h3>Security &amp; VAPT</h3>
      <p class="muted">Web application security assessments, vulnerability research and security testing.</p>
      <a class="btn" href="{{PREFIX}}security/index.html">Explore Security Services</a>
    </article>
    <article class="card">
      <h3>QA Automation</h3>
      <p class="muted">Test automation, functional testing, regression testing and Playwright-based solutions.</p>
      <a class="btn" href="{{PREFIX}}qa/index.html">Explore QA Services</a>
    </article>
    <article class="card">
      <h3>Angular Bug Fixing</h3>
      <p class="muted">Angular debugging, TypeScript, RxJS, NgRx, API integration and Reactive Forms problem solving.</p>
      <a class="btn" href="{{PREFIX}}angular/index.html">Explore Angular Services</a>
    </article>
  </div>
</section>

<section id="hackathons">
  <h2>Four hackathon builds</h2>
  <div class="grid-2">
  <article class="card" id="sentinelmcp">
    <p class="context">Codegeist 2026, Atlassian</p>
    <h3>SentinelMCP</h3>
    <p class="muted">An MCP server on Atlassian Forge that brings Jira and Confluence security context into Cursor, Claude Desktop and Antigravity. It flags BOLA/IDOR risks in a ticket, writes Jest or Pytest tests that expect a 403, and records SHA-256 hashed sign-offs.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://www.youtube.com/watch?v=X1t-GPEkQaM" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/sentinelmcp-z2weyo" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/SentinelMCP" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="verichain-agent">
    <p class="context">Open Agentic Web Challenge, Cognizant</p>
    <h3>VeriChain Agent</h3>
    <p class="muted">A security seatbelt for AI agents in the browser. You sign the allowed sites, actions and spending limit with ECDSA P-256, and helper agents can only ever be given less. Includes a kill switch and receipts you can verify offline.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://kanangandhi93.github.io/verichain-agent/" target="_blank" rel="noopener noreferrer">Live demo</a>
      <a class="btn" href="https://youtu.be/6OAwMOxQUIY" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/verichain-agent" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/verichain-agent" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="clauseguard-ai">
    <p class="context">Homingo Hack Days 2026</p>
    <h3>ClauseGuard AI</h3>
    <p class="muted">Paste a link before you subscribe. It checks up to four legal and pricing pages with Olostep and Gemini 2.5 Flash, quotes renewal and cancellation traps word for word, scores the risk from 0 to 100 and drafts the cancellation email.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://kanangandhi93.github.io/clauseguard-ai/" target="_blank" rel="noopener noreferrer">Live demo</a>
      <a class="btn" href="https://youtu.be/8vtmiZuTv-A" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://dev.to/kanan_gandhi_9fc2fd434713/building-clauseguard-ai-a-zero-local-footprint-dark-pattern-subscription-auditor-with-n8n-28mk" target="_blank" rel="noopener noreferrer">Write-up</a>
      <a class="btn" href="https://github.com/kanangandhi93/clauseguard-ai" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="promptpay-guard">
    <p class="context">PayPal AI Hackathon 2026</p>
    <h3>PromptPay Guard</h3>
    <p class="muted">A firewall between AI agents and the PayPal Orders API. Fast rules stop about 38% of malicious payloads in under 0.5 ms, Gemini 1.5 checks the rest against what the user asked for, and medium-risk payments wait for a person. Backed by 60 automated test suites.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://youtu.be/2_1kc6dqQbE" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/promptpay-guard" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/promptpay-guard" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>
  </div>
</section>

<section style="margin-top:2.5rem;">
  <h2>Featured Security Advisories</h2>
  <div class="grid-3">
    <article class="card">
      <span class="badge sev-critical">Critical, CVSS 9.3</span>
      <h3>Internal PKI Trust Chain Exposure</h3>
      <p class="muted">Exposed internal Certificate Authority topology and trust chain metadata enabling targeted spoofing analysis.</p>
      <a class="btn" href="{{PREFIX}}cases/pki-infrastructure-exposure.html">Read Advisory</a>
    </article>
    <article class="card">
      <span class="badge sev-critical">Critical, CVSS 9.1</span>
      <h3>Cloud Storage API IDOR &amp; CORS</h3>
      <p class="muted">Unauthenticated object enumeration combined with permissive CORS allowing cross-origin file exfiltration.</p>
      <a class="btn" href="{{PREFIX}}cases/cloud-storage-exfiltration.html">Read Advisory</a>
    </article>
    <article class="card">
      <span class="badge sev-high">High, CVSS 8.5</span>
      <h3>Broken Access Control (BOLA)</h3>
      <p class="muted">Multi-tenant isolation bypass in an e-commerce supplier insights API via client-controlled headers.</p>
      <a class="btn" href="{{PREFIX}}cases/broken-access-control.html">Read Advisory</a>
    </article>
  </div>
</section>

<section class="card" style="margin-top:2.5rem;">
  <h2>Need an Audit, Automation Suite, or Angular Fix?</h2>
  <p class="muted">Available globally for remote consulting engagements and full-time AppSec, SDET/QA, or Angular Engineering roles.</p>
  <div class="btn-row">
    <a class="btn primary" href="{{PREFIX}}contact/">Get in Touch</a>
    <a class="btn" href="{{PREFIX}}security/">Explore All 10 Findings</a>
  </div>
</section>`
    },

    {
      id: "security",
      route: "security/index.html",
      title: "Web Application Security & VAPT | Kanan Gandhi",
      description: "Interactive Security Audit Dashboard, 10 verified VAPT findings, severity filters, case studies, and sanitized PDF report.",
      bodyHtml: `
<section class="hero">
  <h1>Web Application Security &amp; VAPT</h1>
  <p class="muted">Offensive penetration testing and systematic QA to eliminate broken access controls, OAuth/session flaws, and API vulnerabilities.</p>
  <div class="btn-row">
    <a class="btn primary" href="{{PREFIX}}Kanan_Gandhi_Security_Assessment_Report_2026.pdf" download="Kanan_Gandhi_Security_Assessment_Report_2026.pdf">Download Client Report (PDF)</a>
    <a class="btn" href="{{PREFIX}}contact/index.html">Request Security Assessment</a>
  </div>
</section>

<section class="grid-3" aria-label="Audit Summary Metrics">
  <div class="card"><strong>10+ Verified Findings</strong><p class="muted">Sanitized &amp; reproducible advisories across APIs, Cloud, PKI, Auth, and Logic.</p></div>
  <div class="card"><strong>2 critical, 5 high</strong><p class="muted">Includes CVSS 9.3 PKI trust chain exposure and CVSS 9.1 IDOR + CORS exfiltration.</p></div>
  <div class="card">
    <strong>Severity Breakdown</strong>
    <svg viewBox="0 0 220 14" width="100%" height="14" role="img" aria-label="2 Critical, 5 High, 1 Medium, 2 Low">
      <rect x="0" y="2" width="44" height="10" rx="2" fill="#b3170f"/>
      <rect x="46" y="2" width="110" height="10" rx="2" fill="#e2611a"/>
      <rect x="158" y="2" width="22" height="10" rx="2" fill="#e9b949"/>
      <rect x="182" y="2" width="38" height="10" rx="2" fill="#2459ff"/>
    </svg>
    <p class="muted">Showing <strong id="visible-count">10</strong> of 10 findings</p>
  </div>
</section>

<section style="margin-top:2rem;">
  <div class="filter-bar">
    <button class="filter-btn active" data-sev="ALL">All (10)</button>
    <button class="filter-btn" data-sev="CRITICAL">Critical (2)</button>
    <button class="filter-btn" data-sev="HIGH">High (5)</button>
    <button class="filter-btn" data-sev="MEDIUM">Medium (1)</button>
    <button class="filter-btn" data-sev="LOW">Low (2)</button>
    <input id="finding-search" class="search-input" type="search" placeholder="Search BOLA, PKI, OAuth, GraphQL..." aria-label="Search findings">
  </div>
  <div id="findings-list" class="grid-2"></div>
</section>

<div id="case-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Finding Details">
  <div class="modal-box">
    <div style="display:flex;justify-content:flex-end;">
      <button id="modal-close" class="btn" aria-label="Close modal">Close</button>
    </div>
    <div id="modal-body"></div>
  </div>
</div>`
    },

    {
      id: "qa",
      route: "qa/index.html",
      title: "QA Automation & Testing | Kanan Gandhi",
      description: "Playwright, TypeScript, functional testing, regression testing, and API negative testing by Kanan Gandhi.",
      bodyHtml: `
<section class="hero">
  <h1>QA Automation &amp; Testing</h1>
  <p class="muted">End-to-end Playwright and TypeScript automation, regression coverage, and negative API testing to catch functional and business-logic defects before release.</p>
  <div class="btn-row">
    <a class="btn primary" href="{{PREFIX}}contact/index.html">Discuss QA Automation</a>
    <a class="btn" href="{{PREFIX}}projects/index.html">View QA Evidence</a>
  </div>
</section>

<section class="grid-3">
  <article class="card"><h3>Playwright &amp; TypeScript</h3><p class="muted">Deterministic E2E suites using role-based locators, network wait assertions, and cross-browser runs.</p></article>
  <article class="card"><h3>Functional &amp; Regression</h3><p class="muted">Critical user flows, form validation boundaries, and multi-step state integrity checks.</p></article>
  <article class="card"><h3>API &amp; Negative Testing</h3><p class="muted">Schema validation, server-side boolean/consent enforcement, and authorization boundary checks.</p></article>
</section>

<section style="margin-top:2rem;" class="grid-2">
  <article class="card">
    <h3>PromptPay Guard — 60 Automated Test Suites</h3>
    <p class="muted">Engineered 60 automated test suites covering heuristic payload blocking, PayPal webhook signature verification, and idempotency key caching.</p>
    <a class="btn" href="https://github.com/kanangandhi93/promptpay-guard" target="_blank" rel="noopener noreferrer">View GitHub Repo</a>
  </article>
  <article class="card">
    <h3>Verified Negative QA Case Studies</h3>
    <p class="muted">Documented business-logic and session-integrity defects caught via exploratory and negative API testing.</p>
    <div class="btn-row">
      <a class="btn" href="{{PREFIX}}cases/terms-acceptance-validation.html">Terms Validation Case</a>
      <a class="btn" href="{{PREFIX}}cases/session-integrity.html">Session Integrity Case</a>
    </div>
  </article>
</section>`
    },

    {
      id: "angular",
      route: "angular/index.html",
      title: "Angular Bug Fixing & Problem Solving | Kanan Gandhi",
      description: "Angular debugging, TypeScript errors, RxJS race conditions, NgRx state, Reactive Forms validation, and Playwright support.",
      bodyHtml: `
<section class="hero">
  <h1>Angular Bug Fixing &amp; Problem Solving</h1>
  <p class="muted">I help developers, startups and software teams identify, debug and resolve Angular application issues through focused problem-solving and reliable implementation.</p>
  <div class="btn-row">
    <a class="btn primary" href="{{PREFIX}}contact/index.html">Discuss an Angular Issue</a>
    <a class="btn" href="{{PREFIX}}angular/demos/rxjs-race-condition.html">Launch RxJS Demo</a>
  </div>
</section>

<section class="grid-2">
  <article class="card">
    <h3>10 Angular Services Covered</h3>
    <ol class="muted">
      <li>Angular application debugging</li>
      <li>TypeScript errors and runtime issues</li>
      <li>RxJS observable and subscription problems</li>
      <li>NgRx state management issues</li>
      <li>REST API integration and debugging</li>
      <li>Angular Reactive Forms validation</li>
      <li>Component and UI functionality issues</li>
      <li>Performance and unnecessary re-rendering</li>
      <li>HTTP request handling and race conditions</li>
      <li>Unit testing and Playwright support</li>
    </ol>
  </article>
  <article class="card">
    <h3>Technical Stack</h3>
    <p class="muted">Angular, TypeScript, JavaScript ES6+, RxJS, NgRx, HTML5, CSS3, REST APIs, Git, Playwright</p>
    <h3>Independent Technical Demonstrations</h3>
    <div class="btn-row">
      <a class="btn primary" href="{{PREFIX}}angular/demos/rxjs-race-condition.html">Interactive RxJS Race Condition Demo</a>
      <a class="btn primary" href="{{PREFIX}}angular/demos/reactive-forms-validation.html">Interactive Reactive Forms Demo</a>
      <a class="btn" href="{{PREFIX}}angular/rxjs-race-condition.html">RxJS Case Study</a>
      <a class="btn" href="{{PREFIX}}angular/reactive-forms-validation.html">Reactive Forms Case Study</a>
    </div>
  </article>
</section>`
    },

    {
      id: "demo-rxjs",
      route: "angular/demos/rxjs-race-condition.html",
      title: "RxJS Race Condition Simulator | Angular Demo",
      description: "Interactive demonstration comparing switchMap vs mergeMap to prevent stale API responses from overwriting newer Angular search results.",
      bodyHtml: `
<section class="hero">
  <h1>RxJS Request Race Condition Simulator</h1>
  <p class="muted">Compare <code>switchMap</code> (cancels stale in-flight requests) against <code>mergeMap</code> (allows out-of-order responses to overwrite newer results).</p>
</section>

<section class="card">
  <div class="filter-bar">
    <input id="rxjs-query" class="search-input" style="margin-left:0;" type="text" placeholder="Type rapidly (e.g. a, an, ang, angular)..." aria-label="Search query">
    <select id="rxjs-mode" class="search-input" style="margin-left:0;min-width:160px;" aria-label="RxJS operator mode">
      <option value="switchMap">switchMap (Fixed)</option>
      <option value="mergeMap">mergeMap (Race Bug)</option>
    </select>
  </div>
  <p><strong id="rxjs-result">Type above to simulate concurrent HTTP requests.</strong></p>
  <pre id="rxjs-log" class="card" style="min-height:140px;overflow:auto;"></pre>
  <div class="btn-row">
    <a class="btn" href="{{PREFIX}}angular/rxjs-race-condition.html">Read Full Case Study</a>
    <a class="btn" href="{{PREFIX}}angular/index.html">Back to Angular Services</a>
  </div>
</section>`
    },

    {
      id: "demo-forms",
      route: "angular/demos/reactive-forms-validation.html",
      title: "Angular Reactive Forms Sandbox | Technical Demo",
      description: "Interactive demonstration of cross-field password matching and email validation in Angular Reactive Forms.",
      bodyHtml: `
<section class="hero">
  <h1>Reactive Forms Cross-Field Validator Sandbox</h1>
  <p class="muted">Live validation evaluating email format, minimum 8-character password, and group-level password match.</p>
</section>

<section class="card">
  <form id="rf-form" style="display:grid;gap:0.9rem;max-width:460px;">
    <label>Email <input name="email" type="email" class="search-input" style="width:100%;margin-left:0;" placeholder="dev@example.com"></label>
    <label>Password (8+ chars) <input name="password" type="password" class="search-input" style="width:100%;margin-left:0;" placeholder="••••••••"></label>
    <label>Confirm Password <input name="confirm" type="password" class="search-input" style="width:100%;margin-left:0;" placeholder="••••••••"></label>
  </form>
  <p style="margin-top:1rem;"><strong id="rf-status">Enter fields above to evaluate group validity.</strong></p>
  <div class="btn-row">
    <a class="btn" href="{{PREFIX}}angular/reactive-forms-validation.html">Read Full Case Study</a>
    <a class="btn" href="{{PREFIX}}angular/index.html">Back to Angular Services</a>
  </div>
</section>`
    },

    {
      id: "projects",
      route: "projects/index.html",
      title: "Projects & Case Studies | Kanan Gandhi",
      description: "Four hackathon builds (SentinelMCP, VeriChain Agent, ClauseGuard AI and PromptPay Guard), 10 security findings and Angular demos by Kanan Gandhi.",
      bodyHtml: `
<section class="hero">
  <h1>Projects, Audits &amp; Demonstrations</h1>
  <p class="muted">Four hackathon builds, ten sanitized security findings and two Angular demos you can play with.</p>
</section>

<section id="hackathons">
  <h2>Four hackathon builds</h2>
  <div class="grid-2">
  <article class="card" id="sentinelmcp">
    <p class="context">Codegeist 2026, Atlassian</p>
    <h3>SentinelMCP</h3>
    <p class="muted">An MCP server on Atlassian Forge that brings Jira and Confluence security context into Cursor, Claude Desktop and Antigravity. It flags BOLA/IDOR risks in a ticket, writes Jest or Pytest tests that expect a 403, and records SHA-256 hashed sign-offs.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://www.youtube.com/watch?v=X1t-GPEkQaM" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/sentinelmcp-z2weyo" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/SentinelMCP" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="verichain-agent">
    <p class="context">Open Agentic Web Challenge, Cognizant</p>
    <h3>VeriChain Agent</h3>
    <p class="muted">A security seatbelt for AI agents in the browser. You sign the allowed sites, actions and spending limit with ECDSA P-256, and helper agents can only ever be given less. Includes a kill switch and receipts you can verify offline.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://kanangandhi93.github.io/verichain-agent/" target="_blank" rel="noopener noreferrer">Live demo</a>
      <a class="btn" href="https://youtu.be/6OAwMOxQUIY" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/verichain-agent" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/verichain-agent" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="clauseguard-ai">
    <p class="context">Homingo Hack Days 2026</p>
    <h3>ClauseGuard AI</h3>
    <p class="muted">Paste a link before you subscribe. It checks up to four legal and pricing pages with Olostep and Gemini 2.5 Flash, quotes renewal and cancellation traps word for word, scores the risk from 0 to 100 and drafts the cancellation email.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://kanangandhi93.github.io/clauseguard-ai/" target="_blank" rel="noopener noreferrer">Live demo</a>
      <a class="btn" href="https://youtu.be/8vtmiZuTv-A" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://dev.to/kanan_gandhi_9fc2fd434713/building-clauseguard-ai-a-zero-local-footprint-dark-pattern-subscription-auditor-with-n8n-28mk" target="_blank" rel="noopener noreferrer">Write-up</a>
      <a class="btn" href="https://github.com/kanangandhi93/clauseguard-ai" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>

  <article class="card" id="promptpay-guard">
    <p class="context">PayPal AI Hackathon 2026</p>
    <h3>PromptPay Guard</h3>
    <p class="muted">A firewall between AI agents and the PayPal Orders API. Fast rules stop about 38% of malicious payloads in under 0.5 ms, Gemini 1.5 checks the rest against what the user asked for, and medium-risk payments wait for a person. Backed by 60 automated test suites.</p>
    <div class="btn-row">
      <a class="btn primary" href="https://youtu.be/2_1kc6dqQbE" target="_blank" rel="noopener noreferrer">Video demo</a>
      <a class="btn" href="https://devpost.com/software/promptpay-guard" target="_blank" rel="noopener noreferrer">Devpost</a>
      <a class="btn" href="https://github.com/kanangandhi93/promptpay-guard" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </article>
  </div>
</section>

<section>
  <h2>Security and Angular work</h2>
  <div class="grid-2">
  <article class="card">
    <p class="context">VAPT Portfolio, 10 Findings</p>
    <h3>Web &amp; API Security Assessment Portfolio</h3>
    <p class="muted">Interactive audit dashboard and 10 sanitized vulnerability case studies across API/BOLA, Cloud/CORS, PKI, OAuth2, WAF Bypass, and Session Integrity.</p>
    <div class="btn-row">
      <a class="btn primary" href="{{PREFIX}}security/index.html">Open Audit Dashboard</a>
      <a class="btn" href="{{PREFIX}}Kanan_Gandhi_Security_Assessment_Report_2026.pdf" download="Kanan_Gandhi_Security_Assessment_Report_2026.pdf">Download PDF</a>
    </div>
  </article>

  <article class="card">
    <p class="context">Angular, Independent Technical Demonstrations</p>
    <h3>RxJS Race Condition &amp; Reactive Forms</h3>
    <p class="muted">Interactive sandboxes and documented case studies covering switchMap request cancellation and cross-field/conditional FormGroup validation.</p>
    <div class="btn-row">
      <a class="btn" href="{{PREFIX}}angular/demos/rxjs-race-condition.html">RxJS Demo</a>
      <a class="btn" href="{{PREFIX}}angular/demos/reactive-forms-validation.html">Forms Demo</a>
    </div>
  </article>
  </div>
</section>`
    },

    {
      id: "about",
      route: "about/index.html",
      title: "About | Kanan Gandhi",
      description: "About Kanan Gandhi — Build, Break, Verify workflow across Application Security, QA Automation, and Angular Development.",
      bodyHtml: `
<section class="hero">
  <h1>About Kanan Gandhi</h1>
  <p class="muted">Web Application Security &amp; QA Consultant and Angular problem solver focused on eliminating vulnerabilities, business-logic flaws, and frontend defects.</p>
</section>

<section class="grid-3">
  <article class="card"><h3>Build</h3><p class="muted">Angular, TypeScript, RxJS, NgRx, Reactive Forms, and REST API integration with clean, maintainable architecture.</p></article>
  <article class="card"><h3>Break</h3><p class="muted">Offensive Web &amp; API penetration testing, BOLA/IDOR verification, OAuth/session auditing, and Burp Suite workflows.</p></article>
  <article class="card"><h3>Verify</h3><p class="muted">Playwright &amp; TypeScript E2E automation, negative API testing, and regression-safe verification suites.</p></article>
</section>

<section style="margin-top:2.5rem;">
  <h2>Core Technical Stack &amp; Focus Areas</h2>
  <div class="grid-2">
    <article class="card">
      <h3>Application Security &amp; VAPT</h3>
      <p class="muted">OWASP Top 10 &amp; API Security Top 10, BOLA/IDOR, OAuth2/JWT/Session Integrity, GraphQL security, CORS &amp; WAF bypass analysis, and executive remediation reporting.</p>
    </article>
    <article class="card">
      <h3>QA Automation &amp; Angular Engineering</h3>
      <p class="muted">Playwright, TypeScript, CI/CD regression suites, negative API contract testing, Angular Reactive Forms, RxJS concurrency/race-condition fixes, and NgRx state debugging.</p>
    </article>
  </div>
</section>

<section class="card" style="margin-top:2rem;">
  <h2>Work With Me</h2>
  <p class="muted">Open to global remote consulting, security/QA audits, and full-time roles in AppSec, QA Automation (SDET), or Angular Development.</p>
  <div class="btn-row">
    <a class="btn primary" href="{{PREFIX}}contact/">Start a Conversation</a>
    <a class="btn" href="{{PREFIX}}projects/">View Projects &amp; Case Studies</a>
  </div>
</section>`
    },

    {
      id: "contact",
      route: "contact/index.html",
      title: "Contact & Inquiries | Kanan Gandhi",
      description: "Contact Kanan Gandhi for Web Application Security Assessments, QA Automation, or Angular Bug Fixing.",
      bodyHtml: `
<section class="hero">
  <h1>Start a Technical Conversation</h1>
  <p class="muted">Choose an engagement scope below or copy my direct email address.</p>
  <div class="btn-row">
    <button class="btn primary" data-copy-email>Copy Email: kanangandhi62@gmail.com</button>
    <a class="btn" href="https://github.com/kanangandhi93" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a class="btn" href="https://www.linkedin.com/in/kanan-gandhi-159449a2/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
  </div>
</section>

<section class="grid-3">
  <article class="card">
    <h3>Security Assessment</h3>
    <p class="muted">Web application penetration testing, API authorization (BOLA/IDOR) reviews, and VAPT reporting.</p>
    <a class="btn" href="mailto:kanangandhi62@gmail.com?subject=Security%20Assessment%20Inquiry">Inquire: Security</a>
  </article>
  <article class="card">
    <h3>QA Automation</h3>
    <p class="muted">Playwright &amp; TypeScript E2E automation, regression suites, and negative API testing.</p>
    <a class="btn" href="mailto:kanangandhi62@gmail.com?subject=QA%20Automation%20Inquiry">Inquire: QA</a>
  </article>
  <article class="card">
    <h3>Angular Bug Fixing</h3>
    <p class="muted">Debugging TypeScript errors, RxJS race conditions, NgRx state, Reactive Forms, and REST APIs.</p>
    <a class="btn" href="mailto:kanangandhi62@gmail.com?subject=Angular%20Bug%20Fixing%20Inquiry">Discuss an Angular Issue</a>
  </article>
</section>`
    }
  ]
};
