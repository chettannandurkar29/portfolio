// ---------- Hero video: autoplay with its own audio, no tap required ----------
const heroVideo = document.getElementById('heroVideo');
if (heroVideo) {
  const tryUnmutedPlay = () => heroVideo.play();

  tryUnmutedPlay().catch(() => {
    // Browser blocked audio autoplay — play muted for now, then unmute
    // as soon as the visitor interacts with the page in any way.
    heroVideo.muted = true;
    heroVideo.play().catch(() => {});

    const unmuteOnFirstInteraction = () => {
      heroVideo.muted = false;
      heroVideo.play().catch(() => {});
      ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((evt) =>
        window.removeEventListener(evt, unmuteOnFirstInteraction)
      );
    };
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((evt) =>
      window.addEventListener(evt, unmuteOnFirstInteraction, { passive: true, once: true })
    );
  });
}

// ---------- Nav scroll state ----------
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 20);
}, { passive: true });

// ---------- Terminal typewriter (hero signature element) ----------
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const terminalBody = document.getElementById('terminalBody');

const lines = [
  { text: '> name', cls: 'muted' },
  { text: 'Chetan Nandurkar · Full Stack & Data Science Developer', cls: 'amber', pauseAfter: 350 },
  { text: '> focus', cls: 'muted' },
  { text: 'MERN, AI integration, and machine learning solutions', cls: 'sage' },
];

function typeLines(container, lineData, speed = 26) {
  let li = 0, ci = 0;
  container.innerHTML = '';
  const lineEls = [];

  function step() {
    if (li >= lineData.length) {
      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      container.appendChild(cursor);
      return;
    }
    const current = lineData[li];
    if (ci === 0) {
      const el = document.createElement('div');
      el.className = current.cls || '';
      container.appendChild(el);
      lineEls.push(el);
    }
    const el = lineEls[li];
    el.textContent = current.text.slice(0, ci + 1);
    ci++;
    if (ci <= current.text.length) {
      setTimeout(step, speed);
    } else {
      li++; ci = 0;
      setTimeout(step, current.pauseAfter || 180);
    }
  }
  step();
}

if (terminalBody) {
  if (prefersReduced) {
    terminalBody.innerHTML = lines.map(l => `<div class="${l.cls || ''}">${l.text}</div>`).join('');
  } else {
    typeLines(terminalBody, lines);
  }
}

// ---------- Scroll reveal ----------
const revealTargets = document.querySelectorAll('.h2, .about__lead, .about__facts, .skill-card, .timeline-card, .project-card, .experience-card, .module-card, .contact__grid');
revealTargets.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => observer.observe(el));

// ---------- Mobile nav burger (simple toggle) ----------
const burger = document.getElementById('burger');
if (burger) {
  burger.addEventListener('click', () => {
    const links = document.querySelector('.nav__links');
    const cta = document.querySelector('.nav__cta');
    const open = links.style.display === 'flex';
    links.style.display = open ? 'none' : 'flex';
    cta.style.display = open ? 'none' : 'inline-block';
    if (!open) {
      links.style.position = 'fixed';
      links.style.top = '64px';
      links.style.right = '5vw';
      links.style.flexDirection = 'column';
      links.style.background = '#1F2933';
      links.style.padding = '18px 22px';
      links.style.borderRadius = '10px';
      links.style.border = '1px solid rgba(242,239,233,0.09)';
      links.style.gap = '16px';
    }
  });
}

// ---------- Contact form (placeholder submit) ----------
const form = document.getElementById('contactForm');
const status = document.getElementById('contactStatus');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const mailto = `mailto:chettannandurkar.edu@gmail.com?subject=Portfolio contact from ${encodeURIComponent(data.get('name'))}&body=${encodeURIComponent(data.get('message') + '\n\nFrom: ' + data.get('email'))}`;
    window.location.href = mailto;
    status.textContent = 'Opening your email app…';
  });
}
