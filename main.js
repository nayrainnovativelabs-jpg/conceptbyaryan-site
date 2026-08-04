const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

/* ---- Scroll reveal for work items ---- */
const items = document.querySelectorAll('.work-item');
if (items.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in-view'); });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

/* ---- Footer clock ---- */
const clockEl = document.getElementById('clock');
if (clockEl) {
  function updateClock(){
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');
    clockEl.textContent = hh + ':' + mm + ' LOCAL';
  }
  updateClock();
  setInterval(updateClock, 1000 * 30);
}

/* ---- Parallax (elements with data-speed) ---- */
if (!reduceMotion) {
  const parallaxEls = Array.from(document.querySelectorAll('[data-speed]'));
  if (parallaxEls.length) {
    let ticking = false;
    function applyParallax(){
      const scrollY = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.getAttribute('data-speed')) || 0;
        const rect = el.getBoundingClientRect();
        const inHero = el.closest('.hero') !== null;
        const offset = inHero ? scrollY * speed : rect.top * speed * 0.4;
        el.style.transform = el.style.transform.includes('rotate')
          ? el.style.transform.replace(/translateY\([-\d.]+px\)/, '') + ` translateY(${offset}px)`
          : `translateY(${offset}px)`;
      });
      ticking = false;
    }
    function onScroll(){
      if (!ticking) { requestAnimationFrame(applyParallax); ticking = true; }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    applyParallax();
  }
}

/* ---- Full-screen nav overlay ---- */
const navToggle = document.getElementById('navToggle');
const navOverlay = document.getElementById('navOverlay');
if (navToggle && navOverlay) {
  function closeNav(){
    navOverlay.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navOverlay.setAttribute('aria-hidden', 'true');
  }
  function openNav(){
    navOverlay.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navOverlay.setAttribute('aria-hidden', 'false');
  }
  navToggle.addEventListener('click', () => {
    navToggle.getAttribute('aria-expanded') === 'true' ? closeNav() : openNav();
  });
  navOverlay.addEventListener('click', (e) => { if (e.target === navOverlay) closeNav(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
  navOverlay.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
}

/* ---- Playful nav: letters flee the cursor, echoing the field below ---- */
const navLinks = Array.from(document.querySelectorAll('.nav-overlay nav a'));
if (navLinks.length && !isCoarsePointer && !reduceMotion) {
  navLinks.forEach(link => {
    const text = link.textContent;
    link.textContent = '';
    link.setAttribute('aria-label', text);
    text.split('').forEach(ch => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch;
      span.setAttribute('aria-hidden', 'true');
      link.appendChild(span);
    });
  });

  const navLetters = navLinks.flatMap(l => Array.from(l.querySelectorAll('.letter')));
  let navTicking = false;

  function applyNavMagnet(mx, my){
    if (!navOverlay || !navOverlay.classList.contains('open')) { navTicking = false; return; }
    navLetters.forEach(span => {
      const rect = span.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - mx, dy = cy - my;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const radius = 80;
      if (dist < radius && dist > 0.01) {
        const force = 1 - dist / radius;
        const angle = Math.atan2(dy, dx);
        const push = force * 16;
        span.style.transform = `translate(${Math.cos(angle)*push}px, ${Math.sin(angle)*push}px) scale(${1 + force*0.3})`;
      } else {
        span.style.transform = '';
      }
    });
    navTicking = false;
  }

  window.addEventListener('mousemove', (e) => {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(() => applyNavMagnet(e.clientX, e.clientY));
    }
  }, { passive:true });
}

/* ---- Custom cursor ---- */
const ring = document.getElementById('cursorRing');
if (ring) {
  if (!isCoarsePointer && !reduceMotion) {
    let cx = window.innerWidth/2, cy = window.innerHeight/2, tx = cx, ty = cy;
    window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    function loop(){
      cx += (tx - cx) * 0.45;
      cy += (ty - cy) * 0.45;
      ring.style.left = cx + 'px';
      ring.style.top = cy + 'px';
      requestAnimationFrame(loop);
    }
    loop();
    document.querySelectorAll('a, .work-item, .btn, [data-cursor-big]').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('big'));
      el.addEventListener('mouseleave', () => ring.classList.remove('big'));
    });
  } else {
    ring.style.display = 'none';
  }
}
