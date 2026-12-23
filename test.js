// Self-check: node test.js
// Every topic a grade offers, at every level, over many seeds. Wherever a task is plain
// arithmetic, the printed answer is re-derived by evaluating the printed task, so a wrong
// answer key cannot pass. Then the parts a parent steers: selection, links, points, marks.
const assert = require('assert');
const { TOPICS, DEFAULTS, AREAS, topicsFor, offer, normalize, formatPicks, parsePicks, mark, markScale, sheet } = require('./generators.js');

// Formatters that print JavaScript expressions instead of HTML.
const F = {
  n: (x, d) => (d == null ? String(x) : x.toFixed(d)),
  mul: '*', div: '/', minus: '-', of: '*', gap: ' , ', br: ' | ',
  u: x => x,
  frac: (n, d) => `(${n}/${d})`,
  mixed: (w, n, d) => `(${w}+${n}/${d})`,
  pct: p => `(${p}/100)`,
  dbl: n => `2 * ${n}`,
  half: n => `${n} / 2`,
  col: (a, b, op) => `${a} ${op} ${b} = {?}`,
  round: (n, k) => `${n} ~ ${10 ** k}:`,
  clock: (h, m) => `[${h}:${m}] `,
};
const value = text => Function(`"use strict"; return (${text});`)();
const near = (a, b) => Math.abs(a - b) < 1e-9;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const EQUATIONS = ['add', 'sub', 'bonds', 'missing', 'double', 'times', 'divide', 'tens', 'coladd', 'colsub',
  'colmul', 'coldiv', 'order', 'decadd', 'dec10', 'decmul', 'fracsimp', 'fracadd', 'fracof', 'fracdec', 'percent'];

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
}

// ---------- every topic, every grade, every level ----------
let checked = 0;
for (let g = 1; g <= 6; g++) {
  const offered = offer(g), thisYear = offered.filter(o => !o.revision).map(o => o.id);
  assert.deepStrictEqual([...thisYear].sort(), topicsFor(g).sort(), `grade ${g}: this year's topics`);
  assert(thisYear.length >= 5, `grade ${g} has too few topics`);
  assert(DEFAULTS[g].every(id => thisYear.includes(id)), `grade ${g} recommends a topic it does not teach`);

  for (const level of [-1, 0, 1]) {
    for (let seed = 1; seed <= 30; seed++) {
      const sections = sheet(g, offered.map(o => ({ id: o.id, level })), 12, seed, F);
      assert.deepStrictEqual(sections.map(s => s.id), offered.map(o => o.id), `grade ${g}: sections follow the order of the list`);
      sections.forEach((section, i) => {
        const o = offered[i], wanted = o.base + (level < 0 && o.easier ? -1 : level > 0 && o.harder ? 1 : 0);
        assert.strictEqual(section.grade, wanted, `grade ${g} ${section.id} level ${level}: wrong numbers`);
        assert(TOPICS[section.id].g.includes(section.grade), `grade ${g} ${section.id}: made with a grade that does not teach it`);
        assert(section.cols >= 1 && section.problems.length === 12, `grade ${g} ${section.id}: bad section`);
        assert.strictEqual(section.points, section.kind === 'work' ? 2 : 1);
        for (const { q, a } of section.problems) {
          checkProblem(section.id, q, a, `grade ${g} (numbers of grade ${section.grade}) ${section.id}: ${q}  ->  ${a.join(' ; ')}`);
          checked++;
        }
      });
    }
  }
}

// Every topic sits in exactly one area.
assert.deepStrictEqual(Object.values(AREAS).flat().sort(), Object.keys(TOPICS).sort());

// ---------- what the parent narrows down ----------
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
  [{ id: 'add', n: 40, level: -1, rows: [] }, { id: 'times', n: 0, level: 0, rows: [7] }, { id: 'bonds', n: 0, level: 0, rows: [] },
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
// Topics a grade does not offer are ignored.
assert.deepStrictEqual(sheet(1, ['percent', 'nope'], 12, 1, F), []);
assert(Object.keys(TOPICS).every(id => TOPICS[id].g.length), 'a topic belongs to no grade');

console.log(`ok: ${checked} problems checked`);
