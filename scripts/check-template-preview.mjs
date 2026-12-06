import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const sections = html => Array.from(html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g), match => match[1]);

export async function checkTemplatePreview(site) {
  const preview = resolve(site, 'template-preview');
  const [homeHtml, previewHtml] = await Promise.all(
    [site, preview].map(dir => readFile(resolve(dir, 'index.html'), 'utf8'))
  );
  const payloadUrl = homeHtml.match(/data-home-payload="(\.\/assets\/home\/home-[a-f0-9]+\.json)"/)?.[1];
  assert.ok(payloadUrl, 'Personal homepage is missing its deferred content.');
  const home = JSON.parse(await readFile(resolve(site, payloadUrl), 'utf8'));
  assert.deepEqual(sections(previewHtml), sections(home.html));
  assert.ok(/<html\b[^>]*\bdata-clay-bookmarks\b/.test(previewHtml), 'Preview is missing the homepage bookmark controls.');
  assert.ok(previewHtml.includes('id="album-display"'), 'Preview is missing the photo album.');
  assert.ok(!/id="gate"|header-mascot\.webp|lick-study\.js/.test(previewHtml), 'Preview includes personal site elements.');

  for (const name of ['style.css', 'controls.css', 'editorial.css', 'triptych.css', 'triptych.js']) {
    const bytes = await readFile(resolve(site, name));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    const url = `./${name}?v=${version}`;
    assert.ok([...home.styles, ...home.scripts].includes(url), `Homepage asset version: ${name}`);
    assert.ok(previewHtml.includes(`"${url}"`), `Preview asset version: ${name}`);
    assert.ok(bytes.equals(await readFile(resolve(preview, name))), `Preview asset differs: ${name}`);
  }
}
