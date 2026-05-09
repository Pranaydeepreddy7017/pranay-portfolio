/* ============================================================
   PARTICLE CANVAS
   ============================================================ */
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

const PARTICLE_COUNT = 80;
const CONNECTION_DIST = 125;

let particles = [];
const mouse = { x: -500, y: -500 };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticles() {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.2 + 0.4,
      a: Math.random() * 0.38 + 0.08,
    });
  }
}

function updateParticles() {
  for (const p of particles) {
    const dx = p.x - mouse.x;
    const dy = p.y - mouse.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 62500) {
      const d = Math.sqrt(d2);
      const f = (250 - d) / 250 * 0.35;
      p.vx += (dx / d) * f;
      p.vy += (dy / d) * f;
    }
    p.vx *= 0.978;
    p.vy *= 0.978;
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    else if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    else if (p.y > canvas.height) p.y = 0;
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < CONNECTION_DIST) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(94,234,212,${(1 - d / CONNECTION_DIST) * 0.13})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(94,234,212,${p.a})`;
    ctx.fill();
  }
}

function animateParticles() {
  updateParticles();
  drawParticles();
  requestAnimationFrame(animateParticles);
}

resizeCanvas();
createParticles();
animateParticles();

window.addEventListener('resize', () => {
  resizeCanvas();
  createParticles();
});

document.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  cursorDot.style.transform = `translate(${mx - 4}px, ${my - 4}px)`;
});

(function animateCursor() {
  rx += (mx - rx) * 0.1;
  ry += (my - ry) * 0.1;
  cursorRing.style.transform = `translate(${rx - 16}px, ${ry - 16}px)`;
  requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a, button, .project-card, .skill-pill, .stat-card').forEach((el) => {
  el.addEventListener('mouseenter', () => cursorRing.classList.add('expanded'));
  el.addEventListener('mouseleave', () => cursorRing.classList.remove('expanded'));
});

/* ============================================================
   TYPEWRITER
   ============================================================ */
const typewriterEl = document.getElementById('typewriter');
const words = [
  'AI-powered retrieval pipelines',
  'voice agent infrastructure',
  'production-grade CI/CD systems',
  'distributed microservices',
];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;

function type() {
  const current = words[wordIndex];
  if (isDeleting) {
    typewriterEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
  } else {
    typewriterEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
  }

  let delay = isDeleting ? 40 : 72;
  if (!isDeleting && charIndex === current.length) {
    delay = 2200;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    delay = 300;
  }

  setTimeout(type, delay);
}

setTimeout(type, 1200);

/* ============================================================
   STAT COUNTER ANIMATION
   ============================================================ */
function animateCounter(el) {
  if (el.dataset.animated) return;
  el.dataset.animated = '1';

  const isFloat = el.classList.contains('stat-float');
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now();

  function step(ts) {
    const t = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    if (isFloat) {
      el.textContent = (eased * target).toFixed(2);
    } else {
      el.textContent = Math.floor(eased * target) + suffix;
    }
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = isFloat ? target.toFixed(2) : target + suffix;
  }

  requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.hero-stats').forEach((el) => statObserver.observe(el));

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 70);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

/* ============================================================
   PROJECT CARD 3D TILT + SPOTLIGHT
   ============================================================ */
document.querySelectorAll('.project-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = ((y - cy) / cy) * -5;
    const ry = ((x - cx) / cx) * 5;

    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    card.style.setProperty('--spotlight-x', `${x}px`);
    card.style.setProperty('--spotlight-y', `${y}px`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.45s ease, border-color 0.3s, box-shadow 0.3s';
    setTimeout(() => { card.style.transition = ''; }, 450);
  });
});

/* ============================================================
   NAV — SCROLL BEHAVIOR
   ============================================================ */
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ============================================================
   MOBILE HAMBURGER MENU
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

document.querySelectorAll('.mobile-nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  });
});
