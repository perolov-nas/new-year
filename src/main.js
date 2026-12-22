import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitToChars(el, className = 'char') {
  if (!el) return [];
  const text = el.textContent;
  el.textContent = '';
  const chars = [];
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = ch === ' ' ? '\u00a0' : ch;
    el.appendChild(span);
    chars.push(span);
  }
  return chars;
}

function splitToWords(el) {
  if (!el) return [];
  const raw = el.textContent.trim();
  el.textContent = '';
  const words = [];
  raw.split(/\s+/).forEach((word, i) => {
    const wrap = document.createElement('span');
    wrap.className = 'word';
    const inner = document.createElement('span');
    inner.className = 'word-inner';
    inner.textContent = word;
    wrap.appendChild(inner);
    el.appendChild(wrap);
    if (i < raw.split(/\s+/).length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
    words.push(inner);
  });
  return words;
}

function initParticles() {
  if (reduced) return;
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const dots = [];
  const n = Math.min(100, Math.floor(window.innerWidth / 12));

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < n; i++) {
    dots.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: Math.random() * -0.6 - 0.1,
      a: Math.random() * 0.55 + 0.15,
      c: Math.random() > 0.5 ? '#ff3366' : '#ffc14d',
    });
  }

  (function loop() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) d.y = h + 10;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.c;
      ctx.globalAlpha = d.a;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })();
}

function initCursorGlow() {
  if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  document.body.classList.add('has-pointer');
  const xTo = gsap.quickTo(glow, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(glow, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });
}

function initMarquee() {
  if (reduced) return;
  const inner = document.querySelector('.marquee-inner');
  if (!inner) return;
  gsap.to(inner, {
    xPercent: -50,
    ease: 'none',
    duration: 22,
    repeat: -1,
  });
}

function initLoader() {
  const loader = document.getElementById('loader');
  const done = () => loader?.classList.add('is-done');

  if (reduced) {
    done();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        done();
        resolve();
      },
    });
    tl.to('.loader__ring', { rotate: 360, duration: 0.9, ease: 'power2.inOut' })
      .to('.loader', { opacity: 0, duration: 0.4, delay: 0.1 })
      .set('.loader', { display: 'none' });
  });
}

function prepareHeroIntro() {
  if (reduced) {
    gsap.set(['.photo-card__motion', '.hero__kicker', '.hero__title', '.hero__subtitle', '.hero__bg-text'], {
      opacity: 1,
    });
    return;
  }

  gsap.set('.photo-card__motion', { opacity: 0, scale: 0.85, y: 60 });
  gsap.set('.hero__kicker', { opacity: 0, letterSpacing: '0.6em' });
  gsap.set(['.hero__title', '.hero__subtitle'], { opacity: 0 });
  gsap.set('.hero__bg-text', { scale: 1.15, opacity: 0 });
}

function initHeroIntro() {
  const titleChars = splitToChars(document.querySelector('[data-split-title]'));
  const subWords = splitToWords(document.querySelector('[data-split-sub]'));

  if (reduced) {
    gsap.set([titleChars, subWords, '.photo-card__motion', '.hero__kicker', '.hero__title', '.hero__subtitle'], {
      opacity: 1,
      clearProps: 'transform',
    });
    return Promise.resolve();
  }

  gsap.set('.photo-card__motion', { opacity: 0, scale: 0.85, y: 60 });
  gsap.set(titleChars, { yPercent: 120, opacity: 0, rotate: 8 });
  gsap.set(subWords, { yPercent: 110 });
  gsap.set('.hero__kicker', { opacity: 0, letterSpacing: '0.6em' });
  gsap.set('.hero__bg-text', { scale: 1.15, opacity: 0 });
  gsap.set('.hero__title', { opacity: 1 });
  gsap.set('.hero__subtitle', { opacity: 1 });

  const introDone = new Promise((resolve) => {
    gsap
      .timeline({ defaults: { ease: 'power4.out' }, onComplete: resolve })
      .to('.hero__bg-text', { scale: 1, opacity: 1, duration: 1.4 })
      .to(
        titleChars,
        {
          yPercent: 0,
          opacity: 1,
          rotate: 0,
          duration: 1,
          stagger: 0.035,
        },
        '-=0.9',
      )
      .to('.hero__kicker', { opacity: 1, letterSpacing: '0.35em', duration: 0.8 }, '-=0.6')
      .to(subWords, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out' }, '-=0.5')
      .to(
        '.photo-card__motion',
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: 'back.out(1.4)',
        },
        '-=0.7',
      );
  });

  gsap.to('.hero__bg-text', {
    y: 80,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  });

  return introDone;
}

function initHeroParallax() {
  if (reduced) return;

  document.querySelectorAll('.photo-card').forEach((card) => {
    const depth = parseFloat(card.getAttribute('data-depth') || '0.1');
    gsap.fromTo(
      card,
      { y: 0 },
      {
        y: depth * 200,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      },
    );
  });

  gsap.utils.toArray('.photo-card__frame img').forEach((img) => {
    gsap.to(img, {
      y: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  const wrap = document.querySelector('[data-hero-parallax]');
  if (wrap && window.matchMedia('(pointer: fine)').matches) {
    wrap.querySelectorAll('[data-depth]').forEach((card) => {
      const motion = card.querySelector('.photo-card__motion');
      if (!motion) return;
      const depth = parseFloat(card.getAttribute('data-depth') || '0.1');
      const xTo = gsap.quickTo(motion, 'x', { duration: 0.6, ease: 'power2' });
      const yTo = gsap.quickTo(motion, 'y', { duration: 0.6, ease: 'power2' });
      window.addEventListener('mousemove', (e) => {
        const cx = (e.clientX / window.innerWidth - 0.5) * 40 * depth;
        const cy = (e.clientY / window.innerHeight - 0.5) * 40 * depth;
        xTo(cx);
        yTo(cy);
      });
    });
  }
}

function initReveals() {
  if (reduced) {
    gsap.set('.reveal-up', { opacity: 1, y: 0 });
    return;
  }

  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 70,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
    });
  });
}

function initCrewTilt() {
  if (reduced) return;

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    const img = card.querySelector('.crew-card__img');
    if (!img) return;

    const rotX = gsap.quickTo(img, 'rotateX', { duration: 0.4, ease: 'power2' });
    const rotY = gsap.quickTo(img, 'rotateY', { duration: 0.4, ease: 'power2' });

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rotY(px * 14);
      rotX(-py * 14);
    });
    card.addEventListener('mouseleave', () => {
      rotX(0);
      rotY(0);
    });
  });

  const cards = gsap.utils.toArray('.crew-card');
  const crewRotations = [-2, 0, 2, -1.5];

  gsap.set(cards, { transformOrigin: 'center bottom' });

  gsap.from(cards, {
    y: 56,
    opacity: 0,
    rotate: (i) => crewRotations[i] ?? 0,
    duration: 1,
    stagger: 0.14,
    ease: 'power3.out',
    clearProps: 'rotate',
    scrollTrigger: {
      trigger: '.crew__grid',
      start: 'top 85%',
      toggleActions: 'play none none none',
      once: true,
    },
  });
}

function initRulesScroll() {
  const section = document.querySelector('[data-rules-section]');
  const track = document.querySelector('.rules-track');
  const bar = document.querySelector('.rules-pin__bar-fill');
  const counter = document.getElementById('rule-current');
  const cards = gsap.utils.toArray('[data-rule]');

  if (!section || !track) return;

  if (reduced) return;

  const scrollDistance = () => {
    const distance = track.scrollWidth - window.innerWidth + 64;
    return distance > 0 ? -distance : 0;
  };

  const sticky = section.querySelector('.rules-pin__sticky');

  gsap.to(track, {
    x: scrollDistance,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      pin: sticky || true,
      start: 'top top',
      end: () => {
        const travel = Math.abs(scrollDistance());
        return travel > 0 ? `+=${travel}` : '+=1';
      },
      scrub: 1,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        if (bar) gsap.set(bar, { scaleX: self.progress });
        const idx = Math.min(cards.length - 1, Math.floor(self.progress * cards.length));
        if (counter) counter.textContent = String(idx + 1).padStart(2, '0');
        cards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
      },
    },
  });
}

function initFinalePulse() {
  if (reduced) return;
  gsap.to('.finale__glow', {
    scale: 1.25,
    opacity: 0.6,
    duration: 2.5,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}

async function boot() {
  prepareHeroIntro();
  initParticles();
  initCursorGlow();
  initMarquee();
  await initLoader();
  await initHeroIntro();
  initHeroParallax();
  initReveals();
  initCrewTilt();
  initRulesScroll();
  initFinalePulse();
  ScrollTrigger.refresh();
}

window.addEventListener('load', () => ScrollTrigger.refresh());
boot();