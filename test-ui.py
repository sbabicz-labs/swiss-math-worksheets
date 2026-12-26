"""Optional browser check. Run python3 test-ui.py with Playwright and Chrome installed."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as playwright, playwright.chromium.launch(channel="chrome") as browser:
    page = browser.new_page(locale="en-CH")
    page.set_default_timeout(5000)
    errors, requests = [], []
    page.on("request", lambda request: requests.append(request.url))
    page.on("pageerror", lambda error: errors.append(str(error)))
    base = Path(__file__).with_name("index.html").resolve().as_uri()
    page.goto(base + "#l=en&g=3&s=12345")
    page.evaluate("document.fonts.ready")

    # Difficulty and counts are always one tap away, and inherited counts work with arrow keys.
    times = page.locator("[data-id=times]")
    expect(times.locator("[data-level]:visible")).to_have_count(3)
    expect(times.locator("#count-times")).to_have_value("6")
    page.press("#count-times", "ArrowUp")
    expect(times.locator("#count-times")).to_have_value("7")
    times.locator('[data-level="1"]').click()
    page.fill("#n", "8")
    expect(page.locator("#count-divide")).to_have_value("8")
    expect(page.locator("#count-times")).to_have_value("7")
    times.locator("[data-upto]").select_option("20")
    assert "times.n7.hard.x20" in page.url
    page.click("#tables")
    expect(page.locator("#chartRange")).to_have_value("20")
    assert page.locator(".products td").count() == 200 and page.locator(".products td").last.inner_text() == "200"
    page.select_option("#chartRange", "12")
    assert page.locator(".products td").count() == 120 and page.locator(".products td").last.inner_text() == "120"
    page.keyboard.press("Escape")
    times.locator("[data-reset]").click()
    expect(times.locator("#count-times")).to_have_value("8")
    expect(times.locator("[data-upto]")).to_have_value("10")
    expect(times.locator('[data-level="0"]')).to_have_attribute("aria-pressed", "true")
    page.fill("#n", "6")
    page.wait_for_url("**/*&n=6&c=*")
    original = page.url
    page.click("#edit")
    page.click("#s-clear")
    assert page.is_disabled("#apply")
    page.keyboard.press("Escape")
    assert page.url == original and page.locator(".topic").count() == 4

    page.click("#edit")
    page.click("#s-clear")
    page.fill("#search", "times")
    page.check('[data-topic][value="times"]')
    page.click("#apply")
    page.click(".topic summary")
    page.check('[data-row][value="7"]')
    page.fill("#count-times", "9")
    page.click('[data-m="t"]')
    page.select_option("#langs", "fr")
    saved = page.url
    assert "times.n9.r7" in saved and "m=t" in saved
    problems = page.locator(".sheet:not(.key) .q").all_inner_texts()
    assert len(problems) == 9

    page.reload()
    assert page.locator(".sheet:not(.key) .q").all_inner_texts() == problems
    page.set_viewport_size({"width": 375, "height": 812})
    page.click("#mobile")
    page.click("#answers")
    assert page.is_visible(".key .scale") and page.locator(".key .ans").count() == 9
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#mobile")
    page.uncheck("#k")
    assert not page.is_visible("#answers") and not page.locator(".key").count()

    # A removed topic, including its own settings, comes back in the original position.
    page.check("#k")
    page.locator("[data-id=times] [data-remove]").click()
    assert page.is_disabled("#print") and page.is_visible("#undo")
    page.click("#undo")
    assert page.url == saved and page.locator(".sheet:not(.key) .q").all_inner_texts() == problems
    # Switching languages in the editor should not download a walkthrough.
    assert not any("print-and-check" in url for url in requests)
    # Home keeps the language. Both samples show questions from the actual print job.
    page.click("#home")
    expect(page.locator("html")).to_have_attribute("lang", "fr")
    expect(page.locator("#welcome")).to_be_visible()
    expect(page.locator("#maker")).to_be_hidden()
    # The full walkthrough plays on arrival without opening Help.
    tour = page.locator("#welcome video")
    expect(tour).to_be_visible()
    page.wait_for_function("tour => !tour.paused && tour.currentTime > 0", arg=tour.element_handle())
    assert tour.evaluate("v => v.muted && v.playsInline && v.loop && v.duration > 18")
    page.click("#toggleTour")
    assert tour.evaluate("v => v.paused")
    assert tour.evaluate("v => v.currentSrc.endsWith('print-and-check-fr.mp4')")
    # A paused walkthrough stays on the same example in the new language.
    page.locator("#seekTour").fill("10.5")
    for language, suffix in (("de", "-de"), ("it", "-it"), ("en", "")):
        page.select_option("#langs", language)
        page.wait_for_function("v => v.readyState >= 2 && !v.seeking", arg=tour.element_handle())
        assert tour.evaluate("""(v, file) => v.paused && Math.abs(v.currentTime - 10.5) < 0.1
            && v.lang === document.documentElement.lang && v.duration > 18
            && v.currentSrc.endsWith(file + '.mp4') && v.poster.endsWith(file + '.png')
        """, "print-and-check" + suffix)
    page.click("#toggleTour")
    page.select_option("#langs", "fr")
    page.wait_for_function("""v => !v.paused && v.currentTime > 10.5
        && v.currentSrc.endsWith('print-and-check-fr.mp4')""", arg=tour.element_handle())
    page.click("#replayTour")
    page.wait_for_function("v => !v.paused && v.currentTime < 2", arg=tour.element_handle())
    for topic, count in (("fractions", 29), ("times", 12)):
        page.click(f"[data-demo={topic}]")
        expect(tour).to_be_hidden()
        assert tour.evaluate("v => v.paused")
        expect(page.locator("#printDemo")).to_be_visible()
        expect(page.locator(".sheet:not(.key) .p")).to_have_count(count)
        for sample, side in (("sampleTasks", ":not(.key)"), ("sampleKey", ".key")):
            rows = page.locator(f"#{sample} .q").all_text_contents()
            assert len(rows) == 3 and rows == page.locator(f".sheet{side} .p .q").all_text_contents()[:3]
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#printDemo")
    expect(page.locator("#printMenu")).to_be_visible()
    page.emulate_media(media="print")
    expect(page.locator("#welcome")).to_be_hidden()
    expect(page.locator("#sheets > :visible")).to_have_count(3)
    page.emulate_media(media="screen")
    page.keyboard.press("Escape")
    sample_number = page.locator(".sheet").first.get_attribute("data-number")
    page.click("#editDemo")
    expect(page.locator("#maker")).to_be_visible()
    assert "s=" + sample_number in page.url
    page.go_back()
    expect(page.locator("#sampleTimes")).to_have_attribute("aria-pressed", "true")
    assert "&s=" not in page.get_attribute("#newTest", "href")
    page.click("#newTest")
    expect(page.locator('[data-m="t"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#count-times")).to_have_value("12")
    page.click("#home")
    page.click("#newPractice")
    expect(page.locator('[data-m="p"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator('[data-g="5"]')).to_have_attribute("aria-pressed", "true")

    page.click('[data-g="5"]')
    page.click('[data-set="decimals"]')
    original_test = page.url
    page.locator("[data-remove]").first.click()
    page.locator("[data-remove]").first.click()
    page.click("#undo")
    page.click("#undo")
    assert page.url == original_test and "100 points" in page.inner_text("#summary").lower()
    assert page.locator(".sheet:not(.key)").count() == 4 and page.locator(".key").count() == 2
    assert page.locator(".sheet:not(.key) .p").count() == 81
    expect(page.locator("#examples")).to_be_checked()
    expect(page.locator(".example")).to_have_count(7)
    assert not page.locator(".key .example, .example .blank, .example .index").count()
    assert page.locator(".example").evaluate_all("""items => items.every(item =>
        item.parentElement.querySelector('.p') && item.querySelector('strong') &&
        !item.innerText.includes('{?}'))""")
    numbered = page.locator(".sheet:not(.key) .q, .key .ans").all_text_contents()
    page.uncheck("#examples")
    assert "examples=0" in page.url and "examples=0" in page.get_attribute(".scan a", "href")
    page.reload()
    expect(page.locator("#examples")).not_to_be_checked()
    expect(page.locator(".example")).to_have_count(0)
    assert page.locator(".sheet:not(.key) .q, .key .ans").all_text_contents() == numbered
    page.check("#examples")
    assert page.url == original_test and page.locator(".example").count() == 7
    assert page.locator(".sheet:not(.key) .scan").count() == 0
    assert page.locator(".key .scan").count() == 1
    page.uncheck("#qr")
    assert not page.locator(".scan").count()
    page.check("#qr")
    page.fill("#c", "2")
    assert page.locator(".scan").count() == 2
    page.click("#mobile")
    page.click("#zoom")
    assert page.locator("#canvas").evaluate("el => el.scrollWidth > el.clientWidth")
    page.click("#zoom")
    page.select_option("#current", "3")
    page.click("#next")
    second = page.locator(".sheet.active").get_attribute("data-number")
    page.click("#answers")
    assert page.locator(".sheet.active").get_attribute("data-number") == second
    answers = page.locator(f'.key[data-number="{second}"] .ans').all_text_contents()
    link = page.locator(".scan a").last.get_attribute("href")
    assert link.startswith("https://sbabicz-labs.github.io/swiss-math-worksheets/#") and "check=1" in link
    page.click("#quickCheck")
    assert page.input_value("#checkSheet") == second
    expected = page.input_value("#prompt")
    assert second in expected and "81." in expected and "0,50" in expected and "sans numéro" in expected
    expect(page.locator("#prompt")).to_be_visible()
    page.click("#s-selectText")
    assert page.locator("#prompt").evaluate("p => p.selectionStart === 0 && p.selectionEnd === p.value.length")
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {value:{writeText:async t=>window.copiedText=t}})")
    page.click("#copy")
    assert page.evaluate("window.copiedText") == expected
    page.keyboard.press("Escape")
    page.goto(base + "#" + link.split("#")[1])
    expect(page.locator("#checker")).to_be_visible()
    assert page.input_value("#prompt") == expected and page.locator(".key .ans").all_text_contents() == answers
    assert not page.locator('input[type="file"]').count()
    assert page.locator(".providers a").evaluate_all("links => links.map(a => a.hostname)") == [
        "chatgpt.com", "claude.ai", "gemini.google.com"]
    page.keyboard.press("Escape")
    expect(page.locator(".sheet.active.key")).to_be_visible()
    expect(page.locator("#quickMark")).to_be_visible()
    page.click("#mobile")
    page.click("[data-set=fractions]")
    page.click("#explain")
    expect(page.locator("#lesson")).to_have_value("pieces")
    page.click("#s-extra")
    expect(page.locator("#s-cutNote")).to_be_hidden()
    for kind in ("ruler", "figures", "grid"):
        page.check(f"#extras [value={kind}]")
    expect(page.locator("#s-cutNote")).to_be_visible()
    expect(page.locator("#guideCurrent")).to_have_value("1")
    page.click("#guidePrev")
    expect(page.locator("#guideCurrent")).to_have_value("0")
    page.emulate_media(media="print")
    assert page.locator(".guide-page:visible").count() == 4
    assert all(f"{i} / 4" in line for i, line in enumerate(page.locator(".guide-page .folio").all_text_contents(), 1))
    assert not page.locator(".sheet:visible").count()
    assert page.locator(".lesson-card .method:visible").count() == 3
    assert page.locator(".lesson-card .drawing svg").count() == 3
    page.emulate_media(media="screen")
    page.keyboard.press("Escape")

    # Filtering makes bulk edits local to the results. Unchecked items leave the Selected list.
    page.goto(base + "#l=en&g=5&t=fracbar.n2,fracopen.n3,colmul.n4&n=6&s=12450")
    page.click("#edit")
    page.select_option("#areaFilter", "selected")
    expect(page.locator("#choices .choice:visible")).to_have_count(3)
    page.uncheck("[data-topic][value=fracbar]")
    expect(page.locator("[data-topic][value=fracopen]")).to_be_focused()
    page.select_option("#areaFilter", "frac")
    page.click("#s-clear")
    expect(page.locator("[data-topic]:checked")).to_have_count(1)
    page.fill("#search", "true")
    expect(page.locator("#choices .choice:visible")).to_have_count(1)
    page.click("#s-all")
    page.click("#apply")
    expect(page.locator(".topic")).to_have_count(2)
    expect(page.locator("#count-colmul")).to_have_value("4")
    expect(page.locator("#count-fracproof")).to_have_value("6")

    # Every topic has an illustrated guide. A harder fraction sheet needs unlike denominators.
    assert page.evaluate("""() => Object.keys(TOPICS).every(id => lessonFor(id))
        && Object.values(guideLessons).every(g => teachingSources[g.source] && g.diagrams.length === 3
            && LANGS.every(lang => g[lang].length === 11 && g[lang].every(Boolean)))""")
    page.goto(base + "#l=en&g=5&t=fracadd.n5&n=5&s=12345&qr=0&examples=0")
    page.click('[data-id=fracadd] [data-level="1"]')
    page.click("[data-id=fracadd] [data-lesson]")
    expect(page.locator("#lesson")).to_have_value("unlike")
    assert page.locator("#lesson option").count() == page.evaluate("Object.keys(guideLessons).length + 1")
    expect(page.locator("#exampleAnswer")).to_be_hidden()
    page.click(".reveal")
    expect(page.locator("#exampleAnswer")).to_be_visible()
    page.click(".reveal")
    page.click("#s-extra")
    page.check("#extras [value=strips]")
    page.emulate_media(media="print")
    expect(page.locator("#exampleAnswer")).to_be_visible()
    expect(page.locator(".guide-page:visible")).to_have_count(2)
    page.emulate_media(media="screen")
    with page.expect_popup() as opened:
        page.click("#guidePractice")
    practice = opened.value
    expect(practice.locator("#count-fracadd")).to_have_value("3")
    expect(practice.locator('[data-level="1"]')).to_have_attribute("aria-pressed", "true")
    assert not practice.locator(".scan, .example").count()
    practice.close()
    page.keyboard.press("Escape")
    page.click("#byHand")
    step = page.locator('[data-row-index="0"] .calculation')
    expect(step).to_be_hidden()
    page.click('[data-row-index="0"] [data-credit="0"]')
    expect(step).to_be_visible()
    page.click('[data-row-index="0"] [data-credit="1"]')
    expect(step).to_be_hidden()
    page.keyboard.press("Escape")

    # A single answer page pairs with questions on both exercise pages.
    page.click("[data-set=reasoning]")
    expect(page.locator(".sheet:not(.key)")).to_have_count(2)
    expect(page.locator(".sheet.key")).to_have_count(1)
    page.click("#mobile")
    page.click("#next")
    page.click("#answers")
    expect(page.locator(".key.active .matched")).to_have_attribute("data-item", "4")
    page.click("#quickMark")
    expect(page.locator("#markTopic")).to_have_value("fracproof")
    page.keyboard.press("Escape")
    page.click("#worksheet")
    expect(page.locator("#current")).to_have_value("1")
    page.click("#mobile")

    # Manual checking is per copy and never goes into the link. Partial credit counts.
    page.goto(base + "#l=en&g=5&t=decopen.n3,fracproof.n3&m=t&c=2&s=99999")
    page.wait_for_url("**/*&c=2&k=1&s=99999")
    original = page.url
    page.click("#mobile")
    page.click("#answers")
    page.click("#quickMark")
    expect(page.locator("#markRows .ans")).to_have_count(3)
    expect(page.locator("#markNote")).to_contain_text("Other solutions")
    page.click('[data-row-index="1"] [data-credit="1"]')
    page.click("#markRest")
    expect(page.locator("#markStatus")).to_contain_text("Points 5")
    assert "Mark" not in page.inner_text("#markStatus")
    page.click("#markRest")
    expect(page.locator("#markStatus")).to_contain_text("Points 1")
    page.click("#markRest")
    page.click("#markContinue")
    page.click("#markRest")
    expect(page.locator("#markStatus")).to_contain_text("11/12 · Mark 5.5")
    with page.expect_popup() as opened:
        page.click("#practiceAgain")
    followup = opened.value
    expect(followup.locator(".topic")).to_have_count(1)
    expect(followup.locator(".example")).to_have_count(1)
    expect(followup.locator("#count-decopen")).to_have_value("3")
    assert "99999" not in followup.url and "s=10000" not in followup.url and "m=p" in followup.url
    followup.close()
    page.select_option("#markSheet", "10000")
    expect(page.locator("#markStatus")).to_contain_text("0/6")
    expect(page.locator("#practiceAgain")).to_be_hidden()
    page.select_option("#markSheet", "99999")
    expect(page.locator("#markStatus")).to_contain_text("11/12")
    assert page.url == original
    page.select_option("#markTopic", "decopen")
    page.click('[data-row-index="1"] [data-credit="1"]')
    expect(page.locator("#markContinue")).to_have_text("Next unchecked")
    page.click("#markContinue")
    expect(page.locator('[data-row-index="1"] [data-credit="0"]')).to_be_focused()
    page.click("#marker .close")
    page.click("#fresh")
    page.click("#quickCheck")
    page.click("#s-noAI")
    expect(page.locator("#markStatus")).to_contain_text("0/6")
    page.click("#marker .close")
    page.click("#mobile")

    # Three exercise pages must never share the third page's reverse with a solution.
    page.goto(base + "#l=en&g=5&t=colmul.n24&n=4&m=t&s=54321")
    expect(page.locator(".duplex")).to_have_count(1)
    expect(page.locator(".sheet:not(.key)")).to_have_count(3)
    expect(page.locator(".example")).to_have_count(1)
    expect(page.locator(".key")).to_have_count(1)
    page.evaluate("window.print = () => dispatchEvent(new Event('beforeprint'))")
    page.click("#print")
    expect(page.locator("#duplexHint")).to_contain_text("4")
    for choice, expected_pages in (("tasks", [0, 0, 0]), ("keys", [1]), ("both", [0, 0, 0, 2, 1])):
        page.click(f"[data-part={choice}]")
        page.emulate_media(media="print")
        assert page.locator("#sheets > :visible").evaluate_all("""ps => ps.map(p =>
            p.matches('.duplex') ? 2 : p.matches('.key') ? 1 : 0)""") == expected_pages
        count = len(expected_pages)
        assert page.locator("#sheets .bundle:visible").all_text_contents() == [f"PDF {i+1} / {count}" for i in range(count)]
        page.emulate_media(media="screen")
        page.evaluate("dispatchEvent(new Event('afterprint'))")
    page.keyboard.press("Escape")
    page.fill("#count-colmul", "16")
    expect(page.locator(".sheet:not(.key)")).to_have_count(2)
    expect(page.locator(".duplex")).to_have_count(0)

    # All seven examples and 29 problems fit on two pages. The scale and QR share the last key page.
    page.goto(base + "#l=de&g=5&m=t&s=25483")
    page.click("[data-set=fractions]")
    page.click('[data-m="t"]')
    expect(page.locator(".sheet:not(.key)")).to_have_count(2)
    expect(page.locator(".sheet:not(.key) .p")).to_have_count(29)
    expect(page.locator(".example")).to_have_count(7)
    expect(page.locator(".key")).to_have_count(2)
    expect(page.locator(".key:last-child .scale")).to_have_count(1)
    expect(page.locator(".key:last-child .scan")).to_have_count(1)
    expect(page.locator("#summary")).to_contain_text("34")

    # A4 includes its margins. Verify the contents fit above the page numbers.
    page.emulate_media(media="print")
    page.set_viewport_size({"width": 794, "height": 1123})
    for language in ("en", "de", "fr", "it"):
        for grade in range(1, 7):
            page.goto(base + f"#l={language}&g={grade}&s=12345")
            expect(page.locator("html")).to_have_attribute("lang", language)
            expect(page.locator(f'.sheet.g{grade}:visible')).to_have_count(2)
            assert page.locator(".example").count() == page.locator(".topic").count()
            assert page.locator(".sheet:visible").evaluate_all("""pages => pages.every(s => {
                const paper = s.querySelector('.paper'), folio = s.querySelector('.folio')
                return paper.lastElementChild.getBoundingClientRect().bottom <= paper.getBoundingClientRect().bottom
                    && paper.getBoundingClientRect().bottom < folio.getBoundingClientRect().top
                    && folio.textContent.includes('12345')
            })"""), (language, grade)

    # Go from the German tour to a specific test, then keep it through edits and QR links.
    page.emulate_media(media="screen")
    def worksheet_content():
        return page.locator("#sheets .p .q").evaluate_all("qs => qs.map(q => q.innerHTML)")

    for width, height in ((1366, 820), (375, 812)):
        page.set_viewport_size({"width": width, "height": height})
        page.goto(base + "#l=de&demo=tour")
        decimals = page.get_by_role("button", name="Dezimalzahlen · 5. Klasse")
        expect(decimals).to_be_in_viewport()
        decimals.press("Enter")
        expect(decimals).to_be_focused()
        expect(decimals).to_have_attribute("aria-pressed", "true")
        assert page.url.endswith("#l=de&demo=decimals")
        for variant in ("decimals", "decimalsD"):
            level = page.locator(f"[data-variant={variant}]")
            level.press("Enter")
            expect(level).to_be_focused()
            expect(level).to_have_attribute("aria-pressed", "true")
            assert page.url.endswith("#l=de&demo=" + variant)
            sample = worksheet_content()
            for language in ("fr", "it", "en", "de"):
                page.select_option("#langs", language)
                expect(level).to_have_attribute("aria-pressed", "true")
                assert page.url.endswith(f"#l={language}&demo={variant}")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                expect(page.locator(".sheet:not(.key) .p")).to_have_count(81)
                expect(page.locator(".key .p")).to_have_count(81)
                expect(page.locator(".sheet:not(.key) .ans, .sheet:not(.key) .scan, .n6")).to_have_count(0)
                expect(page.locator("#samplePoints")).to_contain_text("100")
                page.emulate_media(media="print")
                assert page.locator(".sheet:visible").evaluate_all("""pages => pages.map(p =>
                    Array.from(p.querySelectorAll('.part'), x => x.dataset.section))""")[:4] == [
                    ["decplace", "decforms"], ["decseq", "dec10"], ["decfrac", "decsum"], ["decline"]]
                expect(page.locator(".sheet:not(.key):visible")).to_have_count(4)
                expect(page.locator(".key:visible")).to_have_count(2)
                assert page.locator(".sheet:visible").evaluate_all("""pages => pages.every(p => {
                    const paper = p.querySelector('.paper')
                    return paper.lastElementChild.getBoundingClientRect().bottom <= paper.getBoundingClientRect().bottom
                        && [...p.querySelectorAll('.q, .cell')].every(q => q.scrollWidth <= q.clientWidth + 1)
                })"""), (width, language, variant)
                page.emulate_media(media="screen")
            page.reload()
            expect(level).to_have_attribute("aria-pressed", "true")
            assert worksheet_content() == sample
            page.click("#printDemo")
            expect(page.locator("[data-part=tasks] small")).to_contain_text("4")
            expect(page.locator("[data-part=keys] small")).to_contain_text("2")
            page.keyboard.press("Escape")
            page.click("#editDemo")
            expect(page.locator(f"[data-set={variant}]")).to_have_attribute("aria-pressed", "true")
            expect(page.locator("[data-m=t]")).to_have_attribute("aria-pressed", "true")
            assert worksheet_content() == sample
            page.go_back()
            expect(level).to_have_attribute("aria-pressed", "true")
            assert worksheet_content() == sample
        page.click("#newPractice")
        expect(page.locator("[data-m=p]")).to_have_attribute("aria-pressed", "true")
        assert page.url.count(".d5") == 7
        page.click("[data-set=decimals]")
        expect(page.locator("[data-m=t]")).to_have_attribute("aria-pressed", "true")
        assert ".d5" not in page.url
        page.click("[data-set=decimalsD]")
        expect(page.locator("#summary")).to_have_text("81 Aufgaben · 100 Punkte")
        expect(page.locator(".key .note").first).to_contain_text("0.50")
        page.click("[data-id=decseq] [data-level='0']")
        assert page.url.count(".d5") == 6
        page.click("[data-id=decseq] [data-level='1']")
        expect(page.locator("[data-set=decimalsD]")).to_have_attribute("aria-pressed", "true")
        page.fill("#count-decseq", "6")
        before = worksheet_content()
        if width < 901:
            page.click("#mobile")
        page.click("#fresh")
        shared, shuffled = page.url, worksheet_content()
        assert "decseq.n6.d5" in shared and shuffled != before
        link = page.get_attribute(".scan a", "href")
        page.reload()
        assert worksheet_content() == shuffled
        page.goto(base + "#" + link.split("#")[1])
        expect(page.locator("#checker")).to_be_visible()
        assert worksheet_content() == shuffled and "0.50" in page.input_value("#prompt")
        page.keyboard.press("Escape")
        page.click("#home")
        expect(page.locator("#welcome")).to_be_visible()
        page.goto(shared)
        expect(page.locator("#maker")).to_be_visible()
        assert worksheet_content() == shuffled
        page.click("[data-m=p]")
        page.click("#edit")
        page.click("#s-clear")
        page.check("[data-topic][value=decseq]")
        page.click("#apply")
        assert "decseq.n6.d5" in page.url and "m=p" in page.url
        expect(page.locator(".sheet:not(.key) .p")).to_have_count(6)

    # Use the first supported browser language. A link's explicit choice takes priority.
    page.add_init_script("Object.defineProperty(navigator, 'languages', {value:['pl-PL', 'it-CH', 'fr-CH']})")
    page.emulate_media(reduced_motion="reduce")
    page.goto(base + "?test=locale")
    expect(page.locator("html")).to_have_attribute("lang", "it")
    expect(tour).to_be_visible()
    assert tour.evaluate("v => v.paused && v.poster.endsWith('print-and-check-it.png')")
    page.click("#toggleTour")
    page.wait_for_function("v => v.currentTime > 0", arg=tour.element_handle())
    page.goto(base + "#l=de&g=5&t=constructor,fracopen,%3Cimg%3E&s=12345")
    expect(page.locator("html")).to_have_attribute("lang", "de")
    assert page.locator(".topic").count() == 1
    assert not page.locator("img").count()
    assert tour.evaluate("v => v.paused")
    page.goto(base + "#l=en&g=5&n=30&c=10&t=decplace,decforms,decseq,decsum,decfrac,decline,fracopen,fracstory")
    expect(page.locator("#print")).to_be_disabled()
    assert not page.locator(".sheet").count() and page.is_visible("#summary.warning")
    assert all(url.startswith(("file:", "data:")) for url in requests), requests
    assert not errors, errors
    print("ok: localized homepage walkthrough, Grade 5 decimal levels, samples and print, editor, solved examples, tables, mobile, duplex, guides, manual scores, follow-up practice, QR and prompt, locales, offline requests")
