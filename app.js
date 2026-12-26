'use strict';
const { TOPICS, DEFAULTS, PRESETS, offer, supportsD5, normalize, formatPicks, parsePicks, markScale, sheet } = MathGen;

const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;

// A rectangle or, with a third side, a cuboid in oblique view: drawn to scale, each side labelled once.
function shape([a, b, c = 0], [width, height, depth]) {
  const s = Math.min(70 / (a + c / 3), 42 / (b + c / 3)), w = a * s, h = b * s, d = c * s / 3;
  const x = 2 + (70 - w - d) / 2, y = 2 + d + (42 - h - d) / 2;
  const edges = `M${x} ${y}h${w}v${h}h${-w}z` + (c ? `M${x} ${y}l${d} ${-d}h${w}v${h}l${-d} ${d}M${x + w} ${y}l${d} ${-d}` : '');
  return `<svg class="fig" viewBox="0 0 108 58"><path d="${edges}" fill="none" stroke="#14171c" stroke-width="1.2" stroke-linejoin="round"/>
    <text x="${x + w / 2}" y="${y + h + 10}" text-anchor="middle">${width}</text><text x="${x + w + d + 3}" y="${y - d + h / 2 + 3}">${height}</text>${c ? `<text x="${x + w + d / 2 + 3}" y="${y + h - d / 2 + 7}">${depth}</text>` : ''}</svg>`;
}

function bar(n, d) {
  return `<svg class="bar" role="img" aria-label="${'■'.repeat(n) + '□'.repeat(d - n)}" viewBox="0 0 182 34">
    <rect x="1" y="1" width="${180 * n / d}" height="32" fill="#80c9c0"/>
    <path d="M1 1h180v32H1Z ${Array.from({ length: d - 1 }, (_, i) => 'M' + (1 + (i + 1) * 180 / d) + ' 1v32').join(' ')}" fill="none" stroke="currentColor" stroke-width="1.45"/>
  </svg>`;
}

function decimalLine(labels, ticks) {
  const x = i => 30 + i * 5.6;
  const marks = Array.from({ length: 101 }, (_, i) => `M${x(i)} 93v-${i % 10 === 0 ? 20 : i % 5 === 0 ? 13 : 7}`).join('');
  const arrows = ticks.map((tick, i) => `M${53 + i * 103} 40L${x(tick)} 63v6m-4-5 4 5 4-5`).join('');
  return `<span class="number-line">
    <svg viewBox="0 0 620 124" aria-hidden="true">
      <path d="M30 93h560${marks}" fill="none" stroke="currentColor"/>
      <path d="${arrows}" fill="none" stroke="currentColor" stroke-width="1.6"/>
      ${labels.map(([i, label]) => `<text x="${x(i)}" y="116" text-anchor="middle">${label}</text>`).join('')}
    </svg>${cells(ticks.map(() => '{?}'))}</span>`;
}

const cells = items => items.map(item => `<span class="cell">${item}</span>`).join('');

// How the generators' output looks on paper, in the chosen language.
function formatters(S) {
  const plain = new Intl.NumberFormat(S.locale, { maximumFractionDigits: 6 });
  const fixed = d => new Intl.NumberFormat(S.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const n = (x, d) => (d == null ? plain : fixed(d)).format(x);
  return {
    n, mul: S.mul, div: S.div, places: S.places, valid: S.valid, invalid: S.invalid, minus: '−', of: S.of, outOf: S.outOf, per: S.per, gap: '<i class="gap"></i>', br: '<br>',
    u: x => S.units[x] || x,
    cells, line: decimalLine, bar,
    underline: (before, digits, after) => `${before}<u>${digits}</u>${after}`,
    place: (count, power) => S.placeName(count, S.names[power + 3], power + 3),
    story: (key, ...args) => S.stories[key].replace(/\{(\d)\}/g, (_, i) => args[i]) + ' {?}',
    frac, mixed: (w, n, d) => w + frac(n, d),
    pct: p => `${p} %`,
    dbl: S.dbl, half: S.half,
    col: (a, b, op) => `<span class="col"><span>${a}</span><span><b>${op}</b>${b}</span><span>{?}</span></span>`,
    round: (n, k) => `${n} → ${S.places[k]}${S.colon || ':'}`,
    clock,
    shape: (sides, unit) => shape(sides, sides.map(x => `${n(x)} ${unit}`)),
  };
}

const face = mouth => `<svg viewBox="0 0 24 24" fill="none" stroke="#3a3f48" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8.5 9.5v1M15.5 9.5v1M${mouth}"/></svg>`;
const FACES = `<span class="faces" aria-hidden="true">${face('8 14.5q4 3.5 8 0')}${face('8 15.5h8')}${face('8 16.5q4 -3.5 8 0')}</span>`;

const heading = (S, section) => S.t[section.id] + (section.rows.length ? ` (${section.rows.join(', ')})` : '');

const unitLabel = name => state.l === 'de' ? name : name.toLowerCase();
const sheetLabel = (S, number) => `${state.m === 't' ? S.test : S.sheet} #${number}`;

function questionText(S, id, { q, a }, isKey) {
  let i = 0;
  const label = TOPICS[id].open ? S.example + (S.colon || ':') + ' ' : '';
  return q.replace(/\{\?\}/g, () => isKey
    ? `<span class="ans">${label}${a[i++]}</span>`
    : '<span class="blank"></span>');
}

function solvedExample(S, { id, example }) {
  const { q, a } = example;
  let step = example.working, i = 0;
  const text = q.replace(/\{\?\}/g, () => {
    const answer = a[i++], solved = `<strong>${TOPICS[id].open ? S.example + ' · ' : ''}${answer}</strong>`;
    if (step && q.endsWith(' = {?}') && step.endsWith(' = ' + answer)) {
      const chain = step.slice(0, -answer.length) + solved;
      step = '';
      return chain;
    }
    return solved;
  });
  const how = id === 'decline' || id === 'decseq' ? S.oneStep : S.calculation;
  return `<div class="example"><b>${S.solved}</b><span class="model">${text}</span>${step ? `<span class="method-step">${how} · ${step}</span>` : ''}</div>`;
}

function paper(S, F, sections, number, isKey, count, points) {
  const test = state.m === 't', colon = S.colon || ':';
  const selection = formatPicks(state.t.map(pick => ({ ...pick, level: 0 })));
  const decimalTest = selection === PRESETS.decimals && !isKey;
  const fractions = selection === PRESETS.fractions && !isKey;
  const reasoning = selection === PRESETS.reasoning && !isKey;
  let index = 0;
  const body = sections.map(section => {
    const { id, problems, kind } = section;
    const limit = section.cols + (isKey && section.cols > 1 && kind !== 'bar' ? 1 : 0);
    const tasks = problems.map(problem => {
      const text = questionText(S, id, problem, isKey);
      return `<div class="p" data-item="${++index}"><span class="index">${index}.</span><span class="q">${text}</span>${kind === 'work' && !isKey ? '<span class="work"></span>' : ''}</div>`;
    });
    // The model travels with the first real row, even across a page break.
    const example = !isKey && section.example ? solvedExample(S, section) : '';
    if (example && kind === 'col') tasks.unshift(example);
    const cols = Math.ceil(tasks.length / Math.ceil(tasks.length / limit));
    let rows = '';
    for (let i = 0; i < tasks.length; i += cols) {
      rows += `<div class="grid c${cols}">${i || kind === 'col' ? '' : example}${tasks.slice(i, i + cols).join('')}</div>`;
    }
    const worth = test ? `<small>${problems.length} × ${section.points} ${S.pt}</small>` : '';
    const tip = !isKey && (S.tips[id] || S.tips[kind]);
    const labels = id === 'decforms' ? `<div class="columns">${cells(S.columns)}</div>` : '';
    const pageBreak = (decimalTest && ['decseq', 'decfrac', 'decline'].includes(id)) || (fractions && id === 'fracstory') ||
      (reasoning && id === 'fracproof');
    return `<section data-section="${id}" class="part kind-${kind}${section.grade > state.g ? ' n' + section.grade : ''}"${pageBreak ? ' data-break' : ''}>
      <div class="section-title"><h2><span>${heading(S, section)}</span>${worth}</h2>${tip ? `<p>${tip}</p>` : ''}${labels}</div>${rows}</section>`;
  }).join('');
  const result = test
    ? `<div class="result">${S.points}${colon} <i></i> / ${points}<span class="mark">${S.mark}${colon} <i></i></span></div>`
    : `<div class="result">${S.correct}${colon} <i></i> / ${count}${FACES}</div>`;
  const title = isKey ? S.answers : S.math;
  const label = sheetLabel(S, number) + (formatPicks(state.t) === PRESETS.decimalsD ? ' · ' + S.slightlyHarder : '');
  return `<article class="sheet g${state.g}${isKey ? ' key' : state.examples ? ' with-examples' : ''}${decimalTest ? ' decimal-test' : fractions ? ' fraction-set' : reasoning ? ' reasoning-set' : ''}" data-number="${number}">
    <div class="paper">
    <header>
      <div><h1>${title}</h1><small>${S.gradeLong(state.g)} · ${label}</small></div>
      <svg class="peaks" viewBox="0 0 120 53" aria-hidden="true">
        <circle cx="88" cy="21" r="10" fill="#ffdb85"/>
        <path fill="#dbeafa" d="M7 49l25-31 13 17 17-24 17 23 10-8 19 23Z"/>
        <g stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="M3 49h113M9 49l23-31 12 15m-11 16 29-38 29 38m-10-14 8-9 19 23M24 29l5-1 3 3 3-4 5 1M49 29l8-2 5 5 5-7 7 2M62 11V1"/>
          <path d="M10 22h7m-2-5h6m80 15h10"/>
        </g>
        <path fill="#ec3840" d="M63 1h14v9H63z"/><path stroke="white" stroke-width="2" d="M70 2.5v6m-3-3h6"/>
      </svg>
      ${isKey ? '' : `<div class="meta"><span>${S.name}${colon} <i></i></span><span>${S.date}${colon} <i></i></span></div>`}
    </header>
    <div class="cont"><strong>${title}</strong><span>${S.gradeLong(state.g)} · ${label}</span></div>
    ${body}
    ${isKey ? review(S, F, sections, points, number) : result}
    </div>
  </article>`;
}

const needsScoringNote = sections => sections.some(s => ['forms', 'line', 'sequence', 'story', 'work'].includes(s.kind));

const markingTip = (S, id) => TOPICS[id].open ? S.markOpen : id === 'decforms' ? S.markForms : '';

function review(S, F, sections, points, number) {
  const test = state.m === 't';
  const lines = sections.map(section => {
    const like = section.grade === state.g ? '' : ` <small>(${S.like(S.gradeLong(section.grade))})</small>`;
    return `<tr><td>${heading(S, section)}${like}</td><td><i></i> / ${section.problems.length * (test ? section.points : 1)}</td><td><span class="box"></span>${S.again}</td></tr>`;
  });
  const tips = [...new Set(sections.map(s => markingTip(S, s.id)).filter(Boolean))].join(' ');
  let tally = '';
  for (let i = 0; i < lines.length; i += 8) {
    tally += `<div class="block"><h2>${S.tally}</h2>
      <table class="tally"><tr><th>${S.topics}</th><th>${test ? S.points : S.correct}</th><td></td></tr>${lines.slice(i, i + 8).join('')}</table>
      ${tips && i + 8 >= lines.length ? `<p class="note">${tips}</p>` : ''}</div>`;
  }
  const marks = markScale(points);
  const scale = test ? `<div class="block"><h2>${S.scale}</h2>
    <table class="scale"><tr><th>${S.mark}</th>${marks.map(m => `<td>${F.n(m.mark)}</td>`).join('')}</tr>
    <tr><th>${S.least}</th>${marks.map(m => `<td>${m.from}</td>`).join('')}</tr></table>
    <p class="note">${S.scaleNote}</p>${needsScoringNote(sections) ? `<p class="note">${S.scoreHelp}</p>` : ''}</div>` : '';
  return tally + scale + (state.qr ? shortcut(S, number) : '');
}

// Keep headings with at least one whole row. Repeat the heading on continuation pages.
function paginate(S, source) {
  const paper = source.firstElementChild;
  const height = el => el.getBoundingClientRect().height;
  const room = height(paper) - 4;
  const [first, more, ...parts] = paper.children;
  const pages = [];
  let box, free;
  function start() {
    const page = source.cloneNode(false), head = pages.length ? more : first;
    box = paper.cloneNode(false);
    page.append(box);
    box.append(head.cloneNode(true));
    pages.push(page);
    free = room - height(head);
  }
  start();
  for (const part of parts) {
    if (!part.matches('.part')) {
      if (height(part) > free) start();
      box.append(part.cloneNode(true));
      free -= height(part);
      continue;
    }
    const [title, ...rows] = part.children;
    let group;
    if (part.hasAttribute('data-break')) start();
    for (const row of rows) {
      const last = part.nextElementSibling;
      const footer = row === rows.at(-1) && last?.matches('.result') ? height(last) : 0;
      if (height(row) + footer + (group ? 0 : height(title)) > free) {
        start();
        group = null;
      }
      if (!group) {
        group = part.cloneNode(false);
        group.append(title.cloneNode(true));
        box.append(group);
        free -= height(title);
      }
      group.append(row.cloneNode(true));
      free -= height(row);
    }
  }
  const label = sheetLabel(S, source.dataset.number);
  pages.forEach((page, i) => {
    const type = page.matches('.key') ? S.answerKey : state.m === 't' ? S.math : S.worksheet;
    page.insertAdjacentHTML('beforeend', `<footer class="folio"><b>${type} · ${label}</b><span>${S.page} ${i + 1} / ${pages.length}</span><span class="bundle"></span></footer>`);
  });
  return pages;
}

// Measure at print size, independently of the phone preview’s scale.
function layout(S, docs) {
  const batch = document.createElement('div');
  batch.className = 'measure';
  batch.setAttribute('aria-hidden', 'true');
  batch.innerHTML = docs.join('');
  document.body.append(batch);
  const pages = [...batch.children].flatMap(doc => paginate(S, doc));
  batch.remove();
  $('sheets').replaceChildren(...pages);
  const firstKey = pages.findIndex(page => page.classList.contains('key'));
  if (firstKey > 0 && firstKey % 2) {
    // A numbered reverse survives printers that discard completely blank pages.
    const number = pages[firstKey - 1].dataset.number;
    pages[firstKey].insertAdjacentHTML('beforebegin', `<article class="duplex" data-number="${number}">
      <div class="back-note"><b>${S.working}</b><p>${S.duplexPad.replace('{n}', firstKey + 1)}</p>
        <button type="button" class="secondary" data-solutions>${S.answerKey} →</button>
      </div>
      <footer class="folio"><b>${S.working} · ${sheetLabel(S, number)}</b><span class="bundle"></span></footer>
    </article>`);
  }
  numberBundle();
}

// ---------- state: lives in the URL, so a link is a worksheet ----------
const $ = id => document.getElementById(id);
const site = 'https://sbabicz-labs.github.io/swiss-math-worksheets/';
const state = {};
const decimalPreset = set => set === 'decimals' || set === 'decimalsD';
const recommendedCounts = [0, 12, 12, 6, 2, 2, 6];
const newSeed = () => 10000 + Math.floor(Math.random() * 90000);
const sheetNumber = i => 10000 + (state.s - 10000 + i) % 90000;
let current = 0;
let removed = [];

// The address bar is user input. Use only known languages, topics and bounded numbers.
function readHash() {
  const q = new URLSearchParams(location.hash.length <= 4096 ? location.hash.slice(1) : '');
  const number = (key, lo, hi, fallback) => {
    const v = q.get(key);
    return /^\d+$/.test(v) && +v >= lo && +v <= hi ? +v : fallback;
  };
  const browser = [...(navigator.languages || []), navigator.language || '']
    .map(tag => tag.toLowerCase().split(/[-_]/)[0]).find(lang => LANGS.includes(lang));
  state.l = LANGS.includes(q.get('l')) ? q.get('l') : browser || 'en';
  const home = [...q.keys()].every(key => key === 'l' || key === 'demo');
  $('welcome').hidden = !home;
  state.demo = '';
  if (home) {
    // The samples use the same generator, print menu and links as the editor.
    const seeds = { fractions: '10682', times: '27435', decimals: '54321', decimalsD: '54322' };
    const demo = q.get('demo');
    state.demo = Object.hasOwn(seeds, demo) ? demo : 'tour';
    const sample = state.demo === 'tour' ? 'fractions' : state.demo;
    q.set('g', sample === 'times' ? '3' : '5');
    q.set('t', sample === 'times' ? 'times.n12' : PRESETS[sample]);
    q.set('s', seeds[sample]);
    q.set('m', 't');
  }
  state.g = number('g', 1, 6, 3);
  const asked = parsePicks(q.get('t') || '', state.g);
  state.t = asked.length ? asked : normalize(DEFAULTS[state.g], state.g);
  state.m = q.get('m') === 't' ? 't' : 'p';
  state.n = number('n', 2, 30, recommendedCounts[state.g]);
  state.c = number('c', 1, 10, 1);
  state.k = q.get('k') !== '0';
  state.examples = q.get('examples') !== '0';
  state.qr = q.get('qr') !== '0';
  state.s = number('s', 10000, 99999, newSeed());
  return q.get('check') === '1' && state.k && state.c === 1 && q.get('s') === String(state.s)
    && Object.entries(parameters()).every(([key, value]) => q.get(key) === String(value));
}

function parameters() {
  return { l: state.l, g: state.g, t: formatPicks(state.t), m: state.m, n: state.n, ...(!state.examples && { examples: 0 }) };
}

const worksheetTitle = S => `${S.app} – ${S.gradeLong(state.g)} – ${sheetLabel(S, state.s)}`;

const pageTitle = () => state.demo ? L[state.l].app : worksheetTitle(L[state.l]);

function paintSample(S, url, count, points) {
  $('newTest').href = '#' + new URLSearchParams(parameters());
  $('newPractice').href = '#' + new URLSearchParams({ ...parameters(), m: 'p' });
  $('newPractice').textContent = S.title;
  $('sampleTopics').setAttribute('aria-label', S.preview);
  tour.setAttribute('aria-label', S.tour);
  for (const id of ['replayTour', 'expandTour', 'seekTour']) {
    $(id).title = S[id];
    $(id).setAttribute('aria-label', S[id]);
  }
  paintPlayback();
  $('sampleTimes').textContent = S.t.times;
  $('sampleDecimals').textContent = `${S.areas.dec} · ${S.gradeLong(5)}`;
  const decimals = decimalPreset(state.demo);
  for (const btn of $('sampleTopics').children) btn.setAttribute('aria-pressed', btn.dataset.demo === (decimals ? 'decimals' : state.demo));
  $('decimalOptions').hidden = !decimals;
  $('decimalLevels').setAttribute('aria-label', S.level);
  for (const btn of $('decimalLevels').children) btn.setAttribute('aria-pressed', btn.dataset.variant === state.demo);
  $('decimalHint').textContent = state.demo === 'decimalsD' ? S.decimalChallenge : S.decimalTopics;
  $('sampleTitle').textContent = S.test;
  $('sampleAnswerTitle').textContent = S.answerKey;
  for (const [id, side] of [['sampleTasks', ':not(.key)'], ['sampleKey', '.key']]) {
    const questions = $('sheets').querySelectorAll('.sheet' + side + ' .p .q');
    $(id).replaceChildren(...[...questions].slice(0, 3).map(question => {
      const row = document.createElement('li');
      row.append(question.cloneNode(true));
      return row;
    }));
  }
  $('editDemo').href = url;
  $('sampleCount').textContent = `${S.gradeLong(state.g)} · ${count} ${unitLabel(S.count)}`;
  $('samplePoints').textContent = `${S.gradeLong(state.g)} · ${points} ${unitLabel(S.points)}`;
  $('printDemo').querySelector('span').textContent = S.print;
}

function paintSheets(topic) {
  const version = [state.s, state.g, state.m, state.n, formatPicks(state.t)].join('/');
  if (markVersion !== version) {
    assessments.clear();
    markVersion = version;
  }
  const S = L[state.l], F = { ...formatters(S), examples: state.examples }, pages = [], keys = [];
  const count = state.t.reduce((sum, pick) => sum + (pick.n || state.n), 0);
  // Bound rendering work even when a shared link selects every topic and ten copies.
  const tooLarge = count * state.c > 2100;
  let points = 0;
  if (count && !tooLarge) {
    for (let i = 0; i < state.c; i++) {
      const number = sheetNumber(i), sections = sheet(state.g, state.t, state.n, number, F);
      if (!i) points = sections.reduce((sum, s) => sum + s.points * s.problems.length, 0);
      pages.push(paper(S, F, sections, number, false, count, points));
      if (state.k) keys.push(paper(S, F, sections, number, true, count, points));
    }
    layout(S, pages.concat(keys));
  } else {
    $('sheets').innerHTML = `<p class="empty">${tooLarge ? S.tooLarge : S.none}</p>`;
    $('maker').classList.remove('show-preview');
  }
  $('s-none').hidden = !!count;
  $('total').textContent = state.t.length;
  $('s-qrHelp').hidden = $('qrRow').hidden = !state.k;
  $('byHand').disabled = $('check').disabled = $('print').disabled = $('fresh').disabled = $('mobile').disabled = !count || tooLarge;
  for (const input of $('panel').querySelectorAll('[type=number]')) {
    const value = +(input.value || state.n);
    input.previousElementSibling.disabled = value <= +input.min;
    input.nextElementSibling.disabled = value >= +input.max;
  }
  $('n').closest('.row').hidden = !!count && state.t.every(pick => pick.n);
  $('print').setAttribute('aria-haspopup', state.k ? 'dialog' : 'false');
  $('answers').hidden = !state.k || !count || tooLarge;
  showAnswers(!$('answers').hidden && $('answers').getAttribute('aria-pressed') === 'true', topic);
  const total = state.c > 1 ? `${state.c} × ${count}` : count;
  $('summary').textContent = tooLarge ? S.tooLarge : !count ? '' : `${total} ${unitLabel(S.count)}` + (state.m === 't' ? ` · ${points} ${unitLabel(S.points)}` : '');
  $('summary').classList.toggle('warning', tooLarge);
  document.title = pageTitle();
  for (const button of $('templates').children) {
    const selected = PRESETS[button.dataset.set] === formatPicks(state.t) && decimalPreset(button.dataset.set) === (state.m === 't');
    button.setAttribute('aria-pressed', selected);
  }
  const settings = { ...parameters(), c: state.c, k: state.k ? 1 : 0, s: state.s };
  if (!state.qr) settings.qr = 0;
  const url = '#' + new URLSearchParams(settings);
  if (state.demo) paintSample(S, url, count, points);
  else history.replaceState(null, '', url);
}

function updatePager(select, index, count) {
  const S = L[state.l];
  const prev = select.previousElementSibling, next = select.nextElementSibling;
  prev.setAttribute('aria-label', S.prev);
  next.setAttribute('aria-label', S.next);
  select.setAttribute('aria-label', S.pageJump);
  if (select.length !== count || select.lang !== state.l) {
    select.lang = state.l;
    select.replaceChildren(...Array.from({ length: count }, (_, i) => new Option(`${S.page} ${i + 1} / ${count}`, i)));
  }
  select.selectedIndex = index;
  select.disabled = count <= 1;
  prev.disabled = index <= 0;
  next.disabled = index >= count - 1;
  select.parentElement.classList.toggle('single', count <= 1);
}

function displayPage(index) {
  const pages = $('sheets').querySelectorAll('.sheet, .duplex');
  current = Math.max(0, Math.min(index, pages.length - 1));
  const active = pages[current], answers = !!active?.classList.contains('key');
  $('sheets').querySelector('.matched')?.classList.remove('matched');
  $('sheets').querySelector('.active')?.classList.remove('active');
  active?.classList.add('active');
  $('worksheet').setAttribute('aria-pressed', !answers);
  $('answers').setAttribute('aria-pressed', answers);
  $('keyActions').hidden = !answers;
  $('pager').hidden = !active;
  $('activeNumber').textContent = active ? sheetLabel(L[state.l], active.dataset.number) : '';
  updatePager($('current'), current, pages.length);
  $('canvas').scrollTo(0, 0);
}

// A sample task on one line, so a parent sees what a topic and its level mean before printing.
function sample(S, pick) {
  const F = { ...formatters(S), gap: ', ', br: '; ', col: (a, b, op) => `${a} ${op} ${b} = {?}` };
  F.cells = items => items.join(' · ');
  F.line = labels => labels.map(([, value]) => value).join(' … ') + ' → {?}';
  F.bar = (n, d) => '■'.repeat(n) + '□'.repeat(d - n);
  F.story = (key, ...args) => S.stories[key].replace(/\{(\d)\}/g, (_, i) => args[i]);
  F.shape = (sides, unit) => sides.map(x => `${F.n(x)} ${unit}`).join(' × ') + '; ';
  return sheet(state.g, [{ ...pick, n: 2 }], 2, state.s, F)[0].problems[0].q.replace(/\{\?\}/g, '<i class="hole"></i>');
}

function stepper(S, id, label, max, value, min = 2) {
  return `<div class="row"><label for="${id}">${label}</label>
    <div class="stepper">
      <button type="button" data-step="-1" aria-label="${S.less} – ${label}">−</button>
      <input type="number" id="${id}" min="${min}" max="${max}" inputmode="numeric" value="${value || state.n}">
      <button type="button" data-step="1" aria-label="${S.more} – ${label}">+</button>
    </div></div>`;
}

function symbol(id) {
  const [text, color] = ({
    times: ['×', 'violet'], colmul: ['×', 'violet'], divide: ['÷', 'green'], coldiv: ['÷', 'green'],
    divrem: ['÷', 'green'], add: ['+', ''], coladd: ['+', ''], sub: ['−', 'orange'], colsub: ['−', 'orange'],
    decadd: ['±', ''], decmul: ['×', 'violet'], order: ['( )', 'orange'], percent: ['%', 'green'], pctof: ['%', 'green'],
    clock: ['◷', 'orange'], money: ['Fr.', 'green'], rect: ['▭', 'rose'], cuboid: ['◇', 'rose'],
    round: ['≈', 'rose'], tens: ['10', ''], compare: ['≷', 'orange'], missing: ['?', 'violet'],
    bonds: ['+', 'green'], chain: ['±', 'green'], double: ['×2', 'violet'], seq: ['…', ''], neighbours: ['↔', 'violet'],
    place: ['10', 'rose'], mul10: ['×', 'violet'], divisors: ['÷', 'green'], dec10: ['10', 'rose'],
    decplace: ['.1', 'green'], decforms: ['≡', 'violet'], decseq: ['…', 'orange'], decsum: ['±', ''],
    decline: ['↦', 'green'], decopen: ['?', 'orange'], fracproof: ['≟', 'green'], decstory: ['?', 'violet'], fracstory: ['?', 'green'], fracopen: ['?', 'orange'],
    prop: [':', 'green'], units: ['m', 'orange'], duration: ['◷', 'green'], mean: ['x̄', 'rose'],
  })[id] || ['½', 'violet'];
  return `<span class="symbol ${color}" aria-hidden="true">${text}</span>`;
}

function topicCaption(S, pick) {
  return `${heading(S, pick)}<span class="ex">${sample(S, pick)}</span>`;
}

const customized = pick => pick.n || pick.level || pick.rows.length || pick.upto;

function tableRanges(S, selected = 10) {
  return Array.from({ length: 16 }, (_, i) => i + 5).map(n =>
    `<option value="${n}"${n === selected ? ' selected' : ''}>${S.upTo} ${10 * n}</option>`).join('');
}

function topicRow(S, o, pick) {
  const level = (value, label) => `<button type="button" data-level="${value}" aria-pressed="${pick.level === value}">${label}</button>`;
  const tables = TOPICS[o.id].rows ? [2, 3, 4, 5, 6, 7, 8, 9, 10].map(r => `<label><input type="checkbox" data-row value="${r}"${pick.rows.includes(r) ? ' checked' : ''}><span>${r}</span></label>`).join('') : '';
  const lesson = lessonFor(o.id);
  const action = (data, label, path) => `<button type="button" ${data} title="${label}" aria-label="${label} – ${S.t[o.id]}">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg></button>`;
  return `<div class="topic" data-id="${o.id}" role="group" aria-label="${S.t[o.id]}">
    <div class="topic-head">
      ${symbol(o.id)}<span class="tn">${topicCaption(S, pick)}</span>
      ${action('data-reset' + (customized(pick) ? '' : ' hidden'), S.reset, 'M3 4v6h6M3 10a9 9 0 1 1 2 8')}
      ${lesson ? action(`data-lesson="${lesson}" aria-haspopup="dialog"`, S.explain, 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zm9 1v14') : ''}
      ${action('data-remove', S.remove, 'M3 6h18M9 6V3h6v3m4 0-1 14H6L5 6m5 4v6m4-6v6')}
    </div>
    <div class="opts">
      <div class="level" role="group" aria-label="${S.level}"><span>${S.level}</span>
        <div class="seg">${level(-1, S.easier)}${level(0, S.normal)}${level(1, S.harder)}</div>
      </div>
      ${stepper(S, 'count-' + o.id, S.count, 40, pick.n)}
    </div>
    ${tables ? `<div class="table-options">
      <select data-upto aria-label="${S.range}">${tableRanges(S, pick.upto)}</select>
      <details><summary>${S.chooseRows}</summary>
        <div class="rows" role="group" aria-label="${S.rows}"><span>${S.rows}</span>${tables}</div>
        <button type="button" class="link" data-chart aria-haspopup="dialog">${S.tables} ↗</button>
      </details>
    </div>` : ''}
  </div>`;
}

function paintTopics() {
  updateUndo();
  const chosen = new Map(state.t.map(pick => [pick.id, pick]));
  $('topics').innerHTML = offer(state.g).filter(o => chosen.has(o.id))
    .map(o => topicRow(L[state.l], o, chosen.get(o.id))).join('');
  paintSheets();
}

function paintMode() {
  const S = L[state.l];
  $('s-title').textContent = state.m === 't' ? S.testTitle : S.title;
  $('s-worksheet').textContent = state.m === 't' ? S.test : S.worksheet;
  for (const button of $('mode').children) button.setAttribute('aria-pressed', button.dataset.m === state.m);
  $('s-testHint').hidden = state.m !== 't';
}

function paint() {
  const S = L[state.l];
  document.documentElement.lang = state.l;
  for (const el of document.querySelectorAll('[id^="s-"]')) el.textContent = S[el.id.slice(2)];
  $('langs').value = state.l;
  $('home').href = '#l=' + state.l;
  $('home').setAttribute('aria-label', S.app + ' – ' + S.home);
  $('helpTitle').textContent = S.help;
  $('checkTitle').textContent = S.check;
  $('markTitle').textContent = $('quickMark').querySelector('span').textContent = S.byHand;
  $('markPrev').setAttribute('aria-label', S.prevGroup);
  $('markNext').setAttribute('aria-label', S.nextGroup);
  $('prompt').setAttribute('aria-label', S.inspect);
  $('reviewCode').textContent = S.source;
  $('guides').setAttribute('aria-label', S.explain);
  $('guides').title = S.explain;
  $('quickCheck').setAttribute('aria-label', S.check);
  $('quickCheck').title = S.check;
  $('zoom').title = S.zoom;
  $('coachTitle').textContent = S.explain;
  $('templates').hidden = state.g !== 5;
  $('decimalDTitle').textContent = S.decimals;
  $('decimalStandard').textContent = S.standard;
  $('decimalDLevel').textContent = S.slightlyHarder;
  $('decimalDPoints').textContent = S.hundred;
  $('qr').checked = state.qr;
  for (const id of ['help', 'fresh', 'preview', 'views', 'templates', 'zoom']) $(id).setAttribute('aria-label', S[id] || S.preview);
  for (const el of document.querySelectorAll('.close')) el.setAttribute('aria-label', S.cancel);
  $('search').placeholder = S.search;
  $('search').setAttribute('aria-label', S.search);
  $('grades').innerHTML = [1, 2, 3, 4, 5, 6].map(g => `<button type="button" data-g="${g}" aria-pressed="${g === state.g}" aria-label="${S.gradeLong(g)}">${S.gradeShort(g)}</button>`).join('');
  $('focus').textContent = S.focus[state.g - 1];
  $('counts').innerHTML = stepper(S, 'n', S.perTopic, 30, state.n) + stepper(S, 'c', S.sheets, 10, state.c, 1);
  $('k').checked = state.k;
  $('examples').checked = state.examples;
  paintMode();
  paintTopics();
}

// A compact key can cover several exercise pages. Follow the visible question in both views.
function visibleQuestion(page) {
  const bounds = $('canvas').getBoundingClientRect();
  const top = Math.max(bounds.top, $('pager').getBoundingClientRect().bottom);
  const bottom = Math.min(bounds.bottom, innerHeight);
  const visible = question => {
    const box = question.getBoundingClientRect();
    return box.bottom > top && box.top < bottom;
  };
  const match = page.querySelector('.matched');
  if (match && visible(match)) return match;
  return [...page.querySelectorAll('.p')].find(visible) || page.querySelector('.p');
}

function showAnswers(on, topic) {
  const pages = [...$('sheets').querySelectorAll('.sheet, .duplex')];
  const active = $('sheets').querySelector('.active'), number = active?.dataset.number;
  const side = `.sheet${on ? '.key' : ':not(.key)'}${number ? `[data-number="${number}"]` : ''}`;
  const canvas = $('canvas');
  let target;
  if (topic) target = $('sheets').querySelector(`${side} [data-section="${topic}"]`);
  else if (active?.matches('.sheet')) {
    if (active.matches(side)) return;
    const question = visibleQuestion(active);
    if (question) target = $('sheets').querySelector(`${side} [data-item="${question.dataset.item}"]`);
  }
  displayPage(target ? pages.indexOf(target.closest('.sheet')) : pages.findIndex(page => page.matches(side)));
  if (!target) return;
  if (!topic) target.classList.add('matched');
  const bounds = canvas.getBoundingClientRect(), box = target.getBoundingClientRect();
  if (box.bottom > bounds.bottom) canvas.scrollTop = box.top - bounds.top - 18;
  if (!topic && (box.bottom > innerHeight - 76 || box.top < $('pager').getBoundingClientRect().bottom)) {
    target.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
}

function selectionCount() {
  const count = $('choices').querySelectorAll(':checked').length;
  $('selection').textContent = '(' + count + ')';
  $('areaFilter').options[1].textContent = `${L[state.l].selected} (${count})`;
  $('apply').disabled = !count;
}

// The dialog is a draft. Closing it or pressing Escape leaves the sheet untouched.
function editTopics() {
  const S = L[state.l], chosen = new Map(state.t.map(pick => [pick.id, pick]));
  const offered = offer(state.g);
  $('areaFilter').replaceChildren(new Option(S.everyTopic, ''), new Option(S.selected, 'selected'),
    ...Object.entries(S.areas).filter(([area]) => offered.some(o => area === 'rev' ? o.revision : o.area === area))
      .map(([key, title]) => new Option(title, key)));
  let html = '', area = '';
  for (const o of offered) {
    const key = o.revision ? 'rev' : o.area;
    if (key !== area) html += `<h3 class="area">${S.areas[area = key]}</h3>`;
    const pick = chosen.get(o.id);
    html += `<label class="choice">
      ${symbol(o.id)}
      <span class="tn">${S.t[o.id]}${o.revision ? ` <small>${S.like(S.gradeLong(o.base))}</small>` : ''}
      <span class="ex">${sample(S, pick || { id: o.id })}</span></span>
      <input type="checkbox" data-topic data-area="${o.area}" value="${o.id}"${pick ? ' checked' : ''}${o.revision ? ' data-revision' : ''}></label>`;
  }
  $('choices').innerHTML = html;
  $('search').value = '';
  selectionCount();
  filterTopics();
  $('picker').showModal();
  $('choices').scrollTop = 0;
}

function filterTopics() {
  const S = L[state.l], area = $('areaFilter').value;
  const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const term = fold($('search').value.trim());
  const scoped = area || term;
  let heading, visible = 0, selected = 0;
  for (const el of $('choices').children) {
    if (el.matches('.area')) { heading = el; heading.hidden = true; continue; }
    const input = el.querySelector('input'), group = input.dataset.area;
    const matches = !area || group === area || (area === 'rev' && input.hasAttribute('data-revision')) || (area === 'selected' && input.checked);
    el.hidden = !matches || !fold(S.areas[group] + ' ' + S.t[input.value]).includes(term);
    if (!el.hidden) {
      heading.hidden = false;
      visible++;
      if (input.checked) selected++;
    }
  }
  $('s-noResults').hidden = !!visible;
  $('s-rec').textContent = scoped ? S.everyTopic : S.rec;
  $('s-all').textContent = scoped ? S.addShown : S.all;
  $('s-clear').textContent = scoped ? S.removeShown : S.clear;
  $('s-all').disabled = !!scoped && visible === selected;
  $('s-clear').disabled = !selected;
}

$('choices').addEventListener('change', event => {
  const choice = event.target.closest('.choice');
  selectionCount();
  filterTopics();
  if (choice.hidden) {
    const remaining = [...$('choices').querySelectorAll('.choice:not([hidden]) input')];
    const next = remaining.find(input => input.compareDocumentPosition(choice) & Node.DOCUMENT_POSITION_PRECEDING);
    (next || remaining.at(-1) || $('areaFilter')).focus();
  }
});
for (const id of ['search', 'areaFilter']) {
  $(id).addEventListener('input', () => {
    filterTopics();
    $('choices').scrollTop = 0;
  });
}
$('search').addEventListener('keydown', event => {
  if (event.key === 'Enter') event.preventDefault();
});
$('picker').querySelector('.quick').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const scoped = $('areaFilter').value || $('search').value.trim();
  if (scoped && button.id === 's-rec') {
    $('areaFilter').value = $('search').value = '';
  } else {
    for (const input of $('choices').querySelectorAll('input')) {
      if (scoped && input.closest('label').hidden) continue;
      input.checked = button.id === 's-rec' ? DEFAULTS[state.g].includes(input.value) :
        button.id === 's-all' && (!!scoped || !input.hasAttribute('data-revision'));
    }
  }
  selectionCount();
  filterTopics();
  $('choices').scrollTop = 0;
});
$('picker').addEventListener('submit', event => {
  if (event.submitter !== $('apply')) return;
  const picked = [...$('choices').querySelectorAll(':checked')].map(input => state.t.find(p => p.id === input.value) || input.value);
  state.t = normalize(picked, state.g);
  removed = [];
  paintTopics();
});

// Update only the changed topic so keyboard focus and typing survive the refresh.
function sync(input) {
  if (input.type === 'number' && (!input.validity.valid || (!input.value && !input.closest('.topic')))) return;
  state.n = +$('n').value;
  state.c = +$('c').value;
  state.k = $('k').checked;
  state.examples = $('examples').checked;
  state.qr = $('qr').checked;
  const row = input.closest('.topic');
  if (row) {
    const level = row.querySelector('[data-level][aria-pressed=true]');
    const pick = state.t.find(p => p.id === row.dataset.id);
    pick.level = +level.dataset.level;
    if (input.hasAttribute('data-level') || input.hasAttribute('data-reset')) {
      delete pick.gradeOnly;
      if (pick.level === 1 && supportsD5(state.g, pick.id)) pick.d5 = true;
      else delete pick.d5;
    }
    const upto = +row.querySelector('[data-upto]')?.value;
    if (upto && upto !== 10) pick.upto = upto;
    else delete pick.upto;
    if (input.type === 'number') pick.n = +input.value;
    delete pick.legacyOpen;
    if (input.hasAttribute('data-reset')) pick.n = 0;
    pick.rows = [...row.querySelectorAll('[data-row]:checked')].map(el => +el.value);
    const book = row.querySelector('[data-lesson]');
    if (book) book.dataset.lesson = lessonFor(pick.id);
    row.querySelector('.tn').innerHTML = topicCaption(L[state.l], pick);
    row.querySelector('[data-reset]').hidden = !customized(pick);
  }
  if (input.id === 'n') {
    for (const pick of state.t) if (!pick.n) $('count-' + pick.id).value = state.n;
  }
  paintSheets(row?.dataset.id);
}

$('panel').addEventListener('input', event => sync(event.target));
$('panel').addEventListener('focusout', event => {
  const input = event.target;
  if (input.type !== 'number') return;
  if (!input.value) {
    const pick = state.t.find(p => input.id === 'count-' + p.id);
    input.value = pick ? pick.n || state.n : state[input.id];
  } else if (!input.validity.valid) {
    input.value = Math.round(Math.min(+input.max, Math.max(+input.min, input.valueAsNumber)));
    sync(input);
  }
});
$('panel').addEventListener('submit', event => event.preventDefault());
$('langs').addEventListener('change', () => {
  state.l = $('langs').value;
  if (state.demo === 'tour') loadTour(tour.currentTime, !tour.paused);
  if (state.demo) history.replaceState(null, '', '#l=' + state.l + '&demo=' + state.demo);
  paint();
});
const tour = $('tour');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function loadTour(time = 0, playing = !reducedMotion.matches) {
  if (tour.lang !== state.l) {
    const file = 'assets/print-and-check' + (state.l === 'en' ? '' : '-' + state.l);
    tour.lang = state.l;
    tour.poster = file + '.png';
    tour.src = file + '.mp4';
  }
  if (tour.currentTime !== time) tour.currentTime = time;
  if (playing) playTour();
}
function paintPlayback() {
  const button = $('toggleTour'), S = L[state.l];
  button.title = tour.paused ? S.play : S.pause;
  button.setAttribute('aria-label', button.title);
  button.querySelector('path').setAttribute('d', tour.paused ? 'M6 4v16l13-8z' : 'M6 5h3v14H6zM15 5h3v14h-3z');
}
function playTour() {
  // A browser may require a tap even for muted playback.
  tour.play().catch(paintPlayback);
}
tour.addEventListener('play', paintPlayback);
tour.addEventListener('pause', paintPlayback);
tour.addEventListener('timeupdate', () => {
  $('seekTour').value = tour.currentTime;
  $('elapsed').textContent = '0:' + String(Math.floor(tour.currentTime)).padStart(2, '0');
});
$('seekTour').addEventListener('input', () => { tour.currentTime = $('seekTour').valueAsNumber; });
$('toggleTour').addEventListener('click', () => tour.paused ? playTour() : tour.pause());
$('replayTour').addEventListener('click', () => { tour.currentTime = 0; playTour(); });
tour.addEventListener('click', () => { if (!tour.controls) $('toggleTour').click(); });
$('expandTour').hidden = !document.fullscreenEnabled && !tour.webkitEnterFullscreen;
$('expandTour').addEventListener('click', () => {
  if (document.fullscreenEnabled) tour.requestFullscreen();
  else tour.webkitEnterFullscreen();
});
tour.addEventListener('fullscreenchange', () => { tour.controls = document.fullscreenElement === tour; });
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) tour.pause(); });

$('welcome').addEventListener('click', event => {
  const button = event.target.closest('[data-demo], [data-variant]');
  if (!button) return;
  if (button.getAttribute('aria-pressed') === 'true') {
    if (state.demo === 'tour') $('replayTour').click();
    return;
  }
  history.replaceState(null, '', '#l=' + state.l + '&demo=' + (button.dataset.demo || button.dataset.variant));
  openWorksheet();
});
$('help').addEventListener('click', () => $('guide').showModal());
$('edit').addEventListener('click', editTopics);
$('panel').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { g, m, level, step, reset, remove } = button.dataset;
  if (g && +g !== state.g) {
    if (state.n === recommendedCounts[state.g]) state.n = recommendedCounts[g];
    removed = [];
    state.g = +g;
    state.t = normalize(DEFAULTS[state.g], state.g);
    paint();
    $('grades').querySelector('[aria-pressed=true]').focus();
  }
  if (m) { state.m = m; paintMode(); paintSheets(); }
  if (level !== undefined || reset !== undefined) {
    const row = button.closest('.topic');
    if (reset !== undefined) {
      row.querySelector('[data-level="0"]').focus();
      const range = row.querySelector('[data-upto]');
      if (range) range.value = 10;
      row.querySelector('[type=number]').value = state.n;
      for (const box of row.querySelectorAll('[data-row]')) box.checked = false;
    }
    for (const b of row.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', b.dataset.level === (level || '0'));
    sync(button);
  }
  if (step) {
    const input = button.parentNode.querySelector('input');
    input.stepUp(+step);
    sync(input);
  }
  if (button.dataset.lesson) openGuide(button.dataset.lesson, null, button.closest('.topic').dataset.id);
  if (button.hasAttribute('data-chart')) openGuide('table', +button.closest('.topic').querySelector('[data-upto]').value);
  if (remove !== undefined) {
    const row = button.closest('.topic');
    const index = state.t.findIndex(p => p.id === row.dataset.id);
    const [pick] = state.t.splice(index, 1);
    removed.push({ index, pick });
    const adjacent = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    updateUndo();
    (adjacent?.querySelector('[data-remove]') || $('undo')).focus({ preventScroll: true });
    paintSheets();
  }
});

function lessonFor(id) {
  const level = state.t.find(p => p.id === id)?.level || 0;
  if (id === 'fracadd' && state.g + level >= 6) return 'unlike';
  if (id === 'compare' && Math.min(state.g, 5) + level >= 5) return 'betweenDecimals';
  return Object.keys(guideLessons).find(key => guideLessons[key].topics.includes(id));
}

function openGuide(preferred, upto, topic) {
  const S = L[state.l], lessons = Object.keys(guideLessons);
  const selected = [...new Set(state.t.map(p => lessonFor(p.id)))];
  const options = $('lesson');
  options.replaceChildren();
  function group(title, keys) {
    if (!keys.length) return;
    const category = document.createElement('optgroup');
    category.label = title;
    for (const key of keys) category.append(new Option(guideLessons[key][state.l][0], key));
    options.append(category);
  }
  const first = selected.length <= 8 ? selected : [];
  group(S.onYourSheet, first);
  for (const [area, ids] of Object.entries(MathGen.AREAS)) {
    group(S.areas[area], lessons.filter(key => !first.includes(key) && ids.includes(guideLessons[key].topics[0])));
  }
  options.append(new Option(S.tables, 'table'));
  options.value = preferred || selected[0] || lessons[0];
  options.dataset.origin = topic || '';
  const table = state.t.find(p => TOPICS[p.id].rows);
  $('chartRange').innerHTML = tableRanges(S, upto || table?.upto);
  for (const box of $('extras').querySelectorAll('input')) box.checked = false;
  $('extras').open = matchMedia('(min-width: 901px)').matches;
  $('guideZoom').setAttribute('aria-label', S.zoom);
  $('guideView').setAttribute('aria-label', S.guidePreview);
  drawGuide();
  $('coach').showModal();
}

function practiceURL(grade, picks) {
  let seed = newSeed();
  while ((seed - state.s + 90000) % 90000 < state.c) seed = newSeed();
  const topics = normalize(picks.map(p => ({ ...p, n: 0 })), grade);
  return '#' + new URLSearchParams({ l: state.l, g: grade, t: formatPicks(topics), n: 3, s: seed, k: state.k ? 1 : 0,
    qr: state.qr ? 1 : 0, ...(!state.examples && { examples: 0 }) });
}

function guidePractice(S, key, lesson) {
  const link = $('guidePractice');
  link.hidden = !lesson;
  if (!lesson) return;
  const topic = $('lesson').dataset.origin;
  const pick = state.t.find(p => p.id === topic && lessonFor(p.id) === key) || state.t.find(p => lessonFor(p.id) === key);
  const id = lesson.topics[0];
  const grade = pick ? state.g : key === 'unlike' ? 6 : id === 'fracadd' ? 5 : Math.max(state.g, TOPICS[id].g[0]);
  link.href = practiceURL(grade, [pick || { id }]);
  link.textContent = `${S.shortPractice} · ${S.gradeLong(grade)}\u00a0↗`;
  link.title = S.practiceLink;
}

function drawGuide(event) {
  const S = L[state.l], key = $('lesson').value;
  const lesson = guideLessons[key];
  const number = $('marker').open ? $('markSheet').value : $('sheets').querySelector('.active')?.dataset.number || state.s;
  const title = lesson ? lesson[state.l][0] : S.tables;
  const upto = +$('chartRange').value;
  document.title = `${S.parent} – ${title} – ${sheetLabel(S, number)}`;
  $('chartSetting').hidden = !!lesson;
  if (!event || event.target === $('lesson')) guidePractice(S, key, lesson);
  $('sourceNotes').hidden = $('s-guideHelp').hidden = !lesson;
  const extras = [...$('extras').querySelectorAll(':checked')].map(input => input.value);
  const primary = lesson ? explanation(S, lesson) :
    `<header><small>1 – 10 × 1 – ${upto}</small><h2>${S.tables} · ${S.upTo} ${10 * upto}</h2></header>` + multiplicationTable(S, upto);
  const pages = [primary, ...extras.map(id => {
    const content = id === 'grid' ? squaredPaper(S, 215) : id === 'ruler' ? rulerPage(S) : id === 'strips' ? fractionStrips(S) : figurePage(S);
    return `<header><h2>${S[id]}${id === 'grid' ? ' · 5 mm' : ''}</h2>
      <div class="calibrate"><p>${S.sizeHint}</p>
      <svg viewBox="0 0 54 12" width="54mm" height="12mm" text-anchor="middle" aria-hidden="true"><path d="M2 8h50M2 5v6M52 5v6" stroke="currentColor" stroke-width=".4"/>${diagramLabel('5 cm', 27, 5, 3.6)}</svg></div>
      </header>${content}`;
  })];
  $('guidePages').innerHTML = pages.map((page, i) => `<article class="guide-page ${i ? 'aid' : lesson ? 'lesson-card' : 'chart'}">
    ${page}
    <div class="folio"><b>${title} · ${sheetLabel(S, number)}</b><span>${S.page} ${i + 1} / ${pages.length}</span></div>
  </article>`).join('');
  const added = event?.target.checked ? extras.indexOf(event.target.value) + 1 : 0;
  showGuidePage(added);
}

function explanation(S, lesson) {
  const [title, question, ...steps] = lesson[state.l];
  const [name, url] = teachingSources[lesson.source];
  $('sourceNotes').href = url;
  $('sourceNotes').textContent = `${S.guideSource} · ${name} ↗`;
  const methods = lesson.diagrams.map((diagram, i) => `<section class="method">
    <div class="drawing">${diagram}</div>
    <div><h3><b>${i + 1}</b>${steps[2 * i]}</h3><p>${steps[2 * i + 1]}</p></div>
  </section>`).join('');
  const copy = `<header><small>${S.parent} · ${title}</small><h2>${question}</h2></header>
    ${methods}
    <div class="slip"><b>${S.slip}</b><p>${steps[8]}</p></div>
    <div class="try"><div><b>${S.tryIt}</b><p>${steps[6]}</p></div><button type="button" class="reveal" aria-expanded="false" aria-controls="exampleAnswer">${S.reveal}</button><strong id="exampleAnswer">${steps[7]}</strong></div>`;
  // Only change visible notation. SVG coordinates use decimal points in every locale.
  const template = document.createElement('template');
  template.innerHTML = copy;
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  const decimal = formatters(S).n(1.1)[1];
  while (walker.nextNode()) {
    const text = walker.currentNode;
    text.data = text.data.replace(/(\d)\.(?=\d)/g, '$1' + decimal).replaceAll('×', S.mul).replaceAll('÷', S.div);
  }
  return template.innerHTML + `<a class="citation" href="${url}" target="_blank" rel="noopener noreferrer">${S.guideSource} · ${name}</a>`;
}

function showGuidePage(index) {
  const pages = $('guidePages').children;
  $('guidePages').querySelector('.active')?.classList.remove('active');
  pages[index].classList.add('active');
  updatePager($('guideCurrent'), index, pages.length);
  $('guideView').scrollTo(0, 0);
}

$('guides').addEventListener('click', () => openGuide());
$('explain').addEventListener('click', () => openGuide());
$('tables').addEventListener('click', () => openGuide('table'));
$('lesson').addEventListener('change', drawGuide);
$('guidePages').addEventListener('click', event => {
  const button = event.target.closest('.reveal');
  if (!button) return;
  const show = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', show);
  button.textContent = show ? L[state.l].conceal : L[state.l].reveal;
});
$('chartRange').addEventListener('change', drawGuide);
$('extras').addEventListener('change', drawGuide);
$('guidePrev').addEventListener('click', () => showGuidePage(+$('guideCurrent').value - 1));
$('guideNext').addEventListener('click', () => showGuidePage(+$('guideCurrent').value + 1));
$('guideCurrent').addEventListener('change', () => showGuidePage(+$('guideCurrent').value));
$('guideZoom').addEventListener('click', () => {
  const zoom = $('guideView').classList.toggle('enlarged');
  $('guideZoom').setAttribute('aria-pressed', zoom);
});
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (width) $('guidePages').style.zoom = Math.min(1, width / 794);
}).observe($('guideView'));
$('coach').addEventListener('close', () => {
  $('guideView').classList.remove('enlarged');
  $('guideZoom').setAttribute('aria-pressed', false);
  document.title = pageTitle();
});
$('s-guidePrint').addEventListener('click', () => window.print());

// The QR links only to this static app. No photos, names or AI credentials pass through it.
function shortcut(S, number) {
  const hash = new URLSearchParams({ ...parameters(), s: number, check: 1 });
  const url = site + '#' + hash;
  const code = qrcode(0, 'M');
  code.addData(url);
  code.make();
  return `<div class="block scan"><a href="${url.replaceAll('&', '&amp;')}" data-check="${number}" aria-haspopup="dialog">
    <span class="qr${code.getModuleCount() > 77 ? ' large' : ''}" aria-hidden="true">${code.createSvgTag({ scalable: true })}</span>
    <span><strong>${S.check} · #${number}</strong>${S.scan}<small>ChatGPT · Claude · Gemini &nbsp; ${site}</small></span>
  </a></div>`;
}

function plainAnswer(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  for (const fraction of template.content.querySelectorAll('.frac')) {
    fraction.replaceWith(' ' + [...fraction.children].map(part => part.textContent).join('/'));
  }
  for (const gap of template.content.querySelectorAll('.gap')) gap.replaceWith(', ');
  return template.content.textContent.replace(/ +/g, ' ').trim();
}

function checkingPrompt() {
  const S = L[state.l], number = +$('checkSheet').value;
  const F = formatters(S);
  const sections = sheet(state.g, state.t, state.n, number, F);
  const lines = [S.prompt + (state.examples ? ' ' + S.ignoreExamples : ''), '', `${S.gradeLong(state.g)} · ${sheetLabel(S, number)}`];
  if (state.m === 't') {
    const total = sections.reduce((sum, s) => sum + s.points * s.problems.length, 0);
    if (needsScoringNote(sections)) lines.push(S.scoreHelp);
    lines.push(`${S.points} / ${total} · ${S.least} → ${S.mark}`);
    lines.push(markScale(total).map(m => `${m.from} → ${F.n(m.mark)}`).join(' | '));
  }
  let index = 0;
  for (const section of sections) {
    const points = state.m === 't' ? ` · ${section.problems.length} × ${section.points} ${S.pt}` : '';
    lines.push('', heading(S, section) + points);
    if (S.tips[section.id]) lines.push(S.tips[section.id]);
    if (section.id === 'decforms') lines.push(S.markForms);
    for (const { q, a } of section.problems) {
      const question = section.kind === 'story' ? plainAnswer(q.replace('{?}', '')) + ' → ' : '';
      const label = TOPICS[section.id].open ? S.example + ' – ' : '';
      lines.push(`${++index}. ${question}${label}${a.map(plainAnswer).join(' | ')}`);
    }
  }
  $('prompt').value = lines.join('\n');
  $('copy').textContent = S.copy;
  $('prompt').scrollTop = 0;
}

function openChecker(number) {
  if ($('check').disabled) return;
  chooseSheet($('checkSheet'), number);
  checkingPrompt();
  $('checker').showModal();
  $('checker').querySelector('form').scrollTop = 0;
}

// Keep scores in this tab only. Each copy has its own answers and marks.
const assessments = new Map();
let assessment, markVersion, markedTogether = [];

function chooseSheet(select, number) {
  select.replaceChildren(...Array.from({ length: state.c }, (_, i) =>
    new Option(sheetLabel(L[state.l], sheetNumber(i)), sheetNumber(i))));
  select.value = number;
  select.disabled = state.c === 1;
}

function openMarker(number) {
  if ($('byHand').disabled) return;
  chooseSheet($('markSheet'), number);
  $('markProgress').setAttribute('aria-label', L[state.l].reviewed);
  startMarking();
  $('marker').showModal();
}

function startMarking() {
  const number = +$('markSheet').value, S = L[state.l];
  const previous = assessments.get(number);
  if (previous?.lang !== state.l) {
    const sections = sheet(state.g, state.t, state.n, number, { ...formatters(S), working: true });
    let count = 0;
    for (const s of sections) {
      s.first = count + 1;
      s.max = state.m === 't' ? s.points : 1;
      s.scores = previous?.sections.find(last => last.id === s.id).scores || s.problems.map(() => null);
      count += s.problems.length;
    }
    const page = $('sheets').querySelector(`.active[data-number="${number}"]`);
    const topic = page && visibleQuestion(page)?.closest('[data-section]').dataset.section;
    const current = previous?.current ?? Math.max(0, sections.findIndex(s => s.id === topic));
    assessments.set(number, { sections, count, current, lang: state.l });
  }
  assessment = assessments.get(number);
  $('markTopic').replaceChildren(...assessment.sections.map(s =>
    new Option(`${s.first}–${s.first + s.problems.length - 1} · ${heading(S, s)}`, s.id)));
  markGroup(assessment.current);
}

function markGroup(index) {
  const S = L[state.l], s = assessment.sections[index];
  markedTogether = [];
  assessment.current = index;
  $('markTopic').selectedIndex = index;
  $('markPrev').disabled = !index;
  $('markNext').disabled = index === assessment.sections.length - 1;
  $('markGuide').hidden = !lessonFor(s.id);
  const rubric = s.max === 1 ? S.markIntro : S.pointsIntro + ' ' + (s.kind === 'story' || s.kind === 'work' ? S.markStory : S.markPart);
  $('markNote').textContent = [rubric, markingTip(S, s.id)].filter(Boolean).join(' ');
  $('markRows').className = 'kind-' + s.kind;
  $('markRows').innerHTML = s.problems.map((problem, i) => {
    const n = s.first + i;
    const options = Array.from({ length: s.max + 1 }, (_, points) => {
      const label = s.max > 1 ? points + ' ' + S.pt : points ? S.good : S.again;
      return `<button type="button" data-credit="${points}" aria-label="${n}. ${label}" title="${label}">${s.max > 1 ? points : points ? '✓' : '↻'}</button>`;
    }).join('');
    const answer = questionText(S, s.id, problem, true);
    const label = s.kind === 'line' || s.kind === 'sequence' ? S.oneStep : S.calculation;
    const working = problem.working ? `<div class="calculation"><b>${label}</b> ${problem.working}</div>` : '';
    return `<div class="mark-row" data-row-index="${i}">
      <b>${n}</b><div class="solution">${answer}</div>
      <div class="credits" role="group" aria-label="${S.reviewQuestion} ${n}">${options}</div>${working}
    </div>`;
  }).join('');
  $('markScroll').scrollTop = 0;
  tallyMarks();
}

const nextUncheckedTopic = () => assessment.sections.findIndex((s, i) => i > assessment.current && s.scores.includes(null));

function tallyMarks() {
  const S = L[state.l], { sections, current, count } = assessment, group = sections[current];
  let checked = 0, earned = 0, total = 0;
  const repeat = [];
  for (const [i, s] of sections.entries()) {
    total += s.max * s.scores.length;
    for (const points of s.scores) if (points !== null) { checked++; earned += points; }
    const missed = s.scores.some(p => p !== null && p < s.max);
    if (missed) repeat.push(s.id);
    const option = $('markTopic').options[i];
    option.label = (missed ? '↻ ' : s.scores.includes(null) ? '' : '✓ ') + option.text;
  }
  for (const [i, row] of Array.from($('markRows').children).entries()) {
    const score = group.scores[i];
    row.classList.toggle('missed', score !== null && score < group.max);
    row.classList.toggle('passed', score === group.max);
    for (const option of row.querySelectorAll('button')) option.setAttribute('aria-pressed', score === +option.dataset.credit);
  }
  const test = state.m === 't', done = count === checked;
  const grade = done && test ? ` · ${S.mark} ${formatters(S).n(MathGen.mark(earned, total))}` : '';
  $('markStatus').innerHTML = `<span>${S.reviewed} ${checked}/${count}</span><b>${test ? S.points : S.correct} ${earned}${done ? '/' + total : ''}${grade}</b>`;
  $('markProgress').max = count;
  $('markProgress').value = checked;
  $('markRest').textContent = markedTogether.length ? S.undoRest : S.rest;
  $('markRest').title = markedTogether.length ? S.undoRest : S.others;
  $('markRest').disabled = !markedTogether.length && !group.scores.includes(null);
  $('markContinue').textContent = done ? S.done : nextUncheckedTopic() < 0 ? S.unfinished : S.nextGroup;
  $('practiceAgain').hidden = $('s-opensSheet').hidden = !repeat.length;
  if (repeat.length) {
    $('practiceAgain').href = practiceURL(state.g, state.t.filter(p => repeat.includes(p.id)));
  } else $('practiceAgain').removeAttribute('href');
}

$('markRows').addEventListener('click', event => {
  const button = event.target.closest('[data-credit]');
  if (!button) return;
  const scores = assessment.sections[assessment.current].scores;
  const i = +button.closest('.mark-row').dataset.rowIndex, points = +button.dataset.credit;
  scores[i] = scores[i] === points ? null : points;
  markedTogether = [];
  tallyMarks();
});
$('markRest').addEventListener('click', () => {
  const s = assessment.sections[assessment.current];
  if (markedTogether.length) {
    for (const i of markedTogether) s.scores[i] = null;
    markedTogether = [];
  } else {
    s.scores.forEach((score, i) => {
      if (score === null) { markedTogether.push(i); s.scores[i] = s.max; }
    });
  }
  tallyMarks();
});
$('markContinue').addEventListener('click', () => {
  const next = nextUncheckedTopic();
  if (next >= 0) return markGroup(next);
  const { sections } = assessment;
  const first = sections.findIndex(s => s.scores.includes(null));
  if (first < 0) return $('marker').close();
  markGroup(first);
  $('markRows').children[sections[first].scores.indexOf(null)].querySelector('button').focus();
});
$('markSheet').addEventListener('change', startMarking);
$('markTopic').addEventListener('change', () => markGroup($('markTopic').selectedIndex));
$('markNext').addEventListener('click', () => markGroup(assessment.current + 1));
$('markPrev').addEventListener('click', () => markGroup(assessment.current - 1));
$('markGuide').addEventListener('click', () => openGuide(lessonFor($('markTopic').value), null, $('markTopic').value));
for (const id of ['byHand', 'quickMark']) {
  $(id).addEventListener('click', () => openMarker(+$('sheets').querySelector('.active').dataset.number));
}
$('s-noAI').addEventListener('click', () => {
  $('checker').close();
  openMarker(+$('checkSheet').value);
});

function selectPrompt() {
  $('prompt').focus();
  $('prompt').select();
}
$('s-selectText').addEventListener('click', selectPrompt);
$('copy').addEventListener('click', async () => {
  const S = L[state.l];
  try {
    await navigator.clipboard.writeText($('prompt').value);
    $('copy').textContent = '✓ ' + S.copied;
  } catch {
    selectPrompt();
    $('copy').textContent = S.manual;
  }
});
$('checkSheet').addEventListener('change', checkingPrompt);
for (const id of ['check', 'quickCheck']) {
  $(id).addEventListener('click', () => openChecker(+$('sheets').querySelector('.active').dataset.number));
}
$('sheets').addEventListener('click', event => {
  if (event.target.closest('[data-solutions]')) {
    goToPage(current + 1);
    $('answers').focus({ preventScroll: true });
    return;
  }
  const link = event.target.closest('[data-check]');
  if (link) {
    event.preventDefault();
    openChecker(+link.dataset.check);
  }
});

function updateUndo() {
  $('notice').hidden = !removed.length;
  if (!removed.length) return;
  const S = L[state.l], name = S.t[removed.at(-1).pick.id];
  $('s-removed').textContent = S.removed + ' – ' + name;
  $('undo').title = S.undo + ' – ' + name;
  $('undo').setAttribute('aria-label', $('undo').title);
}

$('undo').addEventListener('click', () => {
  const { index, pick } = removed.pop();
  state.t.splice(index, 0, pick);
  paintTopics();
  $('topics').querySelector(`[data-id="${pick.id}"] [data-level][aria-pressed=true]`).focus();
});
function goToPage(index) {
  displayPage(index);
  if ($('preview').getBoundingClientRect().top < 0) $('preview').scrollIntoView();
}
$('prev').addEventListener('click', () => goToPage(current - 1));
$('next').addEventListener('click', () => goToPage(current + 1));
$('current').addEventListener('change', () => goToPage(+$('current').value));
$('templates').addEventListener('click', event => {
  const set = event.target.closest('button')?.dataset.set;
  if (!set) return;
  state.t = parsePicks(PRESETS[set], 5);
  state.m = decimalPreset(set) ? 't' : 'p';
  removed = [];
  showAnswers(false);
  paintMode();
  paintTopics();
});

$('worksheet').addEventListener('click', () => showAnswers(false));
$('answers').addEventListener('click', () => showAnswers(true));
$('fresh').addEventListener('click', () => {
  const previous = state.s;
  do state.s = newSeed(); while (state.s === previous);
  for (const pick of state.t) {
    delete pick.legacyOpen;
    const row = $('topics').querySelector(`[data-id="${pick.id}"] .tn`);
    row.innerHTML = topicCaption(L[state.l], pick);
  }
  paintSheets();
});
function numberBundle(part) {
  const selector = part === 'tasks' ? '.sheet:not(.key)' : part === 'keys' ? '.key' : '.sheet, .duplex';
  const pages = $('sheets').querySelectorAll(selector);
  pages.forEach((page, i) => { page.querySelector('.bundle').textContent = `${L[state.l].bundle} ${i + 1} / ${pages.length}`; });
}

function openPrintMenu() {
  if (!state.k) return window.print();
  const S = L[state.l], sheets = $('sheets');
  const tasks = sheets.querySelectorAll('.sheet:not(.key)').length;
  const keys = sheets.querySelectorAll('.key').length;
  const pad = sheets.querySelector('.duplex');
  const counts = { tasks, keys, both: tasks + keys + (pad ? 1 : 0) };
  for (const button of $('printMenu').querySelectorAll('[data-part]')) {
    const count = counts[button.dataset.part];
    button.querySelector('small').textContent = `${count} ${unitLabel(count === 1 ? S.page : S.pages)}`;
  }
  $('duplexHint').textContent = (pad ? S.duplexPad : S.duplex).replace('{n}', tasks + 1);
  $('printMenu').showModal();
  $('printMenu').querySelector('form').scrollTop = 0;
}
$('print').addEventListener('click', openPrintMenu);
$('printDemo').addEventListener('click', openPrintMenu);

$('printMenu').addEventListener('click', event => {
  const button = event.target.closest('[data-part]');
  if (!button) return;
  $('sheets').dataset.print = button.dataset.part;
  document.title = worksheetTitle(L[state.l]) + ' – ' + button.querySelector('span').textContent;
  window.print();
});

// Browser print shortcuts also put the answer key on a fresh sheet.
addEventListener('beforeprint', () => numberBundle($('sheets').dataset.print || 'both'));
function resetPrint() {
  if ($('sheets').dataset.print) document.title = pageTitle();
  delete $('sheets').dataset.print;
  numberBundle();
}
addEventListener('afterprint', resetPrint);
$('printMenu').addEventListener('close', resetPrint);
$('zoom').addEventListener('click', () => {
  const enlarged = $('canvas').classList.toggle('enlarged');
  $('zoom').setAttribute('aria-pressed', enlarged);
});
let editPosition = 0;
$('mobile').addEventListener('click', () => {
  const preview = $('maker').classList.toggle('show-preview');
  (preview ? $('views').querySelector('[aria-pressed=true]') : $('grades').querySelector('[aria-pressed=true]')).focus({ preventScroll: true });
  if (preview) editPosition = window.scrollY;
  window.scrollTo(0, preview ? 0 : editPosition);
});

// Scale to the canvas's content width, even when a phone switches views.
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (width) $('sheets').style.zoom = Math.min(1, width / 794);
}).observe($('paperWidth'));
function openWorksheet() {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  $('maker').classList.remove('show-preview');
  $('canvas').classList.remove('enlarged');
  $('zoom').setAttribute('aria-pressed', false);
  removed = [];
  const check = readHash();
  const showTour = state.demo === 'tour';
  $('player').hidden = !showTour;
  $('samplePages').hidden = $('sampleActions').hidden = showTour;
  if (showTour) loadTour();
  else tour.pause();
  showAnswers(false);
  paint();
  if (check) {
    if ($('mobile').offsetWidth) $('mobile').click();
    showAnswers(true);
    openChecker(state.s);
  }
}
if (window.top === window.self) {
  addEventListener('hashchange', () => { openWorksheet(); window.scrollTo(0, 0); });
  openWorksheet();
  if (document.fonts.status === 'loading') document.fonts.ready.then(() => paintSheets());
} else {
  // Keep the editor and clipboard controls out of other sites' frames.
  const link = $('home');
  link.href = site;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.replaceChildren(link);
}
