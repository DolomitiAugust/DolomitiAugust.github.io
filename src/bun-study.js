(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;

  const script = document.currentScript;
  const assetUrl = file => new URL('./assets/research/bun-study/' + file, script.src || document.baseURI).href;
  const art = {
    gestures: script.dataset.gestures || assetUrl('gestures.webp'),
    balance: script.dataset.balance || assetUrl('balance.webp')
  };

  const copy = {
    zh: {
      tokenTitle: '同样少一个 token',
      tokenHelp: '点 not 或 very 划去一个词，再点一次还原。句子少了同样一格，意思会怎样变？',
      tokenReading: {
        not: '划去 not，「不太稳」变成了「很稳」，判断翻转了。',
        very: '划去 very，「不太稳」变成了「不稳」。否定还在，程度变了。'
      },
      tokenControl: word => '划去 ' + word,
      tokenCount: cut => cut ? '7 → 6 个 token' : '7 个 token',
      promptTitle: '看看模型会收到什么',
      materials: '拟提供三组材料：原版、抽中片、削外层，各附一份食材说明和一张同角度的截面图。',
      prompt: '以完整巨无霸为参照。另两份取下的面包等重，一份抽出中片，另一份保留中片、削薄外层。夹料用量和顺序相同。根据食材和截面，预测哪份风味更像原版、哪份咬一口后夹料滑得更少。两项都可以答「相近」。请用一句话说明依据。',
      cuts: ['抽出中片', '削薄外层'],
      steps: ['整片抽出，再合上汉堡。', '保留中片，从顶包和底包的内侧各削一片。'],
      alt: '左手刚抽出完整中片，几粒面包屑正在下落。另一边，刀刃贴着外层面包的内侧划过，薄片微微卷起。',
      mass: '两片削下的面包合起来，要和整片中片一样重。',
      fixed: '两组的夹料用量和顺序都照原版。',
      title: '第一口之前，留个预测',
      instructions: '以完整巨无霸作参照。横着看，哪份风味更像原版？竖着看，咬一口后哪份夹料滑得更少？',
      gesture: '点两项判断的交点，也可以用方向键落笔。预计差别很小时，选「相近」。',
      x: '风味更像原版', y: '夹料更稳',
      labels: ['抽中片', '相近', '削外层'],
      group: '两种面包改法的预测',
      choice: (x, y) => '风味更像原版：' + x + '。夹料更稳：' + y + '。',
      verdict: (x, y) => '你的预测：' +
        ['抽中片的风味更像原版', '两份的风味与原版同样接近', '削外层的风味更像原版'][x] + '，' +
        ['抽中片的夹料更稳', '两份夹料的稳定性相近', '削外层的夹料更稳'][y] + '。',
      empty: '等你落笔。', clear: '擦去预测',
      method: '我会让语言模型先看食材说明和截面图，预测不同改法的表现，再和试吃记录对照。风味相似度、巨无霸辨识度、夹料稳定性和个人喜好分别评。另做一份只调换夹层顺序的汉堡，看看排列本身会改变什么。'
    },
    en: {
      tokenTitle: 'One token less',
      tokenHelp: 'Cross out not or very. Both cuts remove one token. What happens to the claim? Select the word again to restore it.',
      tokenReading: {
        not: 'Without not, “not very stable” becomes “very stable.” The claim reverses.',
        very: 'Without very, “not very stable” becomes “not stable.” The negation stays, but its force changes.'
      },
      tokenControl: word => 'Cross out ' + word,
      tokenCount: cut => cut ? '7 → 6 tokens' : '7 tokens',
      promptTitle: 'Read the model prompt',
      materials: 'Planned inputs: an ingredient description and one cross-section photographed at the same angle for each of the three versions.',
      prompt: 'Use the intact Big Mac as the reference. The two variants lose the same weight of bread: one removes the middle slice and the other keeps it and shaves the outer buns. The amounts and order of the fillings are held constant. From the ingredients and cross-sections, predict which tastes closer to the original and which will lose less filling on the first bite. “Similar” is an option for either judgment. Give one sentence of reasoning.',
      cuts: ['Lift out the middle', 'Shave the outside buns'],
      steps: ['Remove the whole middle slice and close the burger.', 'Keep the middle. Shave a little bread from the inner face of both outer buns.'],
      alt: 'One hand lifts the flat middle slice as crumbs fall. Beside it, a thin shaving of bread curls off the inner face of an outer bun.',
      mass: 'Trim the outer buns until the two shavings together weigh as much as the middle slice.',
      fixed: 'Both versions keep the original fillings in the same amounts and order.',
      title: 'Before the first bite',
      instructions: 'Use the intact Big Mac as a reference. Across the page, which version will taste more like the original? Up and down, which will lose less filling on the first bite?',
      gesture: 'Mark the intersection of your two guesses, or use the arrow keys. Choose “Similar” for a difference you expect to be small.',
      x: 'Closer in flavour', y: 'Holds together better',
      labels: ['Middle out', 'Similar', 'Outside shaved'],
      group: 'Predictions for the two cuts',
      choice: (x, y) => 'Closer in flavour: ' + x + '. Holds together better: ' + y + '.',
      verdict: (x, y) => 'Your prediction: ' +
        ['middle out tastes closer to the original', 'both taste about as close to the original', 'outside shaved tastes closer to the original'][x] + '. ' +
        ['Middle out holds together better.', 'The two hold together about equally well.', 'Outside shaved holds together better.'][y],
      empty: 'Your prediction goes here.', clear: 'Erase prediction',
      method: 'I would give a language model the ingredient descriptions and cross-sections before tasting, then compare its predictions with ratings for flavour similarity, Big Mac identity, stability and personal preference. A further version with just the layer order changed would test the arrangement itself.'
    }
  };

  // Index the sheet visually, from the top left. A blank sheet is distinct from a tie.
  let selected = null;
  let crossedToken = null;
  let promptOpen = false;
  const tokens = ['The', ' burger', ' is', ' not', ' very', ' stable', '.'];

  function mount() {
    const card = grid.querySelector('.research-card.burger');
    const language = document.documentElement.lang.split('-')[0];
    if (!card || !Object.hasOwn(copy, language) || card.classList.contains('bun-study')) return;
    const t = copy[language];
    const title = card.querySelector(':scope > h3');
    const subtitle = card.querySelector(':scope > .research-subtitle');
    const sketch = card.querySelector(':scope > .research-card-top');
    const introduction = card.querySelector(':scope > .research-description');
    if (!title || !subtitle || !sketch || !introduction) return;

    const heading = document.createElement('header');
    heading.className = 'bun-heading';
    if (language === 'zh' && title.textContent.endsWith('冗余 Token 吗？')) {
      const keep = document.createElement('span');
      keep.className = 'bun-keep';
      keep.textContent = '冗余 Token 吗？';
      title.replaceChildren(title.textContent.slice(0, -keep.textContent.length), keep);
    }
    heading.append(title, subtitle, sketch);
    introduction.className = 'bun-lede';
    card.replaceChildren(heading, introduction);
    card.classList.add('bun-study');

    const tokenLine = tokens.map(piece => {
      const word = piece.trim();
      if (word === 'not' || word === 'very') {
        return '<button class="bun-token" data-token="' + word + '" type="button" aria-pressed="false" aria-controls="bun-token-reading" lang="' + language +
          '" aria-label="' + t.tokenControl(word) + '">' + piece + '</button>';
      }
      const type = word === '.' ? 'bun-token bun-punctuation' : 'bun-token';
      return '<span class="' + type + '">' + piece + '</span>';
    }).join('');
    const columns = t.labels.map((label, col) => '<span class="bun-col" style="grid-column:' + (col + 2) + '" aria-hidden="true">' + label + '</span>').join('');
    const rows = t.labels.slice().reverse().map((stable, row) => {
      const buttons = t.labels.map((flavour, col) =>
        '<button class="bun-cell" style="grid-area:' + (row + 3) + ' / ' + (col + 2) +
        '" type="button" role="radio" data-cell="' + (row * 3 + col) +
        '" aria-label="' + t.choice(flavour, stable) + '"><i class="bun-dot" aria-hidden="true"></i></button>'
      ).join('');
      return '<span class="bun-row" style="grid-area:' + (row + 3) + ' / 1" aria-hidden="true">' + stable + '</span>' + buttons;
    }).join('');

    card.insertAdjacentHTML('beforeend', `
      <section class="bun-tokens" aria-labelledby="bun-token-title">
        <h4 id="bun-token-title">${t.tokenTitle}</h4>
        <div class="bun-token-line" lang="en" role="group" aria-labelledby="bun-token-title">${tokenLine}</div>
        <p class="bun-token-reading" id="bun-token-reading" aria-live="polite" aria-atomic="true"></p>
        <small class="bun-token-caption"><span class="bun-token-count"></span> · cl100k_base</small>
      </section>
      <figure class="bun-plate">
        <img class="bun-gestures" alt="${t.alt}" loading="lazy" decoding="async" width="1774" height="887">
        <div class="bun-cuts">${t.cuts.map((label, i) => '<div><h4>' + label + '</h4><p>' + t.steps[i] + '</p></div>').join('')}</div>
        <figcaption class="bun-balance"><img alt="" loading="lazy" decoding="async"><span><strong>${t.mass}</strong> <span class="bun-fixed">${t.fixed}</span></span></figcaption>
      </figure>
      <section class="bun-lab" aria-labelledby="bun-prediction-title">
        <div class="bun-instructions"><h4 id="bun-prediction-title">${t.title}</h4><p>${t.instructions}</p><p id="bun-prediction-help">${t.gesture}</p></div>
        <div class="bun-sheet">
          <div class="bun-matrix" role="radiogroup" aria-label="${t.group}" aria-describedby="bun-prediction-help">
            <span class="bun-x-title" aria-hidden="true">${t.x}</span>
            <span class="bun-y-title" aria-hidden="true">${t.y}</span>
            ${columns}${rows}
          </div>
          <div class="bun-response"><p class="bun-reading" aria-live="polite" aria-atomic="true"></p><button class="bun-clear" type="button">${t.clear}</button></div>
        </div>
      </section>
      <p class="bun-method">${t.method}</p>
      <details class="bun-prompt">
        <summary>${t.promptTitle}</summary>
        <div class="bun-prompt-body"><p class="bun-prompt-materials">${t.materials}</p><blockquote class="bun-prompt-text">${t.prompt}</blockquote></div>
      </details>`);
    card.querySelector('.bun-gestures').src = art.gestures;
    card.querySelector('.bun-balance img').src = art.balance;

    const tokenStrip = card.querySelector('.bun-token-line');
    const tokenReading = card.querySelector('.bun-token-reading');
    const tokenCount = card.querySelector('.bun-token-count');
    function showCut() {
      tokenCount.textContent = t.tokenCount(crossedToken !== null);
      for (const button of tokenStrip.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.token === crossedToken));
      }
      tokenReading.textContent = t.tokenReading[crossedToken] || t.tokenHelp;
    }
    tokenStrip.addEventListener('click', event => {
      const button = event.target.closest('button[data-token]');
      if (!button) return;
      crossedToken = crossedToken === button.dataset.token ? null : button.dataset.token;
      showCut();
    });
    showCut();

    const prompt = card.querySelector('.bun-prompt');
    prompt.open = promptOpen;
    prompt.addEventListener('toggle', () => {
      if (prompt.isConnected) promptOpen = prompt.open;
    });

    const matrix = card.querySelector('.bun-matrix');
    const cells = Array.from(matrix.querySelectorAll('.bun-cell'));
    const reading = card.querySelector('.bun-reading');
    const clear = card.querySelector('.bun-clear');
    function display(index) {
      selected = index;
      cells.forEach((cell, i) => {
        cell.setAttribute('aria-checked', String(i === index));
        cell.tabIndex = i === (index ?? 4) ? 0 : -1;
      });
      reading.textContent = index === null ? t.empty : t.verdict(index % 3, 2 - Math.floor(index / 3));
      clear.disabled = index === null;
    }

    matrix.addEventListener('click', event => {
      const cell = event.target.closest('.bun-cell');
      if (cell) display(Number(cell.dataset.cell));
    });

    // Dragging is optional. Leave vertical touch gestures free to scroll the page.
    let dragPointer = null;
    matrix.addEventListener('pointerdown', event => {
      const cell = event.target.closest('.bun-cell');
      dragPointer = cell && event.pointerType === 'mouse' && event.button === 0 ? event.pointerId : null;
    });
    matrix.addEventListener('pointerover', event => {
      if (event.pointerId !== dragPointer || event.buttons !== 1) return;
      const cell = event.target.closest('.bun-cell');
      if (cell && Number(cell.dataset.cell) !== selected) {
        display(Number(cell.dataset.cell));
        cell.focus({ preventScroll: true });
      }
    });
    function stopDrag() { dragPointer = null; }
    matrix.addEventListener('pointerup', stopDrag);
    matrix.addEventListener('pointercancel', stopDrag);
    matrix.addEventListener('pointerleave', stopDrag);

    matrix.addEventListener('keydown', event => {
      const cell = event.target.closest('.bun-cell');
      if (!cell || event.altKey || event.ctrlKey || event.metaKey) return;
      const index = Number(cell.dataset.cell);
      const row = Math.floor(index / 3);
      const col = index % 3;
      let next;
      switch (event.key) {
        case 'ArrowUp': next = Math.max(0, row - 1) * 3 + col; break;
        case 'ArrowDown': next = Math.min(2, row + 1) * 3 + col; break;
        case 'ArrowLeft': next = row * 3 + Math.max(0, col - 1); break;
        case 'ArrowRight': next = row * 3 + Math.min(2, col + 1); break;
        default: return;
      }
      event.preventDefault();
      display(next);
      cells[next].focus({ preventScroll: true });
    });

    clear.addEventListener('click', () => {
      display(null);
      cells[4].focus({ preventScroll: true });
    });
    display(selected);
  }

  mount();
  new MutationObserver(mount).observe(grid, { childList: true });
})();
