(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;
  const pictures = new URL('assets/research/bun-pairing/', document.currentScript.src);
  const text = {
    zh: {
      lead: '抽掉巨无霸的中片，再咬一口。如果味道变了，是因为面包少了，还是因为两块肉饼挨近了？',
      original: '完整原版', originalNote: '三层面包都在',
      originalAlt: '切开一角的原版巨无霸，中间一层面包隔开两块肉饼。',
      removed: '抽掉中片', removedNote: '顶包和底包不动',
      removedAlt: '手正从两块肉饼之间抽出整片面包。',
      hidden: '拆开第三份', pull: '点一下，或向右拉开封条',
      openAlt: '把顶包和底包从内侧削薄，天平上两份削片合起来与完整中片等重。',
      outer: '削薄外层', outerNote: '中片留在原处',
      hint: '只尝左右两份，还分不清是面包的量变了，还是中片的位置起了作用。',
      same: '三份汉堡起初的面包等重，夹料用量和顺序也相同。',
      match: '三份起初相同。顶包和底包内侧削下的面包，合起来和抽出的中片一样重。',
      center: '都保留了中片', amount: '减去的面包等重',
      positionLink: '只看中片是否保留的预测',
      weightLink: '只看剩余面包总量的预测',
      predictions: [
        '若中片的分隔作用决定了这一口，削薄外层的那份应该更像原版。它们都保留了中片。',
        '若风味只取决于面包总量，削薄外层和抽掉中片应该尝起来差不多，因为剩下的面包一样重。'
      ],
      answer: '如果关键在中片，削薄外层的那份应该更像原版。如果关键在用量，两份减过面包的应该更像彼此。',
      reset: '重新包好', both: '看两种猜想',
      methodTitle: '语言模型会怎么猜？',
      method: '删掉同样多的 token，删在哪里会影响句意。换成汉堡，我会把三份配料说明和截面图交给模型，先请它预测哪份更像原版，再和试吃记录核对。风味、咬一口后夹料滑了多远、个人喜好，分开记。',
      limit: '等重控制了面包用量。切面和厚度也会随切法改变，单凭这次比较还分不清具体原因。',
      experiment: '等重删减对照', caption: '点连线，看预测',
      accessibleOpen: '第三份保留中片，从外层减去等重的面包。可点两条连线比较预测。'
    },
    en: {
      lead: 'Suppose a Big Mac tastes different without its middle bun. Is that because there’s less bread, or because the two patties have lost the layer between them?',
      original: 'Original', originalNote: 'All three layers of bread',
      originalAlt: 'A cutaway of a Big Mac showing bread between the two patties.',
      removed: 'Middle removed', removedNote: 'Top and bottom untouched',
      removedAlt: 'A hand lifts the whole middle slice from between the patties.',
      hidden: 'Unwrap the third', pull: 'Tap or pull the tab to the right',
      openAlt: 'Bread is shaved from the insides of the outer buns. The shavings on the scale match the weight of the middle slice.',
      outer: 'Outer buns trimmed', outerNote: 'The middle stays in place',
      hint: 'Taste only the two on the ends and the amount of bread changes along with its position.',
      same: 'Each starts with the same weight of bread and the same fillings in the same order.',
      match: 'All three start alike. The shavings from the top and bottom buns together weigh as much as the middle slice.',
      center: 'Both keep the middle', amount: 'Same weight removed',
      positionLink: 'Prediction based on keeping the middle layer',
      weightLink: 'Prediction based on how much bread remains',
      predictions: [
        'If the middle layer is all that matters, the trimmed burger should taste more like the original on the left.',
        'If only the amount of bread matters, the trimmed burger should taste more like the one on the right.'
      ],
      answer: 'If the middle layer matters most, the trimmed burger should taste like the original. If only the amount matters, the two lighter versions should taste alike.',
      reset: 'Wrap it again', both: 'Compare both',
      methodTitle: 'Can a model call it first?',
      method: 'Removing the same number of tokens in different places can change a sentence in different ways. I’d give a language model the ingredients and cross-sections before tasting. I’d compare its prediction with the tasting notes, scoring resemblance to the original, stability after one bite and personal preference separately.',
      limit: 'Matching weight controls the amount of bread. The cuts also change thickness and exposed surfaces, so this comparison alone can’t tell us the exact mechanism.',
      experiment: 'Comparing two equal cuts', caption: 'Select a line to predict',
      accessibleOpen: 'The third burger keeps the middle layer and loses the same weight from the outside. Select either line to compare predictions.'
    }
  };
  let opened = false;
  let selected = null;
  let modelOpen = false;
  const picture = name => new URL(name + '.webp', pictures).href;

  function mount() {
    const card = grid.querySelector('.research-card.burger');
    const lang = document.documentElement.lang.split('-')[0];
    if (!card || card.classList.contains('bun-pairing') || !Object.hasOwn(text, lang)) return;
    const t = text[lang];
    const title = card.querySelector('h3');
    const subtitle = card.querySelector('.research-subtitle');
    const icon = card.querySelector('.research-card-top');
    if (!title || !subtitle || !icon) return;

    if (lang === 'zh' && title.textContent.endsWith('冗余 Token 吗？')) {
      const phrase = document.createElement('span');
      phrase.textContent = '冗余 Token 吗？';
      title.replaceChildren(title.textContent.slice(0, -phrase.textContent.length), phrase);
    }
    const heading = document.createElement('header');
    heading.className = 'bp-heading';
    heading.append(title, subtitle, icon);
    card.classList.add('bun-pairing');
    card.replaceChildren(heading);
    card.insertAdjacentHTML('beforeend', `
      <p class="bp-lead">${t.lead}</p>
      <figure class="bp-figure" aria-label="${t.experiment}">
        <div class="bp-lineup">
          <div class="bp-item bp-original">
            <div class="bp-art"><img src="${picture('whole')}" width="800" height="560" loading="lazy" decoding="async" alt="${t.originalAlt}"></div>
            <b>${t.original}</b><small>${t.originalNote}</small>
          </div>
          <div class="bp-item bp-middle">
            <button type="button" class="bp-parcel" aria-expanded="false" aria-controls="bp-comparison">
              <span class="bp-art">
                <img class="bp-under" src="${picture('outer')}" width="900" height="600" loading="eager" decoding="async" alt="">
                <img class="bp-cover" src="${picture('parcel')}" width="930" height="620" loading="lazy" draggable="false" decoding="async" alt="">
              </span>
              <b>${t.hidden}</b><small>${t.pull}</small>
            </button>
          </div>
          <div class="bp-item bp-removed">
            <div class="bp-art"><img src="${picture('middle')}" width="900" height="600" loading="lazy" decoding="async" alt="${t.removedAlt}"></div>
            <b>${t.removed}</b><small>${t.removedNote}</small>
          </div>
        </div>
        <figcaption class="bp-caption">
          <div class="bp-closed"><p>${t.hint}</p><small>${t.same}</small></div>
          <div class="bp-comparison" id="bp-comparison" hidden>
            <div class="bp-connections">
              <button type="button" class="bp-link bp-position" aria-label="${t.positionLink}" aria-pressed="false">
                <svg viewBox="0 0 400 36" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 2 C 4 32, 94 8, 168 19 Q 194 20 200 32 C 215 8, 265 23, 362 15 Q 393 14 396 3"/>
                  <path class="bp-trace" d="M5 3 C 4 33, 88 8, 169 20 Q 194 21 201 33 C 214 9, 269 24, 361 16 Q 392 16 397 3"/>
                </svg><span>${t.center}</span>
              </button>
              <button type="button" class="bp-link bp-mass" aria-label="${t.weightLink}" aria-pressed="false">
                <svg viewBox="0 0 400 36" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 3 Q 7 16 38 16 C 129 19, 181 10, 199 32 Q 210 20 235 19 C 310 12, 392 26, 397 2"/>
                </svg><span>${t.amount}</span>
              </button>
            </div>
            <p class="bp-match">${t.match}</p>
            <div class="bp-reason"><span class="bp-reason-label">${t.caption}</span>
              <p class="bp-sentence" aria-live="polite"></p>
              <button class="bp-both" type="button" hidden>${t.both}</button>
            </div>
          </div>
        </figcaption>
      </figure>
      <div class="bp-lower">
        <details class="bp-method"><summary>${t.methodTitle}</summary><p>${t.method}</p><p>${t.limit}</p></details>
        <button type="button" class="bp-reset" hidden>${t.reset}</button>
      </div>
      <span class="bp-announcement" role="status"></span>`);

    const parcel = card.querySelector('.bp-parcel');
    const comparison = card.querySelector('.bp-comparison');
    const links = Array.from(card.querySelectorAll('.bp-link'));
    const both = card.querySelector('.bp-both');
    const reset = card.querySelector('.bp-reset');
    const method = card.querySelector('.bp-method');
    method.open = modelOpen;
    method.addEventListener('toggle', () => { if (method.isConnected) modelOpen = method.open; });

    function showReason(index) {
      selected = index;
      card.dataset.lens = index === null ? 'both' : String(index);
      links.forEach((link, n) => link.setAttribute('aria-pressed', String(index === n)));
      both.hidden = index === null;
      card.querySelector('.bp-sentence').textContent = index === null ? t.answer : t.predictions[index];
    }

    function unveil(value) {
      opened = value;
      card.dataset.open = String(value);
      parcel.setAttribute('aria-expanded', String(value));
      parcel.setAttribute('aria-label', value ? t.outer + '. ' + t.openAlt + ' ' + t.reset : t.hidden + '. ' + t.pull);
      parcel.querySelector('b').textContent = value ? t.outer : t.hidden;
      parcel.querySelector('small').textContent = value ? t.outerNote : t.pull;
      card.querySelector('.bp-closed').hidden = value;
      comparison.hidden = !value;
      reset.hidden = !value;
      showReason(value ? selected : null);
    }
    unveil(opened);

    function toggle() {
      unveil(!opened);
      card.querySelector('.bp-announcement').textContent = opened ? t.accessibleOpen : t.hint;
    }
    links.forEach((link, n) => link.addEventListener('click', () => showReason(selected === n ? null : n)));
    both.addEventListener('click', () => {
      if (selected !== null) links[selected].focus({ preventScroll: true });
      showReason(null);
    });
    reset.addEventListener('click', () => {
      toggle();
      parcel.focus({ preventScroll: true });
      parcel.scrollIntoView({ block: 'nearest' });
    });

    // A partial pull springs back. Taps, Enter and Space reveal the very same figure.
    let pull = null;
    let suppressClick = false;
    parcel.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (opened || !event.isPrimary || event.button !== 0) return;
      parcel.setPointerCapture(event.pointerId);
      pull = { id: event.pointerId, x: event.clientX, distance: 0 };
    });
    parcel.addEventListener('pointermove', event => {
      if (event.pointerId !== pull?.id) return;
      pull.distance = event.clientX - pull.x;
      if (Math.abs(pull.distance) <= 5) return;
      parcel.classList.add('bp-dragging');
      const progress = Math.max(0, Math.min(1, pull.distance / (parcel.clientWidth * .58)));
      parcel.style.setProperty('--unwrapped', progress * 100 + '%');
    });
    function release(event) {
      if (event.pointerId !== pull?.id) return;
      const distance = pull.distance;
      pull = null;
      parcel.classList.remove('bp-dragging');
      parcel.style.removeProperty('--unwrapped');
      if (event.type !== 'pointerup' || Math.abs(distance) <= 5) return;
      suppressClick = true;
      if (distance >= Math.min(54, parcel.clientWidth * .23)) toggle();
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) parcel.addEventListener(type, release);
    parcel.addEventListener('click', event => {
      if (!suppressClick || event.detail === 0) toggle();
      suppressClick = false;
    });
  }

  mount();
  new MutationObserver(mount).observe(grid, { childList: true });
})();
