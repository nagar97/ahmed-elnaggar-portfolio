// Portfolio interactions — no dependencies.
// Header state, scroll progress, active nav, mobile menu, theme, project showcase,
// reveal system, parallax, profile receipt strip, Kanban + QA demos, back-to-top.
{
  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  if (reduce) document.querySelectorAll('.replay').forEach((b) => { b.hidden = true; });
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Run a callback while an element is on screen; pause (and add .off) when it leaves.
  const whileVisible = (el, onShow, onHide, margin = '0px') => {
    if (!el) return;
    if (!hasIO) { onShow(); return; }
    const visibilityObserver = new IntersectionObserver(([en]) => {
      el.classList.toggle('off', !en.isIntersecting);
      (en.isIntersecting ? onShow : onHide)();
    }, { rootMargin: margin });
    visibilityObserver.observe(el);
  };

  // ----- Header, scroll progress, back-to-top (one rAF-throttled scroll handler) -----
  const bar = $('#top-bar');
  const progress = $('#progress');
  const toTop = $('#toTop');
  const parallax = reduce ? [] : $$('[data-parallax]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.classList.toggle('solid', y > 12 || nav.classList.contains('open'));
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    toTop.classList.toggle('show', y > window.innerHeight * 1.1);
    const vh = window.innerHeight;
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
      el.style.setProperty('--py', `${offset.toFixed(1)}px`);
    });
  };
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  toTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    $('.mark').focus({ preventScroll: true });
  });

  // ----- Mobile menu -----
  const menuBtn = $('#menuBtn');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('use', menuBtn).setAttribute('href', open ? '#i-x' : '#i-menu');
    requestScroll();
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 1041px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
  onScroll();

  // ----- Active section indicator in the nav -----
  if (hasIO) {
    const links = new Map($$('.nav a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        const a = links.get(en.target.id);
        if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => sectionObserver.observe(s));
  }

  // ----- Theme (dark primary), with a smooth cross-fade only while switching -----
  const themeBtn = $('#themeBtn');
  const paintTheme = (theme) => {
    const dark = theme === 'dark';
    $('use', themeBtn).setAttribute('href', dark ? '#i-sun' : '#i-moon');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = themeBtn.getAttribute('aria-label');
  };
  themeBtn.addEventListener('click', () => {
    const next = (root.dataset.theme || 'dark') === 'dark' ? 'light' : 'dark';
    // Update the button now so the click gets an immediate paint, then switch the page
    // theme after that paint: the full-page restyle stays out of the interaction (INP).
    paintTheme(next);
    requestAnimationFrame(() => setTimeout(() => {
      const apply = () => {
        root.dataset.theme = next;
        $('meta[name="theme-color"]').setAttribute('content', next === 'dark' ? '#050505' : '#F4F5F5');
      };
      if (!reduce && document.startViewTransition) document.startViewTransition(apply); else apply();
    }, 0));
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  });
  paintTheme(root.dataset.theme || 'dark');

  // ----- Reveal system: stagger groups + directional variants -----
  $$('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', group.dataset.stagger || '');
      child.style.setProperty('--i', i);
    });
  });
  $$('[data-reveal=mask]').forEach((el) => { el.innerHTML = `<span class="mk">${el.innerHTML}</span>`; });
  const once = $$('[data-reveal], .lines, #board, #skillIdx, #route');
  if (reduce || !hasIO) {
    once.forEach((el) => el.classList.add('in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        revealObserver.unobserve(en.target);
        // two frames later, so the hidden start state has been painted and the transition runs
        requestAnimationFrame(() => requestAnimationFrame(() => en.target.classList.add('in')));
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    once.forEach((el) => revealObserver.observe(el));
  }

  // ----- Project showcase: tabs with sliding indicator and animated transitions -----
  const tabs = $$('.cats [role="tab"]');
  const ind = $('.cats .ind');
  const moveIndicator = (tab) => {
    if (!ind) return;
    ind.style.setProperty('--y', `${tab.offsetTop}px`);
    ind.style.setProperty('--h', `${tab.offsetHeight}px`);
    ind.style.setProperty('--ind', `var(--c-${tab.dataset.cat || 'util'})`);
  };
  let current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  const select = (tab, focus) => {
    if (tab === current) { if (focus) tab.focus(); return; }
    const oldPanel = $(`#${current.getAttribute('aria-controls')}`);
    const newPanel = $(`#${tab.getAttribute('aria-controls')}`);
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    current = tab;
    moveIndicator(tab);
    if (focus) tab.focus();
    const show = () => {
      oldPanel.hidden = true; oldPanel.classList.remove('leave');
      newPanel.hidden = false;
      if (!reduce) { newPanel.classList.remove('enter'); void newPanel.offsetWidth; newPanel.classList.add('enter'); }
    };
    if (reduce) show(); else { oldPanel.classList.add('leave'); setTimeout(show, 200); }
    if (window.matchMedia('(max-width: 900px)').matches) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) { e.preventDefault(); select(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  if (current) moveIndicator(current);
  window.addEventListener('resize', () => current && moveIndicator(current));
  const showcase = $('.showcase');
  if (!reduce) whileVisible(showcase, () => showcase.classList.add('run'), () => {}, '100px');
  const journey = $('#journey');
  if (!reduce && journey) whileVisible(journey, () => journey.classList.add('run'), () => {}, '-10% 0px');

  // ----- Hero (light theme): where the name crosses onto the photograph, it changes from ink to white.
  // --split = distance from the name's left edge to the photo's left edge (desktop composition only).
  const heroName = $('#hero-name'), heroField = $('.hero-field');
  if (heroName && heroField) {
    const setSplit = () => {
      const stacked = getComputedStyle(heroField).position !== 'absolute';
      heroName.style.setProperty('--split', stacked ? '9999px' : `${Math.round(heroField.getBoundingClientRect().left - heroName.getBoundingClientRect().left)}px`);
    };
    setSplit();
    addEventListener('resize', setSplit, { passive: true });
    if (document.fonts) document.fonts.ready.then(setSplit);
  }

  // ----- Contact: copy the email address -----
  $$('.copy[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const label = $('span', btn), live = $('#copyLive');
    try { await navigator.clipboard.writeText(btn.dataset.copy); label.textContent = 'Copied'; if (live) live.textContent = 'Email address copied'; }
    catch (e) { label.textContent = 'Select & copy'; }
    setTimeout(() => { label.textContent = 'Copy'; }, 2200);
  }));

  // ----- Profile receipt strip: prints once, just before it scrolls into view -----
  // Static and complete without JS or with reduced motion.
  const scene = $('#scene');
  if (scene && !reduce) {
    if (hasIO) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { scene.classList.add('play'); io.disconnect(); }
      }, { rootMargin: '0px 0px -12% 0px' });
      io.observe(scene);
    } else scene.classList.add('play');
  }

  // ----- Small timeline helper for the demos (cancellable, restarts on view) -----
  const timeline = (steps, loop) => {
    let timer = null; let i = 0; let running = false;
    const next = () => {
      if (!running) return;
      const [wait, fn] = steps[i];
      fn();
      i = (i + 1) % steps.length;
      if (i === 0 && !loop) { running = false; return; }
      timer = setTimeout(next, wait);
    };
    return {
      start() { if (running) return; running = true; next(); },
      stop() { running = false; clearTimeout(timer); },
      restart() { running = false; clearTimeout(timer); i = 0; running = true; next(); },
    };
  };

  // ----- Product ownership: illustrative Kanban -----
  const kanban = $('#kanban');
  if (kanban) {
    const cards = $$('.kb-card', kanban);
    const counts = $$('.kb-col .n', kanban);
    const now = $('#kbNow');
    // Each state: [col,row,owner,flags] per card (flags: h hidden, a active, d done). Labels describe the step.
    const S = [
      ['Backlog refinement', [[0, 1, '', ''], [0, 2, '', ''], [0, 0, '', ''], [0, 0, '', 'h']]],
      ['Prioritisation', [[0, 0, 'PO', 'a'], [0, 1, '', ''], [0, 2, '', ''], [0, 0, '', 'h']]],
      ['Ready for the sprint', [[1, 0, 'PO', ''], [1, 1, 'PO', ''], [0, 0, '', ''], [0, 1, '', 'h']]],
      ['In progress', [[2, 0, 'Dev', 'a'], [1, 0, 'PO', ''], [0, 0, '', ''], [0, 1, '', 'h']]],
      ['Testing', [[3, 0, 'QA', 'a'], [2, 0, 'Dev', 'a'], [1, 0, 'PO', ''], [0, 0, '', 'h']]],
      ['Bug logged from testing', [[3, 0, 'QA', ''], [2, 0, 'Dev', ''], [1, 0, 'PO', ''], [0, 0, 'QA', 'a']]],
      ['Bug prioritised', [[3, 0, 'QA', ''], [2, 0, 'Dev', ''], [1, 1, 'PO', ''], [1, 0, 'PO', 'a']]],
      ['Fix in progress', [[4, 0, '', 'd'], [3, 0, 'QA', 'a'], [1, 0, 'PO', ''], [2, 0, 'Dev', 'a']]],
      ['Retest and complete', [[4, 0, '', 'd'], [4, 1, '', 'd'], [2, 0, 'Dev', 'a'], [3, 0, 'QA', 'a']]],
      ['Delivered', [[4, 0, '', 'd'], [4, 1, '', 'd'], [3, 0, 'QA', ''], [4, 2, '', 'd']]],
      // quiet reset: fade out in place, then reposition while invisible
      ['Next iteration', [[4, 0, '', 'dh'], [4, 1, '', 'dh'], [3, 0, '', 'h'], [4, 2, '', 'dh']]],
      ['Next iteration', [[0, 1, '', 'h'], [0, 2, '', 'h'], [0, 0, '', 'h'], [0, 0, '', 'h']]],
    ];
    const apply = ([label, st]) => {
      const n = [0, 0, 0, 0, 0];
      st.forEach(([c, r, who, f], k) => {
        const el = cards[k];
        el.style.setProperty('--c', c); el.style.setProperty('--r', r);
        $('.who', el).textContent = who;
        el.classList.toggle('is-hidden', f.includes('h'));
        el.classList.toggle('is-active', f.includes('a'));
        el.classList.toggle('is-done', f.includes('d'));
        el.classList.toggle('is-bug', k === 3);
        if (!f.includes('h')) n[c] += 1;
      });
      counts.forEach((el, i) => { el.textContent = n[i]; });
      if (now) now.textContent = label;
    };
    const DELIVERED = S.length - 3;
    if (reduce) apply(S[DELIVERED]);
    else {
      apply(S[0]);
      const waits = S.map((s, i) => (i === DELIVERED ? 4200 : i > DELIVERED ? 900 : 2300));
      // Plays once through to "Delivered", pauses off-screen, then rests; Replay restarts it.
      let kbDone = false;
      const kbSteps = S.slice(0, DELIVERED + 1).map((s, i) => [waits[i], () => apply(s)]);
      kbSteps.push([0, () => { kbDone = true; }]);
      const kbRun = timeline(kbSteps, false);
      whileVisible(kanban, () => { if (!kbDone) kbRun.start(); }, () => kbRun.stop(), '-10% 0px');
      const kbReplay = $('#kbReplay');
      if (kbReplay) kbReplay.addEventListener('click', () => { kbDone = false; kbRun.restart(); });
    }
  }

  // ----- Quality engineering: illustrative test runner -----
  const runner = $('#runner');
  if (runner) {
    const rows = $$('.rn-tests li', runner);
    const stage = $('#rnStage');
    const now = $('#qaNow');
    const amt = $('.amt', runner);
    const res = $('.rn-assert .res', runner);
    const pass = $('.rn-count .p', runner);
    const fail = $('.rn-count .f', runner);
    const bst = $('.bug .bst', runner);
    const count = () => {
      pass.textContent = rows.filter((r) => r.dataset.s === 'pass').length;
      fail.textContent = rows.filter((r) => r.dataset.s === 'fail').length;
    };
    const set = (i, s) => { rows[i].dataset.s = s; count(); };
    const phase = (p, label, story) => { runner.dataset.phase = p; stage.textContent = label; if (now) now.textContent = story; };
    const reset = () => {
      rows.forEach((r) => { r.dataset.s = 'pending'; });
      delete runner.dataset.bug; delete runner.dataset.fixed;
      amt.textContent = '205.00'; res.textContent = ''; bst.textContent = 'Open';
      phase('idle', 'Ready', 'Test execution'); count();
    };
    const steps = [
      [1200, reset],
      [1100, () => { phase('req', 'Running', 'Test execution'); set(0, 'run'); }],
      [1200, () => { phase('res', 'Running', 'API request and response'); set(0, 'pass'); set(1, 'run'); }],
      [1500, () => { phase('check', 'Validating', 'Validating response data'); res.textContent = 'got 205.00'; }],
      [1500, () => { phase('fail', 'Failed', 'Pass / fail results'); set(1, 'fail'); set(2, 'run'); }],
      [1100, () => { set(2, 'pass'); set(3, 'run'); }],
      [1100, () => { set(3, 'pass'); set(4, 'run'); }],
      [1800, () => { set(4, 'pass'); phase('bug', 'Bug logged', 'Bug identified and logged'); runner.dataset.bug = 'open'; }],
      [1800, () => { phase('fixed', 'Fix ready', 'Bug status updated'); runner.dataset.bug = 'fixed'; bst.textContent = 'Fixed'; }],
      [900, () => { phase('regress', 'Regression', 'Regression testing'); rows.forEach((r) => { r.dataset.s = 'pending'; }); count(); amt.textContent = '250.00'; runner.dataset.fixed = ''; res.textContent = ''; }],
      ...rows.map((_, i) => [650, () => { if (i) set(i - 1, 'pass'); set(i, 'run'); }]),
      [1000, () => { set(rows.length - 1, 'pass'); res.textContent = 'got 250.00'; }],
      [4200, () => { phase('done', 'All passed', 'Regression passed, bug closed'); runner.dataset.bug = 'closed'; bst.textContent = 'Closed'; }],
    ];
    if (reduce) {
      rows.forEach((r) => { r.dataset.s = 'pass'; }); count();
      amt.textContent = '250.00'; runner.dataset.fixed = ''; runner.dataset.bug = 'closed'; bst.textContent = 'Closed';
      res.textContent = 'got 250.00'; phase('done', 'All passed', 'Regression passed, bug closed');
    } else {
      reset();
      let qaDone = false;
      const qaRun = timeline([...steps, [0, () => { qaDone = true; }]], false);
      whileVisible(runner, () => { if (!qaDone) qaRun.start(); }, () => qaRun.stop(), '-10% 0px');
      const qaReplay = $('#qaReplay');
      if (qaReplay) qaReplay.addEventListener('click', () => { qaDone = false; qaRun.restart(); });
    }
  }


  // ----- Selected fintech projects: index cards → detail panel -----
  const fx = $('#fx');
  if (fx) {
    const fxTabs = $$('[role=tab]', fx);
    const showFx = (tab, focus) => {
      fxTabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      $$('.fx-panel', fx).forEach(p => {
        const on = p.id === tab.getAttribute('aria-controls');
        if (on && p.hidden) { p.hidden = false; p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
        else if (!on) p.hidden = true;
      });
      if (focus) { tab.focus(); tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
    };
    fxTabs.forEach((t, i) => {
      t.addEventListener('click', () => showFx(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); showFx(fxTabs[(i + d + fxTabs.length) % fxTabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); showFx(fxTabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); showFx(fxTabs[fxTabs.length - 1], true); }
      });
    });
  }

  // ----- Under the hood: interactive demos (illustrative sample data only) -----
  const lab = $('#lab');
  if (lab) {
    // A cancellable sequence of [delayBefore, fn] steps; under reduced motion it runs instantly.
    const sequence = () => {
      let timers = [];
      return {
        run(steps) {
          this.cancel();
          let t = 0;
          steps.forEach(([d, fn]) => { t += reduce ? 0 : d; if (t === 0) fn(); else timers.push(setTimeout(fn, t)); });
        },
        cancel() { timers.forEach(clearTimeout); timers = []; },
      };
    };
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const paint = line => esc(line)
      .replace(/"([^"]*)"(\s*:)?/g, (m, s, c) => c ? `<b class="k">"${s}"</b>${c}` : `<b class="s">"${s}"</b>`)
      .replace(/(<\/b>:\s*)(-?\d[\d.]*)/g, '$1<b class="n">$2</b>')
      .replace(/\b(true|false)\b/g, '<b class="bool">$1</b>');
    const json = (str, bad) => str.split('\n').map((ln, i) =>
      `<span class="jl${bad && ln.includes(`"${bad}"`) ? ' bad' : ''}" style="--l:${i}">${paint(ln)}</span>`).join('\n');

    // --- API request / response ---
    const api = $('#api');
    const BODY = amt => `{\n  "billerId": "ELEC-021",\n  "customerRef": "8810224517",\n  "amount": ${amt},\n  "currency": "EGP",\n  "channel": "POS"\n}`;
    const API = {
      ok: { req: BODY('250.00'), code: 201, text: 'Created', ms: '184 ms',
        stages: ['Authenticating', 'Validating body', 'Processing payment', 'Building response'], at: [1, 2, 3, 3],
        res: `{\n  "paymentId": "pay_7Q2K9",\n  "status": "SUCCESS",\n  "amount": 250.00,\n  "currency": "EGP",\n  "receipt": {\n    "number": "R-000184",\n    "issuedAt": "2026-11-29T10:42:07Z"\n  }\n}`,
        checks: ['Status is 201 Created', 'Body matches the response schema', 'Amount equals the requested 250.00', 'Receipt number is present'] },
      invalid: { req: BODY('-250.00'), bad: 'amount', code: 422, text: 'Unprocessable Entity', ms: '61 ms',
        stages: ['Authenticating', 'Validating body', 'Rejected: amount'], at: [1, 2, 2], failAt: 2,
        res: `{\n  "error": {\n    "code": "VALIDATION_ERROR",\n    "message": "Request validation failed",\n    "details": [\n      { "field": "amount", "issue": "must be greater than 0" }\n    ]\n  },\n  "requestId": "req_5H1TQ"\n}`,
        checks: ['Status is 422, not a 5xx server error', 'Error names the invalid field (amount)', 'No payment was created'] },
      dup: { req: BODY('250.00'), code: 409, text: 'Conflict', ms: '48 ms',
        stages: ['Authenticating', 'Checking Idempotency-Key', 'Key already used'], at: [1, 3, 3], failAt: 3,
        res: `{\n  "error": {\n    "code": "DUPLICATE_PAYMENT",\n    "message": "This Idempotency-Key was already used",\n    "paymentId": "pay_7Q2K9"\n  }\n}`,
        checks: ['Status is 409 Conflict', 'Original paymentId is returned', 'Customer is not charged twice'] },
    };
    const apiSeq = sequence();
    const track = $$('#apiTrack li');
    const trackAt = (n, failAt = -1) => track.forEach((li, k) => { li.className = k === failAt ? 'fail' : (failAt >= 0 && k > failAt && k < 4) ? '' : k < n ? 'done' : k === n ? 'on' : ''; });
    const apiReset = () => {
      const d = API[api.dataset.sc || 'ok'];
      apiSeq.cancel();
      $('#apiReq').innerHTML = json(d.req, d.bad);
      $('#apiRes').innerHTML = ''; $('#apiChecks').innerHTML = '';
      const code = $('#apiCode'); code.textContent = '—'; code.dataset.s = '';
      $('#apiText').textContent = 'Awaiting request'; $('#apiMs').textContent = ''; $('#apiStage').textContent = 'Idle';
      api.dataset.phase = 'idle'; delete api.dataset.res; trackAt(-1);
      return d;
    };
    const runApi = () => {
      const d = apiReset();
      const stage = $('#apiStage');
      apiSeq.run([
        [0, () => { $('#apiText').textContent = 'Sending…'; api.dataset.phase = 'out'; stage.textContent = 'Receiving'; trackAt(0); }],
        [700, () => { api.dataset.phase = 'srv'; stage.textContent = d.stages[0]; trackAt(d.at[0]); }],
        ...d.stages.slice(1).map((s, k) => [520, () => { stage.textContent = s; const last = k === d.stages.length - 2; trackAt(d.at[k + 1], last ? d.failAt : -1); }]),
        [520, () => { api.dataset.phase = 'back'; trackAt(4, d.failAt); }],
        [650, () => {
          api.dataset.phase = 'res';
          const code = $('#apiCode'); code.textContent = d.code; code.dataset.s = d.code < 300 ? 'ok' : 'err'; api.dataset.res = d.code < 300 ? 'ok' : 'err';
          $('#apiText').textContent = d.text; $('#apiMs').textContent = `${d.ms} · simulated`;
          $('#apiRes').innerHTML = json(d.res);
        }],
        ...d.checks.map((c, i) => [i ? 260 : 520, () => { const li = document.createElement('li'); li.textContent = c; $('#apiChecks').append(li); }]),
        [0, () => { api.dataset.phase = 'done'; trackAt(5, d.failAt); $('#apiLive').textContent = `Response ${d.code} ${d.text}. ${d.checks.length} of ${d.checks.length} checks passed.`; }],
      ]);
    };

    // --- NFC / POS payment ---
    const nfc = $('#nfc');
    const nfcSeq = sequence();
    const leds = $$('.leds circle', nfc), nSteps = $$('#nfcSteps li');
    const scr = (a, b) => { $('#nfcL1').textContent = a; $('#nfcL2').textContent = b; };
    const log = html => { $('#nfcLog').innerHTML += (($('#nfcLog').innerHTML ? '\n' : '') + html); };
    const mark = (i, s) => { nSteps.forEach((li, j) => { if (j < i) li.dataset.s = 'done'; else if (j > i) delete li.dataset.s; }); if (nSteps[i]) nSteps[i].dataset.s = s; };
    const nfcReset = () => {
      nfcSeq.cancel(); nfc.dataset.step = '0'; delete nfc.dataset.res;
      leds.forEach(l => l.classList.remove('on')); nSteps.forEach(li => delete li.dataset.s);
      $('#nfcLog').innerHTML = ''; scr('EGP 250.00', 'Tap card');
      $('#nfcResult').textContent = 'Approved or declined, shown on screen and printed on the receipt.';
    };
    const runNfc = () => {
      const ok = (nfc.dataset.sc || 'ok') === 'ok';
      nfcReset();
      const apdu = [['→ SELECT PPSE  2PAY.SYS.DDF01', '← 9000  payment application listed'], ['→ SELECT AID', '← 9000'], ['→ GET PROCESSING OPTIONS', '← 9000'], ['→ READ RECORD', '← 9000  card data'], ['→ GENERATE AC', '← 9000  ARQC cryptogram']];
      nfcSeq.run([
        [250, () => { nfc.dataset.step = '1'; mark(0, 'active'); scr('EGP 250.00', 'Card detected'); }],
        [800, () => { nfc.dataset.step = '2'; mark(1, 'active'); scr('EGP 250.00', 'Reading card…'); leds[0].classList.add('on'); }],
        ...apdu.map(([a, b], i) => [380, () => { log(`${esc(a)}\n${esc(b)}`); if (leds[i + 1]) leds[i + 1].classList.add('on'); }]),
        [450, () => { nfc.dataset.step = '3'; mark(2, 'active'); scr('Authorising…', 'Card can be removed'); log('<span class="h">host  0100 authorisation request → acquirer → network → issuer</span>'); }],
        [1000, () => { mark(3, 'active'); scr('Processing…', 'Waiting for issuer'); }],
        [1000, () => {
          nfc.dataset.step = '4'; nfc.dataset.res = ok ? 'ok' : 'decline';
          mark(4, ok ? 'done' : 'fail');
          scr(ok ? 'APPROVED' : 'DECLINED', ok ? 'Receipt printing' : 'Insufficient funds');
          log(ok ? '<span class="ok">host  0110 response ← RC 00  approved</span>' : '<span class="no">host  0110 response ← RC 51  insufficient funds</span>');
          $('#nfcResult').textContent = ok ? 'Approved (response code 00). The receipt is printed.' : 'Declined (response code 51, insufficient funds). No charge is made and the customer is told why.';
          $('#nfcLive').textContent = ok ? 'Payment approved, response code 00.' : 'Payment declined, response code 51, insufficient funds.';
        }],
      ]);
    };

    // --- Utility meter communication ---
    const meter = $('#meter');
    const mSeq = sequence();
    const hops = $$('.hops li', meter);
    const NET = {
      lora: { name: 'Network · LoRaWAN', title: 'Radio to gateway', text: 'Low-power, unlicensed sub-GHz radio to a LoRaWAN gateway, then to the network server.',
        frame: 'LoRaWAN uplink · FPort 2\nDevEUI   70B3D5••••••0417\nFCnt     1842\nPayload  encrypted (AES-128)\nGateway  RSSI −97 dBm · SNR 7.5 dB' },
      nbiot: { name: 'Network · NB-IoT', title: 'Cellular uplink', text: 'Licensed-spectrum cellular link to the operator’s base station and core network.',
        frame: 'NB-IoT uplink · UDP / CoAP\nIMEI     86••••••••0417\nCell     RSRP −92 dBm\nPayload  01 00 BC BC 01\nTransport secured by the operator network' },
    };
    const via = () => (meter.dataset.sc || 'lora') === 'lora' ? 'LoRaWAN' : 'NB-IoT';
    const setNet = () => { const n = NET[meter.dataset.sc || 'lora']; $('#mNetName').textContent = n.name; $('#mNetTitle').textContent = n.title; $('#mNetText').textContent = n.text; };
    const P = [
      () => ['Smart meter', 'Meter    MTR-0417\nReading  04831.6 kWh\nPayload  01 00 BC BC 01\n         type · value×10 · unit'],
      () => ['Network', NET[meter.dataset.sc || 'lora'].frame],
      () => ['Head-end system', `{\n  "meterId": "MTR-0417",\n  "reading": 4831.6,\n  "unit": "kWh",\n  "readAt": "2026-11-29T10:00:00Z",\n  "via": "${via()}",\n  "ack": true\n}`],
      () => ['Backend platform', `{\n  "meterId": "MTR-0417",\n  "reading": 4831.6,\n  "previous": 4827.0,\n  "consumption": 4.6,\n  "validation": "PASSED",\n  "status": "STORED"\n}`],
    ];
    const LOG = [
      () => ['10:00:00', 'Meter encodes reading · 5-byte payload'],
      () => ['10:00:01', (meter.dataset.sc || 'lora') === 'lora' ? 'Gateway receives uplink · forwards to network server' : 'Base station receives uplink · operator core network'],
      () => ['10:00:02', 'Head-end decodes payload · ACK sent to meter'],
      () => ['10:00:02', 'Backend validates against previous reading · stored'],
    ];
    const hop = i => {
      meter.dataset.hop = i; meter.style.setProperty('--hop', Math.max(i, 0));
      hops.forEach((h, j) => { h.classList.toggle('on', j === i); h.classList.toggle('done', j < i); });
      if (i < 0) return;
      const [where, body] = P[i]();
      $('#mWhere').textContent = where;
      $('#mPayload').innerHTML = body.startsWith('{') ? json(body) : esc(body);
      const [t, txt] = LOG[i](); const li = document.createElement('li'); li.innerHTML = `<b>${t}</b><span>${esc(txt)}</span>`; $('#mLog').append(li);
    };
    const meterReset = () => { mSeq.cancel(); setNet(); hop(-1); $('#mLog').innerHTML = ''; $('#mWhere').textContent = '—'; $('#mPayload').textContent = 'Press “Send reading” to follow one reading.'; };
    const runMeter = () => {
      meterReset();
      mSeq.run([
        [150, () => hop(0)], [1300, () => hop(1)], [1300, () => hop(2)], [1300, () => hop(3)],
        [900, () => { hops[3].classList.replace('on', 'done'); $('#meterLive').textContent = `Reading 4831.6 kWh sent over ${via()}, collected by the head-end system, validated and stored.`; }],
      ]);
    };

    const RUN = { 'lab-api': runApi, 'lab-nfc': runNfc, 'lab-meter': runMeter };
    const HOST = { 'lab-api': api, 'lab-nfc': nfc, 'lab-meter': meter };
    const ran = new Set();
    const panels = $$('.lab-panel', lab);
    panels.forEach(p => {
      $$('.seg button', p).forEach(b => b.addEventListener('click', () => {
        $$('.seg button', p).forEach(x => x.setAttribute('aria-pressed', x === b));
        HOST[p.id].dataset.sc = b.dataset.sc; RUN[p.id]();
      }));
      $('[data-run]', p).addEventListener('click', () => RUN[p.id]());
    });
    apiReset(); setNet();

    const labTabs = $$('[role=tab]', lab);
    const showLab = (tab, focus) => {
      labTabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      panels.forEach(p => {
        const on = p.id === tab.getAttribute('aria-controls');
        if (on && p.hidden) { p.hidden = false; p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
        else if (!on) p.hidden = true;
      });
      if (focus) tab.focus();
      const id = tab.getAttribute('aria-controls');
      if (!ran.has(id)) { ran.add(id); RUN[id](); }
    };
    labTabs.forEach((t, i) => {
      t.addEventListener('click', () => showLab(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); showLab(labTabs[(i + d + labTabs.length) % labTabs.length], true); }
      });
    });
    // Play the visible demo once when the section first comes into view.
    let seen = false;
    whileVisible(lab, () => { if (seen) return; seen = true; const t = labTabs.find(x => x.getAttribute('aria-selected') === 'true'); ran.add(t.getAttribute('aria-controls')); RUN[t.getAttribute('aria-controls')](); }, () => {}, '-15% 0px');
  }

  // ----- Footer year -----
  const yr = $('#yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
}
