// Portfolio interactions — no dependencies.
// Header state, scroll progress, active nav, mobile menu, theme, project showcase,
// reveal system, parallax, profile receipt, Kanban + QA demos, back-to-top.
{
  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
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
  const paintTheme = () => {
    const dark = (root.dataset.theme || 'dark') === 'dark';
    $('use', themeBtn).setAttribute('href', dark ? '#i-sun' : '#i-moon');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = themeBtn.getAttribute('aria-label');
    $('meta[name="theme-color"]').setAttribute('content', dark ? '#050505' : '#F4F5F5');
  };
  themeBtn.addEventListener('click', () => {
    if (!reduce) root.classList.add('theming');
    root.dataset.theme = (root.dataset.theme || 'dark') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage unavailable */ }
    paintTheme();
    setTimeout(() => root.classList.remove('theming'), 500);
  });
  paintTheme();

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

  // ----- Hero profile receipt: prints once on entry; subtle pointer depth on desktop -----
  const scene = $('#scene');
  if (scene && !reduce) {
    scene.classList.add('play');
    whileVisible(scene, () => {}, () => {});
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const hero = $('.hero');
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        scene.style.transform = `translate3d(${(x * 10).toFixed(1)}px, ${(y * 8).toFixed(1)}px, 0)`;
      });
      hero.addEventListener('pointerleave', () => { scene.style.transform = ''; });
    }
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
      const kbRun = timeline(S.map((s, i) => [waits[i], () => apply(s)]), true);
      whileVisible(kanban, () => kbRun.start(), () => kbRun.stop(), '-10% 0px');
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
      const qaRun = timeline(steps, true);
      whileVisible(runner, () => qaRun.start(), () => qaRun.stop(), '-10% 0px');
    }
  }

  // ----- Footer year -----
  const yr = $('#yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
}
