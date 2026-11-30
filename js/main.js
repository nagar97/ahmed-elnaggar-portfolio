// Portfolio interactions — no dependencies.
// Header state, scroll progress, active nav, mobile menu, theme, project showcase,
// reveal system, parallax, profile receipt strip, fintech projects, demos, back-to-top.
// Sector explorer, AzkaPay simulator and How I work live in experience.js.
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
  const once = $$('[data-reveal], .lines, #skillIdx, #route');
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

    const RUN = { 'lab-nfc': runNfc, 'lab-meter': runMeter };
    const HOST = { 'lab-nfc': nfc, 'lab-meter': meter };
    const ran = new Set();
    const panels = $$('.lab-panel', lab);
    panels.forEach(p => {
      $$('.seg button', p).forEach(b => b.addEventListener('click', () => {
        $$('.seg button', p).forEach(x => x.setAttribute('aria-pressed', x === b));
        HOST[p.id].dataset.sc = b.dataset.sc; RUN[p.id]();
      }));
      $('[data-run]', p).addEventListener('click', () => RUN[p.id]());
    });
    setNet();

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
