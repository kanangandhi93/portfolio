# Software Requirements Document (PRD / SRS)
## Kanan Gandhi — Multi-Page Technical Portfolio

**Repository:** `https://github.com/kanangandhi93/portfolio`  
**Live Target URL:** `https://kanangandhi93.github.io/portfolio/`  
**Document Date:** 2026-12-05

---

## 1. Purpose & Objectives

Extend and redesign the existing single-page Web Application Security & QA portfolio into a cohesive, **Modern Dark Multi-Page Technical Portfolio** that presents three distinct professional service areas without removing any existing security findings, interactive features, or deployment compatibility:

1. **Web Application Security & VAPT** (`/security/`)
2. **QA Automation & Testing** (`/qa/`)
3. **Angular Bug Fixing & Problem Solving** (`/angular/`)

---

## 2. Information Architecture & Routes

| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `index.html` | Homepage: Hero, 3 service cards, featured projects, 3-domain skills, About & Contact summaries |
| `/security/` | `security/index.html` | Full Security & VAPT page: Audit Dashboard, 5 Categories, 10 Findings, Filters, Search, Modal, Flagship Projects, PDF Report |
| `/qa/` | `qa/index.html` | QA Automation page: Playwright, TypeScript, functional/regression/API testing, existing QA evidence & code examples |
| `/angular/` | `angular/index.html` | Angular Bug Fixing page: 10 service items, tech stack, 2 Independent Technical Demonstrations, Angular CTA |
| `/projects/` | `projects/index.html` | Unified Project Index organized by Security, QA Automation, and Angular Development |
| `/about/` | `about/index.html` | Factual professional profile across Application Security, QA Automation, and Angular & Frontend Development |
| `/contact/` | `contact/index.html` | Dedicated inquiry categories (Security Assessment, QA Automation, Angular Bug Fixing) and verified contact links |
| `/angular/*.html` & `.md` | `angular/rxjs-race-condition.*`, `angular/reactive-forms-validation.*` | Standalone Angular technical demonstration pages and raw Markdown files |
| `/cases/*.html` & `.md` | `cases/*` | Preserved security case study reports and raw Markdown files |
| `/Kanan_Gandhi_Security_Assessment_Report_2026.pdf` | Root PDF | Preserved downloadable sanitized security assessment report |

---

## 3. Design System & Visual Tokens

Shared via `assets/css/theme.css`, `assets/js/site.js`, and Tailwind CSS CDN configuration across all pages:

- **Background:** `#0B1120`
- **Card Background:** `#111C30`
- **Secondary Surface:** `#17243A`
- **Primary Accent (Blue):** `#3B82F6`
- **Main Text:** `#F8FAFC`
- **Secondary Text:** `#94A3B8`
- **Success:** `#22C55E`
- **Border:** `#26364D`
- **Typography:** `Inter` (UI/prose) & `JetBrains Mono` (code, badges, technical metadata)

---

## 4. Functional Requirements

### 4.1 Global Navigation & Footer
- **Header Links:** `Home`, `Services` dropdown (`Security & VAPT`, `QA Automation`, `Angular Bug Fixing`), `Projects`, `About`, `Contact`.
- **Interactive Navigation (`assets/js/site.js`):**
  - Desktop `Services` dropdown toggles on click and closes on outside click or `Escape`.
  - Mobile menu (`#mobile-menu-btn` / `#mobile-menu`) toggles cleanly on small viewports.
- **Footer:** Consistent across all pages with verified links to GitHub (`kanangandhi93`), LinkedIn (`kanan-gandhi-159449a2`), and Email (`kanangandhi62@gmail.com`).

### 4.2 Homepage (`index.html`)
- **Hero:** Headline `"Building, Testing & Securing Web Applications."`, supporting description covering application security, QA automation, and Angular development, with `Explore Services` and `View Projects` CTAs.
- **Three Service Cards:** Distinct cards with consistent SVG icons, concise descriptions, and CTAs (`Explore Security Services`, `Explore QA Services`, `Explore Angular Services`) linking to `/security/`, `/qa/`, and `/angular/`.
- **Featured Projects:** Showcases **PromptPay Guard**, **ClauseGuard AI — Dark-Pattern & Subscription Assassin**, **Independent Technical Demonstrations**, and **Security Assessment Report 2026 (PDF)**.
- **Technical Expertise:** Grouped into **Application Security**, **QA Automation**, and **Angular Development**.

### 4.3 Security & VAPT (`/security/`)
- Preserves **100%** of existing security functionality:
  - Interactive **Audit Dashboard** (`10+` Total Findings, `2` Critical, `5` High, `5` Core Disciplines).
  - **5 Category Cards** (`API & Authorization`, `Cloud & Infrastructure`, `PKI & Cryptography`, `Authentication & Secrets`, `Session & Integrity QA`).
  - **10 Security Findings** with severity/category filter buttons, live keyword search (`#search-input`), dynamic `#visible-count`, and `#case-modal` detail overlay.
  - **Flagship Cybersecurity Projects** (`PromptPay Guard` and `ClauseGuard AI`).
  - **Security Inquiry CTA** (`mailto:kanangandhi62@gmail.com?subject=Security%20Assessment%20%2F%20VAPT%20Inquiry`).

### 4.4 QA Automation (`/qa/`)
- Covers Playwright, TypeScript, Functional Testing, Regression Testing, and API / Negative Testing.
- References existing portfolio evidence (`PromptPay Guard` 60 automated test suites, `Terms Acceptance Validation`, `Session Replay & Account Switching`).
- Provides Playwright E2E and API negative testing TypeScript code examples.
- Includes QA-specific inquiry CTA.

### 4.5 Angular Bug Fixing (`/angular/`)
- Lists 10 Angular services (debugging, TypeScript errors, RxJS observables/subscriptions, NgRx state, REST API integration, Reactive Forms validation, component/UI issues, HTTP race conditions, performance debugging, unit testing & Playwright support).
- Displays technical stack (`Angular`, `TypeScript`, `JavaScript ES6+`, `RxJS`, `NgRx`, `HTML`, `CSS`, `REST APIs`, `Git`, `Playwright`).
- Includes 2 case studies clearly labeled **Independent Technical Demonstration**, each with Problem, Reproduction Steps, Root Cause, Solution, Code Example, Unit Test Specification, and Expected Result:
  1. `angular/rxjs-race-condition.md` & `.html`
  2. `angular/reactive-forms-validation.md` & `.html`
- Includes Angular CTA: **"Discuss an Angular Issue"**.

### 4.6 Projects (`/projects/`), About (`/about/`), & Contact (`/contact/`)
- **Projects:** Unified index grouped into **Security** (`PromptPay Guard`, `ClauseGuard AI`, `Web & API Security Assessment Portfolio`), **QA Automation**, and **Angular Development**.
- **About:** Factual profile organized across Application Security, QA Automation, and Angular & Frontend Development.
- **Contact:** Three separate inquiry categories (`Security Assessment`, `QA Automation`, `Angular Bug Fixing`) plus direct email (`copyEmail()`), LinkedIn, and GitHub.

### 4.7 Flagship Projects Included
1. **PromptPay Guard** (PayPal AI Agent Hackathon 2026) — Two-Tier Zero-Trust Security Firewall for Autonomous AI Payments (YouTube, Devpost, GitHub).
2. **ClauseGuard AI — Dark-Pattern & Subscription Assassin** (Homingo Hack Days 2026) — Autonomous consumer-protection and security auditing agent (`n8n Cloud`, `Olostep API`, `Google Gemini 2.5 Flash`, `HTML5`, `Tailwind CSS`, `Vanilla JS`, `Prompt-Injection Defense`; Live Demo, GitHub Repo, Video Demo).

---

## 5. Non-Functional & Deployment Requirements

- **Zero Feature Loss & No Fabrication:** All existing security findings, case studies, reports, and contact details preserved; no fabricated clients, testimonials, pricing, or unexecuted test claims.
- **No Backend / Database:** Pure static HTML/CSS/JS compatible with GitHub Pages.
- **Jekyll & GitHub Pages Compatibility:**
  - All HTML pages use `---\nlayout: null\n---` frontmatter.
  - `_config.yml` includes `cases`, `angular`, `assets`, `security`, `qa`, `projects`, `about`, `contact`, `favicon.ico`, and `.nojekyll`.
  - `.github/workflows/jekyll-gh-pages.yml` preserved unchanged.
- **Asset & SEO Hygiene:** Valid `favicon.ico` at root (HTTP 200), page-specific `<title>`, `<meta name="description">`, canonical URLs, `target="_blank" rel="noopener noreferrer"` on external links, and visible `:focus-visible` states.
- **Responsive Design:** Zero horizontal overflow across Desktop (`1280×800`), Tablet (`768×1024`), and Mobile (`390×844`).

---

## 6. Verification & Acceptance Criteria

- All 9 HTML pages (`/` + 6 subpages + 2 standalone Angular case studies) load with HTTP `200`, `0` console errors, `0` page errors, and `0` horizontal overflow on desktop and mobile.
- `/favicon.ico` returns HTTP `200`.
- Security dashboard filters (`All`, `Critical`, `Search`) and modal (`openCaseModal` / `closeCaseModal`) operate accurately across all 10 findings.
- All relative links, PDF links, and external project links (`PromptPay Guard`, `ClauseGuard AI`) resolve properly.
