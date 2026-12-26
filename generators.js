/* Problem generators for Swiss primary-school math worksheets, grades 1 to 6.
   Pure functions, no DOM. Browser: window.MathGen. Node: require('./generators.js').

   Every generator is called as make(g, R, F, o): grade, seeded random helpers, formatters,
   and what the parent narrowed down (o.rows: the times tables to use).
   It returns { q, a }: q is the task with one {?} per blank, a the answers in order.
   F decides how things look (HTML in the page, plain expressions in test.js).
   F.working adds calculation steps for parents checking by hand.
   F.examples adds a separate solved example to each section for the child. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MathGen = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // mulberry32: a small seeded generator, so a sheet number always gives the same sheet.
  function random(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    return { int, pick: list => list[int(0, list.length - 1)], chance: p => next() < p };
  }

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const P = (q, ...a) => ({ q, a: a.map(String) });
  function eq(lhs, answer, steps) {
    const task = P(lhs + ' = {?}', answer);
    if (steps) task.working = steps + ' = ' + answer;
    return task;
  }

  // Two addends whose sum stays inside the number range of the grade:
  // 20, 100, 1000, then round thousands up to a million.
  function addPair(g, R, o) {
    if (g === 1) { const max = o.easy ? 10 : 20, a = R.int(1, max - 1); return [a, R.int(1, max - a)]; }
    if (g === 2) { const a = R.int(11, 89); return [a, R.int(2, 100 - a)]; }
    if (g === 3) {
      const a = R.int(101, 899);
      return [a, R.chance(0.5) ? R.int(1, Math.floor((1000 - a) / 10)) * 10 : R.int(11, 99)];
    }
    if (o.hard) return [R.int(1001, 8999) * 100, R.int(101, 999) * 100];
    return [R.int(11, 899) * 1000, R.int(1, 99) * 1000];
  }

  // Times-table factors. Grade 2 leans on the rows it starts with: 2, 5 and 10.
  // Selected rows always take priority. x20 extends the other factor to 20.
  function factors(g, R, o) {
    const rows = o.rows || (o.easy ? [2, 5, 10] : o.hard ? [3, 4, 6, 7, 8, 9] : g === 2 ? [2, 5, 10, 2, 5, 10, 3, 4] : null);
    const row = rows ? R.pick(rows) : R.int(2, 10);
    const half = Math.ceil(o.upto / 2);
    const start = o.hard ? half + 1 : o.rows || g === 2 || o.easy ? 1 : 2;
    return [row, R.int(start, o.easy ? half : o.upto)];
  }

  const DEN = [2, 3, 4, 5, 6, 8, 10];   // the denominators Lehrplan 21 works with in cycle 2
  const proper = (d, R) => R.int(1, d - 1);

  // A fraction answer in lowest terms, with the mixed number when it is above one.
  function fracAnswer(n, d, F) {
    const k = gcd(n, d);
    n /= k; d /= k;
    if (d === 1) return F.n(n);
    return n > d ? F.frac(n, d) + ' = ' + F.mixed(Math.floor(n / d), n % d, d) : F.frac(n, d);
  }

  // Deal each story setting once before reusing one with fresh numbers.
  function story(R, options, choices) {
    if (!options.order) {
      const indices = choices.map((_, i) => i);
      options.order = choices.map(() => indices.splice(R.int(0, indices.length - 1), 1)[0]);
    }
    return choices[options.order[options.index % choices.length]]();
  }

  const colRange = g => [[100, 899], [1000, 99999], [100000, 899999]][g - 3];
  const placeParts = n => [...String(n)].map((digit, i, digits) => digit * 10 ** (digits.length - i - 1)).filter(Boolean);

  const UNITS = [   // big unit, small unit, factor, first grade
    ['m', 'cm', 100, 2], ['fr', 'rp', 100, 2], ['h', 'min', 60, 2],
    ['km', 'm', 1000, 3], ['kg', 'g', 1000, 3], ['cm', 'mm', 10, 3], ['l', 'dl', 10, 3], ['min', 's', 60, 3],
    ['t', 'kg', 1000, 4], ['l', 'ml', 1000, 4],
  ];

  // id -> { g: grades, cols: columns on the sheet, kind: layout hint, make }
  // The order here is the order on the sheet and in the topic list.
  const TOPICS = {
    add: { g: [1, 2, 3, 4], cols: g => (g < 4 ? 3 : 2), make(g, R, F, o) {
      const [a, b] = addPair(g, R, o);
      return eq(`${F.n(a)} + ${F.n(b)}`, F.n(a + b));
    } },

    sub: { g: [1, 2, 3, 4], cols: g => (g < 4 ? 3 : 2), make(g, R, F, o) {
      const [a, b] = addPair(g, R, o);
      return eq(`${F.n(a + b)} ${F.minus} ${F.n(b)}`, F.n(a));
    } },

    bonds: { g: [1, 2], cols: 3, make(g, R, F, o) {
      const whole = g === 1 ? 10 : 100, a = g === 1 ? R.int(0, o.easy ? 5 : 10) : o.hard ? R.int(1, 9) * 10 + R.int(1, 9) : R.int(1, 99);
      return o.easy || R.chance(0.5) ? P(`${a} + {?} = ${whole}`, whole - a) : P(`{?} + ${a} = ${whole}`, whole - a);
    } },

    missing: { g: [1, 2, 3, 4], cols: g => (g < 4 ? 3 : 2), make(g, R, F, o) {
      const [a, b] = addPair(g, R, o), A = F.n(a), B = F.n(b), C = F.n(a + b);
      return R.pick([
        () => P(`${A} + {?} = ${C}`, B),
        () => P(`{?} + ${B} = ${C}`, A),
        () => P(`${C} ${F.minus} {?} = ${A}`, B),
        () => P(`{?} ${F.minus} ${B} = ${A}`, C),
      ])();
    } },

    // Three numbers in a row. After grade 1 the second and third are ones, tens or hundreds: 45 + 30 − 7.
    // They differ, so that no task undoes itself (8 + 5 − 5).
    chain: { g: [1, 2, 3], cols: 2, make(g, R, F, o) {
      const max = [o.easy ? 10 : 20, 100, 1000][g - 1];
      let total = g === 1 ? R.int(2, max - 5) : R.int(max / 10 + 1, max - 1), q = F.n(total), x, last;
      for (let i = 0; i < 2; i++) {
        do x = g === 1 ? R.int(1, o.easy ? 4 : 9) : R.int(1, 9) * 10 ** R.int(0, o.hard ? 1 : g - 1); while (x === last || (x > total && total + x > max));
        last = x;
        const plus = x > total || (total + x <= max && R.chance(0.5));
        total += plus ? x : -x;
        q += ` ${plus ? '+' : F.minus} ${F.n(x)}`;
      }
      return eq(q, F.n(total));
    } },

    compare: { g: [1, 2, 3, 4, 5], cols: g => (g < 4 ? 3 : 2), kind: 'cmp', make(g, R, F, o) {
      let a, b, scale = 1;
      if (g === 5) {   // decimals that look alike: 0.5 and 0.45
        scale = o.hard ? 1000 : 100;
        a = R.int(1, o.hard ? 999 : 99) * 10;
        b = R.pick([a + R.int(1, 9), a - R.int(1, 9), R.int(1, 99) * 10]);
      } else {
        const max = [o.easy ? 10 : 20, 100, 1000, 1e6][g - 1];
        a = R.int(1, max);
        const flipped = Number(String(a).split('').reverse().join(''));
        b = R.pick([a, flipped === a ? R.int(0, max) : flipped, a + R.int(1, 9), R.int(0, max), R.int(0, max)]);
        if (b > max) b = R.int(0, max);
      }
      return P(`${F.n(a / scale)} {?} ${F.n(b / scale)}`, a < b ? '<' : a > b ? '>' : '=');
    } },

    seq: { g: [1, 2, 3, 4], cols: 1, make(g, R, F, o) {
      const step = o.easy ? 1 : o.hard ? R.pick([125, 750, 1250, 7500]) : R.pick([[1, 2], [2, 3, 4, 5, 10], [10, 20, 25, 50, 100], [250, 500, 1000, 2500, 10000]][g - 1]);
      const room = [20, 100, 1000, 1e6][g - 1] - 6 * step;
      const start = g < 3 ? R.int(0, room) : R.int(0, Math.floor(room / step)) * step;
      const terms = [0, 1, 2, 3, 4, 5, 6].map(i => start + i * step);
      if (!o.easy && R.chance(o.hard ? 0.7 : 0.3)) terms.reverse();
      const shown = terms.slice(0, 4).map(x => F.n(x)), hidden = terms.slice(4).map(x => F.n(x));
      return P(shown.concat('{?}', '{?}', '{?}').join(F.gap), ...hidden);
    } },

    // The number before and the number after. From grade 2 on, half of them sit at a ten or a hundred.
    neighbours: { g: [1, 2, 3], cols: 2, make(g, R, F, o) {
      const max = [o.easy ? 10 : 20, 100, 1000][g - 1], step = R.pick(g < 3 ? [10] : [10, 100]);
      const n = g > 1 && (o.hard || R.chance(0.5)) ? R.int(1, max / step - 1) * step + R.int(-1, 1) : R.int(1, max - 1);
      return P(`{?}${F.gap}${F.n(n)}${F.gap}{?}`, F.n(n - 1), F.n(n + 1));
    } },

    // 4052 = 4000 + 50 + 2, with one part or the number itself missing. Two digits in grade 2,
    // three in grade 3, four to six in grade 4, where the empty places are the hard part.
    place: { g: [2, 3, 4], cols: g => (g < 4 ? 2 : 1), make(g, R, F, o) {
      const digits = g < 4 ? g : R.int(o.hard ? 6 : 4, 6);
      let parts;
      do parts = Array.from({ length: digits }, (_, i) => (i && R.chance(g < 4 ? 0.15 : 0.5) ? 0 : R.int(1, 9) * 10 ** (digits - 1 - i))).filter(Boolean);
      while (parts.length < 2 || parts.length > 4);
      const terms = [parts.reduce((sum, x) => sum + x)].concat(parts).map(x => F.n(x)), hidden = o.easy ? 0 : R.int(0, parts.length);
      const answer = terms[hidden];
      terms[hidden] = '{?}';
      const sum = terms.slice(1).join(' + ');
      return P(R.chance(0.5) ? `${terms[0]} = ${sum}` : `${sum} = ${terms[0]}`, answer);
    } },

    double: { g: [1, 2, 3], cols: 2, make(g, R, F, o) {
      const n = g === 1 ? R.int(1, o.easy ? 5 : 10) : g === 2 ? R.int(6, 50) : o.hard ? R.int(51, 499) : R.int(6, 50) * 10;
      return R.chance(0.5) ? eq(F.dbl(F.n(n)), F.n(2 * n)) : eq(F.half(F.n(2 * n)), F.n(n));
    } },

    times: { g: [2, 3, 4], cols: 3, rows: true, make(g, R, F, o) {
      const [a, b] = factors(g, R, o);
      const [x, y] = R.chance(0.5) ? [a, b] : [b, a];
      return eq(`${x} ${F.mul} ${y}`, a * b, F.working && x >= 2 && x <= 5 && Array(x).fill(y).join(' + '));
    } },

    divide: { g: [2, 3, 4], cols: 3, rows: true, make(g, R, F, o) {
      const [a, b] = factors(g, R, o);
      return eq(`${a * b} ${F.div} ${a}`, b);
    } },

    divrem: { g: [3, 4, 5], cols: 2, make(g, R, F, o) {
      const d = R.int(o.hard ? 7 : 2, o.easy ? 5 : g < 5 ? 10 : 12), q = R.int(o.hard ? 31 : 1, [10, 30, 99][g - 3]), r = R.int(1, d - 1);
      const task = P(`${F.n(d * q + r)} ${F.div} ${d} = {?} R {?}`, q, r);
      if (F.working) task.working = `${q} ${F.mul} ${d} + ${r} = ${F.n(d * q + r)}`;
      return task;
    } },

    tens: { g: [3, 4, 5], cols: g => (g < 4 ? 3 : 2), make(g, R, F, o) {
      const [ea, eb] = [[[0], [1]], [[0, 1, 2], [1, 2]], [[1, 2, 3], [1, 2, 3]]][g - 3];
      const digit = () => R.int(o.hard ? 5 : 2, o.easy ? 5 : 9);
      const x = digit() * 10 ** R.pick(ea), y = digit() * 10 ** R.pick(eb);
      if (R.chance(0.5)) return eq(`${F.n(x)} ${F.mul} ${F.n(y)}`, F.n(x * y));
      const [by, result] = R.chance(0.5) ? [x, y] : [y, x];
      return eq(`${F.n(x * y)} ${F.div} ${F.n(by)}`, F.n(result));
    } },

    // Whole numbers times and divided by 10, 100 and 1000. Grade 4 also asks for the 10, 100 or 1000.
    mul10: { g: [3, 4], cols: g => 6 - g, make(g, R, F, o) {
      const m = 10 ** R.int(1, o.easy ? 1 : g - 1), a = R.int(2, Math.min(999, [1000, 1e6][g - 3] / m - 1));
      const A = F.n(a), M = F.n(m), C = F.n(a * m);
      return R.pick([
        () => eq(`${A} ${F.mul} ${M}`, C),
        () => eq(`${C} ${F.div} ${M}`, A),
        () => P(`${A} ${F.mul} {?} = ${C}`, M),
        () => P(`${C} ${F.div} {?} = ${A}`, M),
      ].slice(o.hard ? 2 : 0, g === 3 ? 2 : 4))();
    } },

    coladd: { g: [3, 4, 5], cols: g => (g < 5 ? 4 : 3), kind: 'col', make(g, R, F, o) {
      const [lo, hi] = o.hard ? [550001, 899999] : colRange(g);
      const a = o.easy ? R.int(10, 49) * 10 : R.int(lo, hi);
      const b = o.easy ? R.int(10, 49) * 10 : g === 3 ? R.int(100, 999 - a) : R.int(lo, hi);
      return P(F.col(F.n(a), F.n(b), '+'), F.n(a + b));
    } },

    colsub: { g: [3, 4, 5], cols: g => (g < 5 ? 4 : 3), kind: 'col', make(g, R, F, o) {
      const [lo, hi] = colRange(g);
      let a = R.int(lo, hi), b = R.int(lo, hi);
      if (o.easy) { a = R.int(55, 99) * 10; b = R.int(1, 4) * 100; }
      if (o.hard) { a = R.int(51, 89) * 10000; b = R.int(100001, a - 1); }
      if (a < b) [a, b] = [b, a];
      if (a === b) a += 1;
      return P(F.col(F.n(a), F.n(b), F.minus), F.n(a - b));
    } },

    colmul: { g: [4, 5, 6], cols: 2, kind: 'work', make(g, R, F, o) {
      const a = g === 4 ? R.int(112, o.easy ? 999 : 9999) : g === 5 ? R.int(112, 999) : R.int(1012, 9999);
      const b = g === 4 ? R.int(2, o.easy ? 5 : 9) : R.int(o.hard ? 52 : 12, 99);
      let steps;
      if (F.working) {
        const pieces = placeParts(b >= 10 ? b : a);
        const terms = pieces.map(p => b >= 10 ? `${F.n(a)} ${F.mul} ${p}` : `${F.n(p)} ${F.mul} ${b}`);
        if (pieces.length > 1) steps = terms.join(' + ') + ' = ' + pieces.map(p => F.n(p * (b >= 10 ? a : b))).join(' + ');
        else if (b >= 10) steps = `${F.n(a)} ${F.mul} ${b / 10} ${F.mul} 10`;
      }
      return eq(`${F.n(a)} ${F.mul} ${F.n(b)}`, F.n(a * b), steps);
    } },

    coldiv: { g: [4, 5, 6], cols: 2, kind: 'work', make(g, R, F, o) {
      const d = g === 4 ? R.int(2, o.easy ? 5 : 9) : g === 5 ? R.pick([3, 4, 6, 7, 8, 9, 11, 12, 15, 20, 25]) : R.int(o.hard ? 31 : 12, 49);
      const q = g === 4 ? R.int(12, o.easy ? 49 : 199) : g === 5 ? R.int(112, 999) : R.int(23, 499);
      const terms = F.working && placeParts(q);
      const steps = terms && terms.length > 1 && `(${terms.map(p => F.n(d * p)).join(' + ')}) ${F.div} ${d} = ${terms.join(' + ')}`;
      return eq(`${F.n(d * q)} ${F.div} ${F.n(d)}`, F.n(q), steps);
    } },

    order: { g: [4, 5, 6], cols: 2, make(g, R, F, o) {
      const s = () => R.int(2, g < 6 ? 9 : 12), m = () => R.int(2, g < 6 ? 20 : 50);
      const X = F.mul, D = F.div, M = F.minus;
      const forms = [   // grade 4 uses the first four, grade 5 adds brackets, grade 6 the rest
        () => { const a = m(), b = s(), c = s(); return [`${a} + ${b} ${X} ${c}`, a + b * c, `${a} + ${b * c}`]; },
        () => { const a = s(), b = s(), c = R.int(1, a * b); return [`${a} ${X} ${b} ${M} ${c}`, a * b - c, `${a * b} ${M} ${c}`]; },
        () => { const a = m(), c = s(), k = s(); return [`${a} + ${c * k} ${D} ${c}`, a + k, `${a} + ${k}`]; },
        () => { const c = s(), k = s(), a = k + m(); return [`${a} ${M} ${c * k} ${D} ${c}`, a - k, `${a} ${M} ${k}`]; },
        () => { const a = m(), b = m(), c = s(); return [`(${a} + ${b}) ${X} ${c}`, (a + b) * c, `${a + b} ${X} ${c}`]; },
        () => { const a = s(), c = R.int(1, 9), b = c + s(); return [`${a} ${X} (${b} ${M} ${c})`, a * (b - c), `${a} ${X} ${b - c}`]; },
        () => { const c = s(), k = s(), a = R.int(1, c * k - 1); return [`(${a} + ${c * k - a}) ${D} ${c}`, k, `${c * k} ${D} ${c}`]; },
        () => { const b = m(), c = m(), a = b + c + R.int(0, 30); return [`${a} ${M} (${b} + ${c})`, a - b - c, `${a} ${M} ${b + c}`]; },
        () => { const a = m(), b = m(), d = R.int(1, 9), c = d + s(); return [`(${a} + ${b}) ${X} (${c} ${M} ${d})`, (a + b) * (c - d), `${a + b} ${X} ${c - d}`]; },
        () => { const a = s(), b = s(), c = s(), d = s(); return [`${a} ${X} ${b} + ${c} ${X} ${d}`, a * b + c * d, `${a * b} + ${c * d}`]; },
      ];
      const [lhs, answer, step] = R.pick(forms.slice(o.hard ? 4 : 0, o.easy ? 2 : [4, 8, 10][g - 4]))();
      return eq(lhs, F.n(answer), F.working && step);
    } },

    round: { g: [3, 4, 5, 6], cols: g => (g === 4 || g === 5 ? 1 : 2), make(g, R, F, o) {
      let N, D = 0, k;   // the number is N / 10^D, rounded to the place 10^k
      if (g === 3) { N = R.int(11, o.easy ? 99 : 999); k = 1; }
      else if (g === 4 || (g === 5 && R.chance(0.5))) { N = R.int(1000, 999999); k = g - 1; }
      else if (g === 5) { D = 2; N = R.int(101, 9999); k = R.int(-1, 0); }
      else { D = 3; N = R.int(1001, 99999); k = R.int(-2, o.hard ? -1 : 0); }
      if (D === 0) k = R.int(1, Math.min(k + 1, String(N).length - 1));
      const unit = 10 ** (D + k), scale = 10 ** D, half = N + unit / 2;
      return P(`${F.round(F.n(N / scale), k)} {?}`, F.n((half - half % unit) / scale, Math.max(0, -k)));
    } },

    // Every divisor of a number, a blank for each: three to six divisors in grade 5, up to nine
    // in grade 6. No primes, because two blanks would give them away.
    divisors: { g: [5, 6], cols: 1, make(g, R, F, o) {
      let n, list;
      do {
        n = g === 5 ? R.int(4, o.easy ? 26 : 50) : R.int(o.hard ? 50 : 12, 100);
        list = [];
        for (let d = 1; d <= n; d++) if (n % d === 0) list.push(d);
      } while (list.length < 3 || list.length > (g === 5 ? 6 : 9));
      return P(`${n} → ${list.map(() => '{?}').join(F.gap)}`, ...list);
    } },

    // Integer thousandths keep even the smallest steps exact.
    decplace: { g: [5, 6], tune: true, cols: 2, kind: 'digits', make(g, R, F, o) {
      const task = (value, digits, power, width) => {
        const text = F.n(Math.floor(value / 10 ** (3 - digits)) / 10 ** digits, digits);
        const end = text.length - digits - power - (power >= 0 ? 1 : 0);
        const marked = text.slice(end - width, end);
        return P(F.underline(text.slice(0, end - width), marked, text.slice(end)) + '  {?}', F.place(Number(marked), power));
      };
      if (o.d5) {
        const a = R.int(1, 9), b = R.int(1, 9), c = R.int(1, 9);
        // Whole part, thousandths, place of the last marked digit, group length.
        const [whole, part, power, width] = [
          [a * 10, a * 100 + b, -3, 1], [a, a * 10 + b, -2, 1], [a * 101, b * 10, 1, 2],
          [0, a * 100 + b * 10 + c, -3, 2], [a * 10 + b, b * 101, -1, 1],
          [a * 10, a, -3, 1], [a, b * 100 + c * 10 + a, -2, 2], [a * 100 + b, c * 100, 0, 3],
          [a * 101, a * 10, 2, 1], [a, b * 100 + c, -3, 3],
        ][o.index % 10];
        return task(whole * 1000 + part, part % 10 ? 3 : part % 100 ? 2 : 1, power, width);
      }
      const power = R.pick(o.easy ? [-1, 0, 1] : o.hard ? [-3, -2, 0, 1] : [-3, -3, -2, -2, -1, -1, 0, 1, 2]);
      const width = !o.easy && [-3, -2, 0, 1].includes(power) && R.chance(o.hard ? .8 : .35) ? 2 : 1;
      const marked = width === 2 ? R.int(10, 99) : R.int(1, 9);
      const step = 10 ** (power + 3);
      const prefix = R.int(0, 10 ** (R.int(Math.max(1, power + width), 3) - power - width) - 1);
      const value = (prefix * 10 ** width + marked) * step + R.int(0, step - 1);
      const digits = o.easy ? 1 : o.hard ? 3 : Math.max(-power, R.int(1, 3));
      return task(value, digits, power, width);
    } },

    decforms: { g: [5, 6], tune: true, cols: 1, kind: 'forms', points: 2, make(g, R, F, o) {
      const powers = o.d5 ? new Set([[3, 1, -3], [2, 0, -2, -3], [1, -1, -2, -3], [3, 0, -2, -3]][o.index % 4])
        : new Set([R.int(o.easy ? -2 : -3, -1), R.int(0, o.easy ? 1 : 3)]);
      const count = o.d5 ? powers.size : o.easy ? 2 : o.hard ? 4 : R.int(3, 4);
      while (powers.size < count) powers.add(R.int(-3, 3));
      let total = 0;
      const words = [], terms = [];
      for (const power of [...powers].sort((a, b) => b - a)) {
        const digit = R.int(1, 9), term = digit * 10 ** (power + 3);
        total += term;
        words.push(F.place(digit, power));
        terms.push(F.n(term / 1000));
      }
      if (o.d5 && o.index % 4 === 2) terms.push(terms.splice(2, 1)[0]);
      if (o.d5 && o.index % 4 === 3) words.push(...words.splice(0, 2));
      const forms = [F.n(total / 1000), words.join(', '), terms.join(' + ')];
      const shown = o.d5 ? [1, 0, 2, 1][o.index % 4] : o.index % 3;
      return P(F.cells(forms.map((form, i) => i === shown ? form : '{?}')), ...forms.filter((_, i) => i !== shown));
    } },

    decseq: { g: [5, 6], tune: true, cols: 1, kind: 'sequence', make(g, R, F, o) {
      const scale = o.d5 && [1, 2].includes(o.index % 4) ? 1000 : 100;
      const step = o.d5 ? R.pick(scale === 1000 ? [6, 9, 25, 125] : [4, 7, 15, 25])
        : R.pick(o.easy ? [10, 20, 50] : o.hard ? [4, 7, 15, 25, 35, 45] : [1, 2, 4, 5, 10, 20, 25, 50, 60]);
      const start = o.d5 ? R.int(1, 10) * scale - R.int(step, 4 * step) : o.easy ? R.int(0, 75) * 10 : R.int(0, 750);
      const terms = Array.from({ length: 6 }, (_, i) => F.n((start + i * step) / scale));
      const descending = o.d5 ? o.index % 2 : R.chance(.5);
      if (descending) terms.reverse();
      const first = o.easy ? 0 : R.int(0, 4), shown = i => i === first || i === first + 1;
      const task = P(F.cells(terms.map((term, i) => shown(i) ? term : '{?}')), ...terms.filter((_, i) => !shown(i)));
      if (o.d5) task.key = `${start}/${step}/${scale}`; // Different blanks can reveal the same sequence.
      if (F.working) task.working = `${terms[first]} ${descending ? F.minus : '+'} ${F.n(step / scale)} = ${terms[first + 1]}`;
      return task;
    } },

    decfrac: { g: [5, 6], tune: true, cols: 3, kind: 'convert', make(g, R, F, o) {
      const d = o.d5 ? [1000, 10, 100][o.index % 3]
        : R.pick(o.easy ? [10, 100] : o.hard ? [1000] : [10, 100, 1000]);
      const n = o.d5 && o.index % 12 < 6 ? R.int(1, 9) * d + R.int(1, 9)
        : R.int(0, d / 10 * (R.chance(.3) ? 4 : 1) - 1) * 10 + R.int(1, 9);
      const decimal = F.n(n / d), fraction = F.frac(n, d);
      const task = o.index % 2 ? eq(fraction, decimal) : eq(decimal, fraction);
      task.key = decimal; // A reverse conversion would give away the answer.
      return task;
    } },

    decsum: { g: [5, 6], tune: true, cols: 2, make(g, R, F, o) {
      let a, b, plus;
      if (o.d5) {
        plus = o.index % 2 === 0;
        const whole = R.int(1, 12), gap = R.int(1, 9) * (o.index % 4 < 2 ? 10 : 100);
        // Carry into the next unit or borrow through one or more zeros.
        a = whole * 1000 + (plus ? -gap : o.index % 4 === 1 ? 0 : gap);
        b = R.int(0, Math.min(whole - 1, 4)) * 1000 + R.int(gap / 10, 99) * 10 + R.int(1, 9);
      } else {
        const scale = o.easy ? 100 : o.hard ? 1 : R.pick([1, 10, 100]);
        a = R.int(1, o.easy ? 99 : 399) * 100;
        b = R.int(1, o.easy ? 99 : 999) * scale;
        plus = a === b || R.chance(.5);
      }
      const op = plus ? '+' : F.minus;
      const x = plus ? a : Math.max(a, b), y = plus ? b : Math.min(a, b), total = plus ? x + y : x - y;
      const task = eq(`${F.n(x / 1000)} ${op} ${F.n(y / 1000)}`, F.n(total / 1000));
      if (F.working) {
        const unit = b % 10 ? 1 : b % 100 ? 10 : 100, denominator = F.n(1000 / unit);
        const sum = `(${F.n(x / unit)} ${op} ${F.n(y / unit)})`;
        task.working = `${F.frac(sum, denominator)} = ${F.frac(F.n(total / unit), denominator)} = ${task.a[0]}`;
      }
      return task;
    } },

    decline: { g: [5, 6], tune: true, cols: 1, kind: 'line', points: 6, make(g, R, F, o) {
      const step = (o.hard && !o.d5) || (!o.easy && o.index % 3 === 2) ? 1 : 10;
      const start = o.d5 ? R.int(1, 10) * 1000 - R.int(2, 8) * step * 10 : R.int(0, 85) * step * 10;
      const at = tick => F.n((start + tick * step) / 1000);
      const marks = o.d5 ? [[20, 50], [0, 100], [30, 70]][o.index % 3]
        : o.easy ? [0, 10, 20] : R.pick(o.hard ? [[30, 60], [50, 90]] : [[0, 10, 20], [0, 100], [30, 60], [50, 90]]);
      const labels = marks.map(t => [t, at(t)]);
      const ticks = [4, 21, 38, 55, 72, 89].map(t => {
        const x = t + R.int(0, 6);
        return labels.some(([tick]) => tick === x) ? x - 1 : x;
      });
      const task = P(F.line(labels, ticks), ...ticks.map(at));
      if (F.working) task.working = `(${at(marks[1])} ${F.minus} ${at(marks[0])}) ${F.div} ${marks[1] - marks[0]} = ${F.n(step / 1000)}`;
      return task;
    } },

    decopen: { g: [5, 6], tune: true, cols: 1, kind: 'story', open: true, points: 2, make(g, R, F, o) {
      const digits = o.easy ? 1 : o.hard ? 3 : 2;
      const num = x => F.n(x / 10 ** digits);
      const x = R.int(11, 98) * 10, a = R.int(1, 4), b = R.int(5, 9);
      return story(R, o, [
        () => P(F.story('inside', num(x), num(x + 10)), [x, x + a, x + b, x + 10].map(num).join(' < ')),
        () => P(F.story('ribbonPair', num(x + b)), `${num(x - a)} + ${num(a + b)} = ${num(x + b)} m`),
        () => P(F.story('sameDistance', num(x + b)), `${num(x + b)} ${F.minus} ${num(x + b - a)} = ${num(x + b + a)} ${F.minus} ${num(x + b)} = ${num(a)}`),
        () => P(F.story('sameRound', F.n(x / 10 ** digits, digits - 1), F.places[1 - digits]), `${num(x - a)} → ${num(x)}${F.gap}${num(x + a)} → ${num(x)}`),
      ]);
    } },
    decstory: { g: [5, 6], tune: true, cols: 1, kind: 'story', points: 2, make(g, R, F, o) {
      const a = R.int(15, 95), b = o.easy ? 10 * R.int(1, 14) : R.int(1, 145), n = R.int(o.hard ? 6 : 2, 9);
      const total = 10 * a + (o.hard ? R.int(1, 9) : 0);
      const x = F.n(total / 100), y = F.n(b / 100);
      const difference = `${x} ${F.minus} ${y} = ${F.n((total - b) / 100)}`;
      return story(R, o, [
        () => P(F.story('trail', x, y), difference + ' km'),
        () => P(F.story('bottles', n, y), `${n} ${F.mul} ${y} = ${F.n(n * b / 100)} l`),
        () => P(F.story('race', x, y), `${x} + ${y} = ${F.n((total + b) / 100)} km`),
        () => P(F.story('ribbon', x, y), difference + ' m'),
      ]);
    } },

    decadd: { g: [5, 6], cols: 3, kind: 'col', make(g, R, F, o) {
      const D = o.easy ? 1 : o.hard ? 3 : g === 5 ? R.int(1, 2) : R.int(2, 3), scale = 10 ** D, max = (g === 5 ? 100 : 1000) * scale - 1;
      const plus = R.chance(0.5);
      let a = R.int(scale, max), b = R.int(scale, max);
      if (!plus && a < b) [a, b] = [b, a];
      if (!plus && a === b) a += 1;
      return P(F.col(F.n(a / scale, D), F.n(b / scale, D), plus ? '+' : F.minus), F.n((plus ? a + b : a - b) / scale, D));
    } },

    dec10: { g: [5, 6], cols: 2, make(g, R, F, o) {
      if (g === 5) {
        let factor, divisor, amount;
        if (o.d5) {
          factor = [10, 100, 1000][o.index % 3];
          divisor = o.index % 2 ? (o.index % 4 === 1 ? 10000 : 1000) / factor : 1000;
          amount = o.index % 4 < 2 ? R.int(1, 9) * 100 + R.int(1, 9) : R.pick([R.int(1, 99), R.int(10, 99) * 100 + R.int(1, 9)]);
        } else {
          factor = o.easy ? 10 : R.pick([10, 100, 1000]);
          divisor = 10 ** R.int(1, o.index % 2 ? 2 : 3);
          amount = o.easy ? R.int(1, 99) : R.pick([R.int(1, 9), R.int(11, 999), R.int(1001, 3999)]);
        }
        const value = F.n(amount / divisor);
        const task = o.index % 2
          ? eq(`${value} ${F.div} ${F.n(factor)}`, F.n(amount / (divisor * factor)))
          : eq(`${F.n(factor)} ${F.mul} ${value}`, F.n(amount * factor / divisor));
        if (o.d5) task.key = `${factor}/${o.index % 2 ? task.a[0] : value}`; // Exclude the inverse operation.
        return task;
      }
      const scale = 10 ** R.int(1, 3), k = R.int(1, 9999), m = R.pick(o.hard ? [100, 1000] : [10, 100, 1000]);
      return R.chance(0.5)
        ? eq(`${F.n(k / scale)} ${F.mul} ${F.n(m)}`, F.n(k * m / scale))
        : eq(`${F.n(k / scale)} ${F.div} ${F.n(m)}`, F.n(k / (scale * m)));
    } },

    decmul: { g: [6], cols: 2, make(g, R, F, o) {
      return R.pick([
        () => { const k = R.int(11, 999), n = R.int(2, 9); return eq(`${F.n(k / 10)} ${F.mul} ${n}`, F.n(k * n / 10), F.working && `(${k} ${F.mul} ${n}) ${F.div} 10`); },
        () => { const a = R.int(2, 99), b = R.int(2, 9); return eq(`${F.n(a / 10)} ${F.mul} ${F.n(b / 10)}`, F.n(a * b / 100), F.working && `(${a} ${F.mul} ${b}) ${F.div} 100`); },
        () => { const scale = R.pick([10, 100]), q = R.int(11, 999), d = R.int(2, 9); return eq(`${F.n(q * d / scale)} ${F.div} ${d}`, F.n(q / scale), F.working && `(${F.n(q * d)} ${F.div} ${d}) ${F.div} ${scale}`); },
      ].slice(o.hard ? 1 : 0, o.easy ? 1 : 3))();
    } },

    fracbar: { g: [5, 6], tune: true, cols: 2, kind: 'bar', make(g, R, F, o) {
      const d = R.int(o.hard ? 8 : 3, o.easy ? 7 : 12), n = proper(d, R);
      return eq(F.bar(n, d), F.frac(n, d));
    } },

    fracstory: { g: [5, 6], tune: true, cols: 1, kind: 'story', points: 2, make(g, R, F, o) {
      const d = R.pick(o.hard ? [5, 6, 8, 10] : [3, 4, 5, 6, 8, 10]), n = o.easy ? 1 : R.int(o.hard ? 2 : 1, d - 1);
      const unit = R.int(o.hard ? 11 : 2, o.hard ? 24 : 12), whole = d * unit, share = n * unit, part = F.frac(n, d);
      const portion = `${whole} ${F.div} ${d} ${F.mul} ${n}`;
      const left = `${whole} ${F.minus} (${portion}) = ${whole - share}`;
      return story(R, o, [
        () => P(F.story('seats', whole, part), left),
        () => P(F.story('fruit', whole, part), `${portion} = ${share}`),
        () => P(F.story('cards', share, part), `${share} ${F.div} ${n} ${F.mul} ${d} = ${whole}`),
        () => P(F.story('walk', whole, part), left + ' km'),
        () => P(F.story('books', share, whole), `${F.frac(share, whole)} = ${fracAnswer(n, d, F)}`),
      ]);
    } },

    fracproof: { g: [5, 6], tune: true, cols: 1, kind: 'story', points: 2, make(g, R, F, o) {
      const d = R.int(o.hard ? 8 : 3, o.easy ? 8 : 12), n = o.easy ? 1 : proper(d, R);
      const m = R.int(1, d - n), f = R.int(2, o.easy ? 4 : 9);
      const part = F.frac(n, d), right = R.chance(.5);
      const claim = (statement, proof) => P(F.story('claim', statement), (right ? F.valid : F.invalid) + ' · ' + proof);
      return story(R, o, [
        () => claim(`${part} + ${F.frac(m, d)} = ${F.frac(n + m, right ? d : 2 * d)}`,
          `${F.frac(`(${n} + ${m})`, d)} = ${F.frac(n + m, d)}`),
        () => claim(`${part} = ${F.frac(n * f, d * f + (right ? 0 : 1))}`,
          `${F.frac(`(${n} ${F.mul} ${f})`, `(${d} ${F.mul} ${f})`)} = ${F.frac(n * f, d * f)}`),
        () => claim(`${part} ${right ? '>' : '<'} ${F.frac(n, d + 1)}`,
          `${F.frac(n * (d + 1), d * (d + 1))} > ${F.frac(n * d, d * (d + 1))}`),
        () => claim(`${part} ${F.of} ${d * f} = ${n * f + (right ? 0 : 1)}`,
          `${d * f} ${F.div} ${d} ${F.mul} ${n} = ${n * f}`),
      ]);
    } },
    fracopen: { g: [5, 6], open: true, tune: true, cols: 1, kind: 'story', points: 2, make(g, R, F, o) {
      // Four settings with nine easy fractions each. Use eighths for any further questions.
      const d = o.easy && o.index >= 36 && !o.legacyOpen ? 8 : R.int(o.hard ? 9 : 4, o.easy ? 6 : 12);
      const n = R.int(2, d - 1), part = F.frac(n, d);
      const f = R.int(2, 4);
      return story(R, o, [
        () => P(F.story('equivalent', part), F.frac(n * f, d * f) + ' = ' + F.frac(n * (f + 1), d * (f + 1))),
        () => P(F.story('sum', part), F.frac(1, d) + ' + ' + F.frac(n - 1, d) + ' = ' + part),
        () => P(F.story('between', F.frac(n - 1, d), part), `${F.frac(n - 1, d)} < ${F.frac(2 * n - 1, 2 * d)} < ${part}`),
        () => P(F.story('groups', part), F.frac(n, d) + ' ' + F.of + ' ' + (d * f) + ' = ' + (n * f)),
      ]);
    } },

    fracsimp: { g: [5, 6], cols: 3, make(g, R, F, o) {
      const d = R.pick(g === 5 ? DEN : DEN.concat(12)), f = R.int(o.hard ? 6 : 2, o.easy ? 3 : g === 5 ? 5 : 9);
      let n = proper(d, R);
      while (gcd(n, d) > 1) n = proper(d, R);
      const task = eq(F.frac(n * f, d * f), F.frac(n, d));
      if (F.working) {
        const divide = x => `(${x * f} ${F.div} ${f})`;
        task.working = `${F.frac(divide(n), divide(d))} = ${task.a[0]}`;
      }
      return task;
    } },

    fraccmp: { g: [5, 6], cols: 3, kind: 'cmp', make(g, R, F, o) {
      let a, b, c, d;
      if (o.easy || (g === 5 && R.chance(0.5))) { b = d = R.pick(DEN.slice(1)); a = proper(b, R); c = proper(d, R); }   // same denominator
      else if (g === 5) { a = c = 1; b = R.pick(DEN); d = R.pick(DEN); }                                    // unit fractions
      else { b = R.pick(DEN); d = R.pick(o.hard ? DEN.filter(k => k !== b) : DEN); a = proper(b, R); c = proper(d, R); }
      const relation = a * d < c * b ? '<' : a * d > c * b ? '>' : '=';
      const task = P(`${F.frac(a, b)} {?} ${F.frac(c, d)}`, relation);
      if (F.working) {
        const common = b * d / gcd(b, d);
        task.working = b === d ? `${a} ${relation} ${c}` :
          `${F.frac(a * common / b, common)} ${relation} ${F.frac(c * common / d, common)}`;
      }
      return task;
    } },

    // A fraction above one as a mixed number, and back.
    mixed: { g: [5, 6], cols: 3, make(g, R, F, o) {
      const d = R.pick(g === 5 ? [2, 3, 4, 5, 10] : DEN.concat(12)), whole = R.int(o.hard ? 5 : 1, o.easy ? 2 : g === 5 ? 4 : 9);
      let n = proper(d, R);
      while (gcd(n, d) > 1) n = proper(d, R);
      const fraction = F.frac(whole * d + n, d), number = F.mixed(whole, n, d);
      const task = R.chance(0.5) ? eq(fraction, number) : eq(number, fraction);
      if (F.working) task.working = `${F.frac(`(${whole} ${F.mul} ${d} + ${n})`, d)} = ${fraction}`;
      return task;
    } },

    fracadd: { g: [5, 6], cols: 2, make(g, R, F, o) {
      let b = R.pick(o.easy ? [3, 4, 5, 6] : DEN.slice(1));
      let d = g === 5 ? b : R.pick(o.hard ? [5, 6, 8, 10, 12].filter(k => k !== b) : DEN.concat(12));
      let plus = R.chance(0.5);
      let a = proper(b, R), c = proper(d, R);
      if (g === 5 && plus) { a = R.int(1, b - 1); c = R.int(1, b - a); }   // grade 5 sums stay within one whole
      if (!plus && a * d < c * b) [a, b, c, d] = [c, d, a, b];
      if (!plus && a * d === c * b) {   // the difference would be zero
        if (g === 6) plus = true;
        else if (c > 1) c -= 1;
        else a += 1;
      }
      const op = plus ? '+' : F.minus, common = b * d / gcd(b, d);
      const x = a * common / b, y = c * common / d, sum = plus ? x + y : x - y;
      const task = eq(`${F.frac(a, b)} ${op} ${F.frac(c, d)}`, fracAnswer(sum, common, F));
      if (F.working) {
        const start = b === d ? '' : `${F.frac(x, common)} ${op} ${F.frac(y, common)} = `;
        task.working = start + F.frac(`(${x} ${op} ${y})`, common) + ' = ' + F.frac(sum, common);
        if (gcd(sum, common) > 1) task.working += ' = ' + task.a[0];
        else if (sum > common) task.working += ' = ' + F.mixed(Math.floor(sum / common), sum % common, common);
      }
      return task;
    } },

    fracof: { g: [5, 6], cols: 2, make(g, R, F, o) {
      const d = R.pick([2, 3, 4, 5, 8, 10]), n = o.easy || (g === 5 && R.chance(0.6)) ? 1 : proper(d, R);
      const whole = d * R.int(o.hard ? 21 : 2, g === 5 ? 12 : 40);
      const task = eq(`${F.frac(n, d)} ${F.of} ${F.n(whole)}`, F.n(n * whole / d));
      if (F.working) {
        const multiply = n === 1 ? '' : ` ${F.mul} ${n}`;
        task.working = `${F.n(whole)} ${F.div} ${d}${multiply} = ${F.n(whole / d)}${multiply}`;
        if (n > 1) task.working += ' = ' + task.a[0];
      }
      return task;
    } },

    fracdec: { g: [6], cols: 3, make(g, R, F, o) {
      const d = R.pick(o.easy ? [2, 4, 5, 10] : o.hard ? [20, 25, 50] : [2, 4, 5, 10, 20, 25, 50, 100]), n = proper(d, R), hundredths = n * 100 / d;
      const decimal = F.n(hundredths / 100);
      return R.pick([
        () => eq(F.frac(n, d), decimal),
        () => P(`${F.frac(n, d)} = ${F.pct('{?}')}`, hundredths),
        () => P(`${decimal} = ${F.pct('{?}')}`, hundredths),
        () => eq(F.pct(hundredths), decimal),
      ])();
    } },

    percent: { g: [6], cols: 2, make(g, R, F, o) {
      const p = R.pick(o.easy ? [10, 25, 50] : o.hard ? [15, 30, 40, 60, 75] : [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75]), base = 100 / gcd(p, 100) * R.int(2, 40);
      return eq(`${F.pct(p)} ${F.of} ${F.n(base)}`, F.n(p * base / 100), F.working && `${F.n(base)} ${F.mul} ${p} ${F.div} 100`);
    } },

    // Which share of the whole, in percent: 12 out of 48 is 25 %.
    pctof: { g: [6], cols: 2, make(g, R, F, o) {
      const p = R.pick(o.easy ? [10, 25, 50] : o.hard ? [5, 30, 60, 70, 75, 90] : [5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), base = 100 / gcd(p, 100) * R.int(1, 12);
      const task = P(`${F.n(p * base / 100)} ${F.outOf} ${F.n(base)} = ${F.pct('{?}')}`, p);
      if (F.working) task.working = `${F.n(p * base / 100)} ${F.div} ${F.n(base)} ${F.mul} 100 = ${p}`;
      return task;
    } },

    prop: { g: [5, 6], cols: 2, make(g, R, F, o) {
      const pair = R.pick([['kg', 'fr'], ['m', 'fr'], ['l', 'fr'], ['h', 'km'], ['min', 'l']]), [a, b] = pair.map(u => F.u(u));
      const rate = g === 5 ? R.int(2, o.easy ? 5 : 12) : o.hard ? R.int(2, 19) + .5 : R.int(3, 40) / 2, x1 = R.int(2, 9);
      let x2 = R.int(2, 15);
      if (x2 === x1) x2 += 1;
      const amount = v => (pair[1] === 'fr' && v % 1 ? F.n(v, 2) : F.n(v));   // money keeps its Rappen: 22.50
      const task = P(`${x1} ${a} → ${amount(rate * x1)} ${b}${F.br}${x2} ${a} → {?} ${b}`, amount(rate * x2));
      if (F.working) task.working = `${amount(rate * x1)} ${F.div} ${x1} ${F.mul} ${x2} = ${amount(rate)} ${F.mul} ${x2} = ${task.a[0]}`;
      return task;
    } },

    units: { g: [2, 3, 4, 5, 6], tune: true, cols: 2, make(g, R, F, o) {
      const [big, small, f] = R.pick(UNITS.filter(u => u[3] <= g));
      const B = F.u(big), S = F.u(small);
      if (g >= 5 && f !== 60) {   // decimals: 3.5 km = 3500 m
        const scale = 10 ** R.int(1, f === 10 || o.easy ? 1 : 2), k = R.int(o.hard ? 500 : 1, o.easy ? 99 : 999);
        const x = F.n(k / scale), y = F.n(k * f / scale);
        return R.chance(0.5) ? P(`${x} ${B} = {?} ${S}`, y) : P(`${y} ${S} = {?} ${B}`, x);
      }
      const n = R.int(1, o.easy ? 5 : 12);
      if (g >= 3 && R.chance(0.35)) {   // mixed: 3 km 250 m = 3250 m
        const r = f === 10 ? R.int(1, 9) : f === 60 ? R.int(1, 11) * 5 : R.int(1, 19) * f / 20;
        return P(`${n} ${B} ${F.n(r)} ${S} = {?} ${S}`, F.n(n * f + r));
      }
      return R.chance(0.5) ? P(`${n} ${B} = {?} ${S}`, F.n(n * f)) : P(`${F.n(n * f)} ${S} = {?} ${B}`, n);
    } },

    // Amounts are whole multiples of 5 Rappen, the smallest Swiss coin.
    money: { g: [2, 3, 4], cols: g => (g < 4 ? 1 : 2), make(g, R, F, o) {
      const fr = F.u('fr'), rp = F.u('rp');
      const amount = x => `${Math.floor(x / 100)} ${fr}` + (x % 100 ? ` ${x % 100} ${rp}` : '');
      let a, b, sign = 1;
      if (g === 2) {   // no carrying from Rappen to Franken yet
        const tens = o.easy ? 0 : R.int(0, 9);
        a = R.int(1, 9) * 100 + tens * 10;
        b = R.int(1, 9) * 100 + R.int(0, o.easy ? 0 : 9 - tens) * 10;
      } else if (!o.hard && R.chance(0.5)) {
        a = R.int(21, 400) * 5; b = R.int(21, 400) * 5;
      } else {   // change from a note
        a = R.pick([5, 10, 20, 50]) * 100; b = R.int(1, a / 5 - 1) * 5; sign = -1;
      }
      const c = a + sign * b, op = sign > 0 ? '+' : F.minus;
      if (g === 4) return P(`${F.n(a / 100, 2)} ${fr} ${op} ${F.n(b / 100, 2)} ${fr} = {?} ${fr}`, F.n(c / 100, 2));
      return P(`${amount(a)} ${op} ${amount(b)} = {?} ${fr} {?} ${rp}`, Math.floor(c / 100), c % 100);
    } },

    clock: { g: [1, 2, 3], cols: 4, kind: 'clock', make(g, R, F, o) {
      const h = R.int(1, 12);
      const m = o.hard ? R.pick([5, 10, 20, 25, 35, 40, 50, 55]) : o.easy ? 0 : g === 1 ? R.pick([0, 30]) : g === 2 ? R.pick([0, 15, 30, 45]) : R.int(0, 11) * 5;
      return P(F.clock(h, m) + '{?}', `${h}:${String(m).padStart(2, '0')}`);
    } },

    // Start + time span = end, in minutes since midnight. The span or the end is asked.
    // Grade 3: under an hour in steps of 5 minutes. Grade 4: hours and minutes, on the
    // 24-hour clock. Grade 5: to the minute. In grade 4's type size the longest task
    // needs the whole line.
    duration: { g: [3, 4, 5], cols: g => (g === 4 ? 1 : 2), make(g, R, F, o) {
      const unit = o.easy ? 15 : g < 5 ? 5 : 1, hours = g === 3 ? 0 : R.int(1, g === 4 ? 5 : 9), minutes = R.int(1, 60 / unit - 1) * unit;
      const span = hours * 60 + minutes;
      // Grade 3 stays between 1:00 and 12:50, the others between 5:00 and 23:59.
      const from = o.easy ? R.int(1, 11) * 60 : g === 3 ? R.int(12, 143) * 5 : R.int(300 / unit, Math.floor((1439 - span) / unit)) * unit;
      const time = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      const h = F.u('h'), min = F.u('min');
      if (o.easy || (!o.hard && R.chance(0.4))) return eq(`${time(from)} + ${hours ? `${hours} ${h} ` : ''}${minutes} ${min}`, time(from + span));
      return P(`${time(from)} + ${hours ? `{?} ${h} ` : ''}{?} ${min} = ${time(from + span)}`, ...(hours ? [hours, minutes] : [minutes]));
    } },

    // The mean of a short list. Grade 5: three or four numbers up to 20 and a whole mean.
    // Grade 6: four numbers up to 60, and the mean may end in .25, .5 or .75.
    mean: { g: [5, 6], cols: 2, make(g, R, F, o) {
      const count = o.easy ? 3 : g === 5 ? R.int(3, 4) : 4;
      const list = Array.from({ length: count }, () => R.int(o.hard ? 27 : 1, o.easy ? 10 : g === 5 ? 20 : 60));
      const sum = () => list.reduce((s, x) => s + x);
      if (g === 5) list[0] += (count - sum() % count) % count;
      const task = P(`${list.map(x => F.n(x)).join(F.gap)} → {?}`, F.n(sum() / count));
      if (F.working) task.working = `(${list.join(' + ')}) ${F.div} ${count} = ${task.a[0]}`;
      return task;
    } },

    // A rectangle drawn to scale, sides labelled. No side is more than four times the other,
    // so the drawing stays readable. Grade 6 gives one side a decimal: sides are in tenths
    // there, and millimetres are left out, because nobody measures 5.3 mm.
    rect: { g: [4, 5, 6], cols: 3, kind: 'fig', make(g, R, F, o) {
      const s = g < 6 ? 1 : 10, u = F.u(R.pick(['cm', 'm', 'dm', 'km', 'mm'].slice(0, [2, 5, 4][g - 4])));
      let a, b;
      do {
        a = g === 4 ? R.int(2, 10) : g === 5 ? R.int(5, 30) : R.int(11, 99);
        b = R.int(2, o.easy ? 5 : g === 5 ? 12 : 10) * s;
        if (o.hard) b -= R.int(1, 9);
      } while (Math.max(a, b) > 4 * Math.min(a, b));
      if (R.chance(0.5)) [a, b] = [b, a];
      const task = P(`${F.shape([a / s, b / s], u)}${F.per} = {?} ${u}${F.br}A = {?} ${u}²`, F.n(2 * (a + b) / s), F.n(a * b / (s * s)));
      if (F.working) task.working = `2 ${F.mul} (${F.n(a / s)} + ${F.n(b / s)}) = ${task.a[0]}${F.br}${F.n(a / s)} ${F.mul} ${F.n(b / s)} = ${task.a[1]}`;
      return task;
    } },

    // A cuboid in oblique view with whole-number edges, under the same limit as the rectangle.
    cuboid: { g: [6], cols: 3, kind: 'fig', make(g, R, F, o) {
      const u = F.u(R.pick(['cm', 'dm', 'm']));
      let sides;
      const side = max => R.int(o.hard ? 5 : 2, o.easy ? 5 : max);
      do sides = [side(12), side(10), side(10)]; while (Math.max(...sides) > 4 * Math.min(...sides));
      const task = P(`${F.shape(sides, u)}V = {?} ${u}³`, F.n(sides[0] * sides[1] * sides[2]));
      if (F.working) task.working = sides.join(' ' + F.mul + ' ') + ' = ' + task.a[0];
      return task;
    } },
  };

  // What is ticked when a grade is first picked.
  const DEFAULTS = {
    1: ['add', 'sub', 'bonds'],
    2: ['add', 'sub', 'times'],
    3: ['times', 'divide', 'coladd', 'colsub'],
    4: ['tens', 'colmul', 'coldiv', 'round'],
    5: ['colmul', 'coldiv', 'decadd', 'fracadd'],
    6: ['order', 'decmul', 'fracadd', 'percent'],
  };

  const decimals = 'decplace.n10,decforms.n4,decseq.n8,dec10.n16,decfrac.n24,decsum.n16,decline.n3';
  // .d5 keeps Hard in Grade 5. Old .hard and .h links still draw from the neighbouring grade.
  const decimalIds = new Set(decimals.split(',').map(entry => entry.split('.')[0]));
  const supportsD5 = (g, id) => g === 5 && decimalIds.has(id);
  const PRESETS = {
    decimals,
    decimalsD: decimals.split(',').map(entry => entry + '.d5').join(','),
    reasoning: 'decopen.n3,fracproof.n3',
    fractions: 'fracbar.n4,fracsimp.n6,fraccmp.n6,fracadd.n4,fracof.n4,fracstory.n2,fracopen.n3',
  };

  const topicsFor = g => Object.keys(TOPICS).filter(id => TOPICS[id].g.includes(g));

  // How the topics are grouped for the parent, and the order they take on the sheet.
  const AREAS = {
    num: ['compare', 'seq', 'neighbours', 'place', 'round', 'divisors'],
    mental: ['add', 'sub', 'bonds', 'missing', 'chain', 'double', 'times', 'divide', 'divrem', 'tens', 'mul10', 'order'],
    written: ['coladd', 'colsub', 'colmul', 'coldiv'],
    dec: ['decplace', 'decforms', 'decseq', 'decadd', 'dec10', 'decfrac', 'decsum', 'decline', 'decstory', 'decopen', 'decmul'],
    frac: ['fracbar', 'fracsimp', 'fraccmp', 'mixed', 'fracadd', 'fracof', 'fracstory', 'fracopen', 'fracproof', 'fracdec', 'percent', 'pctof'],
    measure: ['units', 'money', 'clock', 'duration', 'prop', 'mean'],
    geo: ['rect', 'cuboid'],
  };

  // What a parent can pick in grade g: this year's topics first, then revision, which is
  // every topic that an earlier year finished. base is the grade whose numbers a topic uses.
  // Adjacent grades supply the original levels used by printed keys.
  function offer(g) {
    const list = [];
    for (const area of Object.keys(AREAS)) {
      for (const id of AREAS[area]) {
        const grades = TOPICS[id].g, base = Math.min(g, grades[grades.length - 1]);
        if (grades[0] <= g) list.push({ id, area, base, revision: base < g, easier: grades.includes(base - 1), harder: grades.includes(base + 1) });
      }
    }
    return list.filter(o => !o.revision).concat(list.filter(o => o.revision));
  }

  // A selection comes from a link or from the form. Keep only topics the grade offers,
  // counts from 2 to 40 (0 uses the default), rows 2–10 and multipliers up to 5–20.
  function normalize(picks, g) {
    const offered = new Map(offer(g).map(o => [o.id, o])), out = new Map();
    for (const p of picks) {
      const pick = typeof p === 'string' ? { id: p } : p || {}, o = offered.get(pick.id);
      if (!o || out.has(o.id)) continue;
      const n = Math.floor(Number(pick.n)), level = Math.abs(Number(pick.level)) === 1 ? Number(pick.level) : 0;
      const rows = TOPICS[o.id].rows && Array.isArray(pick.rows) ? pick.rows.map(Number).filter(r => Number.isInteger(r) && r >= 2 && r <= 10) : [];
      const upto = Number(pick.upto);
      const table = TOPICS[o.id].rows && Number.isInteger(upto) && upto >= 5 && upto <= 20 && upto !== 10;
      const gradeOnly = pick.gradeOnly && (level < 0 ? o.easier : o.harder);
      out.set(o.id, {
        id: o.id,
        n: n >= 2 ? Math.min(n, 40) : 0,
        level: pick.gradeOnly && !gradeOnly ? 0 : level,
        ...(gradeOnly && level ? { gradeOnly: true } : {}),
        ...(pick.d5 === true && level === 1 && !gradeOnly && supportsD5(g, o.id) ? { d5: true } : {}),
        ...(pick.legacyOpen && o.id === 'fracopen' && n > 36 && level < 0 ? { legacyOpen: true } : {}),
        ...(table ? { upto } : {}),
        rows: [...new Set(rows)].sort((a, b) => a - b),
      });
    }
    return [...out.values()];
  }

  // The link form of a selection: add,times.n20.hard.r6-7-8.x20
  const formatPicks = picks => picks.map(p => {
    const level = p.level < 0 ? '.easy' : p.level > 0 ? (p.d5 ? '.d5' : '.hard') : '';
    // Older keys for long Easy sets must reproduce the repeated questions they printed.
    const extra = p.id === 'fracopen' && p.n > 36 && p.level < 0 && !p.gradeOnly && !p.legacyOpen;
    return p.id + (p.n ? '.n' + p.n : '') + (p.gradeOnly ? level.slice(0, 2) : level) + (extra ? '.more' : '') +
      (p.rows.length ? '.r' + p.rows.join('-') : '') + (p.upto ? '.x' + p.upto : '');
  }).join(',');

  function parsePicks(text, g) {
    return normalize(String(text).slice(0, 2000).split(',').map(entry => {
      const [id, ...flags] = entry.split('.'), pick = { id };
      for (const flag of flags) {
        if (['e', 'h', 'easy', 'hard'].includes(flag) || (flag === 'd5' && supportsD5(g, id))) {
          pick.d5 = flag === 'd5';
          pick.level = flag.startsWith('e') ? -1 : 1;
          pick.gradeOnly = flag.length === 1;
        } else if (/^x\d{1,2}$/.test(flag)) pick.upto = Number(flag.slice(1));
        else if (/^n\d{1,3}$/.test(flag)) pick.n = Number(flag.slice(1));
        else if (/^r[\d-]{1,40}$/.test(flag)) pick.rows = flag.slice(1).split('-');
      }
      if (id === 'fracopen' && flags.includes('easy') && !flags.includes('more')) pick.legacyOpen = true;
      return pick;
    }), g);
  }

  // Swiss marks: 6 is the best, 4 passes. The linear scale 1 + 5 * points / max, rounded to
  // half marks. Whole-number arithmetic, so that mark() and markScale() agree at the edges.
  const mark = (points, max) => Math.floor((5 * max + 20 * points) / (2 * max)) / 2;
  // The fewest points each mark needs, from 6 down to 1.
  function markScale(max) {
    const scale = [];
    for (let k = 12; k >= 2; k--) scale.push({ mark: k / 2, from: Math.max(0, Math.ceil((2 * k - 5) * max / 20)) });
    return scale;
  }

  function hash(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
    return h;
  }

  // Draw separately so examples never change a printed sheet's numbered questions.
  // Keep the first story setting and the same table or level while there are fresh tasks.
  function exampleFor(id, grade, options, seed, F, problems) {
    const R = random(seed ^ hash('example/' + id)), model = { ...F, working: true };
    const o = { ...options, index: 0 };
    const fact = ({ q, a, key }) => {
      if (key) return key;
      if (id === 'times') return q.split(' = ')[0].split(' ' + F.mul + ' ').sort().join('/');
      if (id === 'bonds' || id === 'mixed') return q.replace('{?}', a[0]).split(' = ').sort().join('=');
      return q;
    };
    const used = new Set(problems.map(fact));
    // Prefer the first question's format (e.g. which side of a conversion is blank).
    // Pictures and stories already have a matching diagram or scenario.
    const pattern = q => q.replace(/\d+(?:[.,’']\d+)*/g, '#');
    const first = ['bar', 'fig', 'clock', 'line', 'story'].includes(TOPICS[id].kind) ? '' : pattern(problems[0].q);
    let alternative;
    for (let attempt = 0; attempt < 48; attempt++) {
      if (attempt === 16 && alternative) return alternative;
      if (attempt === 16 && TOPICS[id].rows) {
        // A single full table can use every multiplier. Zero is always left.
        const rows = o.rows || [2, 5, 10, 3, 4, 6, 7, 8, 9];
        for (let b = o.upto; b >= 0; b--) {
          for (const a of rows) {
            const task = id === 'times' ? eq(`${a} ${F.mul} ${b}`, a * b) : eq(`${a * b} ${F.div} ${a}`, b);
            if (!used.has(fact(task))) return task;
          }
        }
      }
      if (attempt === 16) Object.assign(o, { easy: false, hard: false, order: null });
      const task = TOPICS[id].make(grade, R, model, o);
      if (used.has(fact(task))) continue;
      if (!first || attempt >= 16 || pattern(task.q) === first) return task;
      alternative ||= task;
    }
    // Small pools can be completely used up. Show a neighbouring fact instead.
    if (id === 'bonds') return P('2 + {?} = 5', 3);
    if (id === 'neighbours') return P('{?}' + F.gap + '20' + F.gap + '{?}', 19, 21);
    if (id === 'double') return eq(F.dbl(F.n(0)), 0);
    if (id === 'clock') return P(F.clock(3, 15) + '{?}', '3:15');
    if (id === 'seq') return P([1, 2, 3, 4, '{?}', '{?}'].join(F.gap), 5, 6);
    if (id === 'divisors') return P('7 → {?}' + F.gap + '{?}', 1, 7);
    return TOPICS[id].make(grade, R, model, o);
  }

  // One sheet: a section per picked topic, count problems each unless the pick says otherwise.
  // Each topic draws from its own random stream, so ticking another topic does not reshuffle
  // the ones already on the sheet. Long multiplication and division are worth two points.
  function sheet(g, picks, count, seed, F) {
    const chosen = new Map(normalize(picks, g).map(pick => [pick.id, pick]));
    return offer(g).filter(o => chosen.has(o.id)).map(o => {
      const pick = chosen.get(o.id), topic = TOPICS[o.id], want = pick.n || count;
      const grade = !pick.d5 && topic.g.includes(o.base + pick.level) ? o.base + pick.level : o.base;
      // Old .e/.h links on printed keys only changed the grade. Keep their exact random draws.
      const tune = grade === o.base || topic.rows || topic.tune;
      const level = !pick.gradeOnly && tune ? pick.level : 0;
      const options = { rows: pick.rows.length ? pick.rows : null, upto: pick.upto || 10, easy: level < 0, hard: level > 0 };
      if (pick.d5) options.d5 = true;
      if (pick.legacyOpen) options.legacyOpen = true;
      const R = random(seed ^ hash(o.id)), seen = new Set(), problems = [];
      // shortcut: allow repeats after bounded retries, enumerate small tables if uniqueness becomes mandatory.
      for (let tries = 0; problems.length < want; tries++) {
        options.index = problems.length;
        const p = topic.make(grade, R, F, options);
        const key = p.key || p.q;
        if (seen.has(key) && tries < want * 20) continue;
        seen.add(key);
        problems.push(p);
      }
      return {
        id: o.id, kind: topic.kind || '', cols: typeof topic.cols === 'function' ? topic.cols(grade) : topic.cols,
        grade, rows: pick.rows, points: topic.points || (topic.kind === 'work' ? 2 : 1), problems,
        ...(F.examples ? { example: exampleFor(o.id, grade, options, seed, F, problems) } : {}),
      };
    });
  }

  return { TOPICS, DEFAULTS, PRESETS, AREAS, topicsFor, offer, supportsD5, normalize, formatPicks, parsePicks, mark, markScale, sheet };
});
