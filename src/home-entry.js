(() => {
  let payloadUrl = document.currentScript.dataset.homePayload;
  const assets = new Map();
  let payload, pending, mounted = false;

  function loadAsset(url, script) {
    if (assets.has(url)) return assets.get(url);
    const element = document.createElement(script ? 'script' : 'link');
    if (script) element.src = url;
    else {
      element.rel = 'stylesheet';
      element.href = url;
    }
    const ready = new Promise((resolve, reject) => {
      element.onload = resolve;
      element.onerror = () => {
        assets.delete(url);
        element.remove();
        reject(new Error('Homepage asset could not load: ' + url));
      };
    });
    assets.set(url, ready);
    document.head.append(element);
    return ready;
  }

  async function prepare() {
    if (!payload) {
      let response = await fetch(payloadUrl);
      // An open tab can outlive its deployment on GitHub Pages.
      if (response.status === 404 || response.status === 410) {
        const current = await fetch('./assets/home/current.json', { cache: 'no-store' });
        if (current.ok) {
          const filename = await current.json();
          if (typeof filename === 'string' && /^home-[0-9a-f]{12}\.json$/.test(filename)) {
            const latest = './assets/home/' + filename;
            if (latest !== payloadUrl) {
              payloadUrl = latest;
              response = await fetch(payloadUrl);
            }
          }
        }
      }
      if (!response.ok) throw new Error('Homepage content could not load.');
      payload = await response.json();
    }
    if (!mounted) {
      // The gate hides the new page without removing it from layout; the
      // responsive controls can measure themselves before the gate fades.
      window.__I18N__ = payload.dictionary;
      document.body.insertAdjacentHTML('beforeend', payload.html);
      mounted = true;
      for (const url of payload.scripts) {
        const hint = document.createElement('link');
        hint.rel = 'preload';
        hint.as = 'script';
        hint.href = url;
        document.head.append(hint);
      }
    }
    await Promise.all(payload.styles.map(url => loadAsset(url, false)));
    // The album defines a function used by the app. The app applies the
    // initial language before the case study binds its controls.
    for (const url of payload.scripts) await loadAsset(url, true);
    if (payload.counter) loadAsset(payload.counter, true).catch(() => {});
  }

  window.prepareHomepage = () => {
    pending ??= prepare().catch(error => {
      // Keep the mounted DOM and successful assets when retrying a download.
      pending = null;
      throw error;
    });
    return pending;
  };
})();
