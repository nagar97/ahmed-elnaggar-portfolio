// Portfolio interactions: header state, mobile menu, theme, project showcase,
// scroll entrances, POS scene playback, footer year. No dependencies.
{
  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // ----- Header: solid background once the page scrolls -----
  const bar = document.getElementById('top-bar');
  const onScroll = () => bar.classList.toggle('solid', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ----- Mobile menu -----
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
    bar.classList.toggle('solid', open || window.scrollY > 12);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 1041px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  // ----- Theme: dark is the primary theme; the visitor's choice is remembered -----
  const themeBtn = document.getElementById('themeBtn');
  const paintTheme = () => {
    const dark = (root.dataset.theme || 'dark') === 'dark';
    themeBtn.querySelector('use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = themeBtn.getAttribute('aria-label');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#050505' : '#F4F5F5');
  };
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = (root.dataset.theme || 'dark') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage unavailable */ }
    paintTheme();
  });
  paintTheme();

  // ----- Project showcase (accessible tabs) -----
  const tabs = [...document.querySelectorAll('.cats [role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on && !reduce) { panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter'); }
    });
    if (focus) tab.focus();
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

  // ----- Scroll entrances & one-time sequences -----
  const once = document.querySelectorAll('[data-reveal], #board, #skillIdx, #route');
  if (reduce || !hasIO) {
    once.forEach((el) => el.classList.add('in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    once.forEach((el) => revealObserver.observe(el));
  }

  // ----- POS scene: plays only while visible; static "approved" frame under reduced motion -----
  const scene = document.getElementById('scene');
  if (scene && !reduce) {
    scene.classList.add('play');
    if (hasIO) {
      const sceneObserver = new IntersectionObserver(([en]) => {
        scene.querySelectorAll('*').forEach((el) => { el.style.animationPlayState = en.isIntersecting ? 'running' : 'paused'; });
      });
      sceneObserver.observe(scene);
    }
  }

  // ----- Footer year -----
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
}
