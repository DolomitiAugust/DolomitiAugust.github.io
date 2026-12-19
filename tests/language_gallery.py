"""Check translation identity, album state and fallback links on local builds."""
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from mobile_entry import local_build, local_page


ROOT = Path(__file__).resolve().parents[1]


def select_language(page, code):
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    toggle = page.locator('.lang-toggle')
    toggle.click()
    page.locator(f'.lang-option[data-code="{code}"]').click()
    expect(toggle).to_be_focused()
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    expect(page.locator('.lang-option[aria-selected=true]')).to_have_attribute('data-code', code)


def check_languages(page, source):
    translations = json.loads((source / 'src/i18n.json').read_text('utf8'))['translations']
    data = json.loads((source / 'content.json').read_text('utf8'))
    order = [item['image'] for item in data['gallery']]
    cards = page.locator('#gallery .photo-card')
    center = page.locator('.trip-frame[data-slot="0"] button')
    center.press('End')
    page.evaluate("window.originalCards = Array.from(document.querySelectorAll('#gallery .photo-card'))")
    for code, translation in translations.items():
        select_language(page, code)
        items = translation['content']['gallery']
        if source != ROOT and code == 'en':
            items = data['gallery']  # The exported template takes English from content.json.
        expected = {item['image']: item for item in items}
        actual = cards.evaluate_all("""cards => cards.map((card, i) => {
            const link = card.querySelector('a'), img = link.querySelector('img');
            return [card === window.originalCards[i], card.dataset.photo, link.dataset.title,
                    link.dataset.caption, link.getAttribute('aria-label'), img.alt, img.style.objectPosition,
                    card.querySelector('.photo-title').textContent, card.querySelector('.photo-caption').textContent];
        })""")
        assert len(actual) == len(order)
        for name, row in zip(order, actual):
            item = expected[name]
            title, caption = item['title'], item['caption']
            assert row == [True, name, title, caption, title, item['alt'], item['position'], title, caption], (code, name)
        expect(page.locator('.trip-title .trip-current-copy')).to_have_text(expected[order[-1]]['title'])
        expect(page.locator('.trip-stage')).to_have_count(1)
    center.press('Enter')
    expect(page.locator('#lightbox-title')).to_have_text(expected[order[-1]]['title'])
    page.locator('#lightbox-next').press('Enter')
    expect(page.locator('#lightbox-title')).to_have_text(expected[order[0]]['title'])
    page.keyboard.press('Escape')
    expect(center).to_be_focused()


def main():
    with local_build() as (url, key), sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        with local_page(browser, url, reduced_motion='reduce') as page:
            page.goto(url + '?lang=zh')
            page.locator('#gate-input').fill(key)
            page.locator('#gate-form button[type=submit]').click()
            expect(page.locator('#gate')).to_have_count(0)
            page.evaluate("""() => {
                window.firstStage = document.querySelector('.trip-stage');
                window.firstStudy = document.querySelector('.pair-study');
            }""")
            select_language(page, 'zh')
            assert page.evaluate("""window.firstStage === document.querySelector('.trip-stage')
                && window.firstStudy === document.querySelector('.pair-study')"""), 'Rebuilt unchanged page'
            check_languages(page, ROOT)
        with local_page(browser, url, reduced_motion='reduce') as page:
            page.goto(url + 'template-preview/')
            check_languages(page, ROOT / 'template')
        with local_page(browser, url, reduced_motion='reduce') as page:
            page.route('**/triptych.js*', lambda route: route.fulfill(content_type='text/javascript', body=''))
            page.goto(url + 'template-preview/')
            select_language(page, 'zh')
            select_language(page, 'en')
            link = page.locator('#gallery a').first
            link.press('Enter')
            expect(page.locator('#lightbox-title')).to_have_text(link.get_attribute('data-title'))
            page.keyboard.press('Escape')
            expect(link).to_be_focused()
        browser.close()
    print('Language, gallery identity, lightbox and fallback checks passed.')


if __name__ == '__main__':
    main()
