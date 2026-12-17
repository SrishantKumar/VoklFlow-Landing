const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const examples = {
  Clean: $('#transcript').textContent,
  Email: 'Hi team, can we meet on Friday instead? I’ll send the updated deck before then.',
  Chat: 'Let’s meet Friday instead. I’ll send the new deck!',
  Notes: '• Move the meeting to Friday.\n• Send the updated deck to the team.',
  Raw: 'Um, let’s move the meeting to Thursday, actually Friday, and send the updated deck to the team.'
};
for (const wave of all('.wave')) {
  for (let i = 0; i < 32; i++) {
    const bar = document.createElement('i');
    bar.style.height = (6 + (i + 5) * (1 + .72 * Math.sin(i * .64) + .48 * Math.sin(i * 2.47))) + 'px';
    bar.style.animationDelay = -(i % 11) * .08 + 's';
    wave.append(bar);
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame, currentStyle = 'Clean';
function play(style) {
  currentStyle = style;
  cancelAnimationFrame(frame);
  const text = examples[style];
  const start = performance.now();
  const transcript = $('#transcript');
  const sound = $('.sound');
  sound.classList.add('playing');
  function tick(time) {
    const progress = reduced.matches ? 1 : Math.min(1, (time - start) / 1700);
    transcript.textContent = text.slice(0, Math.ceil(text.length * progress));
    if (progress < 1) frame = requestAnimationFrame(tick);
    else {
      sound.classList.remove('playing');
      $('#status').textContent = style + ' example. ' + text;
    }
  }
  frame = requestAnimationFrame(tick);
}
for (const button of all('.modes button')) {
  button.onclick = () => {
    for (const item of all('.modes button')) item.setAttribute('aria-pressed', String(item === button));
    play(button.textContent);
  };
}
$('#speak').onclick = $('#replay').onclick = () => play(currentStyle);

function choosePlatform(platform) {
  for (const button of all('[data-platform]')) {
    button.setAttribute('aria-pressed', String(button.dataset.platform === platform));
  }
  for (const element of all('[data-os]')) element.hidden = element.dataset.os !== platform;
}
for (const button of all('[data-platform]')) button.onclick = () => choosePlatform(button.dataset.platform);
// iPadOS can report a desktop Mac user agent. Keep the chooser for touch devices on macOS.
const desktop = /Windows NT/.test(navigator.userAgent) ? 'win'
  : /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2 ? 'mac' : null;
if (desktop) {
  choosePlatform(desktop);
  const badge = $('.version');
  const installer = $('[data-installer="' + desktop + '"]');
  badge.href = installer.href;
  badge.title = installer.textContent;
  badge.setAttribute('aria-label', badge.textContent.trim() + ' — ' + installer.textContent);
}

const format = n => Math.abs(n).toLocaleString('en-US', {maximumFractionDigits:1});
function calculate() {
  const [words, typing, voice, days] = all('.calculator input').map(input => {
    const value = Number(input.value);
    const unit = ['typing','voice'].includes(input.id) ? ' wpm' : '';
    $('output[for="'+input.id+'"]').textContent = format(value) + unit;
    input.setAttribute('aria-valuetext', format(value) + unit);
    return value;
  });
  const minutes = words / typing - words / voice;
  const hours = minutes * days / 60;
  $('#hours').textContent = format(hours);
  $('.units').textContent = hours < 0 ? 'extra hours per year' : 'hours saved per year';
  $('#days').textContent = !minutes ? 'Both methods take the same time.' :
    minutes < 0 ? 'Typing is faster by about ' + format(minutes) + ' minutes a day.' :
    'About ' + format(minutes) + ' minutes a day, or ' + format(hours / 8) + ' eight-hour workdays a year.';
}
$('.calculator').addEventListener('input', calculate);
calculate();

function revealGuide() {
  if (location.hash === '#local-whisper') $('#local-whisper').open = true;
}
window.addEventListener('hashchange', revealGuide);
$('a[href="#local-whisper"]').addEventListener('click', () => { $('#local-whisper').open = true; });
revealGuide();

// This is a local illustration. No microphone or system-wide key listener.
const desk = $('.desk'), mini = $('.mini'), grip = $('#move');
function place(x, y) {
  const clamp = (value, max) => Math.max(0, Math.min(max, value));
  mini.style.left = clamp(x, desk.clientWidth - mini.offsetWidth) + 'px';
  mini.style.top = clamp(y, desk.clientHeight - mini.offsetHeight) + 'px';
}
let grab;
grip.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  grip.setPointerCapture(event.pointerId);
  const rect = mini.getBoundingClientRect();
  grab = {x:event.clientX - rect.left, y:event.clientY - rect.top};
};
grip.onpointermove = event => {
  if (!grab || !grip.hasPointerCapture(event.pointerId)) return;
  const rect = desk.getBoundingClientRect();
  place(event.clientX - rect.left - grab.x, event.clientY - rect.top - grab.y);
};
grip.onlostpointercapture = () => { grab = null; };
grip.onkeydown = event => {
  const step = {ArrowLeft:[-12,0], ArrowRight:[12,0], ArrowUp:[0,-12], ArrowDown:[0,12]}[event.key];
  if (!Array.isArray(step)) return;
  event.preventDefault();
  place(mini.offsetLeft + step[0], mini.offsetTop + step[1]);
};
new ResizeObserver(() => {
  if (mini.style.left) place(mini.offsetLeft, mini.offsetTop);
}).observe(desk);

let timer;
function sample(phase) {
  clearTimeout(timer);
  const draft = $('#draft'), label = $('#mic-label');
  if (!phase) {
    delete mini.dataset.phase;
    label.textContent = 'Dictate';
    draft.textContent = 'Let’s meet at three.';
    return;
  }
  mini.dataset.phase = phase;
  const listening = phase === 'listening';
  label.textContent = listening ? 'Listening…' : 'Transcribing…';
  draft.textContent = '';
  timer = setTimeout(() => sample(listening ? 'busy' : null), listening ? 1800 : 760);
}
$('#try-mic').onclick = () => sample('listening');
reduced.addEventListener('change', () => {
  if (reduced.matches) sample(null);
});
const observer = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    if (reduced.matches) continue;
    if (target === $('.demo')) play(currentStyle);
    else if (target === desk) sample('listening');
    else target.classList.add('entered');
  }
}, {threshold:0.18});
all('.demo,.desk,.features>h2,.grid article,.split>div,.guide>*,.faq>div,#download h2').forEach(el => observer.observe(el));

const demo = $('.demo'), motion = $('#motion');
motion.onclick = () => {
  const paused = demo.classList.toggle('paused');
  motion.title = paused ? 'Resume waveform' : 'Pause waveform';
  motion.setAttribute('aria-label', motion.title);
  motion.querySelector('path').setAttribute('d', paused ? 'M7 4v16l13-8z' : 'M6 5h4v14H6zm8 0h4v14h-4z');
};
new IntersectionObserver(([entry]) => {
  demo.classList.toggle('offscreen', !entry.isIntersecting);
}).observe(demo);
