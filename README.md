# Swiss Math Worksheets

**[Make a worksheet](https://sbabicz.github.io/swiss-math-worksheets/)** · [Deutsch](https://sbabicz.github.io/swiss-math-worksheets/#l=de) · [Français](https://sbabicz.github.io/swiss-math-worksheets/#l=fr) · [Italiano](https://sbabicz.github.io/swiss-math-worksheets/#l=it) · [English](https://sbabicz.github.io/swiss-math-worksheets/#l=en)

Free printable maths practice for Swiss primary school, grades 1 to 6. Each worksheet comes with a separate answer key for parents. No account or installation needed.

## Your first worksheet

1. **Choose your child’s grade.** A worksheet is ready straight away. You can print it as it is.
2. **Make it your own.** Select **Edit topics** to add or remove topics, then **Apply**. Open a topic to change the difficulty, the number of problems or the times tables.
3. **Choose Print / PDF.** Pick your printer or **Save as PDF** in the print window. The answer key comes at the end. Turn off **Include answer key** to print just the exercises.

On a phone, tap **Preview** to see the sheet and **Edit worksheet** to return to your choices. **Shuffle** gives you new problems without changing those choices.

[![Grade 3 worksheet with a topic list, preview, answer key and print button](screenshot.png)](https://sbabicz.github.io/swiss-math-worksheets/#l=en&g=3&t=times,divide,coladd,colsub&n=6&s=12345)

## Try a ready-made worksheet

- [Grade 1 — Addition and subtraction up to 20](https://sbabicz.github.io/swiss-math-worksheets/#l=en&g=1&t=add,sub&n=6)
- [Grade 3 — Just the 6, 7 and 8 times tables](https://sbabicz.github.io/swiss-math-worksheets/#l=en&g=3&t=times.r6-7-8&n=12)
- [Grade 6 — A short test on fractions and percentages](https://sbabicz.github.io/swiss-math-worksheets/#l=en&g=6&t=fracadd,percent&n=4&m=t)

You can change the language at the top of the page. The grade names follow local usage, from **1.–6. Klasse** to **3H–8H** and **1ª elementare–1ª media**.

## Missing a topic or spotted a mistake?

[Request an exercise](https://github.com/sbabicz/swiss-math-worksheets/issues/new?template=content.yml) or [report a problem](https://github.com/sbabicz/swiss-math-worksheets/issues/new?template=problem.yml) on GitHub. The [contributing guide](CONTRIBUTING.md) shows what to include. Requests are public, so please leave out personal details about children.

## Common questions

<details>
<summary>How do I make a test or a week of practice?</summary>

Under **Worksheet settings**, choose **Practice** or **Test**. A test shows the points for each section and leaves a space for the mark. Its answer key includes a marking scale.

Set **Number of sheets** to 5 for one different sheet per school day. You can make up to 10 at once. All the worksheets print first, followed by the answer keys. Match them by the sheet number near the top.

A long worksheet can use several pages. Reduce **Problems per topic** or choose fewer topics for a shorter session.

</details>

<details>
<summary>What can my child practise?</summary>

Choose from 41 topics. Under **Edit topics**, you can also find earlier topics for revision. Each topic shows a sample problem.

| Grade | Examples |
| --- | --- |
| 1 | Numbers to 20, addition, subtraction, making 10, doubles, half hours |
| 2 | Numbers to 100, times tables, division, money, quarter hours |
| 3 | Numbers to 1’000, remainders, column addition and subtraction, rounding, telling time |
| 4 | Numbers to a million, long multiplication and division, order of operations, perimeter and area |
| 5 | Decimals, fractions, factors, proportions, averages and time intervals |
| 6 | Fractions with different denominators, percentages, decimal multiplication and division, volume |

The suggested topics broadly follow Lehrplan 21. Classes and regions cover material in different orders. Pick what your child is learning now. This is independent practice material.

</details>

<details>
<summary>How do I check the answers and marks?</summary>

Open **Answer key** in the preview or look at the pages after the worksheets. The results table lets you note which topics to practise again.

For tests, the mark is the points earned divided by the maximum, multiplied by 5, plus 1. The result rounds to the nearest half mark. For example, 12 points out of 20 gives a 4. Your child’s school may use a different scale.

</details>

<details>
<summary>Can I save, share or use a worksheet offline?</summary>

Bookmark the page or copy the full address to share the same settings and problems. If you need an exact copy after an update, save a PDF.

To work offline, [download the ZIP file](https://github.com/sbabicz/swiss-math-worksheets/archive/refs/heads/main.zip), unzip it and open `index.html` in your browser. Keep the files together. The app makes the problems in your browser without tracking or sending your choices to a server.

</details>

<details>
<summary>Technical notes and previous versions</summary>

The app runs directly in a browser with no build step. `index.html` contains the editor, translations and print layout. `assets/` holds the styles, illustration and font. `generators.js` creates problems and handles worksheet links and marks. Run `node test.js` to check the maths. An optional interface check runs with `python3 test-ui.py` if Google Chrome and Playwright for Python are installed.

### Versions

The releases below are immutable. Their tags and files are fixed, while the release notes can still be edited. Use the matching version to reproduce an older worksheet.

| Version | Date | Commit |
| --- | --- | --- |
| v1.1.0 | 2026-12-23 | `8aa162ce316fb1844c51f3aa43e29ce308c39f08` |
| v1.0.0 | 2026-12-23 | `03237e0bc35398e111c7c3cf98acf559e12a44fe` |

A version is added to this table in the commit after its release, because a commit cannot contain its own hash.

### Get exactly one version

The [hosted page](https://sbabicz.github.io/swiss-math-worksheets/) can change after an update. To keep a specific version, [download the v1.1.0 ZIP](https://github.com/sbabicz/swiss-math-worksheets/archive/8aa162ce316fb1844c51f3aa43e29ce308c39f08.zip), unzip it and open `index.html`. If you use Git, you can also check out the commit directly.

```sh
git clone https://github.com/sbabicz/swiss-math-worksheets
cd swiss-math-worksheets
git checkout --detach 8aa162ce316fb1844c51f3aa43e29ce308c39f08   # v1.1.0
open index.html                                                     # macOS. Linux: xdg-open index.html. Windows: start index.html
```

### Check a version

```sh
git ls-remote https://github.com/sbabicz/swiss-math-worksheets v1.1.0   # prints the commit the tag names: compare it with the table
gh release verify v1.1.0 -R sbabicz/swiss-math-worksheets   # checks GitHub's signed record of that release
git rev-parse HEAD   # inside a clone: the commit you are on
```

</details>

## License

[MIT](LICENSE). The bundled [DM Sans](https://fontsource.org/fonts/dm-sans) typeface uses the [SIL Open Font License](assets/OFL.txt).
