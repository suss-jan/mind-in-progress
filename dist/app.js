import { rooms, exhibits } from './content.js';
import { clamp, lerp, ease, blend, sceneFrame, qubit } from './choreography.js';

const root = document.documentElement;
const chapters = rooms.map(room => ({ ...room, element: document.getElementById(room.id) }));
const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
const smallQuery = matchMedia('(max-width: 760px)');
let reduced = reduceQuery.matches;
let viewport = window.innerHeight;
let active = 0;
let scheduled = false;
let metrics = [];
let forceLearning = false;
let fieldPointer = { x: .5, y: .5 };
let clarity = .5;
let spatial = null;

const locationLabel = document.getElementById('location-label');
const journeyCount = document.getElementById('journey-count');
const head = document.querySelector('.head-wrap');
const learningWorld = document.querySelector('.learning-installation');
const systemWorld = document.querySelector('.system-installation');
const modules = [...document.querySelectorAll('.system-module')];
const dialogs = [...document.querySelectorAll('dialog')];

function measure() {
  viewport = window.innerHeight;
  metrics = chapters.map(chapter => ({ top: chapter.element.offsetTop, height: chapter.element.offsetHeight }));
  resizeField();
  requestPaint();
}

function paint() {
  scheduled = false;
  const y = window.scrollY;
  if (spatial?.isActive()) {
    document.body.classList.add('spatial-active');
    document.body.classList.toggle('has-entered', y > 100);
    document.body.classList.remove('at-commons');
    root.style.setProperty('--world-bg', '#eceeef');
    root.style.setProperty('--world-fg', '#30363c');
    root.dataset.room = spatial.phase().id;
    spatial.render();
    return;
  }
  document.body.classList.remove('spatial-active');
  let next = 0;
  metrics.forEach((m, i) => { if (y + viewport * .47 >= m.top) next = i; });
  const changed = active !== next;
  active = next;
  let maximumOpacity = 0;
  let currentProgress = 0;
  chapters.forEach((chapter, i) => {
    const m = metrics[i];
    const frame = sceneFrame(y, m.top, m.height, viewport, reduced, i === chapters.length - 1);
    const scene = chapter.element.firstElementChild;
    scene.style.setProperty('--scene-opacity', frame.opacity.toFixed(3));
    scene.style.setProperty('--scene-scale', frame.scale.toFixed(4));
    scene.style.setProperty('--scene-y', `${frame.y.toFixed(2)}px`);
    scene.style.pointerEvents = frame.opacity > .16 ? '' : 'none';
    chapter.element.style.setProperty('--p', frame.progress.toFixed(4));
    if (y + viewport > m.top && y < m.top + m.height) maximumOpacity = Math.max(maximumOpacity, frame.opacity);
    if (i === active) currentProgress = frame.progress;
    if (chapter.id === 'beliefs') {
      chapter.element.style.setProperty('--belief-one', reduced ? 1 : ease(0, .17, frame.progress));
      chapter.element.style.setProperty('--belief-two', reduced ? 1 : ease(.18, .44, frame.progress));
      chapter.element.style.setProperty('--thread-scale', reduced ? 1 : ease(.23, .64, frame.progress));
    }
    if (chapter.id === 'systems') {
      const assembled = reduced ? 1 : ease(0, .31, frame.progress);
      const deltas = [[-80,35],[30,70],[40,-80],[90,60]];
      modules.forEach((module, j) => {
        module.style.setProperty('--module-x', `${deltas[j][0] * (1 - assembled)}px`);
        module.style.setProperty('--module-y', `${deltas[j][1] * (1 - assembled)}px`);
      });
    }
    if (chapter.id === 'learning') {
      const unfold = reduced || forceLearning ? 1 : ease(.02, .35, frame.progress);
      learningWorld.style.setProperty('--unfold', unfold.toFixed(4));
      learningWorld.querySelectorAll('button,input').forEach(control => { control.style.pointerEvents = unfold > .5 ? '' : 'none'; });
    }
    if (chapter.id === 'craft') chapter.element.style.setProperty('--pattern-overlay', (reduced ? .45 : ease(.12, .62, frame.progress) * .7).toFixed(3));
    chapter.element.style.setProperty('--object-y', `${reduced ? 0 : lerp(17,-17,frame.progress)}px`);
  });

  const current = chapters[active];
  const previous = chapters[Math.max(0, active - 1)];
  const colorProgress = ease(.47, 1, 1 - (metrics[active].top - y) / viewport);
  root.style.setProperty('--world-bg', blend(previous.bg, current.bg, colorProgress));
  root.style.setProperty('--world-fg', blend(previous.fg, current.fg, colorProgress));
  root.style.setProperty('--journey-progress', `${clamp(y / Math.max(1, document.documentElement.scrollHeight - viewport)) * 100}%`);
  document.body.classList.toggle('has-entered', y > 80);
  document.body.classList.toggle('at-commons', current.id === 'commons');
  root.dataset.room = current.id;
  locationLabel.textContent = current.label;
  journeyCount.textContent = `${current.number} / 05`;

  let headOpacity = .055 + (1 - maximumOpacity) * .75;
  let headScale = lerp(1.03, 2.15, maximumOpacity);
  let headX = -window.innerWidth * .1;
  let headY = 0;
  if (current.id === 'invitation') {
    headOpacity = 1;
    headScale = 1 + currentProgress * .36;
    headX = -window.innerWidth * currentProgress * .045;
    headY = -currentProgress * 30;
  } else if (current.id === 'beliefs') {
    headOpacity = .2 + (1 - maximumOpacity) * .5;
    headScale = lerp(1.2, 1.65, maximumOpacity);
    headX = 0;
  } else if (current.id === 'commons') {
    headOpacity = 1;
    headScale = 1;
    headX = 0;
    if (smallQuery.matches) headY = -10;
  }
  if (reduced) { headScale = 1; headX = 0; headY = 0; }
  if (smallQuery.matches && active > 1 && active < 7) headScale = Math.min(1.5, headScale);
  head.style.setProperty('--head-opacity', headOpacity.toFixed(3));
  head.style.setProperty('--head-scale', headScale.toFixed(4));
  head.style.setProperty('--head-x', `${headX.toFixed(1)}px`);
  head.style.setProperty('--head-y', `${headY.toFixed(1)}px`);
  if (current.id === 'patterns' || changed) drawField();
}

function requestPaint() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(paint); }
}
window.addEventListener('scroll', requestPaint, { passive: true });
window.addEventListener('resize', measure, { passive: true });
reduceQuery.addEventListener('change', () => { reduced = reduceQuery.matches; requestPaint(); });
smallQuery.addEventListener('change', measure);

function goToRoom(id, setHash = true) {
  if (spatial && ['invitation','beliefs','systems','learning','craft','patterns','meaning'].includes(id) && spatial.scrollTo(id)) {
    if (setHash) history.pushState(null, '', `#${id}`);
    return;
  }
  const i = chapters.findIndex(c => c.id === id);
  if (i < 0) return;
  const m = metrics[i];
  const fraction = id === 'invitation' ? 0 : id === 'learning' ? .4 : .27;
  const target = m.top + Math.max(0, m.height - viewport) * fraction;
  if (setHash) history.pushState(null, '', `#${id}`);
  window.scrollTo({ top: target, behavior: reduced ? 'instant' : 'smooth' });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const id = link.getAttribute('href').slice(1);
    if (chapters.some(c => c.id === id)) { event.preventDefault(); goToRoom(id); }
  });
});
window.addEventListener('popstate', () => goToRoom(location.hash.slice(1) || 'invitation', false));
document.addEventListener('focusin', event => {
  const chapter = event.target.closest('.chapter');
  if (!chapter) return;
  if (chapter.id === 'learning' && event.target.matches('button,input')) { forceLearning = true; requestPaint(); }
  if (chapter.id !== chapters[active].id) goToRoom(chapter.id, false);
});

let dialogTrigger = null;
function openDialog(dialog, trigger) {
  dialogs.forEach(d => { if (d.open) d.close(); });
  dialogTrigger = trigger || document.activeElement;
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  spatial?.pause(true);
  dialog.scrollTop = 0;
}
dialogs.forEach(dialog => {
  dialog.querySelector('.close-drawer').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!dialogs.some(d => d.open)) {
      document.body.style.overflow = '';
      spatial?.pause(false);
      dialogTrigger?.focus({ preventScroll: true });
      requestPaint();
    }
  });
});

const exhibitDrawer = document.getElementById('exhibit-drawer');
function openExhibit(key, trigger) {
  const exhibit = exhibits[key];
  if (!exhibit) return;
  const room = rooms.find(r => r.id === exhibit.room);
  document.getElementById('exhibit-room').textContent = `${room.number} / ${room.label}`;
  document.getElementById('exhibit-index').textContent = room.number;
  document.getElementById('exhibit-title').textContent = exhibit.title;
  document.getElementById('exhibit-status').textContent = exhibit.status;
  document.getElementById('exhibit-description').textContent = exhibit.description;
  document.getElementById('exhibit-question').textContent = exhibit.question;
  const extra = document.getElementById('exhibit-extra');
  extra.replaceChildren();
  const tags = document.createElement('div');
  tags.className = 'exhibit-tags';
  exhibit.tags.forEach(tag => { const span = document.createElement('span'); span.textContent = tag; tags.append(span); });
  extra.append(tags);
  if (exhibit.note) {
    const note = document.createElement('p');
    note.className = 'model-note';
    note.textContent = exhibit.note;
    extra.append(note);
  }
  if (exhibit.simulation === 'accounting') {
    const sim = document.createElement('div'); sim.className = 'exhibit-simulation';
    const label = document.createElement('label'); label.htmlFor = 'equity-input'; label.textContent = 'Choose the equity share';
    const input = document.createElement('input'); input.id = 'equity-input'; input.type = 'range'; input.min = '0'; input.max = '100'; input.value = '60';
    const output = document.createElement('output'); output.htmlFor = input.id;
    const update = () => { output.textContent = `100 assets = ${100 - Number(input.value)} liabilities + ${input.value} equity`; };
    input.addEventListener('input', update); update(); sim.append(label, input, output); extra.append(sim);
  }
  if (exhibit.invitation) {
    const invite = document.createElement('button'); invite.className = 'conversation-link'; invite.textContent = 'Leave a thought ↗';
    invite.addEventListener('click', () => openDialog(document.getElementById('conversation-drawer'), trigger)); extra.append(invite);
  }
  openDialog(exhibitDrawer, trigger);
}
document.querySelectorAll('[data-exhibit]').forEach(object => object.addEventListener('click', () => openExhibit(object.dataset.exhibit, object)));
const nameDrawer = document.getElementById('name-drawer');
['name-trigger','footer-name'].forEach(id => document.getElementById(id).addEventListener('click', event => openDialog(nameDrawer, event.currentTarget)));
document.querySelectorAll('[data-profile]').forEach(button => button.addEventListener('click', () => {
  const messages = { linkedin: 'The LinkedIn link will be added here.', cv: 'A CV will be available here when it is ready.', email: 'Contact details will be added here. The garden is still taking shape.' };
  document.getElementById('profile-feedback').textContent = messages[button.dataset.profile];
}));
document.getElementById('explore-projects').addEventListener('click', () => { nameDrawer.close(); goToRoom('commons'); });
document.getElementById('conversation-trigger').addEventListener('click', event => openDialog(document.getElementById('conversation-drawer'), event.currentTarget));
document.getElementById('copy-thought').addEventListener('click', async () => {
  const textarea = document.getElementById('visitor-thought');
  const status = document.getElementById('thought-status');
  if (!textarea.value.trim()) { status.textContent = 'Start with a thought, however unfinished.'; textarea.focus(); return; }
  try {
    await navigator.clipboard.writeText(textarea.value);
    status.textContent = 'Copied to your clipboard. Your words have not been sent or saved here.';
  } catch {
    textarea.focus(); textarea.select();
    status.textContent = 'Your thought is selected. Use your device’s Copy command to keep it.';
  }
});

const runButton = document.getElementById('run-agent');
const agentStatus = document.getElementById('agent-status');
runButton.addEventListener('click', async () => {
  if (runButton.disabled) return;
  runButton.disabled = true; systemWorld.classList.add('is-running');
  const steps = [
    { target: '.input-module', text: '01 — A question becomes an intention.' },
    { target: '.memory-module', text: '02 — Relevant context is recalled.' },
    { target: '.core-module', text: '03 — A plan starts to take shape.' },
    { target: '.workflow-module', text: '04 — A useful next step, ready for human review.' },
  ];
  for (const step of steps) {
    modules.forEach(m => m.classList.remove('is-lit'));
    systemWorld.querySelector(step.target).classList.add('is-lit');
    agentStatus.textContent = step.text;
    await new Promise(resolve => setTimeout(resolve, reduced ? 600 : 1100));
  }
  modules.forEach(m => m.classList.remove('is-lit'));
  systemWorld.classList.remove('is-running'); runButton.disabled = false;
  agentStatus.textContent = 'A thought, connected. Run the simulation again?';
});

const angle = document.getElementById('quantum-angle');
function updateQubit() {
  const result = qubit(Number(angle.value));
  document.getElementById('quantum-vector').setAttribute('d', `M170 170L${result.x.toFixed(3)} ${result.y.toFixed(3)}`);
  document.getElementById('quantum-point').setAttribute('cx', result.x.toFixed(3));
  document.getElementById('quantum-point').setAttribute('cy', result.y.toFixed(3));
  document.getElementById('quantum-reading').textContent = `P(0) = ${result.p0.toFixed(2)} · P(1) = ${result.p1.toFixed(2)}`;
  angle.setAttribute('aria-valuetext', `${angle.value} degrees. Probability zero ${result.p0.toFixed(2)}, probability one ${result.p1.toFixed(2)}.`);
}
angle.addEventListener('input', updateQubit);
updateQubit();

const canvas = document.getElementById('signal-field');
const ctx = canvas.getContext('2d');
let fieldWidth = 0, fieldHeight = 0;
function resizeField() {
  if (!ctx) return;
  const parent = canvas.parentElement;
  fieldWidth = parent.clientWidth; fieldHeight = parent.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, smallQuery.matches ? 1.5 : 2);
  canvas.width = Math.round(fieldWidth * dpr); canvas.height = Math.round(fieldHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawField();
}
function drawField() {
  if (!ctx || !fieldWidth) return;
  const w = fieldWidth, h = fieldHeight;
  ctx.clearRect(0, 0, w, h);
  const cx = w * .54, cy = h * .45, r = Math.min(w * .41, h * .42);
  ctx.strokeStyle = 'rgba(169,182,150,.18)'; ctx.lineWidth = .65;
  [1,.73,.46].forEach(scale => { ctx.beginPath(); ctx.ellipse(cx, cy, r * scale, r * scale, 0, 0, Math.PI * 2); ctx.stroke(); });
  ctx.setLineDash([2,7]);
  for(let i = 1; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(w * .08, h * i / 7); ctx.lineTo(w, h * i / 7); ctx.stroke(); }
  for(let i = 1; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(w * i / 8, h * .07); ctx.lineTo(w * i / 8, h * .85); ctx.stroke(); }
  ctx.setLineDash([]);
  const signal = t => Math.sin(t * 9.4 + .5) * h * .14 + Math.sin(t * 22) * h * .035;
  const noisy = (t, i) => Math.sin(i * 1.84) * h * .07 + Math.cos(i * 3.12) * h * .045;
  for(let trace = 0; trace < 4; trace++) {
    ctx.beginPath();
    for(let i = 0; i <= 150; i++) {
      const t = i / 150, x = w * (.04 + t * .94);
      const y = h * .47 + signal(t) + noisy(t,i + trace * 9) * (1 - clarity * .84) + (trace - 1.5) * 8 + (fieldPointer.y - .5) * Math.sin(t * 6) * 10;
      if(i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.strokeStyle = trace === 2 ? 'rgba(215,183,132,.86)' : `rgba(143,173,145,${trace === 0 ? .3 : .15})`;
    ctx.lineWidth = trace === 2 ? 1.45 : .8; ctx.stroke();
  }
  for(let i = 0; i < 51; i++) {
    const x = w * (.11 + ((i * 43 % 97) / 97) * .83);
    const y = h * (.14 + ((i * 29 % 71) / 71) * .63);
    const distance = Math.hypot(x / w - fieldPointer.x, y / h - fieldPointer.y);
    ctx.fillStyle = distance < .2 ? 'rgba(211,190,142,.7)' : 'rgba(160,182,145,.32)';
    ctx.beginPath(); ctx.arc(x,y,distance < .2 ? 1.9 : 1.2,0,Math.PI * 2); ctx.fill();
  }
  if(!reduced) {
    const px = fieldPointer.x * w;
    ctx.strokeStyle = 'rgba(219,197,153,.2)'; ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(px,h*.12);ctx.lineTo(px,h*.8);ctx.stroke();ctx.setLineDash([]);
  }
}
document.getElementById('signal-clarity').addEventListener('input', event => { clarity = Number(event.target.value) / 100; drawField(); });
canvas.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || reduced) return;
  const rect = canvas.getBoundingClientRect(); fieldPointer = { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) }; requestPaint();
});
canvas.addEventListener('pointerleave', () => { fieldPointer = { x: .5, y: .5 }; drawField(); });

measure();
import('./spatial/world.js').then(({ createSpatialSequence }) => {
  spatial = createSpatialSequence({ onReady: () => requestAnimationFrame(measure), onPhase: () => requestPaint(), onExhibit: openExhibit });
  measure();
  const id = location.hash.slice(1);
  if (['invitation','beliefs','systems','learning','craft','patterns','meaning'].includes(id)) spatial.scrollTo(id);
}).catch(error => {
  console.warn('The spatial experiment is unavailable; the accessible garden remains available.', error);
  document.getElementById('spatial-sequence').hidden = true;
  document.documentElement.classList.remove('spatial-ready');
  document.body.classList.remove('spatial-active');
  measure();
}).finally(() => document.documentElement.classList.remove('spatial-loading'));
window.addEventListener('load', () => {
  measure();
  const requestedRoom = location.hash.slice(1);
  if (requestedRoom && chapters.some(c => c.id === requestedRoom)) goToRoom(requestedRoom, false);
}, { once: true });
