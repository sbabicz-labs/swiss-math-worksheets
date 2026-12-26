// Self-check: node test.js
// Every topic a grade offers, at every level, over many seeds. Wherever a task is plain
// arithmetic, the printed answer is re-derived by evaluating the printed task, so a wrong
// answer key cannot pass. Then the parts a parent steers: selection, links, points, marks.
const assert = require('assert');
const { TOPICS, DEFAULTS, PRESETS, AREAS, topicsFor, offer, normalize, formatPicks, parsePicks, mark, markScale, sheet } = require('./generators.js');

// Formatters that print JavaScript expressions instead of HTML.
const F = {
  n: (x, d) => (d == null ? String(x) : x.toFixed(d)),
  valid: 'true', invalid: 'false', places: { 0: 1, '-1': 10, '-2': 100 },
  mul: '*', div: '/', minus: '-', of: '*', outOf: '/', per: 'U', gap: ' , ', br: ' | ',
  u: x => x,
  frac: (n, d) => `(${n}/${d})`,
  mixed: (w, n, d) => `(${w}+${n}/${d})`,
  pct: p => `(${p}/100)`,
  dbl: n => `2 * ${n}`,
  half: n => `${n} / 2`,
  col: (a, b, op) => `${a} ${op} ${b} = {?}`,
  round: (n, k) => `${n} ~ ${10 ** k}:`,
  clock: (h, m) => `[${h}:${m}] `,
  cells: items => items.join(' | '),
  underline: (before, digits, after) => `${before}[${digits}]${after}`,
  place: (digit, exponent) => `${digit}e${exponent}`,
  line: (labels, ticks) => JSON.stringify([labels, ticks]) + ' {?}'.repeat(ticks.length),
  bar: (n, d) => `(${n}/${d})`,
  story: (name, ...args) => [name, ...args, '{?}'].join(' '),
  shape: (sides, unit) => `[${sides.join(' x ')} ${unit}] `,
};
const value = text => Function(`"use strict"; return (${text});`)();
const near = (a, b) => Math.abs(a - b) < 1e-9;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const EQUATIONS = ['add', 'sub', 'bonds', 'missing', 'double', 'times', 'divide', 'tens', 'coladd', 'colsub',
  'colmul', 'coldiv', 'order', 'decadd', 'dec10', 'decmul', 'fracsimp', 'fracadd', 'fracof', 'fracdec', 'percent',
  'chain', 'place', 'mul10', 'mixed', 'pctof', 'decfrac', 'decsum', 'fracbar'];

// Is this task right, going only by what is printed?
function checkProblem(id, q, a, where) {
  assert(a.length >= 1 && q.split('{?}').length - 1 === a.length, where);
  assert(!/NaN|undefined|Infinity|null/.test(q + a) && a.every(x => x !== '' && !x.startsWith('-')), where);
  let i = 0;
  const filled = q.replace(/\{\?\}/g, () => a[i++]);
  if (EQUATIONS.includes(id)) {
    const sides = filled.split(' = ').map(value);
    assert(sides.length >= 2 && sides.every(s => near(s, sides[0])), where);
  }
  if (id === 'decplace') {
    const [, before, marked] = q.match(/^([\d.]*)\[(\d+)\]/);
    const end = before.length + marked.length;
    const dot = q.indexOf('.') - (before.includes('.') ? 0 : 2);
    assert.strictEqual(a[0], marked + 'e' + (dot - end + (dot < end ? 1 : 0)), where);
  }
  if (id === 'decforms') {
    const [num, words, sum] = filled.split(F.br);
    assert(a.length === 2 && !words.split(', ').some(term => +term === 0), where);
    assert(near(+num, words.split(', ').reduce((total, term) => total + Number(term), 0)) && near(+num, value(sum)), where);
  }
  if (id === 'decseq') {
    const terms = filled.split(F.br).map(Number), step = terms[1] - terms[0];
    const given = q.split(F.br).map((x, j) => x === '{?}' ? -1 : j).filter(j => j >= 0);
    assert(terms.length === 6 && given[1] === given[0] + 1, where);
    assert(a.length === 4 && step && terms.every((t, j) => t >= 0 && near(t, terms[0] + step * j)), where);
  }
  if (id === 'decline') {
    const [labels, ticks] = JSON.parse(q.split(' ')[0]), [[x, left], [y, right]] = labels;
    const step = (right - left) / (y - x);
    assert(a.length === 6 && ticks.every((t, j) => t >= 0 && t <= 100 && (!j || ticks[j - 1] < t)
      && !labels.some(([tick]) => t === tick) && near(+a[j], +left + (t - x) * step)), where);
  }
  if (id === 'fracproof') {
    const statement = q.slice('claim '.length, -4);
    const holds = expr => {
      const [left, op, right] = expr.split(/ ([<>=]) /);
      return op === '=' ? near(value(left), value(right)) : op === '>' ? value(left) > value(right) : value(left) < value(right);
    };
    const [verdict, proof] = a[0].split(' · ');
    assert.strictEqual(verdict, holds(statement) ? F.valid : F.invalid, where);
    assert(holds(proof), where);
  }
  if (id === 'decopen') {
    const [name, x, y] = q.split(' '), answer = a[0];
    if (name === 'inside') {
      const ns = answer.split(' < ').map(Number);
      assert(ns.length === 4 && ns[0] === +x && ns[3] === +y && ns.every((n, i) => !i || ns[i - 1] < n), where);
    } else if (name === 'ribbonPair') {
      const [s, t, total] = answer.match(/[\d.]+/g).map(Number);
      assert(s !== t && s > 0 && t > 0 && near(s + t, +x) && total === +x, where);
    } else if (name === 'sameDistance') {
      const [l, r, distance] = answer.split(' = ');
      assert(l.startsWith(x + ' - ') && r.endsWith(' - ' + x) && +distance > 0 && near(value(l), +distance) && near(value(r), +distance), where);
    } else {
      assert.strictEqual(name, 'sameRound');
      const pairs = answer.split(F.gap).map(pair => pair.split(' → ').map(Number));
      assert(pairs.length === 2 && pairs[0][0] !== pairs[1][0], where);
      for (const [n, result] of pairs) assert(near(Math.round(n * y) / y, +x) && result === +x, where);
    }
  }
  if (['decstory', 'fracstory', 'fracopen'].includes(id)) {
    const [name, ...given] = q.split(' ').slice(0, -1), [x, y] = given.map(value);
    const answer = a[0];
    if (name === 'equivalent') {
      const examples = answer.split(' = ');
      assert(examples[0] !== examples[1] && examples.every(e => near(value(e), x)), where);
    } else if (name === 'sum') {
      assert(answer.split(' = ').every(e => near(value(e), x)), where);
    } else if (name === 'between') {
      const [lo, mid, hi] = answer.split(' < ').map(value);
      assert(lo === x && x < mid && mid < y && hi === y, where);
    } else if (name === 'groups') {
      assert(answer.startsWith(given[0]) && answer.split(' = ').map(value).every(v => v > 0 && Number.isInteger(v)), where);
      assert(near(...answer.split(' = ').map(value)), where);
    } else {
      const result = { trail: x - y, bottles: x * y, race: x + y, ribbon: x - y, seats: x * (1 - y),
        fruit: x * y, cards: x / y, walk: x * (1 - y), books: x / y }[name];
      const solution = answer.replace(/ (km|m|l)$/, '').split(' = ').map(value);
      assert(result > 0 && solution.length === 2 && solution.every(v => near(result, v)), where);
    }
  }
  if (id === 'compare' || id === 'fraccmp') {
    assert.strictEqual(value(q.replace('{?}', a[0] === '=' ? '===' : a[0])), true, where);
  }
  if (id === 'fracsimp') {
    const [n, d] = a[0].match(/\d+/g).map(Number);
    assert.strictEqual(gcd(n, d), 1, where);
  }
  if (id === 'divrem') {
    const [n, d] = q.match(/\d+/g).map(Number), [quotient, rest] = a.map(Number);
    assert(n === d * quotient + rest && rest >= 0 && rest < d, where);
  }
  if (id === 'seq') {
    const terms = filled.split(' , ').map(Number), step = terms[1] - terms[0];
    assert(step !== 0 && terms.every((t, j) => t >= 0 && (j === 0 || t - terms[j - 1] === step)), where);
  }
  if (id === 'round') {
    const [, x, unit] = q.match(/^(\S+) ~ (\S+):/).map(Number), r = Number(a[0]);
    assert(Math.abs(r - x) <= unit / 2 + 1e-9 && near(r / unit, Math.round(r / unit)), where);
  }
  if (id === 'chain') {   // the sum in between does not go below zero either
    assert(value(q.split(' ').slice(0, 3).join(' ')) >= 0, where);
  }
  if (id === 'neighbours') {
    const [before, n, after] = filled.split(' , ').map(Number);
    assert(before === n - 1 && after === n + 1 && before >= 0, where);
  }
  if (id === 'place') {   // the parts are single digits times their place, largest first
    const parts = filled.split(' = ').find(side => side.includes('+')).split(' + ');
    assert(parts.every((part, j) => /^[1-9]0*$/.test(part) && (j === 0 || part.length < parts[j - 1].length)), where);
  }
  if (id === 'mul10') {
    assert(['10', '100', '1000'].includes(filled.split(' ')[2]), where);
  }
  if (id === 'divisors') {
    const n = parseInt(q, 10), all = [];
    for (let d = 1; d <= n; d++) if (n % d === 0) all.push(String(d));
    assert.deepStrictEqual(a, all, where);
  }
  if (id === 'mixed') {   // one side is a fraction above one, the other a whole number and a proper fraction in lowest terms
    const [w, n, d] = filled.match(/\((\d+)\+(\d+)\/(\d+)\)/).slice(1).map(Number);
    assert(w >= 1 && n >= 1 && n < d && gcd(n, d) === 1 && q.includes('+') !== a[0].includes('+') && filled.split(`/${d})`).length === 3, where);
  }
  if (id === 'duration') {
    const [, h1, m1, hours, minutes, h2, m2] = filled.match(/^(\d+):(\d\d) \+ (?:(\d+) h )?(\d+) min = (\d+):(\d\d)$/).map(Number);
    assert(h1 * 60 + m1 + (hours || 0) * 60 + minutes === h2 * 60 + m2 && m1 < 60 && m2 < 60 && h2 < 24 && minutes > 0 && minutes < 60, where);
  }
  if (id === 'mean') {
    const list = q.split(' → ')[0].split(' , ').map(Number);
    assert(list.length >= 3 && near(list.reduce((sum, x) => sum + x) / list.length, Number(a[0])), where);
  }
  if (id === 'rect' || id === 'cuboid') {   // the page draws them to scale: no side more than four times another
    const [, sides, unit, asked] = q.match(/^\[(.+) (\w+)\] (.+)$/), [x, y, z] = sides.split(' x ').map(Number), [first, second] = a.map(Number);
    assert(Math.max(x, y, z || x) <= 4 * Math.min(x, y, z || x), where);
    if (id === 'rect') assert(asked === `U = {?} ${unit} | A = {?} ${unit}²` && near(first, 2 * (x + y)) && near(second, x * y), where);
    else assert(asked === `V = {?} ${unit}³` && first === x * y * z, where);
  }
}

// ---------- every topic, every grade, every level ----------
let checked = 0, examples = 0;
for (let g = 1; g <= 6; g++) {
  const offered = offer(g), thisYear = offered.filter(o => !o.revision).map(o => o.id);
  assert.deepStrictEqual([...thisYear].sort(), topicsFor(g).sort(), `grade ${g}: this year's topics`);
  assert(thisYear.length >= 5, `grade ${g} has too few topics`);
  assert(DEFAULTS[g].every(id => thisYear.includes(id)), `grade ${g} recommends a topic it does not teach`);

  for (const level of [-1, 0, 1]) {
    for (let seed = 1; seed <= 30; seed++) {
      const picks = offered.map(o => ({ id: o.id, level }));
      const sections = sheet(g, picks, 12, seed, { ...F, examples: true });
      if (seed === 1) assert.deepStrictEqual(sections.map(({ example, ...rest }) => rest), sheet(g, picks, 12, seed, F));
      assert.deepStrictEqual(sections.map(s => s.id), offered.map(o => o.id), `grade ${g}: sections follow the order of the list`);
      sections.forEach((section, i) => {
        const o = offered[i], wanted = o.base + (level < 0 && o.easier ? -1 : level > 0 && o.harder ? 1 : 0);
        assert.strictEqual(section.grade, wanted, `grade ${g} ${section.id} level ${level}: wrong numbers`);
        assert(TOPICS[section.id].g.includes(section.grade), `grade ${g} ${section.id}: made with a grade that does not teach it`);
        assert(section.cols >= 1 && section.problems.length === 12, `grade ${g} ${section.id}: bad section`);
        assert.strictEqual(section.points, section.id === 'decline' ? 6 : ['work', 'forms', 'story'].includes(section.kind) ? 2 : 1);
        const { example, id } = section;
        checkProblem(id, example.q, example.a, `${id} example: ${example.q}`);
        assert(!section.problems.some(p => p.q === example.q || (p.key && p.key === example.key)), id);
        examples++;
        for (const { q, a } of section.problems) {
          checkProblem(section.id, q, a, `grade ${g} (numbers of grade ${section.grade}) ${section.id}: ${q}  ->  ${a.join(' ; ')}`);
          checked++;
        }
      });
    }
  }
}

// A single small table can exhaust the pool. Keep even that example distinct.
for (const { id, example, problems } of sheet(3, ['times', 'divide'].map(id => ({ id, upto: 5, rows: [7] })), 40, 25483, { ...F, examples: true })) {
  checkProblem(id, example.q, example.a, id);
  assert(example.q.includes('7') && !problems.some(p => p.q === example.q));
}

// The calculation shown after a missed answer must match the printed exercise.
const worked = ['fracsimp', 'fraccmp', 'fracadd', 'fracof', 'mixed', 'decseq', 'decline', 'decsum',
  'times', 'divrem', 'colmul', 'coldiv', 'order', 'decmul', 'percent', 'pctof', 'mean', 'prop', 'rect', 'cuboid'];
for (const grade of [5, 6]) for (const level of [-1, 0, 1]) {
  const picks = worked.map(id => ({ id, level }));
  const printed = sheet(grade, picks, 40, 53108, F);
  sheet(grade, picks, 40, 53108, { ...F, working: true }).forEach(({ id, problems }, i) => {
    problems.forEach(({ working, ...problem }, j) => {
      assert.deepStrictEqual(problem, printed[i].problems[j]);
      const { q, a } = problem;
      if (!working && ['times', 'colmul', 'coldiv'].includes(id)) return;
      if (id === 'fraccmp') {
        const [x, op, y] = working.split(/ ([<>=]) /);
        assert.strictEqual(op, a[0]);
        assert(op === '=' ? near(value(x), value(y)) : op === '<' ? value(x) < value(y) : value(x) > value(y));
      } else if (id === 'rect') {
        const lines = working.split(F.br);
        assert(lines.length === 2 && lines.every((line, k) => line.split(' = ').map(value).every(x => near(x, +a[k]))));
      } else {
        const sides = working.split(' = ').map(value);
        assert(sides.length >= 2 && sides.every(x => near(x, sides[0])), working);
        if (id === 'divrem') assert.strictEqual(sides[0], parseInt(q, 10));
        else if (id === 'decseq') assert(near(sides[0], +q.split(F.br).filter(x => x !== '{?}')[1]));
        else if (id === 'decline') {
          const [, ticks] = JSON.parse(q.split(' ')[0]);
          assert(near(sides[0], (a[1] - a[0]) / (ticks[1] - ticks[0])));
        } else assert(near(sides[0], value(a[0].split(' = ')[0])), working);
      }
    });
  });
}

// Published standard and harder links must keep their original random draws.
for (const [suffix, hash] of [
  ['', '2c7d5db1c058cb7d3078d6a7491a43113206ffe0dcc01c33d0ae8d02fe504e2d'],
  ['.h', '06dfe3d878e4ed6cc43b8f0b7821a7d7741d98138040733a11750a57d21a00f7'],
  ['.hard', 'ce583912146a6adab9c71b696d7e3c6666d2cff4a0ffc701a113ccd100e9efb6'],
]) {
  const code = PRESETS.decimals.split(',').map(t => t + suffix).join(',');
  const output = sheet(5, parsePicks(code, 5), 2, 54321, F);
  assert.strictEqual(require('node:crypto').createHash('sha256').update(JSON.stringify(output)).digest('hex'), hash);
}
assert.strictEqual(formatPicks(parsePicks('decseq.d5,add.d5,decadd.d5,dec10.d5.easy,decfrac.d50', 5)), 'decseq.d5,add,decadd,dec10.easy,decfrac');
assert.strictEqual(formatPicks(parsePicks('decseq.d5', 6)), 'decseq');

for (const preset of [PRESETS.decimals, PRESETS.decimalsD]) {
  const picks = parsePicks(preset, 5);
  assert.strictEqual(formatPicks(picks), preset);
  for (let seed = 10000; seed < 10100; seed++) {
    const sections = sheet(5, picks, 2, seed, { ...F, examples: true, working: true });
    assert.deepStrictEqual(sections.map(s => s.id), ['decplace', 'decforms', 'decseq', 'dec10', 'decfrac', 'decsum', 'decline']);
    assert.deepStrictEqual(sections.map(s => s.problems.length), [10, 4, 8, 16, 24, 16, 3]);
    assert.deepStrictEqual(sections.map(s => s.points * s.problems.length), [10, 8, 8, 16, 24, 16, 18]);
    for (const { id, grade, example, problems } of sections) {
      assert.strictEqual(grade, 5);
      const tasks = [example, ...problems];
      assert.strictEqual(new Set(tasks.map(p => p.key || p.q)).size, tasks.length, id);
      for (const { q, a, working } of tasks) {
        checkProblem(id, q, a, `${id} #${seed}: ${q}`);
        if (working) {
          const steps = working.split(' = ').map(value);
          assert(steps.every(n => near(n, steps[0])), working);
          if (id === 'decsum') assert(near(steps[0], +a[0]));
          if (id === 'decseq') assert(near(steps[0], +q.split(F.br).filter(x => x !== '{?}')[1]));
        }
      }
    }
    if (preset !== PRESETS.decimalsD) continue;
    const [places, forms, sequences, shifts, conversions, sums, lines] = sections.map(s => s.problems);
    assert(places.some(p => /\.\[\d0\d\]/.test(p.q)));
    assert.strictEqual(new Set(forms.map(p => p.q.split(F.br).findIndex(x => x !== '{?}'))).size, 3);
    const steps = sequences.map(({ q }) => {
      const [a, b] = q.split(F.br).filter(x => x !== '{?}');
      return Math.round((b - a) * 1000);
    });
    assert(steps.some(n => n > 0 && n % 10) && steps.some(n => n < 0 && n % 10));
    for (const op of [F.mul, F.div]) {
      const tasks = shifts.filter(p => p.q.includes(op));
      assert.strictEqual(tasks.length, 8);
      assert.deepStrictEqual(new Set(tasks.map(p => +p.q.split(' ')[op === F.mul ? 0 : 2])), new Set([10, 100, 1000]));
    }
    assert(shifts.some(p => p.q.includes(F.div) && +p.a[0] < .1 && /\.\d{4}$/.test(p.a[0])));
    for (const reverse of [false, true]) {
      const tasks = conversions.filter(p => p.q.startsWith('(') === reverse);
      assert.strictEqual(tasks.length, 12);
      const fractions = tasks.map(p => (reverse ? p.q : p.a[0]).match(/\((\d+)\/(\d+)\)/));
      assert.deepStrictEqual(new Set(fractions.map(m => +m[2])), new Set([10, 100, 1000]));
      assert(fractions.some(([, n, d]) => +n > +d && n.includes('0')));
    }
    assert(sums.some(p => /^\d+ - \d+\.\d{3} /.test(p.q)));
    assert(sums.some(p => p.q.includes('+') && +p.a[0] % 1 < parseFloat(p.q) % 1));
    const sizes = lines.map(({ q, a, working }) => {
      const [, ticks] = JSON.parse(q.split(' ')[0]);
      const step = (a[1] - a[0]) / (ticks[1] - ticks[0]);
      assert(Math.floor(a[0]) < Math.floor(a[5]) && near(step, value(working.split(' = ')[0])));
      return Math.round(1000 * step);
    });
    assert.deepStrictEqual(new Set(sizes), new Set([1, 10]));
  }
}

// These seeds previously gave away a solution via the inverse or a repeated row.
for (const [id, seed] of [['dec10', 10121], ['decseq', 10190]]) {
  const { problems, example } = sheet(5, parsePicks(PRESETS.decimalsD, 5), 2, seed, { ...F, examples: true }).find(s => s.id === id);
  const facts = [example, ...problems].map(({ q, a }) => {
    if (id === 'dec10') {
      const [x, op, y] = q.split(' ');
      return op === F.mul ? [x, y].join('/') : [y, a[0]].join('/');
    }
    let i = 0;
    return q.replace(/\{\?\}/g, () => a[i++]).split(F.br).sort().join('/');
  });
  assert.strictEqual(new Set(facts).size, facts.length, id);
}

for (const id of ['fracopen', 'fracstory', 'decstory', 'decopen', 'fracproof', 'decline', 'decforms', 'decplace', 'decfrac']) {
  for (const level of TOPICS[id].kind === 'story' ? [-1, 0, 1] : [0]) {
    const batches = new Set();
    for (let seed = 10000; seed < 10100; seed++) {
      const problems = sheet(5, [{ id, level, n: 40 }], 2, seed, F)[0].problems;
      const tasks = problems.map(p => id === 'decfrac' ? value(p.q.split(' = ')[0]) : p.q);
      assert.strictEqual(new Set(tasks).size, 40, id);
      batches.add(tasks.join(' '));
    }
    assert.strictEqual(batches.size, 100, id);
  }
}

const oldEasy = 'fracopen.n40.easy', extended = normalize([{ id: 'fracopen', n: 40, level: -1 }], 5);
assert.strictEqual(formatPicks(parsePicks(oldEasy, 5)), oldEasy);
assert.deepStrictEqual(parsePicks(formatPicks(extended), 5), extended);
const previous = sheet(5, parsePicks(oldEasy, 5), 2, 53108, F)[0].problems;
assert.deepStrictEqual(previous.slice(-4).map(p => p.q),
  ['equivalent (3/5) {?}', 'sum (3/4) {?}', 'between (1/6) (2/6) {?}', 'groups (4/6) {?}']);
assert.deepStrictEqual(sheet(5, extended, 2, 53108, F)[0].problems.slice(0, 36), previous.slice(0, 36));

for (const [id, length] of [['fracstory', 5], ['fracopen', 4], ['decstory', 4], ['decopen', 4]]) {
  const questions = sheet(5, [id], length, 12345, F)[0].problems;
  assert.strictEqual(new Set(questions.map(p => p.q.split(' ')[0])).size, length, id + ' repeats a scenario');
}

// Every topic sits in exactly one area.
assert.deepStrictEqual(Object.values(AREAS).flat().sort(), Object.keys(TOPICS).sort());

// ---------- what the parent narrows down ----------
// Every switch changes the exercises, even where a topic only belongs to one grade.
for (let g = 1; g <= 6; g++) {
  const topics = offer(g), standard = sheet(g, topics, 12, 12345, F);
  for (const level of [-1, 1]) {
    const changed = sheet(g, topics.map(({ id }) => ({ id, level })), 12, 12345, F);
    changed.forEach(({ id, problems }, i) => assert.notDeepStrictEqual(problems, standard[i].problems, `${g} ${id} ${level} unchanged`));
  }
}

// Previously printed .h and .e codes must still return the old answers.
const oldLevels = 'times.h.r7,decforms.h,fracopen.h';
assert.strictEqual(formatPicks(parsePicks(oldLevels, 5)), 'times.r7,decforms.h,fracopen.h');
for (const [grade, legacy, normal] of [[3, 'times.h.r7,divide.e.r8', 'times.r7,divide.r8'], [5, 'decforms.h,fracopen.h', 'decforms,fracopen']]) {
  const questions = code => sheet(grade, parsePicks(code, grade), 20, 53104, F).map(s => s.problems);
  assert.deepStrictEqual(questions(legacy), questions(normal));
}

for (const upto of [5, 10, 12, 15, 20]) {
  const code = 'times.n40.r10.x' + upto + ',divide.n40.r10.x' + upto;
  const picks = parsePicks(code, 3);
  assert.deepStrictEqual(parsePicks(formatPicks(picks), 3), picks);
  for (const section of sheet(3, picks, 2, 12345, F)) {
    const products = section.problems.map(({ q, a }) => {
      checkProblem(section.id, q, a, q);
      return section.id === 'times' ? +a[0] : parseInt(q, 10);
    });
    assert.strictEqual(Math.max(...products), 10 * upto);
  }
}
assert.strictEqual(formatPicks(parsePicks('times.x4,divide.x21,add.x20', 3)), 'times,divide,add');

// Ticked times tables: only those rows turn up, and all of them do.
for (const g of [2, 3, 4]) {
  for (const rows of [[7], [6, 8, 9]]) {
    const [times, divide] = sheet(g, [{ id: 'times', rows }, { id: 'divide', rows }], 30, 3, F);
    const used = new Set();
    for (const { q, a } of times.problems) {
      const [x, y] = q.match(/\d+/g).map(Number), row = rows.find(r => r === x || r === y);
      assert(row && x * y === Number(a[0]), `times ${rows}: ${q}`);
      used.add(row);
    }
    for (const { q } of divide.problems) assert(rows.includes(Number(q.match(/\d+/g)[1])), `divide ${rows}: ${q}`);
    assert.strictEqual(used.size, rows.length, `times ${rows}: a row never came up`);
    assert.deepStrictEqual(times.rows, rows);
  }
}
// A count of its own for one topic; the others keep the sheet's default.
assert.deepStrictEqual(sheet(3, [{ id: 'times', n: 5 }, 'coladd'], 12, 1, F).map(s => s.problems.length), [5, 12]);

// A link is user input. Unknown topics, topics of later years, levels that do not exist,
// numbers out of range and repeats are dropped or clamped.
assert.deepStrictEqual(
  parsePicks('__proto__,constructor.h,add.n999.e.r2-3,times.r1-7-7-99.n1,percent,add.h,,bonds.h,divide.r7-x.zzz', 3),
  [{ id: 'add', n: 40, level: -1, gradeOnly: true, rows: [] }, { id: 'times', n: 0, level: 0, rows: [7] }, { id: 'bonds', n: 0, level: 0, rows: [] },
    { id: 'divide', n: 0, level: 0, rows: [] }]);
assert.deepStrictEqual(normalize([null, 7, { id: 'clock', level: 5, n: -3, rows: 'x' }, { id: 'times', n: '9', level: '-1', rows: [10, 2.5, '4'] }], 3),
  [{ id: 'clock', n: 0, level: 0, rows: [] }, { id: 'times', n: 9, level: -1, rows: [4, 10] }]);
assert.deepStrictEqual(parsePicks('', 3), []);
// A selection survives the trip through a link.
for (let g = 1; g <= 6; g++) {
  const picks = normalize(offer(g).map((o, i) => ({ id: o.id, level: i % 3 - 1, n: i % 2 ? 7 + i : 0, rows: [9, 3] })), g);
  assert(picks.length === offer(g).length && picks.some(p => p.level) && picks.some(p => p.n));
  assert.deepStrictEqual(parsePicks(formatPicks(picks), g), picks, `grade ${g}: link round trip`);
}

// ---------- marks ----------
// 6 for everything, 1 for nothing, 4 at 60 percent, never going down with more points,
// and the printed scale says exactly what mark() gives.
for (let max = 1; max <= 150; max++) {
  const scale = markScale(max);
  assert.deepStrictEqual(scale.map(s => s.mark), [6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1]);
  assert(mark(max, max) === 6 && mark(0, max) === 1);
  if (max % 5 === 0) assert.strictEqual(mark(0.6 * max, max), 4);
  for (let points = 0; points <= max; points++) {
    const m = mark(points, max);
    assert(m >= 1 && m <= 6 && Number.isInteger(m * 2) && (points === 0 || m >= mark(points - 1, max)));
    assert(Math.abs(m - (1 + 5 * points / max)) <= 0.25 + 1e-9, `mark(${points}, ${max}) = ${m}`);
    for (const { mark: step, from } of scale) assert.strictEqual(m >= step, points >= from, `scale for ${max} points at ${points}`);
  }
}

// ---------- the same sheet again ----------
// Same sheet number, same sheet. Another number, another sheet.
const pick = ['times', 'coladd'];
assert.deepStrictEqual(sheet(3, pick, 12, 777, F), sheet(3, pick, 12, 777, F));
assert.notDeepStrictEqual(sheet(3, pick, 12, 777, F), sheet(3, pick, 12, 778, F));
// Ticking a second topic leaves the first one's problems alone.
assert.deepStrictEqual(sheet(3, ['times'], 12, 777, F)[0], sheet(3, pick, 12, 777, F)[0]);
// A harder level changes the numbers, not the topic.
assert.notDeepStrictEqual(sheet(3, [{ id: 'add', level: 1 }], 12, 777, F)[0].problems, sheet(3, ['add'], 12, 777, F)[0].problems);
// Longer numbers and place names must fit at the chosen level, including revision.
const wide = sheet(3, [{ id: 'tens', level: 1 }, { id: 'round', level: 1 }], 6, 777, F);
assert.deepStrictEqual(wide.map(s => [s.id, s.cols]), [['round', 1], ['tens', 2]]);
assert.strictEqual(sheet(6, [{ id: 'round', level: -1 }], 6, 777, F)[0].cols, 1);
// Topics a grade does not offer are ignored.
assert.deepStrictEqual(sheet(1, ['percent', 'nope'], 12, 1, F), []);
assert(Object.keys(TOPICS).every(id => TOPICS[id].g.length), 'a topic belongs to no grade');

console.log(`ok: ${checked} problems and ${examples} solved examples checked`);
