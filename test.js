// Self-check: node test.js
// Every topic of every grade over many seeds. Wherever a task is plain arithmetic,
// the printed answer is re-derived by evaluating the printed task, so a wrong
// answer key cannot pass.
const assert = require('assert');
const { TOPICS, DEFAULTS, topicsFor, sheet } = require('./generators.js');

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

let checked = 0;
for (let g = 1; g <= 6; g++) {
  const ids = topicsFor(g);
  assert(ids.length >= 5, `grade ${g} has too few topics`);
  assert(DEFAULTS[g].every(id => ids.includes(id)), `grade ${g} has a default topic it does not offer`);

  for (let seed = 1; seed <= 60; seed++) {
    for (const section of sheet(g, ids, 12, seed, F)) {
      assert(section.cols >= 1 && section.problems.length === 12, `grade ${g} ${section.id}: bad section`);
      for (const { q, a } of section.problems) {
        const where = `grade ${g} ${section.id}: ${q}  ->  ${a.join(' ; ')}`;
        assert(a.length >= 1 && q.split('{?}').length - 1 === a.length, where);
        assert(!/NaN|undefined|Infinity|null/.test(q + a) && a.every(x => x !== '' && !x.startsWith('-')), where);

        let i = 0;
        const filled = q.replace(/\{\?\}/g, () => a[i++]);
        if (EQUATIONS.includes(section.id)) {
          const sides = filled.split(' = ').map(value);
          assert(sides.length >= 2 && sides.every(s => near(s, sides[0])), where);
        }
        if (section.id === 'compare' || section.id === 'fraccmp') {
          assert.strictEqual(value(q.replace('{?}', a[0] === '=' ? '===' : a[0])), true, where);
        }
        if (section.id === 'fracsimp') {
          const [n, d] = a[0].match(/\d+/g).map(Number);
          assert.strictEqual(gcd(n, d), 1, where);
        }
        if (section.id === 'divrem') {
          const [n, d] = q.match(/\d+/g).map(Number), [quotient, rest] = a.map(Number);
          assert(n === d * quotient + rest && rest >= 0 && rest < d, where);
        }
        if (section.id === 'seq') {
          const terms = filled.split(' , ').map(Number), step = terms[1] - terms[0];
          assert(step !== 0 && terms.every((t, j) => t >= 0 && (j === 0 || t - terms[j - 1] === step)), where);
        }
        if (section.id === 'round') {
          const [, x, unit] = q.match(/^(\S+) ~ (\S+):/).map(Number), r = Number(a[0]);
          assert(Math.abs(r - x) <= unit / 2 + 1e-9 && near(r / unit, Math.round(r / unit)), where);
        }
        checked++;
      }
    }
  }
}

// Same sheet number, same sheet. Another number, another sheet.
const pick = ['times', 'coladd'];
assert.deepStrictEqual(sheet(3, pick, 12, 777, F), sheet(3, pick, 12, 777, F));
assert.notDeepStrictEqual(sheet(3, pick, 12, 777, F), sheet(3, pick, 12, 778, F));
// Ticking a second topic leaves the first one's problems alone.
assert.deepStrictEqual(sheet(3, ['times'], 12, 777, F)[0], sheet(3, pick, 12, 777, F)[0]);
// Topics a grade does not offer are ignored.
assert.deepStrictEqual(sheet(1, ['percent', 'nope'], 12, 1, F), []);
assert(Object.keys(TOPICS).every(id => TOPICS[id].g.length), 'a topic belongs to no grade');

console.log(`ok: ${checked} problems checked`);
