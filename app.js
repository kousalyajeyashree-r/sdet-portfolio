(() => {
  const html = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const skimBtn = document.getElementById('skim-toggle');
  const skimSection = document.querySelector('.skim-summary');

  // 1. THEME TOGGLE
  const savedTheme = localStorage.getItem('jk-portfolio-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    html.setAttribute('data-theme', savedTheme);
  }
  function syncThemeLabel() {
    const current = html.getAttribute('data-theme') || 'light';
    themeBtn.textContent = current === 'dark' ? 'Dark theme' : 'Light theme';
  }
  syncThemeLabel();

  themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('jk-portfolio-theme', next);
    syncThemeLabel();
  });

  // 2. SKIM MODE (30s)
  function toggleSkim(force) {
    const enabled = typeof force === 'boolean' ? force : !document.body.classList.contains('skim');
    document.body.classList.toggle('skim', enabled);
    skimBtn.setAttribute('aria-pressed', String(enabled));
    skimBtn.textContent = enabled ? 'Full portfolio' : 'Skim mode (30s)';
    if (skimSection) skimSection.hidden = !enabled;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  skimBtn.addEventListener('click', () => toggleSkim());

  // 3. ROLE FIT HIGHLIGHTING
  const fitButtons = Array.from(document.querySelectorAll('[data-fit]'));
  const taggedItems = Array.from(document.querySelectorAll('[data-tags]'));
  const fitStatus = document.getElementById('fit-status');
  let activeFit = null;

  const fitLabels = {
    playwright: 'Playwright + TypeScript',
    ai: 'AI-assisted QA & MCP',
    backend: 'API, Contracts & Perf',
  };

  fitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const fit = btn.getAttribute('data-fit');
      activeFit = activeFit === fit ? null : fit;

      fitButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-fit') === activeFit)));

      if (!activeFit) {
        taggedItems.forEach((el) => el.classList.remove('fit-match', 'fit-dim'));
        fitStatus.textContent = '';
        return;
      }

      let matchCount = 0;
      taggedItems.forEach((el) => {
        const tags = (el.getAttribute('data-tags') || '').split(/\s+/);
        if (tags.includes(activeFit)) {
          el.classList.add('fit-match');
          el.classList.remove('fit-dim');
          matchCount += 1;
        } else {
          el.classList.remove('fit-match');
          el.classList.add('fit-dim');
        }
      });
      fitStatus.textContent = `Prioritized for ${fitLabels[activeFit]} (${matchCount} matching highlights).`;
    });
  });

  // 4. INTERACTIVE RELEASE QUALITY GATE REPORT
  const REPORT_SCENARIOS = {
    ready: {
      summary: '4 of 4 release checks passed. Gate verdict: PASS.',
      segments: ['pass', 'pass', 'pass', 'pass'],
      rows: [
        { title: 'UI E2E & Fixtures (Search → Checkout)', desc: 'All 200+ Playwright scenarios green across Chromium & WebKit shards.', status: 'Pass', type: 'pass' },
        { title: 'API & Zod Contract Schemas', desc: 'Order & Catalog DTOs strictly match OpenAPI / Pact contracts.', status: 'Pass', type: 'pass' },
        { title: 'Latency & Load SLA (JMeter)', desc: 'p95 latency 182ms (< 300ms budget) at 2,050 TPS sustained.', status: 'Pass', type: 'pass' },
        { title: 'AI Risk & Flake Budget', desc: '0 blocking regressions, 0.4% flake rate, risk score 6/100.', status: 'Pass', type: 'pass' },
      ],
    },
    contract: {
      summary: '2 of 4 checks failed. Gate verdict: HOLD (Contract break detected).',
      segments: ['pass', 'warn', 'pass', 'warn'],
      rows: [
        { title: 'UI E2E & Fixtures (Search → Checkout)', desc: 'Core storefront flows pass against mocked contract stubs.', status: 'Pass', type: 'pass' },
        { title: 'API & Zod Contract Schemas', desc: 'ZodError: field "items" renamed to "products_v2" on GET /api/products.', status: 'Hold', type: 'warn' },
        { title: 'Latency & Load SLA (JMeter)', desc: 'Throughput within SLA baseline (1,980 TPS, p95 210ms).', status: 'Pass', type: 'pass' },
        { title: 'AI Risk & Flake Budget', desc: 'MCP Triage classified API_CONTRACT_BREAK (94% confidence, risk 65/100).', status: 'Hold', type: 'warn' },
      ],
    },
    flake: {
      summary: '2 of 4 checks need review. Gate verdict: REVIEW.',
      segments: ['warn', 'pass', 'warn', 'pass'],
      rows: [
        { title: 'UI E2E & Fixtures (Search → Checkout)', desc: 'Cart add button timed out once due to transient 503 catalog response.', status: 'Review', type: 'warn' },
        { title: 'API & Zod Contract Schemas', desc: 'All REST Assured & Zod response schemas validated cleanly.', status: 'Pass', type: 'pass' },
        { title: 'Latency & Load SLA (JMeter)', desc: 'Upstream catalog spike pushed p95 to 345ms during burst window.', status: 'Review', type: 'warn' },
        { title: 'AI Risk & Flake Budget', desc: 'AI flagged NETWORK_TIMEOUT_FLAKE (72% flake probability) — isolate with WireMock.', status: 'Pass', type: 'pass' },
      ],
    },
  };

  const reportSelect = document.getElementById('report-scenario');
  const reportSummary = document.getElementById('report-summary');
  const checkMeter = document.getElementById('check-meter');
  const reportRows = document.getElementById('report-rows');

  function renderReport(key) {
    const data = REPORT_SCENARIOS[key] || REPORT_SCENARIOS.ready;
    reportSummary.textContent = data.summary;
    checkMeter.innerHTML = data.segments.map((s) => `<span class="seg ${s === 'warn' ? 'warn' : ''}"></span>`).join('');
    reportRows.innerHTML = data.rows
      .map(
        (r) => `
        <div class="report-row">
          <div>
            <strong>${r.title}</strong>
            <p>${r.desc}</p>
          </div>
          <span class="status-badge ${r.type}">${r.status}</span>
        </div>`,
      )
      .join('');
  }
  renderReport('ready');
  reportSelect.addEventListener('change', (e) => renderReport(e.target.value));

  // 5. SIMULATED AGENTIC QA RUN
  const AGENT_SCENARIOS = {
    'checkout-drift': {
      confidence: 32,
      verdict: 'Verdict: Hold',
      verdictClass: 'warn',
      steps: [
        { tag: 'Claude Code · Diff Inspection', text: 'Detected PR modification in catalog-service serializer changing "items" array key to "products_v2".' },
        { tag: 'MCP Copilot · Test Planning', text: 'Selected Layer 2 Zod contract suite + Layer 3 Playwright checkout E2E shard for targeted execution.' },
        { tag: 'Playwright + AI Triage', text: '1 failure in orders-contract.spec.ts classified as API_CONTRACT_BREAK (94% confidence, 5% flake probability).' },
        { tag: 'Release Gate · HOLD', text: 'Blocked deployment automatically (risk score 65/100) and posted root-cause markdown summary to PR.' },
      ],
    },
    'policy-sync': {
      confidence: 96,
      verdict: 'Verdict: Pass',
      verdictClass: 'pass',
      steps: [
        { tag: 'Cursor + BDD Spec Generator', text: 'Parsed Prudential premium calculation acceptance criteria into 6 Gherkin + Playwright TypeScript checks.' },
        { tag: 'REST Assured + Mainframe Sync', text: 'Verified quote, issuance, and renewal payloads match mainframe ledger records with 0 field mismatches.' },
        { tag: 'Cross-Browser CI Shards', text: 'Executed Chromium, Firefox, and WebKit suites in Docker on GitHub Actions — 100% pass rate.' },
        { tag: 'Release Gate · PASS', text: 'All 4 quality gate layers green (risk score 4/100). Cleared for staging promotion.' },
      ],
    },
    'flaky-ci': {
      confidence: 74,
      verdict: 'Verdict: Review',
      verdictClass: 'warn',
      steps: [
        { tag: 'MCP Flake Auditor', text: 'Scanned last 20 CircleCI runs and isolated intermittent timeout on cart promo calculation spec.' },
        { tag: 'Playwright Trace Analysis', text: 'Trace waterfall revealed unmocked analytics call stalling DOM idle state by 4.2s under parallel load.' },
        { tag: 'Windsurf Refactor Proposal', text: 'Replaced fragile CSS selector with data-testid and added deterministic route stubbing in fixture.' },
        { tag: 'Release Gate · REVIEW', text: 'Retry passed (0 product regressions), flagged spec for PR locator hardening before next release.' },
      ],
    },
  };

  const agentSelect = document.getElementById('agent-scenario');
  const runAgentBtn = document.getElementById('run-agent-btn');
  const agentStatus = document.getElementById('agent-status');
  const agentOutput = document.getElementById('agent-output');
  const stageItems = Array.from(document.querySelectorAll('#stage-bar li'));
  const confLabel = document.getElementById('confidence-label');
  const confFill = document.getElementById('confidence-fill');
  const verdictBadge = document.getElementById('verdict-badge');

  let runningTimers = [];
  function clearRunTimers() {
    runningTimers.forEach((t) => clearTimeout(t));
    runningTimers = [];
  }

  runAgentBtn.addEventListener('click', () => {
    clearRunTimers();
    const scenario = AGENT_SCENARIOS[agentSelect.value] || AGENT_SCENARIOS['checkout-drift'];
    agentOutput.innerHTML = '';
    confLabel.textContent = 'Simulated confidence: evaluating...';
    confFill.style.width = '10%';
    verdictBadge.className = 'verdict-pill neutral';
    verdictBadge.textContent = 'Verdict: Running';
    stageItems.forEach((li) => li.classList.remove('active', 'done'));

    scenario.steps.forEach((step, idx) => {
      const timer = setTimeout(() => {
        stageItems.forEach((li, sIdx) => {
          li.classList.toggle('done', sIdx < idx);
          li.classList.toggle('active', sIdx === idx);
        });
        agentStatus.textContent = `Running stage ${idx + 1}/4...`;
        const li = document.createElement('li');
        li.innerHTML = `<span class="step-tag">${step.tag}</span>${step.text}`;
        agentOutput.appendChild(li);

        if (idx === scenario.steps.length - 1) {
          stageItems.forEach((s) => {
            s.classList.remove('active');
            s.classList.add('done');
          });
          agentStatus.textContent = 'Completed · 4/4 stages';
          confLabel.textContent = `Simulated confidence: ${scenario.confidence}/100`;
          confFill.style.width = `${scenario.confidence}%`;
          verdictBadge.className = `verdict-pill ${scenario.verdictClass}`;
          verdictBadge.textContent = scenario.verdict;
        }
      }, idx * 450);
      runningTimers.push(timer);
    });
  });

  // 6. ASK MY AI TWIN
  let twinKnowledge = [];
  fetch('assets/twin-knowledge.json')
    .then((r) => r.json())
    .then((data) => {
      twinKnowledge = data;
    })
    .catch(() => {
      twinKnowledge = [];
    });

  const twinForm = document.getElementById('twin-form');
  const twinInput = document.getElementById('twin-input');
  const twinAnswer = document.getElementById('twin-answer');
  const twinPrompts = Array.from(document.querySelectorAll('.twin-prompt'));

  function answerTwin(query) {
    const q = query.trim().toLowerCase();
    if (!q) return;
    let best = null;
    let bestScore = 0;
    for (const item of twinKnowledge) {
      let score = 0;
      for (const kw of item.keywords) {
        if (q.includes(kw)) score += kw.length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    if (best) {
      twinAnswer.textContent = best.answer;
    } else {
      twinAnswer.textContent =
        'I am a Senior SDET with 7+ years of hands-on experience in Playwright, TypeScript, Selenium, Java, REST Assured, WireMock, Pact, distributed JMeter (10,000+ VUs), CI/CD quality gates, and AI-assisted QA (Claude Code, Cursor, Windsurf, MCP). Try asking about my Coupang impact, AI/MCP workflows, Playwright migration, or performance testing!';
    }
  }

  twinPrompts.forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-q') || '';
      twinInput.value = q;
      answerTwin(q);
    });
  });

  twinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    answerTwin(twinInput.value);
  });

  // 7. COMMANDS PALETTE DIALOG
  const cmdDialog = document.getElementById('commands-dialog');
  const cmdOpen = document.getElementById('commands-open');
  const cmdClose = document.getElementById('commands-close');
  const cmdSearch = document.getElementById('cmd-search');
  const cmdList = document.getElementById('cmd-list');

  const COMMANDS = [
    { label: 'Home / Top', hint: '#top', action: () => { toggleSkim(false); location.hash = '#top'; } },
    { label: 'Playwright + AI Quality Platform', hint: '#work', action: () => { toggleSkim(false); location.hash = '#work'; } },
    { label: 'Agentic QA Workflow Simulator', hint: '#agentic', action: () => { toggleSkim(false); location.hash = '#agentic'; } },
    { label: 'Experience Timeline', hint: '#experience', action: () => { toggleSkim(false); location.hash = '#experience'; } },
    { label: 'Technical Skills Toolkit', hint: '#skills', action: () => { toggleSkim(false); location.hash = '#skills'; } },
    { label: 'Ask My AI Twin', hint: '#twin', action: () => { toggleSkim(false); location.hash = '#twin'; } },
    { label: 'Contact & Links', hint: '#contact', action: () => { location.hash = '#contact'; } },
    { label: 'Toggle Skim Mode (30s)', hint: 'mode', action: () => toggleSkim() },
    { label: 'Toggle Light / Dark Theme', hint: 'theme', action: () => themeBtn.click() },
    { label: 'Open Flagship GitHub Repo', hint: 'github', action: () => window.open('https://github.com/kousalyajeyashree-r/playwright-ai-quality-platform', '_blank', 'noopener') },
    { label: 'Open Résumé PDF', hint: 'pdf', action: () => window.open('assets/Jeyashree_Kousalya_Saravanan_Senior_SDET.pdf', '_blank', 'noopener') },
    { label: 'Email Jeyashree', hint: 'mailto', action: () => { location.href = 'mailto:kousalya.jeyashree@gmail.com'; } },
  ];

  function renderCommands(filter = '') {
    const q = filter.trim().toLowerCase();
    const matches = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdList.innerHTML = '';
    matches.forEach((cmd) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-hint">${cmd.hint}</span>`;
      btn.addEventListener('click', () => {
        cmdDialog.close();
        cmd.action();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCommands() {
    renderCommands('');
    cmdSearch.value = '';
    cmdDialog.showModal();
    cmdSearch.focus();
  }

  cmdOpen.addEventListener('click', openCommands);
  cmdClose.addEventListener('click', () => cmdDialog.close());
  cmdSearch.addEventListener('input', (e) => renderCommands(e.target.value));
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdDialog.open) cmdDialog.close();
      else openCommands();
    }
  });

  // 8. SCROLL-SPY ACTIVE NAV
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const sections = navLinks.map((a) => document.getElementById(a.getAttribute('data-nav'))).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => {
            a.setAttribute('aria-current', a.getAttribute('data-nav') === entry.target.id ? 'true' : 'false');
          });
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' },
  );
  sections.forEach((s) => observer.observe(s));
})();
