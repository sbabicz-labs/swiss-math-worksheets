# Swiss Math Worksheets

Printable math practice sheets for Swiss primary school, grades 1 to 6, with an answer key for parents.

One page in the browser: pick a grade, tick the topics, print or save as PDF.

![The worksheet maker with a grade 3 sheet](screenshot.png)

## What you get

- **Grades 1 to 6**, 30 topics, from number bonds to 10 up to fractions, percentages and proportions.
- **An answer key** on its own pages, so it can stay with the parent.
- **Four languages**: Deutsch, français, italiano, English. Grades are named the way each region names them: 1.–6. Klasse, 3H–8H, 1ª elementare–1ª media.
- **Swiss conventions**: 1'000 separators, `·` and `:` where school uses them, Franken and Rappen in 5-Rappen steps, squared paper under written multiplication and division.
- **A week in one PDF**: up to ten different sheets at once, answer keys at the end.
- **Repeatable**: every sheet has a number. The same number always gives the same sheet, and the link in the address bar leads back to it.
- **Private**: no sign-up, no tracking, no network requests. It works offline.

## Use

Open **<https://sbabicz.github.io/swiss-math-worksheets/>**. There is nothing to install. To get a PDF, press the print button and choose "Save as PDF" in the print dialog.

It also works without a connection: download the repository and open `index.html` in a browser.

## Topics

| Grade | Numbers | Topics |
| --- | --- | --- |
| 1 | up to 20 | addition, subtraction, number bonds, missing number, comparing, sequences, doubles and halves, clock (full and half hours) |
| 2 | up to 100 | the above, plus times tables, division, unit conversion, money, clock (quarter hours) |
| 3 | up to 1000 | times tables, division with remainder, multiples of ten, column addition and subtraction, rounding, units, money, clock (5 minutes) |
| 4 | up to 1 million | long multiplication and division, order of operations, rounding, column arithmetic, units, money |
| 5 | decimals, fractions | decimals (add, subtract, ×/÷ 10, 100, 1000), fractions (simplify, compare, add, of a quantity), proportions, long multiplication and division |
| 6 | decimals, fractions, percent | fractions with unlike denominators, fractions ↔ decimals ↔ percent, percentages, decimal multiplication and division, proportions, order of operations |

The grade mapping follows the progression of Lehrplan 21 (cycle 1 for grades 1–2, cycle 2 for grades 3–6) and common Swiss textbooks. The Plan d'études romand and the Piano di studio differ in places, and so do classes: tick what your child is working on. This is practice material, not an official teaching resource.

## How it is built

| File | What it is |
| --- | --- |
| `index.html` | the page, its print stylesheet and the four languages |
| `generators.js` | the problem generators: pure functions on a seeded random number generator |
| `test.js` | self-check |

No build step and no dependencies. The PDF comes from the browser's own print dialog.

```sh
node test.js   # generates 61,200 problems and re-derives the answers independently
```

## Contributing

Not accepted. You are welcome to fork it under the license.

## License

MIT
