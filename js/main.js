const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

(function () {
  const loader = document.querySelector('.loader');
  if (!loader) { document.body.classList.add('ready'); return; }
  const fill = loader.querySelector('.loader-bar-fill');

  requestAnimationFrame(() => { if (fill) fill.style.width = '70%'; });

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    if (fill) fill.style.width = '100%';
    setTimeout(() => {
      loader.classList.add('loaded');
      document.body.classList.add('ready');
    }, 350);
    setTimeout(() => loader.remove(), 1000);
  };

  window.addEventListener('load', finish);
  setTimeout(finish, 3500);
})();

let lenis = null;
if (!reduceMotion && typeof Lenis !== 'undefined') {
  lenis = new Lenis({
    duration: 1.1,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.documentElement.classList.add('lenis-on');
}

const burger   = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

burger?.addEventListener('click', () => navLinks.classList.toggle('open'));

document.querySelectorAll('a[href^="#"]').forEach(a => {
  const id = a.getAttribute('href');
  if (!id || id.length < 2) return;
  a.addEventListener('click', (e) => {
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    navLinks?.classList.remove('open');
    if (lenis) lenis.scrollTo(target, { offset: -68 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });
});

const nav = document.getElementById('nav');
const onScroll = () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
};
if (lenis) lenis.on('scroll', onScroll);
else window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const navMap = {};
document.querySelectorAll('.nav-link').forEach(l => {
  navMap[l.getAttribute('href').slice(1)] = l;
});
const spy = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && navMap[e.target.id]) {
      Object.values(navMap).forEach(x => x.classList.remove('active'));
      navMap[e.target.id].classList.add('active');
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => {
  if (navMap[s.id]) spy.observe(s);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger').forEach(el => {
  if (el.classList.contains('stagger')) {
    [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
  }
  revealObserver.observe(el);
});

const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
if (!reduceMotion && parallaxEls.length) {
  const updateParallax = () => {
    const vh = window.innerHeight;
    parallaxEls.forEach(el => {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2) - vh / 2;
      const f = parseFloat(el.dataset.parallax) || 0;
      const py = Math.max(-80, Math.min(80, offset * f));
      el.style.setProperty('--py', py.toFixed(1) + 'px');
    });
  };
  if (lenis) lenis.on('scroll', updateParallax);
  else window.addEventListener('scroll', updateParallax, { passive: true });
  window.addEventListener('resize', updateParallax);
  updateParallax();
}

document.querySelectorAll('[data-ba]').forEach(slider => {
  let dragging = false;

  const setPos = (clientX) => {
    const r = slider.getBoundingClientRect();
    let p = ((clientX - r.left) / r.width) * 100;
    p = Math.max(2, Math.min(98, p));
    slider.style.setProperty('--pos', p + '%');
  };
  const point = (e) => (e.touches ? e.touches[0].clientX : e.clientX);

  const start = (e) => { dragging = true; slider.classList.add('dragging'); setPos(point(e)); };
  const move  = (e) => { if (dragging) setPos(point(e)); };
  const end   = () => { dragging = false; slider.classList.remove('dragging'); };

  slider.addEventListener('mousedown', start);
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  slider.addEventListener('touchstart', start, { passive: true });
  slider.addEventListener('touchmove', move, { passive: true });
  slider.addEventListener('touchend', end);
});

if (!reduceMotion) {
  const baObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.setProperty('--pos', '50%');
        baObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('[data-ba]').forEach(s => baObserver.observe(s));
} else {
  document.querySelectorAll('[data-ba]').forEach(s => s.style.setProperty('--pos', '50%'));
}

const animateCount = (el) => {
  const raw = el.dataset.count;
  const target = parseFloat(raw);
  const decimals = (raw.split('.')[1] || '').length;
  const dur = 1300;
  let startT = null;
  const step = (t) => {
    if (!startT) startT = t;
    const p = Math.min(1, (t - startT) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = target * eased;
    el.textContent = decimals
      ? val.toFixed(decimals).replace('.', ',')
      : Math.round(val).toString();
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      if (!reduceMotion) animateCount(e.target);
      countObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.9 });
document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.closest('.faq-item');
    const willOpen = !item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(other => other.classList.remove('open'));
    if (willOpen) item.classList.add('open');
  });
});

function enviarWA() {
  const nome = document.getElementById('nome')?.value.trim();
  const trat = document.getElementById('trat')?.value;
  const msg  = document.getElementById('msg')?.value.trim();

  if (!nome) { alert('Por favor, informe seu nome.'); return; }

  let texto = `Olá, Dra. Beatriz! Meu nome é *${nome}*.`;
  if (trat) texto += `\nTenho interesse em: *${trat}*.`;
  if (msg)  texto += `\n\n${msg}`;
  texto += '\n\nGostaria de agendar uma avaliação. 😊';

  window.open(`https://wa.me/16997574822?text=${encodeURIComponent(texto)}`, '_blank');
}
