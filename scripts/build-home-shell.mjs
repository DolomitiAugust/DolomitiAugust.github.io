import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// The personal site keeps the gate separate. The public template uses the
// same source page without a gate and retains ordinary document loading.
export async function buildHomeShell(root, html, dictionary, pageAssets) {
  const home = /<!-- homepage -->([\s\S]+?)<!-- end homepage -->/;
  const match = home.exec(html);
  if (!match) throw new Error('Missing homepage boundaries in src/index.html.');
  const styles = [], scripts = [];
  const filenames = new Set(pageAssets.map(([, file]) => file));
  let counter = '';
  let shell = html.replace(home, '');
  shell = shell.replace(/<link rel="preload" href="\.\/assets\/fonts\/[^"]+" as="font"[^>]*>\s*/g, '');
  shell = shell.replace(/<link rel="stylesheet" href="(\.\/([\w.-]+\.css)\?v=[^"]+)">\s*/g, (link, url, file) => {
    if (!filenames.has(file)) return link;
    styles.push(url);
    return '';
  });
  shell = shell.replace(/<script src="(\.\/([\w.-]+\.js)(?:\?v=[^"]+)?)" defer><\/script>\s*/g, (tag, url, file) => {
    if (file === 'busuanzi.pure.mini.js') counter = url;
    else if (filenames.has(file)) scripts.push(url);
    else return tag;
    return '';
  });
  if (styles.length + scripts.length !== filenames.size) throw new Error('Homepage asset declarations are incomplete.');
  // Both gate styles are small and self-contained. A cold visit can paint the
  // input without a round trip for either stylesheet.
  const gateStyles = shell.matchAll(/<link rel="stylesheet" href="\.\/assets\/gate\/[a-f0-9]+\/(gate-(?:mascots|dialogue)\.css)">/g);
  for (const [link, filename] of gateStyles) {
    const css = await readFile(resolve(root, 'src', filename), 'utf8');
    shell = shell.replace(link, () => `<style>\n${css}\n</style>`);
  }
  const content = JSON.stringify({ html: match[1].trim(), dictionary, styles, scripts, counter });
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const filename = 'home-' + hash + '.json';
  const url = './assets/home/' + filename;
  await mkdir(resolve(root, 'dist/assets/home'), { recursive: true });
  await writeFile(resolve(root, 'dist', url), content);
  await writeFile(resolve(root, 'dist/assets/home/current.json'), JSON.stringify(filename));
  const loader = await readFile(resolve(root, 'src/home-entry.js'), 'utf8');
  return shell.replace('</head>', () => `<script data-home-payload="${url}">\n${loader}\n</script>\n</head>`);
}
