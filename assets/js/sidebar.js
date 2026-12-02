/* Glassy sidebar v10+ — glider, action strip, rail collapse, mobile drawer. Works with app.js renderNav(). */
(() => {
  const $ = id => document.getElementById(id), body = document.body;
  const list = $('provincePills'), track = $('navTrack'), scroller = $('navScroll');
  const glider = track.querySelector('.nav-glider'), surface = glider.firstElementChild, actions = track.querySelector('.nav-actions');
  const mq = matchMedia('(max-width:1099px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let lastId = null, anim = null;
  const safe = f => { try { return f(); } catch (e) {} };

  function sync() {
    const on = list.querySelector('.province-pill.active');
    if (!on) { glider.classList.remove('visible'); actions.classList.remove('visible'); return; }
    const first = lastId === null, moved = !first && lastId !== on.dataset.province;
    if (first) track.classList.add('instant');
    track.style.setProperty('--sy', on.offsetTop + 'px');
    glider.classList.add('visible'); actions.classList.add('visible');
    if (first) { void track.offsetWidth; track.classList.remove('instant'); }
    if (moved && !calm.matches && surface.animate) {
      anim && anim.cancel();
      anim = surface.animate([{ transform: 'scale(.95,.88)' }, { transform: 'scale(1.02,1.08)', offset: .55 }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
    lastId = on.dataset.province;
    const top = on.offsetTop - 6, bot = on.offsetTop + on.offsetHeight + 6;
    if (top < scroller.scrollTop) scroller.scrollTop = top;
    else if (bot > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = bot - scroller.clientHeight;
  }
  new MutationObserver(sync).observe(list, { childList: true });
  addEventListener('resize', sync, { passive: true });
  document.fonts?.ready.then(sync);

  const step = d => {
    const p = [...list.querySelectorAll('.province-pill')], i = p.findIndex(x => x.classList.contains('active'));
    if (p.length) p[(i + d + p.length) % p.length].click();
  };
  actions.addEventListener('click', e => { const a = e.target.closest('.act'); if (a) step(a.dataset.act === 'next' ? 1 : -1); });
  $('sbRandom').addEventListener('click', () => {
    const p = [...list.querySelectorAll('.province-pill:not(.active)')];
    if (p.length) p[Math.floor(Math.random() * p.length)].click();
  });
  list.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const p = [...list.querySelectorAll('.province-pill')], i = p.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault(); p[(i + (e.key === 'ArrowDown' ? 1 : -1) + p.length) % p.length].focus();
  });

  /* rail collapse (desktop) */
  const setCollapsed = v => {
    body.classList.toggle('sb-collapsed', v);
    $('sbCollapse').setAttribute('aria-expanded', String(!v));
    $('sbCollapse').setAttribute('aria-label', v ? 'ขยายเมนู' : 'ย่อเมนู');
    safe(() => localStorage.setItem('th_sb_collapsed', v ? '1' : '0'));
    setTimeout(sync, 60);
  };
  $('sbCollapse').addEventListener('click', () => setCollapsed(!body.classList.contains('sb-collapsed')));
  $('sbHome').addEventListener('click', () => body.classList.contains('sb-collapsed') ? setCollapsed(false) : $('brandHome').click());
  if (safe(() => localStorage.getItem('th_sb_collapsed')) === '1') body.classList.add('sb-collapsed');

  /* mobile drawer */
  const open = v => {
    body.classList.toggle('sb-open', v); $('sbScrim').hidden = !v;
    $('sbToggle').setAttribute('aria-expanded', String(v)); if (v) setTimeout(sync, 60);
  };
  $('sbToggle').addEventListener('click', () => open(!body.classList.contains('sb-open')));
  $('sbScrim').addEventListener('click', () => open(false));
  list.addEventListener('click', () => { if (mq.matches) setTimeout(() => open(false), 120); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('sb-open')) open(false); });
  mq.addEventListener('change', () => open(false));
  sync();
})();
