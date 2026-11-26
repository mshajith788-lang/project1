'use strict';

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

// Request flow demo
const sendBtn = document.getElementById('sendBtn');
const logEl = document.getElementById('flowLog');
const packet = document.querySelector('.packet');
const nodes = {
  client: document.querySelector('[data-node="client"]'),
  api: document.querySelector('[data-node="api"]'),
  db: document.querySelector('[data-node="db"]')
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function moveTo(node) {
  const track = node.parentElement;
  packet.style.top = (node.offsetTop + node.offsetHeight / 2 - packet.offsetHeight / 2) + 'px';
  Object.values(nodes).forEach(n => n.classList.remove('on'));
  node.classList.add('on');
}

async function runFlow() {
  sendBtn.disabled = true;
  packet.style.opacity = 1;
  const step = reduceMotion ? 300 : 800;
  const steps = [
    [nodes.client, 'Browser sends GET /api/projects.'],
    [nodes.api, 'API checks the session token and validates the request.'],
    [nodes.db, 'Database runs a query and returns 4 rows.'],
    [nodes.api, 'API formats the rows as JSON.'],
    [nodes.client, 'Browser renders the project list. Done in 84 ms.']
  ];
  for (const [node, text] of steps) {
    moveTo(node);
    logEl.textContent = text;
    await wait(step);
  }
  await wait(600);
  Object.values(nodes).forEach(n => n.classList.remove('on'));
  packet.style.opacity = 0;
  logEl.textContent = 'Click to follow another request.';
  sendBtn.disabled = false;
}
sendBtn.addEventListener('click', runFlow);

// Project filters
const chips = document.querySelectorAll('.chip');
const projects = document.querySelectorAll('.project');
chips.forEach(chip => chip.addEventListener('click', () => {
  chips.forEach(c => {
    const active = c === chip;
    c.classList.toggle('active', active);
    c.setAttribute('aria-pressed', String(active));
  });
  const f = chip.dataset.filter;
  projects.forEach(p => { p.hidden = !(f === 'all' || p.dataset.cat === f); });
}));

// Contact form: validate, then open the visitor's email app.
// Replace this with a fetch() to your own backend when you have one.
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const rules = {
  name: v => v.trim().length >= 2 || 'Enter your name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
  message: v => v.trim().length >= 10 || 'Write at least 10 characters.'
};
form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;
  for (const [field, check] of Object.entries(rules)) {
    const input = form.elements[field];
    const result = check(input.value);
    const err = form.querySelector(`[data-for="${field}"]`);
    err.textContent = result === true ? '' : result;
    input.setAttribute('aria-invalid', result === true ? 'false' : 'true');
    if (result !== true) valid = false;
  }
  if (!valid) { status.textContent = 'Fix the highlighted fields and send again.'; return; }
  const { name, email, message } = form.elements;
  const subject = encodeURIComponent('Portfolio message from ' + name.value.trim());
  const body = encodeURIComponent(message.value.trim() + '\n\n' + name.value.trim() + ' (' + email.value.trim() + ')');
  window.location.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
  status.textContent = 'Opening your email app. Thanks for reaching out.';
  form.reset();
});
