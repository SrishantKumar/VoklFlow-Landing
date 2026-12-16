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
