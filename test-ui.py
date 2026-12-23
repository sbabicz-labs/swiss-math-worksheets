"""Optional browser check. Run python3 test-ui.py with Playwright and Chrome installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright, playwright.chromium.launch(channel="chrome") as browser:
    page = browser.new_page(locale="en-CH")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri() + "#l=en&g=3&s=12345")
    page.evaluate("document.fonts.ready")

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

    # The print area is A4 minus the margins declared in @page, at 96 CSS pixels per inch.
    page.emulate_media(media="print")
    page.set_viewport_size({"width": 680, "height": 1024})
    for language in ("en", "de", "fr", "it"):
        for grade in range(1, 7):
            page.goto(original.split("#")[0] + f"#l={language}&g={grade}&s=12345")
            page.wait_for_function("location.hash.includes('&k=1&')")
            heights = page.locator(".sheet:visible").evaluate_all("sheets => sheets.map(s => s.offsetHeight)")
            assert len(heights) == 2 and max(heights) <= 1024, (language, grade, heights)
    assert not errors, errors
    print("ok: topic selection, saved worksheet, phone preview and A4 defaults")
