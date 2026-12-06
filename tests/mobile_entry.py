"""Exercise the mobile entry and anonymous template on an isolated local build.

Run `python tests/mobile_entry.py` with Python Playwright, Chromium and Node.
"""
import functools
import hashlib
import os
import secrets
import shutil
import subprocess
import tempfile
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOME_ELEMENTS = '#main, header.site-header, footer.site-footer'
HOME_ASSETS = {
    'app.js', 'style.css', 'controls.css', 'editorial.css', 'triptych.css',
    'triptych.js', 'lick-study.css', 'lick-study.js', 'busuanzi.pure.mini.js',
}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


@contextmanager
def local_build():
    # Copy the inputs, never the owner's key or local build configuration.
    scratch = ROOT / '本地资料' / '临时任务'
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch, prefix='mobile-entry-test-') as temp:
        project = Path(temp)
        for directory in ('src', 'scripts', 'template', 'dist/assets'):
            shutil.copytree(ROOT / directory, project / directory)
        for name in ('content.json', 'package.json', 'LICENSE', 'ASSET-LICENSES.md', '.gitattributes'):
            shutil.copyfile(ROOT / name, project / name)
        key = secrets.token_hex(24)
        env = os.environ.copy()
        env.pop('TEMPLATE_BUILD', None)
        env['GATE_HASH'] = hashlib.sha256(key.encode()).hexdigest()
        subprocess.run(['node', 'scripts/build.mjs'], cwd=project, env=env, check=True)
        handler = functools.partial(QuietHandler, directory=str(project / 'dist'))
        with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                yield f'http://127.0.0.1:{server.server_port}/', key
            finally:
                server.shutdown()
                thread.join()


@contextmanager
def local_page(browser, url, **options):
    context = browser.new_context(service_workers='block', **options)
    origin = urlsplit(url).netloc

    def local_requests(route):
        request = urlsplit(route.request.url)
        if request.scheme == 'http' and request.netloc == origin:
            route.continue_()
        else:
            route.abort()

    context.route('**/*', local_requests)
    try:
        yield context.new_page()
    finally:
        context.close()


def home_request(url):
    path = urlsplit(url).path
    name = path.rsplit('/', 1)[-1]
    if name in HOME_ASSETS or (name.startswith('home-') and name.endswith('.json')):
        return True
    if any(part in path for part in ('/assets/photos/', '/assets/research/', '/assets/skills/')):
        return True
    return name.endswith(('.woff', '.woff2')) and '/gate/' not in path


def assert_closed(page):
    expect(page.locator('#gate')).to_be_visible()
    expect(page.locator(HOME_ELEMENTS)).to_have_count(0)
    assert page.locator('#gate').evaluate("""gate => {
        const v = visualViewport;
        return [2, v.width - 2].every(x => [2, v.height - 2].every(y =>
            gate.contains(document.elementFromPoint(x + v.offsetLeft, y + v.offsetTop))));
    }"""), 'The gate does not cover the visible viewport'


def set_visual_view(page, height, top):
    # Mobile browsers can shrink/pan only the visual viewport while the layout
    # viewport and the actual document size stay the same.
    page.evaluate("""async ([height, top]) => {
        const vv = window.visualViewport;
        const resized = vv.height !== height;
        const scrolled = vv.offsetTop !== top;
        Object.defineProperty(vv, 'height', {configurable: true, value: height});
        Object.defineProperty(vv, 'offsetTop', {configurable: true, value: top});
        if (resized) vv.dispatchEvent(new Event('resize'));
        if (scrolled) vv.dispatchEvent(new Event('scroll'));
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    }""", [height, top])


def assert_controls_reachable(page):
    for selector in ('#gate-input', '#gate-visibility', '#gate-form button[type=submit]'):
        element = page.locator(selector)
        element.evaluate("el => el.scrollIntoView({block: 'nearest', behavior: 'instant'})")
        geometry = element.evaluate("""el => {
            const r = el.getBoundingClientRect(), v = window.visualViewport;
            const x = r.x + r.width / 2, y = r.y + r.height / 2;
            return {
                visible: r.top >= v.offsetTop - 1 && r.bottom <= v.offsetTop + v.height + 1
                    && r.left >= 0 && r.right <= v.width + 1,
                receivesTap: el.contains(document.elementFromPoint(x, y))
            };
        }""")
        assert all(geometry.values()), (selector, geometry)


def check_mobile(browser, url, key):
    options = dict(viewport={'width': 390, 'height': 844}, is_mobile=True,
                   has_touch=True, device_scale_factor=2, reduced_motion='reduce')
    with local_page(browser, url, **options) as page:
        requested = []
        page.on('request', lambda request: requested.append(request.url))
        page.add_init_script("""(() => {
            const selector = '#main, header.site-header, footer.site-footer';
            window.homeAppearedWhileLocked = false;
            window.coldObserver = new MutationObserver(records => {
                for (const {addedNodes} of records) {
                    for (const el of addedNodes) {
                        if (el.nodeType === 1 && (el.matches(selector) || el.querySelector(selector))) {
                            window.homeAppearedWhileLocked = true;
                        }
                    }
                }
            });
            window.coldObserver.observe(document, {childList: true, subtree: true});
        })()""")
        page.goto(url, wait_until='networkidle')
        assert_closed(page)
        field = page.locator('#gate-input')
        expect(field).not_to_be_focused()
        original_height = page.evaluate('window.visualViewport.height')
        field.tap()
        expect(field).to_be_focused()
        for height, top in [(365, 0), (365, 55), (240, 75), (175, 75), (original_height, 0)]:
            set_visual_view(page, height, top)
            assert_controls_reachable(page)
            assert_closed(page)
            expect(field).to_be_focused()
        invalid = [urlsplit(item).path for item in requested if home_request(item)]
        assert not invalid, ('Homepage resources fetched while locked', invalid)
        assert not page.evaluate('window.homeAppearedWhileLocked'), 'Home markup appeared during boot'
        page.evaluate('window.coldObserver.disconnect()')

        # Fail the first payload request at the transport layer on this fixture.
        attempts = []

        def payload(route):
            attempts.append(route.request.url)
            if len(attempts) == 1:
                route.abort('failed')
            else:
                route.fallback()

        page.route('**/home-*.json*', payload)
        field.fill(key)
        page.locator('#gate-form button[type=submit]').tap()
        retry = page.locator('#gate-retry')
        expect(retry).to_be_visible(timeout=12000)
        assert_closed(page)
        assert len(attempts) == 1
        retry.tap()
        expect(page.locator('#gate')).to_have_count(0, timeout=12000)
        expect(page.locator('#main')).to_be_visible()
        menu = page.locator('.menu-toggle')
        menu.tap()
        expect(menu).to_have_attribute('aria-expanded', 'true')
        menu.tap()
        expect(menu).to_have_attribute('aria-expanded', 'false')
        assert len(attempts) == 2


def check_deploy_during_entry(browser, url, key):
    # A tab may still hold yesterday's gate after Pages replaces the deployment.
    obsolete = './assets/home/home-000000000000.json'
    with local_page(browser, url, reduced_motion='reduce') as page:
        def old_gate(route):
            response = route.fetch()
            html = response.text()
            attr = 'data-home-payload="'
            start = html.index(attr) + len(attr)
            end = html.index('"', start)
            route.fulfill(response=response, body=html[:start] + obsolete + html[end:])

        requests = []
        page.on('request', lambda r: requests.append(urlsplit(r.url).path))
        page.route(url, old_gate)
        page.goto(url, wait_until='networkidle')
        assert_closed(page)
        assert not any('/assets/home/' in p for p in requests)
        page.locator('#gate-input').fill(key)
        page.locator('#gate-form button[type=submit]').click()
        expect(page.locator('#main')).to_be_visible(timeout=12000)
        expect(page.locator('#gate')).to_have_count(0)
        payloads = [p for p in requests if '/assets/home/home-' in p]
        assert len(payloads) == 2 and payloads[0].endswith(obsolete[1:]), payloads


def run():
    with local_build() as (url, key), sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            check_mobile(browser, url, key)
            check_deploy_during_entry(browser, url, key)
            with local_page(browser, url, viewport={'width': 1440, 'height': 900}) as page:
                page.goto(url)
                assert_closed(page)
                expect(page.locator('#gate-input')).to_be_focused()
            with local_page(browser, url, viewport={'width': 390, 'height': 844},
                            is_mobile=True, has_touch=True) as page:
                page.goto(url + 'template-preview/')
                expect(page.locator('#gate')).to_have_count(0)
                expect(page.locator('#main')).to_be_visible()
                page.locator('.menu-toggle').tap()
                expect(page.locator('.menu-toggle')).to_have_attribute('aria-expanded', 'true')
        finally:
            browser.close()
    print('Mobile entry, retry, desktop focus and anonymous template checks passed.')


if __name__ == '__main__':
    run()
