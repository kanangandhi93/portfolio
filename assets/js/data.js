window.PORTFOLIO_DATA = {
  SITE: {
    name: "Kanan Gandhi",
    availability: "Open for VAPT & Angular Audits",
    tagline: "Security testing, QA automation and Angular bug fixing",
    email: "kanangandhi62@gmail.com",
    github: "https://github.com/kanangandhi93",
    linkedin: "https://www.linkedin.com/in/kanan-gandhi-159449a2/"
  },

  PAGES: [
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
    <a class="btn" href="{{PREFIX}}#work">Back to the fourth floor</a>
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
    <a class="btn" href="{{PREFIX}}#work">Back to the fourth floor</a>
  </div>
</section>`
    }
  ]
};
