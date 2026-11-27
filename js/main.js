// Portfolio interactions: mobile menu, project filters, scroll reveal, footer year.
{
  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  // ----- Mobile navigation -----
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 1061px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  // ----- Project filters -----
  const filterBtns = document.querySelectorAll('.filters button');
  const projects = document.querySelectorAll('#projGrid .proj');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.f;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      projects.forEach((p) => { p.hidden = !(f === 'all' || p.dataset.cat === f); });
    });
  });

  // ----- Scroll reveal (skipped when reduced motion is requested) -----
  const items = document.querySelectorAll('.reveal');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => revealObserver.observe(el));
  }

  // ----- Light / dark theme toggle (defaults to the system setting) -----
  const themeBtn = document.getElementById('themeBtn');
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');
  const paintThemeBtn = () => {
    const dark = currentTheme() === 'dark';
    themeBtn.querySelector('use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = themeBtn.getAttribute('aria-label');
  };
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable: theme lasts for this visit */ }
    paintThemeBtn();
  });
  darkQuery.addEventListener('change', paintThemeBtn);
  paintThemeBtn();

  // ----- Technology animation layer -----
  // Bands get their network only when they come near the viewport (lazy), and every
  // animated area pauses while off-screen so it costs nothing when not visible.
  const tpl = document.getElementById('netTpl');
  const fxAreas = [document.querySelector('.hero'), document.getElementById('azkapay'), document.getElementById('contact')].filter(Boolean);
  if ('IntersectionObserver' in window) {
    const fxObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const el = en.target;
        if (en.isIntersecting && el !== fxAreas[0] && !el.querySelector('.net-band') && tpl && !reduce) {
          el.prepend(tpl.content.cloneNode(true));
        }
        el.classList.toggle('fx-off', !en.isIntersecting);
      });
    }, { rootMargin: '200px 0px' });
    fxAreas.forEach((el) => fxObserver.observe(el));
  }

  // ----- Footer year -----
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
}
