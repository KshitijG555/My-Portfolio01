/* ===== 1. MOBILE MENU ===== */
const menuBtn = document.getElementById('menu-toggle');
const nav = document.getElementById('site-nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

/* ===== 2. SMOOTH SCROLLING ===== */
// Every link that starts with # scrolls smoothly and closes the mobile menu
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const id = link.getAttribute('href');
    const target = id.length > 1 ? document.querySelector(id) : null;
    if (!target) { if (id === '#') event.preventDefault(); return; }   // placeholder links do nothing
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setMenu(false);
  });
});

/* ===== 4. CONTACT FORM VALIDATION ===== */
const form = document.getElementById('contact-form');
const statusBox = document.getElementById('form-status');

function setError(input, message) {
  document.getElementById(input.id + '-error').textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

form.addEventListener('submit', event => {
  event.preventDefault();                          // stop the page from reloading
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();
  let valid = true;

  setError(nameInput, name ? '' : 'Please enter your name.');
  if (!name) valid = false;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let emailMsg = '';
  if (!email) emailMsg = 'Please enter your email.';
  else if (!emailPattern.test(email)) emailMsg = 'Enter a valid email, like name@example.com.';
  setError(emailInput, emailMsg);
  if (emailMsg) valid = false;

  setError(messageInput, message ? '' : 'Please write a message.');
  if (!message) valid = false;

  if (!valid) {
    statusBox.className = 'fail';
    statusBox.textContent = 'Please fix the highlighted fields and try again.';
    return;
  }

  // GitHub Pages has no server, so we open the visitor's email app with the message filled in
  const subject = encodeURIComponent('Portfolio message from ' + name);
  const body = encodeURIComponent(message + '\n\nFrom: ' + name + ' (' + email + ')');
  window.location.href = 'mailto:' + form.dataset.email + '?subject=' + subject + '&body=' + body;

  statusBox.className = 'success';
  statusBox.textContent = 'Thanks, ' + name + '. Your email app should open with the message ready to send.';
  form.reset();
});

/* ===== 5. FOOTER YEAR ===== */
document.getElementById('year').textContent = new Date().getFullYear();


/* ===== 6. CURSOR SWARM =====
   Inspired by "Swarm" by Joel Califa. This is my own small version:
   three labelled cursors fly to each part of the page and reveal it as you scroll.
   To remove the effect, delete this section and the "9. SWARM" block in style.css. */
(function () {
  // Skip for people who turned animations off, or very old browsers
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  // Touch screens have no hover, so there the parts just fade in without cursors
  const showCursors = window.matchMedia('(hover: hover)').matches;

  // The parts of the page that get built
  const items = document.querySelectorAll(
    '.hero .kicker, .hero h1, .hero .lede, .hero .actions, .stats, .hero-photo, ' +
    '.label, h2, .about-photo, .about-text, .edu-card, .skill, .project-card, .path, .log, .contact-links, #contact-form'
  );
  // Calm colors that fit the page (change the names or colors here)
  const agents = [
    { name: 'Layout', color: '#a3e635' },
    { name: 'Text', color: '#e5e7eb' },
    { name: 'Style', color: '#94a3b8' }
  ];
  const queue = [];       // parts waiting for a cursor
  let idleTimer;

  // Create the cursors (an arrow + a small name tag)
  if (showCursors) {
    agents.forEach((agent, i) => {
      agent.busy = false;
      agent.el = document.createElement('div');
      agent.el.className = 'swarm-cursor';
      agent.el.style.setProperty('--c', agent.color);
      agent.el.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 9-7 2-3 7z" fill="currentColor"/></svg>' +
        '<span>' + agent.name + '</span>';
      agent.el.style.transform = 'translate(' + (80 + i * 120) + 'px, -40px)';   // start above the screen
      document.body.appendChild(agent.el);
    });
  }

  // Give each free cursor the next waiting part
  function run() {
    clearTimeout(idleTimer);
    agents.forEach(agent => {
      if (agent.busy || queue.length === 0) return;
      const target = queue.shift();
      const box = target.getBoundingClientRect();
      const x = Math.max(10, Math.min(box.left + Math.min(box.width / 2, 200), window.innerWidth - 90));
      const y = Math.max(10, Math.min(box.top + Math.min(box.height / 2, 40), window.innerHeight - 30));

      agent.busy = true;
      agent.el.classList.add('active');
      agent.el.style.transform = 'translate(' + x + 'px, ' + y + 'px)';   // CSS animates the move

      setTimeout(() => {                         // cursor has arrived: reveal the part
        target.classList.remove('swarm-hide');
        agent.busy = false;
        run();
      }, 600);
    });
    // When all cursors are finished, fade them out
    if (queue.length === 0 && agents.every(a => !a.busy)) {
      idleTimer = setTimeout(() => agents.forEach(a => a.el.classList.remove('active')), 1500);
    }
  }

  // Parts start hidden and join the queue when they scroll into view
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      watcher.unobserve(entry.target);
      if (showCursors) queue.push(entry.target);
      else entry.target.classList.remove('swarm-hide');
    });
    if (showCursors) run();
  }, { threshold: 0.15 });

  items.forEach(item => {
    item.classList.add('swarm-item', 'swarm-hide');
    watcher.observe(item);
  });
})();

/* ===== 7. ACTIVE NAV LINK (highlights the section you are reading) ===== */
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(section => spy.observe(section));
