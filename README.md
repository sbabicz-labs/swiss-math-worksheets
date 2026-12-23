# Swiss Math Worksheets

Printable math practice sheets and tests for Swiss primary school, grades 1 to 6, with an answer key for parents.

One page in the browser: pick the grade, decide what your child should practice, print or save as PDF.

![The worksheet maker with a grade 3 sheet](screenshot.png)

## What you get

- **Grades 1 to 6**, 41 topics, from number bonds to 10 up to fractions, percentages, proportions, and the perimeter, area and volume of rectangles and cuboids.
- **You decide what is practiced.** Topics are grouped by area, each with a sample task. For every topic you can choose easier or harder, the number of problems, and for times tables the rows.
- **Revision.** Every grade also offers the topics of the years before.
- **Practice sheet or test.** A test prints what each task is worth and has a box for the mark.
- **An answer key** on its own pages, so it can stay with the parent. It ends with a line per topic to note how it went and what to practice again. For a test it also has the scale from points to the Swiss marks 6 to 1.
- **Four languages**: Deutsch, français, italiano, English. Grades are named the way each region names them: 1.–6. Klasse, 3H–8H, 1ª elementare–1ª media.
- **Swiss conventions**: 1'000 separators, `·` and `:` where school uses them, Franken and Rappen in 5-Rappen steps, squared paper under written multiplication and division.
- **A week in one PDF**: up to ten different sheets at once, answer keys at the end.
- **Repeatable**: every sheet has a number. The same number always gives the same sheet, and the link in the address bar leads back to it.
- **Private**: no sign-up, no tracking, no network requests. It works offline.

## Use

Open **<https://sbabicz.github.io/swiss-math-worksheets/>**. There is nothing to install.

1. **Pick the grade.** The line under the buttons says what that school year is about.
2. **Tick what to practice.** "Recommended" ticks a sensible start for the grade. "Revision from earlier grades" at the end of the list holds what the years before covered.
3. **Narrow a ticked topic down**, if you want to:
   - *easier* or *harder*: the same topic with the numbers of the grade below or above,
   - *problems*: how many of this topic, when it should differ from the rest of the sheet,
   - *tables*: which times tables, for example only 6, 7 and 8.
4. **Choose practice sheet or test**, the number of problems per topic, and how many different sheets you want.
5. **Print.** For a PDF, choose "Save as PDF" in the print dialog.

The link in the address bar holds the whole selection and the sheet number. Bookmark it or send it, and it opens the same sheet again.

Marks on a test follow the linear scale that is common in Switzerland: mark = points ÷ maximum × 5 + 1, rounded to half marks, so 60 percent is a 4. Schools may use their own scale, and many give no marks in the first years.

It also works without a connection: download the repository and open `index.html` in a browser.

## Topics

| Grade | Numbers | Topics |
| --- | --- | --- |
| 1 | up to 20 | addition, subtraction, number bonds, missing number, sums of three numbers, comparing, sequences, the number before and after, doubles and halves, clock (full and half hours) |
| 2 | up to 100 | the above, plus place value (tens and ones), times tables, division, unit conversion, money, clock (quarter hours) |
| 3 | up to 1000 | times tables, division with remainder, multiples of ten, times and divided by 10 and 100, column addition and subtraction, place value, rounding, units, money, clock (5 minutes), time spans in minutes |
| 4 | up to 1 million | long multiplication and division, order of operations, times and divided by 10, 100, 1000, place value, rounding, column arithmetic, units, money, time spans in hours and minutes, perimeter and area of rectangles |
| 5 | decimals, fractions | decimals (add, subtract, ×/÷ 10, 100, 1000), fractions (simplify, compare, add, of a quantity, mixed numbers), all divisors of a number, proportions, mean, time spans to the minute, perimeter and area of rectangles, long multiplication and division |
| 6 | decimals, fractions, percent | fractions with unlike denominators, fractions ↔ decimals ↔ percent, percentages (a percentage of a number, and what percentage one number is of another), decimal multiplication and division, proportions, divisors, mean, order of operations, rectangles with decimal sides, volume of a cuboid |

The grade mapping follows the progression of Lehrplan 21 (cycle 1 for grades 1–2, cycle 2 for grades 3–6) and common Swiss textbooks. The Plan d'études romand and the Piano di studio differ in places, and so do classes: tick what your child is working on. This is practice material, not an official teaching resource.

## How it is built

| File | What it is |
| --- | --- |
| `index.html` | the page, its print stylesheet and the four languages |
| `generators.js` | the problem generators, the selection a link carries, and the mark scale: pure functions on a seeded random number generator |
| `test.js` | self-check |

No build step and no dependencies. The PDF comes from the browser's own print dialog.

```sh
node test.js   # generates 162,000 problems at every level and re-derives the answers independently
```

## Versions

Every version is a release whose tag names one commit. In this repository a tag cannot be moved or deleted, and the files of a release cannot be replaced, by anyone, the owner included. Only the text of the release notes can still be edited. So the commit hash is the version: ask for that hash and you get exactly these files, or an error.

| Version | Date | Commit |
| --- | --- | --- |
| v1.1.0 | 2026-12-23 | `8aa162ce316fb1844c51f3aa43e29ce308c39f08` |
| v1.0.0 | 2026-12-23 | `03237e0bc35398e111c7c3cf98acf559e12a44fe` |

A version is added to this table in the commit after its release, because a commit cannot contain its own hash.

### Get exactly one version

The [hosted page](https://sbabicz.github.io/swiss-math-worksheets/) always shows the newest version. A sheet number gives the same sheet only within one version, so keep one version if you want to reprint old sheets later:

```sh
git clone https://github.com/sbabicz/swiss-math-worksheets
cd swiss-math-worksheets
git checkout --detach 8aa162ce316fb1844c51f3aa43e29ce308c39f08   # v1.1.0
open index.html                                                     # macOS. Linux: xdg-open index.html. Windows: start index.html
```

Without git, download that commit as a zip and open `index.html` from it:

```
https://github.com/sbabicz/swiss-math-worksheets/archive/8aa162ce316fb1844c51f3aa43e29ce308c39f08.zip
```

### Check a version

```sh
git ls-remote https://github.com/sbabicz/swiss-math-worksheets v1.1.0   # prints the commit the tag names: compare it with the table
gh release verify v1.1.0 -R sbabicz/swiss-math-worksheets   # checks GitHub's signed record of that release
git rev-parse HEAD   # inside a clone: the commit you are on
```

## Contributing

Not accepted. You are welcome to fork it under the license.

## License

MIT
