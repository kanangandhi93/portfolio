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

export type ProjectVisual = 'signoff' | 'limits' | 'clauses' | 'gates' | 'tag' | 'race' | 'forecast';

export interface Project {
  id: string;
  title: string;
  context: string;
  description: string;
  /** Three short specifics, shown beside the hackathon builds. */
  facts?: string[];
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
    summary: 'Four hackathon builds on one theme: software that acts for you should have to prove it’s allowed to.',
    points: [
      'SentinelMCP guards the code review',
      'VeriChain Agent guards the browser',
      'ClauseGuard AI guards the subscription',
      'PromptPay Guard guards the payment',
    ],
    links: [
      { label: 'See the four builds', href: '#work' },
      { label: 'All code on GitHub', href: 'https://github.com/kanangandhi93', external: true },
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

/** The four hackathon builds. They lead the projects section. */
export const HACKATHON_BUILDS: Project[] = [
  {
    id: 'sentinelmcp',
    title: 'SentinelMCP',
    context: 'Codegeist 2026, Atlassian',
    description:
      'An MCP server that gives your AI coding tool the security context it’s missing. It reads the Jira ticket, spots where one customer could reach another’s data, and writes the test that proves they can’t.',
    facts: [
      'Works from Cursor, Claude Desktop and Antigravity',
      'Generates Jest or Pytest tests that expect a 403',
      'Runs on Atlassian Forge, with sign-offs hashed in SHA-256',
    ],
    visual: 'signoff',
    visualLabel: 'A Jira ticket is flagged for a data access risk, a test is written that expects a 403 response, and the ticket is stamped as verified.',
    ground: '#9ed3ff',
    links: [
      { label: 'Watch the demo', href: 'https://www.youtube.com/watch?v=X1t-GPEkQaM', external: true },
      { label: 'Devpost', href: 'https://devpost.com/software/sentinelmcp-z2weyo', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/SentinelMCP', external: true },
    ],
  },
  {
    id: 'verichain-agent',
    title: 'VeriChain Agent',
    context: 'Open Agentic Web Challenge, Cognizant',
    description:
      'A seatbelt for AI agents in the browser. You sign the limits first: which sites, which actions, how much money. Every helper agent can only be given less, so a hijacked one still can’t overspend.',
    facts: [
      'Limits signed with ECDSA P-256, checked in under 15 ms',
      'One click stops every running agent',
      'Receipts can be verified offline, with no server',
    ],
    visual: 'limits',
    visualLabel: 'Spending limits drawn to scale. You sign for 500 dollars, the orchestrator gets 400 and the helper gets 250. A hidden instruction asking for 1,200 dollars is blocked.',
    ground: '#ffb8dc',
    links: [
      { label: 'Open the live demo', href: 'https://kanangandhi93.github.io/verichain-agent/', external: true },
      { label: 'Watch the demo', href: 'https://youtu.be/6OAwMOxQUIY', external: true },
      { label: 'Devpost', href: 'https://devpost.com/software/verichain-agent', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/verichain-agent', external: true },
    ],
  },
  {
    id: 'clauseguard-ai',
    title: 'ClauseGuard AI',
    context: 'Homingo Hack Days 2026',
    description:
      'Paste a link before you subscribe. It finds the legal pages you were never going to read, quotes the renewal and cancellation traps word for word, and drafts the email that gets you out.',
    facts: [
      'Checks up to four pages from a single link',
      'Scores the risk from 0 to 100',
      'Keeps scraped text fenced off from its own instructions',
    ],
    visual: 'clauses',
    visualLabel: 'Four policy pages are scanned and the risky clauses in each are highlighted.',
    ground: '#ffd566',
    links: [
      { label: 'Open the live demo', href: 'https://kanangandhi93.github.io/clauseguard-ai/', external: true },
      { label: 'Watch the demo', href: 'https://youtu.be/8vtmiZuTv-A', external: true },
      { label: 'Read the write-up', href: 'https://dev.to/kanan_gandhi_9fc2fd434713/building-clauseguard-ai-a-zero-local-footprint-dark-pattern-subscription-auditor-with-n8n-28mk', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/clauseguard-ai', external: true },
    ],
  },
  {
    id: 'promptpay-guard',
    title: 'PromptPay Guard',
    context: 'PayPal AI Hackathon 2026',
    description:
      'A firewall between AI agents and PayPal. Fast rules stop about 38% of malicious payloads before any AI is involved. Gemini 1.5 then checks whether each remaining payment matches what the user asked for.',
    facts: [
      'Low risk pays, medium waits for a person, high is dropped',
      'If the AI check goes down, payments stop rather than slip through',
      '60 automated test suites',
    ],
    visual: 'gates',
    visualLabel: 'One hundred malicious payloads arrive. Thirty-eight are stopped by the first gate and the rest move on to the second.',
    ground: '#a5e3bd',
    links: [
      { label: 'Watch the demo', href: 'https://youtu.be/2_1kc6dqQbE', external: true },
      { label: 'Devpost', href: 'https://devpost.com/software/promptpay-guard', external: true },
      { label: 'GitHub', href: 'https://github.com/kanangandhi93/promptpay-guard', external: true },
    ],
  },
];

export const OTHER_WORK: Project[] = [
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
    ground: '#c3c6ff',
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
    ground: '#ffb8dc',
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
