(() => {
  'use strict';

  const selector = '[data-bun-comparison]';
  const panels = ['reference', 'remove', 'trim'];
  const dictionary = {
    zh: {
      titles: ['原版参照', '抽去中片', '削薄顶底'],
      notes: ['保留三层面包', '抽出整片，再合拢', '保留中片，只削内侧'],
      before: '原样', after: '处理后', guide: '拖动滑尺，观察两个截面如何变化',
      states: ['三组均为原样', '中片正在抽出；上下内面正在削薄', '中片已经抽出，夹层正在合拢', '一组移除了中片，另一组保留中片并削薄了上下内面']
    },
    en: {
      titles: ['Original', 'Remove the middle', 'Trim the outer buns'],
      notes: ['All three bun pieces', 'Pull out the slice, then close', 'Keep the middle slice'],
      before: 'Before', after: 'After', guide: 'Drag to compare the two cuts',
      states: ['All three are intact', 'The slice slides out as the outer buns are shaved inside', 'The slice is clear and the gap is closing', 'Middle slice removed in one; outer buns shaved inside in the other']
    }
  };
  const mounted = new WeakMap();
  let sequence = 0;
  let remembered = 100;

  // This is one recipe drawn three times. All fillings are rigid groups; the
  // interventions alter the bread and the positions of those groups only.
  function fillings(y, upper, id) {
    const pickle = `<g fill="var(--bc-pickle)" stroke="var(--bc-edge)" stroke-width=".8">
      <path d="M39 12q13-5 29-3l9 4-7 3-30 1z"/><path d="M125 12q15-5 32-3l12 3-8 4-33-1z"/>
      <path d="m44 13 7-2m5 2 8-2m67 2 11-2m6 2 8-2" fill="none" stroke="var(--bc-crumb)"/></g>`;
    const cheese = `<path d="M24 10q55-1 85 1t84-1l-5 5-15 4-10-5-44 1-10 5-14-5-55-1-15 4z"
      fill="var(--bc-cheese)" stroke="var(--bc-edge)" stroke-width=".9"/>`;
    const pattyPath = 'M23 2l8-2 13 1 9-1 18 1 10-1 23 1 13-1 13 1 15-1 24 1 13-1 11 2 4 3-3 6-11 2-21-1-15 1-25-1-17 2-15-2-19 1-21-1-15 1-12-2-4-3z';
    return `<g transform="translate(0 ${y})" data-filling="${upper ? 'upper' : 'lower'}">
      <path d="M24 17q28 1 45 3l39-2 30 1 30-2 25 2-5 3-31-1-19 1-43-.5-34 1L27 22z"
        fill="var(--bc-sauce)" stroke="var(--bc-edge)" stroke-width=".65"/>
      <g fill="var(--bc-onion)" stroke="var(--bc-edge)" stroke-width=".7">
        <path d="m35 19 5-4 7 2-3 5zm52 .5 4-4 9 2-2 3zm46-1 4-4 6 2-2 4zm39 2 5-4 6 2-3 3z"/></g>
      <path d="m19 17 10-6 10 4 10-2 8 4 12-3 11 2 13-5 10 4 13-2 13 3 9-4 13 2 10-1 14 4 12-5 12 3-5 4-9-1-8 3-12-2-15 1-9-3-12 4-12-1-10-3-14 4-13-1-8-2-12 2-12-1-9 2-8-4z"
        fill="var(--bc-leaf)" stroke="var(--bc-edge)" stroke-width=".8"/>
      ${upper ? pickle : cheese}
      <path d="${pattyPath}" fill="var(--bc-meat)" stroke="var(--bc-sear)" stroke-width="1.25"/>
      <path d="${pattyPath}" fill="url(#${id}-grain)"/>
      <path d="m29 8 9 2 9-.5m14 1 13-1m11 1 10 1m22-2 12 1m12-1 8 .3m13-.8 16 .4"
        fill="none" stroke="var(--bc-sear)" stroke-width=".8"/>
    </g>`;
  }

  function sectionDrawing(id) {
    const top = 'M22 55c-.5-14 9-26 24-32 18-8 40-11 65-11 32 0 56 5 71 13 11 6 18 16 17 29-35 4-60 1-86 2-27-1-57 1-91-1z';
    const heel = 'M22 110c33-2 59 1 89-1 27 1 58-1 86 1-.5 9-6 16-16 20-23 5-46 5-68 5-29 0-58-1-76-5-9-3-13-10-15-20z';
    const club = 'M22 76q19-2 43-1l44 .3 44-1 40 1.8 3 3-1 8q-22 3-44 1l-41 1-42-1-42 .4-5-3z';
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 221 151">
      <defs>
        <linearGradient id="${id}-bun" x2=".2" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="var(--bc-crust)"/><stop offset=".47" stop-color="var(--bc-heel)"/>
          <stop offset="1" stop-color="var(--bc-crumb)"/>
        </linearGradient>
        <pattern id="${id}-pores" width="23" height="13" patternUnits="userSpaceOnUse">
          <path d="m2 4 2-1m8 5 3 1m5-7 1 1" fill="none" stroke="var(--bc-pore)" stroke-width=".85"/>
          <ellipse cx="7" cy="10" rx="1.1" ry=".6" fill="var(--bc-pore)" opacity=".65"/>
        </pattern>
        <pattern id="${id}-grain" width="22" height="8" patternUnits="userSpaceOnUse">
          <path d="m2 4 3-1.5m5 4 3-.7m4-5 2 1.5" stroke="var(--bc-grain)" stroke-width=".8"/>
          <path d="m6 1 2 1m6 3 2-1" stroke="var(--bc-sear)" stroke-width="1"/>
        </pattern>
        <clipPath id="${id}-topclip"><rect data-part="crown-clip" x="0" y="0" width="221" height="59"/></clipPath>
        <clipPath id="${id}-baseclip"><rect data-part="heel-clip" x="0" y="106" width="221" height="40"/></clipPath>
      </defs>
      <path d="M10 140q69 .8 97 .4l62-.6 40 .2" stroke="var(--bc-edge)" opacity=".37" stroke-width=".8" fill="none"/>
      <g clip-path="url(#${id}-baseclip)">
        <path d="${heel}" fill="var(--bc-heel)" stroke="var(--bc-edge)" stroke-width="1.2"/>
        <path d="${heel}" fill="url(#${id}-pores)"/>
        <path d="M29 119q35 6 75 5m8 1q42 1 73-5" fill="none" stroke="var(--bc-crust)" stroke-width="1.1"/>
      </g>
      <path data-part="heel-cut" fill="none" stroke="var(--bc-cut)" stroke-width="1.15"/>
      <g data-part="lower">${fillings(88,false,id)}</g>
      <g data-part="club">
        <path d="${club}" fill="var(--bc-crumb)" stroke="var(--bc-edge)" stroke-width="1.15"/>
        <path d="${club}" fill="url(#${id}-pores)"/>
        <path d="M25 85q20 2 50 .5m12 .5 33 .1m14-.6q28 0 58 .6" fill="none" stroke="var(--bc-crust)" stroke-width="1.4"/>
      </g>
      <g data-part="upper">${fillings(54,true,id)}</g>
      <g data-part="crown">
        <g clip-path="url(#${id}-topclip)">
          <path d="${top}" fill="url(#${id}-bun)" stroke="var(--bc-edge)" stroke-width="1.25"/>
          <path d="${top}" fill="url(#${id}-pores)" opacity=".75"/>
          <path d="M25 46q17 3 38 2m5 1q33 1 56-1m12-.3 19 .4m10-.3 29-1.7"
            fill="none" stroke="var(--bc-crust)" stroke-width="1.1" opacity=".8"/>
          <g stroke="var(--bc-crumb)" stroke-width="2.1">
            <path d="m37 38 4-2m8-8 3 1m12 10 4-2m6-11 4-1m10-7 3 2m9 6 5-2m10 9 4 1m11-14 3 2m12 4 4-1m14 7 3 1m7 8 4 1m11 1 3 2"/>
          </g>
        </g>
        <path data-part="crown-cut" fill="none" stroke="var(--bc-cut)" stroke-width="1.15"/>
      </g>
      <path data-part="cut-marks" fill="none" stroke="var(--bc-cut)" stroke-width="1.15"/>
      <g data-part="shavings" fill="none" stroke="var(--bc-crust)" stroke-linecap="round" opacity="0">
        <path d="M200 122q8 5 11-.6t-4-2" stroke-width="1.7"/><path d="M199 130q6 .8 9-3t6 .3" stroke-width="1.4"/>
        <path d="m215 119 .6-.4m-5 14 1-.6m-12-7 .8 .4" stroke-width="1.8"/>
      </g>
    </svg>`;
  }

  function translations() {
    return document.documentElement.lang.toLowerCase().startsWith('zh') ? dictionary.zh : dictionary.en;
  }

  function setPosition(host, value) {
    const {range, parts, ends} = mounted.get(host);
    range.value = value;
    const p = value / 100;
    host.style.setProperty('--bc-position', value + '%');
    ends[0].setAttribute('aria-pressed', String(value === 0));
    ends[1].setAttribute('aria-pressed', String(value === 100));
    const phase = p === 0 ? 0 : p < .65 ? 1 : p < 1 ? 2 : 3;
    range.setAttribute('aria-valuetext', translations().states[phase]);

    // Pull the full slice free before closing the sandwich. The shaved depths
    // below are diagram coordinates only; the real portions must be weighed.
    const pull = Math.min(1, p / .65);
    const close = Math.max(0, (p - .65) / .35) * 14;
    parts.remove.club.setAttribute('transform', `translate(${pull * 213} 0)`);
    parts.remove.upper.setAttribute('transform', `translate(0 ${close})`);
    parts.remove.crown.setAttribute('transform', `translate(0 ${close})`);

    const crownTrim = 5.8 * p;
    const heelTrim = 3.7 * p;
    const cutTop = 56 - crownTrim;
    const cutBase = 109 + heelTrim;
    parts.trim['crown-clip'].setAttribute('height', p === 0 ? 59 : cutTop);
    parts.trim['heel-clip'].setAttribute('y', p === 0 ? 106 : cutBase);
    parts.trim['crown-cut'].setAttribute('d', p === 0 ? '' : `M24 ${cutTop}q46 -.8 85 0t87 0`);
    parts.trim['heel-cut'].setAttribute('d', p === 0 ? '' : `M24 ${cutBase}q46 -.7 85 0t85 0`);
    for (const part of ['lower','club','upper']) parts.trim[part].setAttribute('transform', `translate(0 ${heelTrim})`);
    parts.trim.crown.setAttribute('transform', `translate(0 ${heelTrim + crownTrim})`);
    const innerTop = 55 + heelTrim;
    parts.trim['cut-marks'].setAttribute('d', p === 0 ? '' :
      `M195 ${innerTop}h5l10 -5m-15 ${cutBase - innerTop + 5}h5l10 -5`);
    parts.trim.shavings.setAttribute('opacity', String(p));
  }

  function localize(host) {
    const {label, ends, captions, range} = mounted.get(host);
    const words = translations();
    label.textContent = words.guide;
    ends[0].textContent = words.before;
    ends[1].textContent = words.after;
    captions.forEach((caption,i) => {
      caption.children[0].textContent = words.titles[i];
      caption.children[1].textContent = words.notes[i];
    });
    setPosition(host, Number(range.value));
  }

  function mount(host) {
    if (mounted.has(host)) return;
    const id = 'bun-cross-' + (++sequence);
    host.innerHTML = `<div class="bxc-plates">${panels.map(key =>
      `<figure class="bxc-plate" data-condition="${key}">${sectionDrawing(id + '-' + key)}<figcaption><span class="bxc-name"></span><span class="bxc-detail"></span></figcaption></figure>`
    ).join('')}</div>
    <div class="bxc-control"><label for="${id}-range"></label>
      <div class="bxc-track"><button type="button"></button><input type="range" id="${id}-range" dir="ltr" min="0" max="100" step="1"><button type="button"></button></div>
    </div>`;
    const figures = [...host.querySelectorAll('figure')];
    const parts = {};
    figures.forEach((figure, i) => {
      parts[panels[i]] = Object.fromEntries([...figure.querySelectorAll('[data-part]')].map(node => [node.dataset.part, node]));
    });
    const range = host.querySelector('input');
    range.value = remembered;
    const ends = [...host.querySelectorAll('button')];
    mounted.set(host, {range, parts, ends, label:host.querySelector('label'), captions:figures.map(fig => fig.querySelector('figcaption'))});
    function choose(value) {
      remembered = value;
      setPosition(host, value);
    }
    range.addEventListener('input', () => choose(Number(range.value)));
    ends[0].addEventListener('click', () => choose(0));
    ends[1].addEventListener('click', () => choose(100));
    localize(host);
  }

  function mountAll() { document.querySelectorAll(selector).forEach(mount); }
  mountAll();
  const grid = document.querySelector('.research-grid') || document.body;
  new MutationObserver(records => {
    if (records.some(record => [...record.addedNodes].some(node =>
      node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector))))) mountAll();
  }).observe(grid, {childList:true, subtree:true});
  new MutationObserver(() => document.querySelectorAll(selector).forEach(host => {
    mount(host);
    localize(host);
  })).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
})();
