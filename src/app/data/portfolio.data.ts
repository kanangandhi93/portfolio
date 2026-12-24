export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
  download?: string;
}

/** One pin in the lock: a discipline, told while the key passes underneath it. */
export interface PinStep {
  id: string;
  title: string;
  summary: string;
  points: string[];
  links: LinkItem[];
  ground: string;
}

export type ProjectVisual = 'gates' | 'clauses' | 'chain' | 'tag' | 'race' | 'forecast';

export interface Project {
  id: string;
  title: string;
  context: string;
  description: string;
  visual: ProjectVisual;
  visualLabel: string;
  ground: string;
  links: LinkItem[];
}

export interface Finding {
  slug: string;
  /** Short name, used under the key where space is tight. */
  short: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  /** null when the advisory is a CWE-only compliance finding with no CVSS score. */
  score: number | null;
  summary: string;
}

const REPORT = 'Kanan_Gandhi_Security_Assessment_Report_2026.pdf';

export const SITE_CONTACT = {
  name: 'Kanan Gandhi',
  email: 'kanangandhi62@gmail.com',
  github: 'https://github.com/kanangandhi93',
  linkedin: 'https://www.linkedin.com/in/kanan-gandhi-159449a2/',
  hackerone: 'https://hackerone.com/kanangandhi93',
  pdfReport: REPORT,
};

export const GROUNDS = {
  hero: '#c3c6ff',
  turn: '#eceaff',
} as const;

export const PIN_STEPS: PinStep[] = [
  {
    id: 'security-testing',
    title: 'Security testing',
    summary: 'Penetration tests for web apps, APIs and cloud storage, with CVSS-rated reports and fixes you can act on.',
    points: [
      '10 sanitized advisories published, up to CVSS 9.3',
      'GHSA-jr3p-8j9x-v449 in angular/angular-cli',
      'HackerOne researcher, @kanangandhi93',
      'SecretHunter AI and an automated CVE watcher',
    ],
    links: [
      { label: 'Browse the findings', href: 'security/index.html' },
      { label: 'Download the report', href: REPORT, download: REPORT },
    ],
    ground: '#ff9a85',
  },
  {
    id: 'ai-agents',
    title: 'AI agents',
    summary: 'Agents and MCP servers that have to prove an action is allowed before they take it.',
    points: [
      'Zero-trust MCP server architecture',
      'Tool calls signed and verified with ECDSA P-256',
      'Prompt-injection defences with a human in the loop',
    ],
    links: [
      { label: 'PromptPay Guard on GitHub', href: 'https://github.com/kanangandhi93/promptpay-guard', external: true },
      { label: 'Try ClauseGuard', href: 'https://kanangandhi93.github.io/clauseguard-ai/', external: true },
    ],
    ground: '#9ed3ff',
  },
  {
    id: 'angular-dotnet',
    title: 'Angular and .NET',
    summary: 'Production debugging, front-end architecture and delivery pipelines that keep releases boring.',
    points: [
      'Angular, TypeScript, RxJS and NgRx fixes',
      '.NET Web APIs and PostgreSQL tuning',
      'Azure DevOps build and release pipelines',
      'Reactive Forms and performance audits',
    ],
    links: [
      { label: 'See Angular services', href: 'angular/index.html' },
      { label: 'Play with the RxJS demo', href: 'angular/demos/rxjs-race-condition.html' },
    ],
    ground: '#ffb8dc',
  },
  {
    id: 'test-automation',
    title: 'Test automation',
    summary: 'Playwright suites that pass for the right reasons, plus the negative tests most teams skip.',
    points: [
      'End-to-end suites in Playwright and TypeScript',
      'Negative API and schema contract testing',
      'Manual exploratory QA',
      'CI quality gates and flaky-test clean-up',
    ],
    links: [{ label: 'See QA services', href: 'qa/index.html' }],
    ground: '#a5e3bd',
  },
  {
    id: 'forecasting',
    title: 'Forecasting',
    summary: 'A machine-learning pipeline that forecasts stock prices every day and costs very little to run.',
    points: [
      'Feature engineering in Polars, models in LightGBM',
      'Scheduled with Cloudflare Workers and GitHub Actions',
    ],
    links: [{ label: 'See the code on GitHub', href: 'https://github.com/kanangandhi93', external: true }],
    ground: '#ffd566',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'promptpay-guard',
    title: 'PromptPay Guard',
    context: 'PayPal AI Agent Hackathon 2026',
    description:
      'A firewall for payments made by AI agents. Fast rules stop about 38% of malicious payloads, Gemini 1.5 checks what the rest really mean, and anything unclear waits for a person. Backed by 60 automated test suites.',
    visual: 'gates',
    visualLabel: 'One hundred malicious payloads arrive. Thirty-eight are stopped by the first gate and the rest move on to the second.',
    ground: '#9ed3ff',
    links: [
      { label: 'Watch the demo', href: 'https://youtu.be/2_1kc6dqQbE', external: true },
      { label: 'Devpost', href: 'https://devpost.com/software/promptpay-guard', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/promptpay-guard', external: true },
    ],
  },
  {
    id: 'clauseguard-ai',
    title: 'ClauseGuard AI',
    context: 'Homingo Hack Days 2026',
    description:
      'Finds the terms, refund and cancellation pages a subscription would rather you missed, scores the risk from 0 to 100 with Gemini 2.5 Flash, and drafts the cancellation email for you.',
    visual: 'clauses',
    visualLabel: 'Three policy pages are scanned and the risky clauses in each are highlighted.',
    ground: '#ffd566',
    links: [
      { label: 'Open the live demo', href: 'https://kanangandhi93.github.io/clauseguard-ai/', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/clauseguard-ai', external: true },
      { label: 'Watch the demo', href: 'https://youtu.be/8vtmiZuTv-A', external: true },
    ],
  },
  {
    id: 'verichain-sentinel',
    title: 'VeriChain and SentinelMCP',
    context: 'SentinelMCP was built for Codegeist 2026',
    description:
      'VeriChain Agent signs every tool call with ECDSA P-256, so nothing runs unless the signature checks out. SentinelMCP applies the same suspicion to a Model Context Protocol server.',
    visual: 'chain',
    visualLabel: 'Four links join into a chain: ask, sign, verify, run.',
    ground: '#ffb8dc',
    links: [{ label: 'GitHub profile', href: 'https://github.com/kanangandhi93', external: true }],
  },
  {
    id: 'ghsa-advisory',
    title: 'Angular CLI advisory',
    context: 'Open-source disclosure',
    description:
      'Security research and coordinated disclosure in angular/angular-cli, alongside bug hunting on HackerOne and an automated pipeline that watches for new CVEs.',
    visual: 'tag',
    visualLabel: 'A key tag stamped GHSA-jr3p-8j9x-v449.',
    ground: '#ff9a85',
    links: [{ label: 'HackerOne profile', href: 'https://hackerone.com/kanangandhi93', external: true }],
  },
  {
    id: 'angular-demos',
    title: 'Two Angular sandboxes',
    context: 'Interactive demos, no sign-up',
    description:
      'Type fast and watch switchMap cancel a stale request that mergeMap would have let through. Then try to get past a Reactive Forms validator that checks fields against each other.',
    visual: 'race',
    visualLabel: 'A slow first request is cancelled as soon as a second one starts, so only the newest answer is shown.',
    ground: '#a5e3bd',
    links: [
      { label: 'RxJS race demo', href: 'angular/demos/rxjs-race-condition.html' },
      { label: 'Forms demo', href: 'angular/demos/reactive-forms-validation.html' },
    ],
  },
  {
    id: 'quant-forecaster',
    title: 'Daily price forecaster',
    context: 'Machine learning on a tiny budget',
    description:
      'A serverless pipeline that wakes up once a day, builds its features in Polars, forecasts with LightGBM and goes back to sleep.',
    visual: 'forecast',
    visualLabel: 'An illustrative price line that continues into a dashed forecast. Not real market data.',
    ground: '#c3c6ff',
    links: [{ label: 'GitHub profile', href: 'https://github.com/kanangandhi93', external: true }],
  },
];

/** Ordered by severity, which is also the order the cuts run along the key. */
export const FINDINGS: Finding[] = [
  {
    slug: 'pki-infrastructure-exposure', short: 'PKI trust chain', severity: 'Critical', score: 9.3,
    title: 'Public exposure of an internal PKI trust chain',
    summary: 'A public key endpoint leaked internal certificate authority addresses. The root CA, sub CA and revocation list could all be downloaded by anyone.',
  },
  {
    slug: 'cloud-storage-exfiltration', short: 'File storage API', severity: 'Critical', score: 9.1,
    title: 'Complete data exposure in a file storage API',
    summary: 'Files were served without a login and to any origin, so identity documents could be pulled from another website with no interaction at all.',
  },
  {
    slug: 'broken-access-control', short: 'Supplier insights', severity: 'High', score: 8.5,
    title: 'Broken access control in a supplier insights API',
    summary: 'The server trusted a Supplier-Id header sent by the client, so any supplier could read a competitor’s sales figures.',
  },
  {
    slug: 'oauth-secrets', short: 'OAuth secret leak', severity: 'High', score: 8.2,
    title: 'OAuth2 client credentials hardcoded in a web app',
    summary: 'The compiled React bundle shipped a production client secret along with the addresses of the single sign-on gateway.',
  },
  {
    slug: 'session-integrity', short: 'Session replay', severity: 'High', score: 8.0,
    title: 'Session replay and account switching',
    summary: 'Swapping one cookie made the server switch the browser to another person’s account.',
  },
  {
    slug: 'graphql-open-registration', short: 'Open GraphQL sign-up', severity: 'High', score: 7.5,
    title: 'Open GraphQL registration on a production CMS',
    summary: 'A public mutation created confirmed accounts and handed back valid production tokens.',
  },
  {
    slug: 'waf-bypass-origin-disclosure', short: 'WAF bypass', severity: 'High', score: 7.5,
    title: 'Firewall bypass through a leaked origin address',
    summary: 'CDN headers gave away the backend IP, which meant the web application firewall could simply be walked around.',
  },
  {
    slug: 'plaintext-login-siteminder-exposure', short: 'Cleartext login', severity: 'Medium', score: 6.5,
    title: 'Login credentials sent in clear text',
    summary: 'A secure login page posted its form to a hardcoded http:// address, so credentials crossed the network unencrypted.',
  },
  {
    slug: 'outdated-framework-known-cves', short: 'Retired framework', severity: 'Low', score: 5.3,
    title: 'Retired Apache Cocoon framework with known CVEs',
    summary: 'Facility portals still ran a framework long past end of life, with uneven firewall rules across the cluster.',
  },
  {
    slug: 'terms-acceptance-validation', short: 'Terms not enforced', severity: 'Low', score: null,
    title: 'Terms acceptance never checked on the server',
    summary: 'Sending “false” for terms acceptance still created the account and issued a token, leaving no proof of consent.',
  },
];
