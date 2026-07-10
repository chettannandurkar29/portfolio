// ---------- Hero video: autoplay with its own audio, no tap required ----------
const heroVideo = document.getElementById('heroVideo');
if (heroVideo) {
  const tryUnmutedPlay = () => heroVideo.play();
  let audioUnlocked = false;

  const unlockHeroAudio = () => {
    if (audioUnlocked) {
      return;
    }

    audioUnlocked = true;
    heroVideo.muted = false;
    heroVideo.play().catch(() => {});

    ['pointerdown', 'click', 'touchstart', 'keydown'].forEach((evt) =>
      window.removeEventListener(evt, unlockHeroAudio)
    );
  };

  heroVideo.playsInline = true;
  heroVideo.preload = 'auto';
  heroVideo.muted = false;
  heroVideo.load();

  tryUnmutedPlay().catch(() => {
    // Some browsers still require a user gesture for audible autoplay.
    // Keep the media loaded so the first interaction can start it instantly.
    heroVideo.muted = false;
  });

  ['pointerdown', 'click', 'touchstart', 'keydown'].forEach((evt) =>
    window.addEventListener(evt, unlockHeroAudio, { passive: true })
  );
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

window.addEventListener('resize', () => {
  if (heroVideo && window.matchMedia('(max-width: 860px)').matches) {
    heroVideo.muted = true;
  }
}, { passive: true });

// ---------- Contact form (placeholder submit) ----------
const EMAILJS_PUBLIC_KEY = 'vmqg9pkEnUnNTB2KB';
const EMAILJS_SERVICE_ID = 'service_o4zp5to';
const EMAILJS_TEMPLATE_ID = 'template_0ev47br';

if (window.emailjs) {
  window.emailjs.init(EMAILJS_PUBLIC_KEY);
}

const form = document.getElementById('contactForm');
const status = document.getElementById('contactStatus');
if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const defaultButtonLabel = submitButton ? submitButton.textContent : 'Send message';

  const setStatus = (message) => {
    if (status) {
      status.textContent = message;
    }
  };

  const setSubmitting = (isSubmitting) => {
    if (!submitButton) {
      return;
    }

    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? 'Sending...' : defaultButtonLabel;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (!name || !email || !subject || !message) {
      setStatus('Please fill in all required fields before sending.');
      return;
    }

    if (!window.emailjs || !EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
      setStatus('Email service is not configured yet. Please add your EmailJS IDs first.');
      return;
    }

    try {
      setSubmitting(true);
      setStatus('Sending...');

      await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: name,
        reply_to: email,
        from_email: email,
        to_email: 'chettannandurkar.edu@gmail.com',
        to_name: 'Chetan Nandurkar',
        subject,
        message,
        name,
        email,
      });

      setStatus('Thank you! Your message has been sent successfully.');
      form.reset();
    } catch (error) {
      console.error('EmailJS send failed:', error);
      const errorMessage = error?.text || error?.message || 'Please check your EmailJS service, template, and authorized origin settings.';
      setStatus(`Sorry, your message could not be sent right now. ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  });
}
