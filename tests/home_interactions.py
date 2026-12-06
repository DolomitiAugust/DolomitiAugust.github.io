"""Check offscreen study images and keyboard photo navigation with an isolated local key."""
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from mobile_entry import local_build, local_page


def main():
    with local_build() as (url, key), sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        with local_page(browser, url, viewport={"width": 390, "height": 844},
                        is_mobile=True, has_touch=True, reduced_motion="reduce") as page:
            study_images = []

            def record_study_image(request):
                if request.resource_type == "image" and "/lick-study/" in urlsplit(request.url).path:
                    study_images.append(request.url)

            page.on("request", record_study_image)
            page.goto(url)
            page.locator("#gate-input").fill(key)
            page.locator("#gate-form button[type=submit]").click()
            expect(page.locator("#gate")).to_have_count(0)
            study = page.locator(".pair-study")
            assert study.bounding_box()["y"] > page.viewport_size["height"] + 400, (
                "This test needs the study below its preload margin")
            assert not study_images, "Offscreen study artwork downloaded on entry"

            study.locator(".pair-controls").scroll_into_view_if_needed()
            page.wait_for_function("""() => [...document.querySelectorAll('.pair-study img')]
                .every(img => img.complete && img.naturalWidth > 0)""")
            assert study_images

            center = page.locator('.trip-frame[data-slot="0"] button')
            center.scroll_into_view_if_needed()
            center.press("Enter")
            dialog = page.locator("#lightbox")
            title = dialog.locator("#lightbox-title").inner_text()
            dialog.locator("#lightbox-next").press("Enter")
            expect(dialog.locator("#lightbox-title")).not_to_have_text(title)
            announcement = dialog.locator("[aria-live=polite]")
            expect(announcement).to_contain_text(dialog.locator("#lightbox-title").inner_text())
            assert announcement.aria_snapshot(), "The new photo must be present in the accessibility tree"
            page.keyboard.press("Escape")
            expect(center).to_be_focused()
        browser.close()


if __name__ == "__main__":
    main()
