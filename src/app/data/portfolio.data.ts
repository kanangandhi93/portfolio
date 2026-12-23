export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
  primary?: boolean;
  download?: string;
}

export interface ZoneCard {
  index: string;
  hudLabel: string;
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: string;
  accentName: 'emerald' | 'cyan' | 'blue' | 'amber' | 'sunrise';
  highlights: string[];
  links: LinkItem[];
}

export interface VaultDoor {
  code: string;
  title: string;
  subtitle: string;
  accent: string;
  capabilities: string[];
  ctaLabel: string;
  ctaHref: string;
  external?: boolean;
}

export interface BentoProject {
  id: string;
  badge: string;
  title: string;
  description: string;
  accent: string;
  span: 'wide' | 'tall' | 'normal';
  tags: string[];
  links: LinkItem[];
}

export const SITE_CONTACT = {
  name: 'Kanan Gandhi',
  role: 'Team Lead • AppSec Researcher • AI/MCP Builder',
  headline: 'Secure Code. Scalable Systems.',
  availability: 'Open for VAPT, AI/MCP & Angular Audits',
  email: 'kanangandhi62@gmail.com',
  github: 'https://github.com/kanangandhi93',
  linkedin: 'https://www.linkedin.com/in/kanan-gandhi-159449a2/',
  hackerone: 'https://hackerone.com/kanangandhi93',
  siteUrl: 'https://kanangandhi93.github.io/portfolio/',
  pdfReport: 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf',
};

export const ZONES: ZoneCard[] = [
  {
    index: '01',
    hudLabel: 'Vault',
    id: 'zone-vault',
    eyebrow: 'ZONE 01 // EMERALD NEON',
    title: 'Security & VAPT Vault',
    subtitle: 'Offensive Web & API penetration testing, CVE discovery, and automated threat monitoring.',
    accent: '#10b981',
    accentName: 'emerald',
    highlights: [
      'Web & API Penetration Testing / VAPT (10+ sanitized advisories, up to CVSS 9.3)',
      'GHSA-jr3p-8j9x-v449 in angular/angular-cli',
      'HackerOne researcher (@kanangandhi93)',
      'SecretHunter AI & automated cve_watcher.py pipeline',
    ],
    links: [
      { label: 'Audit Dashboard', href: 'security/index.html', primary: true },
      { label: 'HackerOne', href: 'https://hackerone.com/kanangandhi93', external: true },
      {
        label: 'PDF Report',
        href: 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf',
        download: 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf',
      },
    ],
  },
  {
    index: '02',
    hudLabel: 'AI Core',
    id: 'zone-ai-core',
    eyebrow: 'ZONE 02 // CYAN NEON',
    title: 'Agentic AI & MCP Neural Core',
    subtitle: 'Zero-trust autonomous agents, cryptographic tool verification, and Model Context Protocol servers.',
    accent: '#00f0ff',
    accentName: 'cyan',
    highlights: [
      'VeriChain Agent — ECDSA P-256 signed tool execution',
      'SentinelMCP — Codegeist 2026 security-first MCP server',
      'ClauseGuard AI — Homingo Hack Days 2026 dark-pattern auditor',
      'PromptPay Guard — PayPal AI Agent Hackathon 2026 payment firewall',
    ],
    links: [
      { label: 'PromptPay Guard', href: 'https://github.com/kanangandhi93/promptpay-guard', external: true, primary: true },
      { label: 'ClauseGuard Live', href: 'https://kanangandhi93.github.io/clauseguard-ai/', external: true },
    ],
  },
  {
    index: '03',
    hudLabel: 'Bridge',
    id: 'zone-bridge',
    eyebrow: 'ZONE 03 // ELECTRIC BLUE',
    title: 'Full-Stack & DevOps Bridge',
    subtitle: 'Resilient frontend architecture, API engineering, CI/CD pipelines, and shift-left QA discipline.',
    accent: '#3b82f6',
    accentName: 'blue',
    highlights: [
      'Angular, .NET, PostgreSQL & Azure DevOps delivery',
      'Interactive RxJS race-condition & Reactive Forms sandboxes',
      'Manual QA/QC & Playwright automated regression suites',
    ],
    links: [
      { label: 'RxJS Demo', href: 'angular/demos/rxjs-race-condition.html', primary: true },
      { label: 'Forms Demo', href: 'angular/demos/reactive-forms-validation.html' },
      { label: 'QA Services', href: 'qa/index.html' },
    ],
  },
  {
    index: '04',
    hudLabel: 'Quant',
    id: 'zone-quant',
    eyebrow: 'ZONE 04 // AMBER GOLD',
    title: 'FinTech & Quant Deck',
    subtitle: 'Automated daily ML forecasting pipelines engineered for low-cost serverless execution.',
    accent: '#f59e0b',
    accentName: 'amber',
    highlights: [
      'Daily AI/ML Stock Price Forecaster',
      'Serverless orchestration with Cloudflare Workers & GitHub Actions',
      'High-speed feature engineering using LightGBM & Polars',
    ],
    links: [
      { label: 'Explore GitHub', href: 'https://github.com/kanangandhi93', external: true, primary: true },
    ],
  },
  {
    index: '05',
    hudLabel: 'Finale',
    id: 'zone-finale',
    eyebrow: 'FINALE // SUNRISE HORIZON',
    title: 'Ready to build & secure your next system.',
    subtitle: 'Available globally for VAPT engagements, AI/MCP architecture, QA automation, and Angular/.NET consulting.',
    accent: '#00f0ff',
    accentName: 'sunrise',
    highlights: [
      '10+ verified security advisories across API, Cloud, PKI & Auth',
      'End-to-end engineering: Build → Break → Verify',
      'Direct contact: kanangandhi62@gmail.com',
    ],
    links: [
      { label: 'Start a Conversation', href: 'mailto:kanangandhi62@gmail.com?subject=Portfolio%20Inquiry', primary: true },
      { label: 'View Vault Doors', href: '#vault-doors' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kanan-gandhi-159449a2/', external: true },
    ],
  },
];

export const VAULT_DOORS: VaultDoor[] = [
  {
    code: 'DOOR 01',
    title: 'VAPT & Security Audit',
    subtitle: 'Offensive Web, API & Cloud penetration testing with CVSS-rated remediation reports.',
    accent: '#10b981',
    capabilities: [
      'OWASP Top 10 & API Security (BOLA/IDOR)',
      'OAuth2, JWT & Session Integrity Audits',
      'Cloud Storage, CORS & WAF Bypass Reviews',
      'Automated SecretHunter & CVE Triage',
    ],
    ctaLabel: 'Open Security Lab',
    ctaHref: 'security/index.html',
  },
  {
    code: 'DOOR 02',
    title: 'QA & Test Automation',
    subtitle: 'Deterministic E2E suites, regression shields, and negative business-logic verification.',
    accent: '#38bdf8',
    capabilities: [
      'Playwright & TypeScript E2E Suites',
      'Negative API & Schema Contract Testing',
      'Manual Exploratory QA/QC Workflows',
      'CI/CD Quality Gates & Flake Elimination',
    ],
    ctaLabel: 'Inspect QA Evidence',
    ctaHref: 'qa/index.html',
  },
  {
    code: 'DOOR 03',
    title: 'Angular / .NET / DevOps',
    subtitle: 'Production debugging, scalable architecture, and automated delivery pipelines.',
    accent: '#3b82f6',
    capabilities: [
      'Angular, TypeScript, RxJS & NgRx Fixes',
      '.NET Web APIs & PostgreSQL Tuning',
      'Azure DevOps CI/CD Pipelines',
      'Reactive Forms & Performance Audits',
    ],
    ctaLabel: 'Launch Angular Demos',
    ctaHref: 'angular/index.html',
  },
  {
    code: 'DOOR 04',
    title: 'AI & MCP Agents',
    subtitle: 'Guardrailed autonomous agents, cryptographic tool signing, and MCP integrations.',
    accent: '#00f0ff',
    capabilities: [
      'Zero-Trust MCP Server Architecture',
      'Prompt-Injection Defenses & SSE HITL',
      'ECDSA P-256 Action Verification',
      'LightGBM / Polars Serverless Pipelines',
    ],
    ctaLabel: 'View AI Builds',
    ctaHref: 'https://github.com/kanangandhi93',
    external: true,
  },
];

export const BENTO_PROJECTS: BentoProject[] = [
  {
    id: 'promptpay-guard',
    badge: 'PayPal AI Agent Hackathon 2026',
    title: 'PromptPay Guard',
    description:
      'Two-Tier Zero-Trust Security Firewall for autonomous AI payments. Blocks ~38% of malicious payloads via <0.5ms heuristics, backed by Gemini 1.5 semantic reconciliation, 3-zone SSE triaging, and 60 automated test suites.',
    accent: '#00f0ff',
    span: 'wide',
    tags: ['AI Security', 'SSE', 'Gemini 1.5', '60 Test Suites'],
    links: [
      { label: 'Video Demo', href: 'https://youtu.be/2_1kc6dqQbE', external: true, primary: true },
      { label: 'Devpost', href: 'https://devpost.com/software/promptpay-guard', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/promptpay-guard', external: true },
    ],
  },
  {
    id: 'clauseguard-ai',
    badge: 'Homingo Hack Days 2026',
    title: 'ClauseGuard AI',
    description:
      'Dark-Pattern & Subscription Assassin. Autonomous auditing agent that crawls hidden /terms, /refund, and /cancellation pages via Olostep, scores risk 0–100 with Gemini 2.5 Flash (XML-fenced prompt-injection defense), and drafts one-click cancellation emails.',
    accent: '#10b981',
    span: 'wide',
    tags: ['n8n Cloud', 'Olostep API', 'Gemini 2.5 Flash', 'Prompt Defense'],
    links: [
      { label: 'Live Demo', href: 'https://kanangandhi93.github.io/clauseguard-ai/', external: true, primary: true },
      { label: 'GitHub Repo', href: 'https://github.com/kanangandhi93/clauseguard-ai', external: true },
      { label: 'Video Demo', href: 'https://youtu.be/8vtmiZuTv-A', external: true },
    ],
  },
  {
    id: 'vapt-portfolio',
    badge: 'Critical • CVSS 9.3 / 9.1 / 8.5',
    title: 'Web & API Security Assessment Portfolio',
    description:
      '10 sanitized, reproducible vulnerability advisories across PKI Trust Chain exposure (CVSS 9.3), Cloud Storage IDOR + CORS (CVSS 9.1), BOLA (CVSS 8.5), OAuth2 secrets, GraphQL open registration, WAF bypass, and Session Integrity.',
    accent: '#f43f5e',
    span: 'normal',
    tags: ['VAPT', 'OWASP API', 'Burp Suite', 'PDF Report'],
    links: [
      { label: 'Audit Dashboard', href: 'security/index.html', primary: true },
      {
        label: 'Download PDF',
        href: 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf',
        download: 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf',
      },
    ],
  },
  {
    id: 'ghsa-advisory',
    badge: 'Open-Source Disclosure',
    title: 'GHSA-jr3p-8j9x-v449 • angular/angular-cli',
    description:
      'Security research & coordinated disclosure in angular/angular-cli alongside HackerOne vulnerability hunting (@kanangandhi93), SecretHunter AI, and automated cve_watcher.py intelligence.',
    accent: '#10b981',
    span: 'normal',
    tags: ['GHSA', 'HackerOne', 'SecretHunter AI', 'cve_watcher.py'],
    links: [
      { label: 'HackerOne', href: 'https://hackerone.com/kanangandhi93', external: true, primary: true },
      { label: 'PKI Advisory', href: 'cases/pki-infrastructure-exposure.html' },
      { label: 'BOLA Case', href: 'cases/broken-access-control.html' },
    ],
  },
  {
    id: 'verichain-sentinel',
    badge: 'Agentic AI & MCP',
    title: 'VeriChain Agent & SentinelMCP',
    description:
      'Cryptographically signed agentic workflows using ECDSA P-256 verification (VeriChain Agent) and security-hardened Model Context Protocol tooling built for Codegeist 2026 (SentinelMCP).',
    accent: '#00f0ff',
    span: 'normal',
    tags: ['MCP', 'ECDSA P-256', 'Codegeist 2026', 'Zero-Trust'],
    links: [
      { label: 'GitHub Profile', href: 'https://github.com/kanangandhi93', external: true, primary: true },
    ],
  },
  {
    id: 'angular-demos',
    badge: 'Angular • Interactive Sandboxes',
    title: 'RxJS Race Condition & Reactive Forms',
    description:
      'Live technical sandboxes comparing switchMap cancellation vs mergeMap race conditions, plus cross-field FormGroup validation and regression-safe negative QA cases.',
    accent: '#3b82f6',
    span: 'normal',
    tags: ['Angular', 'RxJS', 'Reactive Forms', 'Playwright'],
    links: [
      { label: 'RxJS Simulator', href: 'angular/demos/rxjs-race-condition.html', primary: true },
      { label: 'Forms Sandbox', href: 'angular/demos/reactive-forms-validation.html' },
    ],
  },
  {
    id: 'quant-forecaster',
    badge: 'FinTech & Quant ML',
    title: 'Daily AI/ML Stock Price Forecaster',
    description:
      'Automated serverless forecasting pipeline powered by Cloudflare Workers, GitHub Actions, LightGBM, and Polars for fast daily feature engineering and inference.',
    accent: '#f59e0b',
    span: 'normal',
    tags: ['LightGBM', 'Polars', 'Cloudflare Workers', 'GitHub Actions'],
    links: [
      { label: 'GitHub', href: 'https://github.com/kanangandhi93', external: true, primary: true },
    ],
  },
  {
    id: 'top-cases',
    badge: 'Deep-Dive Advisories',
    title: 'Featured Security Case Studies',
    description:
      'Direct links to key sanitized vulnerability writeups covering cloud exfiltration, OAuth2 client secrets, session hijacking, and WAF bypass techniques.',
    accent: '#f43f5e',
    span: 'normal',
    tags: ['IDOR + CORS', 'OAuth2', 'Session Replay', 'WAF Bypass'],
    links: [
      { label: 'Cloud IDOR', href: 'cases/cloud-storage-exfiltration.html' },
      { label: 'OAuth2 Secrets', href: 'cases/oauth-secrets.html' },
      { label: 'Session Replay', href: 'cases/session-integrity.html' },
      { label: 'WAF Bypass', href: 'cases/waf-bypass-origin-disclosure.html' },
    ],
  },
];
