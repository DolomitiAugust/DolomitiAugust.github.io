(function () {
  'use strict';

  const grid = document.querySelector('.research-grid');
  if (!grid) return;
  const assets = new URL('assets/research/bun-table/', document.currentScript?.src || document.baseURI);
  const pictures = ['opening-pair.webp', 'middle-round.webp', 'outer-shavings.webp', 'equal-mass.webp'];
  const samples = ['a', 'b', 'c'];
  const questions = ['flavour', 'slip', 'preference'];
  const copy = {
  "zh": {
    "intro": "从巨无霸里抽走中间那片面包，再咬一口。假设这一口吃起来变了，原因会是什么？",
    "boardCaption": [
      "A 是完整原版。B 抽走了中片，夹料照旧。",
      "从 B 抽出完整的中片，留着称重。",
      "内侧刚削下来一片，面包皮留在外面。",
      "两片削屑加起来，刚好与中片等重。"
    ],
    "artAlt": [
      "包装纸上的两份巨无霸，左边保留中片，右边抽出了中片。",
      "手从两层肉饼之间抽出整片面包，几粒面包屑随之落下。",
      "刀口贴着外层面包的内侧，削下的薄片微微卷起。",
      "天平两边一样高，一边是完整的中片，另一边是从顶包和底包削下来的两片面包。"
    ],
    "firstTitle": "你先想到哪一种？",
    "firstLabels": [
      "面包少了一片",
      "中间少了一层",
      "两种都有可能"
    ],
    "firstRead": [
      "面包确实少了。可两层夹料之间的面包也一起消失了。",
      "夹层确实变了。可这一口吃到的面包也少了。",
      "这两件事在 B 里同时发生了。只尝 A 和 B，还分不开。"
    ],
    "firstGuess": "你的猜想",
    "begin": "动手做第三份",
    "cutTitle": "中片留着，从别处减。",
    "cutIntro": "做 C 时，夹料的种类、用量和顺序都照原版。从顶包和底包的内侧各削一片。",
    "cutNote": "在这张示意秤上，中片重 1 份，每片削屑重半份。",
    "cutButtons": [
      "削顶包内侧",
      "削底包内侧"
    ],
    "undoButtons": [
      "还原顶包",
      "还原底包"
    ],
    "bundle": "削下的面包",
    "middle": "完整中片",
    "weights": [
      "0",
      "½",
      "1"
    ],
    "cutStatus": [
      "先从哪一边下刀？",
      "秤还偏向中片，另一边还差半份。",
      "秤平了。C 保住了中片，两层外包薄了一点。"
    ],
    "nextPair": "并排看三份样本",
    "restart": "重新配样",
    "pairTitle": "要比「从哪里减」，你会尝哪两份？",
    "pairHelp": "点两份摆在一起。再点已选的样本，可以把它移开。",
    "samples": [
      "完整原版",
      "抽走中片",
      "削薄外层"
    ],
    "specs": [
      "保留中片，面包照原量",
      "去掉中片，少 1 份面包",
      "保留中片，少 1 份面包"
    ],
    "pairWait": "再选一份来比较。",
    "pairReads": {
      "ab": "A 和 B 能看出抽掉中片的整体影响。面包总量和夹层位置也同时变了。",
      "ac": "A 和 C 都保留中片。这一对能问的是，保留这层时，少吃一点外层面包会怎样。",
      "bc": "B 和 C 拿掉的一样重。看看两层夹料之间，哪份还留着面包？"
    },
    "clearPair": "重选一对",
    "noteTitle": "第三份汉堡帮你分清了什么？",
    "noteHelp": "先写下你的想法，再看看同桌怎么解释。",
    "notePlaceholder": "需要第三份，是因为……",
    "showAnswer": "看看一种解释",
    "hideAnswer": "收起参考解释",
    "answer": "B 和 C 剩下的面包一样多。B 减在中间，C 减在外面，这一口的差别就能讲得更清楚。拿掉一部分，再用合适的对照看它起了什么作用，这就是消融实验。",
    "modelTitle": "试吃前，让模型看什么？",
    "modelIntro": "把 A 当参照，比较 B 和 C。先选一个问题，再决定模型能看哪些材料。",
    "questionTitle": "你想问模型什么？",
    "questions": [
      "风味更像 A？",
      "咬下后，哪份夹料滑出得少？",
      "我会更喜欢哪份？"
    ],
    "visitor": "你先猜",
    "guessOptions": [
      "先留空",
      "B · 抽走中片",
      "C · 削薄外层",
      "两份差不多"
    ],
    "materials": "给模型的材料",
    "materialLabels": [
      "配料与称量单",
      "三份截面示意"
    ],
    "none": "材料袋还是空的。",
    "recipe": "三份都用相同分量的牛肉饼、酱、芝士、生菜、洋葱和酸黄瓜。B 和 C 都比 A 少了相当于一片中层面包的重量。",
    "crossCaption": "横线表示肉饼，浅色表示面包。夹料省略，三份的用量和顺序相同。",
    "crossAlt": [
      "A，三层面包分隔两块肉饼。",
      "B，抽去两层夹料之间的面包。",
      "C，中片保留，顶包和底包的内侧削薄。"
    ],
    "modelLabel": "模型可能怎么答",
    "modelNote": "预先写好的回答示例",
    "answerNone": "先给我一份材料，我再判断能从中看出什么。",
    "modelResponses": {
      "flavour": [
        "",
        "B、C 的面包和夹料用量相同。只看配料，我猜两份的风味与 A 差不多接近。",
        "C 的层次更像 A。不过截面尝不出咸淡，我暂时分不出谁的风味更像原版。",
        "B、C 的配比相同。C 还把上下夹料分开了。如果每一口带到的酱会影响滋味，我猜 C 略像 A。"
      ],
      "slip": [
        "",
        "我知道少了多少面包，却看不出哪一面托着夹料。光凭清单，很难选 B 或 C。",
        "C 的中片分别托着上下两层夹料。我猜咬下去时，C 的夹料滑出得少一些。",
        "两份的夹料一样多，C 的中片还隔在当中。我猜 C 滑出的夹料少些，还要看第一口怎样挤压它。"
      ],
      "preference": [
        "",
        "清单告诉我你会吃到什么。我还不知道你喜欢更多面包感，还是更集中地吃到夹料。",
        "截面给我一个摆法。你喜欢这一口紧实些还是松软些，要由你自己尝。",
        "我可以猜哪份更稳。就算猜对了，也推不出你更爱吃哪份。"
      ]
    },
    "tasting": "留给试吃的问题",
    "tests": [
      "先尝 A，再打乱 B、C 的顺序，分别记录各自的风味有多像 A。",
      "打乱 B、C 的顺序，每份取大小相近的一口，记录滑出的夹料量。",
      "遮住样本编号，两份都尝过，再选自己更喜欢的一份，也可以记为相近。"
    ]
  },
  "en": {
    "intro": "Lift the middle slice out of a Big Mac and take a bite. Suppose the bite feels different. What might have changed it?",
    "boardCaption": [
      "A is intact. B has the same fillings, with its middle slice removed.",
      "Slide the middle slice out of B in one piece. Keep it for weighing.",
      "A thin shaving curls away from the inside. The crust stays on.",
      "The two shavings together weigh as much as the middle slice."
    ],
    "artAlt": [
      "Two Big Macs on a wrapper. The burger on the left keeps its middle slice. The one on the right has had it removed.",
      "A hand slides the middle slice out from between the patties. A few crumbs fall.",
      "A blade shaves the inside face of an outer bun. A thin curl lifts off.",
      "A level balance holds the middle slice on one side and the two outer-bun shavings on the other."
    ],
    "firstTitle": "What comes to mind first?",
    "firstLabels": [
      "There’s less bread",
      "A layer is missing",
      "Either could matter"
    ],
    "firstRead": [
      "There is less bread. The bread that separated the two layers of filling is gone, too.",
      "The stack has changed. There is also less bread in the bite.",
      "Both changes happened in B. Tasting A and B alone leaves them tangled."
    ],
    "firstGuess": "Your hunch",
    "begin": "Make a third sample",
    "cutTitle": "Keep the middle. Cut elsewhere.",
    "cutIntro": "For C, keep the fillings in the same amounts and order as A. Shave one slice from the inside of each outer bun.",
    "cutNote": "On this scale the middle slice weighs one unit. Each shaving weighs half a unit.",
    "cutButtons": [
      "Shave the top bun",
      "Shave the bottom bun"
    ],
    "undoButtons": [
      "Restore the top bun",
      "Restore the bottom bun"
    ],
    "bundle": "Outer-bun shavings",
    "middle": "Whole middle slice",
    "weights": [
      "0",
      "½",
      "1"
    ],
    "cutStatus": [
      "Choose which bun to shave first.",
      "The scale still tips toward the middle slice. Half a unit to go.",
      "The pans are level. C keeps its middle slice and has two thinner outer buns."
    ],
    "nextPair": "Compare the three samples",
    "restart": "Start a fresh set",
    "pairTitle": "Which two would you taste to test where the bread came from?",
    "pairHelp": "Choose two samples. Select one again to take it off the table.",
    "samples": [
      "The original",
      "Middle removed",
      "Outer buns shaved"
    ],
    "specs": [
      "Middle in · full bread weight",
      "Middle out · 1 unit less bread",
      "Middle in · 1 unit less bread"
    ],
    "pairWait": "Choose one more sample.",
    "pairReads": {
      "ab": "A and B can show the whole effect of removing the slice. Both the amount of bread and the stack change.",
      "ac": "A and C keep the middle. This pair asks what happens when you take some bread from the outside while that layer stays.",
      "bc": "B and C lose the same weight of bread. Look between the layers of filling. Which one still has bread there?"
    },
    "clearPair": "Choose a new pair",
    "noteTitle": "What does the third burger let you tell apart?",
    "noteHelp": "Write down your own reason. Then see how someone else might put it.",
    "notePlaceholder": "We need a third burger because…",
    "showAnswer": "Read one explanation",
    "hideAnswer": "Hide the explanation",
    "answer": "B and C have the same amount of bread left. B loses it from the middle and C from the outside, so a difference in the bite can tell us about that choice. Taking a part away and using a comparison to find out what it did is an ablation experiment.",
    "modelTitle": "What should the model see before anyone tastes?",
    "modelIntro": "Take A as the reference and compare B with C. Pick a question, then choose the evidence the model gets.",
    "questionTitle": "What would you ask?",
    "questions": [
      "Which tastes more like A?",
      "Which loses less filling on the first bite?",
      "Which would I prefer?"
    ],
    "visitor": "Your guess",
    "guessOptions": [
      "Leave open",
      "B · Middle removed",
      "C · Outer buns shaved",
      "About the same"
    ],
    "materials": "Material for the model",
    "materialLabels": [
      "Ingredient and weight sheet",
      "Three cross-sections"
    ],
    "none": "The evidence envelope is empty.",
    "recipe": "All three have the same amounts of beef, sauce, cheese, lettuce, onion and pickle. B and C each have one middle slice’s weight less bread than A.",
    "crossCaption": "Dark lines mark the patties and pale bands mark the bread. The other fillings are hidden here. Their order and amounts stay the same.",
    "crossAlt": [
      "A has three layers of bread around the two patties.",
      "B has no bread between the two layers of filling.",
      "C keeps its middle slice. Both outer buns are shaved on the inside."
    ],
    "modelLabel": "What might the model say?",
    "modelNote": "Prewritten example response",
    "answerNone": "Give me a piece of evidence first and I’ll say what I can infer from it.",
    "modelResponses": {
      "flavour": [
        "",
        "B and C have the same amounts of bread and filling. With just the recipe, I’d predict their flavours are similarly close to A.",
        "C’s layers look more like A’s. A cross-section gives me little to go on about taste, so I’d leave this one open.",
        "The proportions match. C still divides the fillings into two layers. If that changes how much sauce reaches each bite, I’d guess C tastes a little closer to A."
      ],
      "slip": [
        "",
        "I know how much bread came off. The sheet doesn’t show which surfaces support the fillings, so I’d leave B and C open.",
        "C’s middle slice supports the fillings in two layers. I’d guess less slips out of C on the first bite.",
        "The filling amounts match, and C still has bread between its two layers. I’d predict less slips out of C, though that depends on how the bite compresses it."
      ],
      "preference": [
        "",
        "The recipe tells me what’s in the bite. I don’t know whether you like more bread texture or a mouthful of filling.",
        "The drawing tells me how the burger is stacked. Only you can say whether you enjoy a firmer or softer bite.",
        "I could predict which one holds together. Even a good prediction wouldn’t tell me which you’d rather eat."
      ]
    },
    "tasting": "What tasting would settle",
    "tests": [
      "Taste A first, then serve B and C in random order. Rate how closely each one’s flavour matches A.",
      "Serve B and C in random order. Take a similar-sized first bite of each and measure how much filling slips out.",
      "Hide the sample labels, taste both versions, then record a preference or a tie."
    ]
  }
};
  // Keep the experiment at the same point when the homepage replaces its
  // research cards during a language switch. Visitor writing stays in memory.
  const state = {
    hunch: null, making: false, cuts: [false, false], pair: [], comparedMatchedPair: false, draft: '',
    reference: false, modelOpen: false, question: 'slip', materials: 0, guesses: {}
  };

  function crossSection(id, t) {
    const layers = id === 'b' ? ['crown', 'patty', 'patty', 'heel'] : ['crown', 'patty', 'middle', 'patty', 'heel'];
    const strokes = layers.map(layer => `<i data-layer="${layer}"></i>`).join('');
    return `<div class="bun-cross" data-sample="${id}" role="img" aria-label="${t.crossAlt[samples.indexOf(id)]}">
      <span class="bun-profile" aria-hidden="true">${strokes}</span><b aria-hidden="true">${id.toUpperCase()}</b></div>`;
  }

  function mount() {
    const card = grid.querySelector('.research-card.burger');
    const lang = document.documentElement.lang.split('-')[0];
    if (!card || card.classList.contains('bun-study') || !Object.hasOwn(copy, lang)) return;
    const title = card.querySelector(':scope > h3');
    const subtitle = card.querySelector(':scope > .research-subtitle');
    const sketch = card.querySelector(':scope > .research-card-top');
    if (!title || !sketch) return;
    const t = copy[lang];

    card.classList.add('bun-study');
    if (!card.id) card.id = 'bun-study';
    const heading = document.createElement('header');
    heading.className = 'bun-heading';
    const headingCopy = document.createElement('div');
    headingCopy.className = 'bun-heading-copy';
    headingCopy.append(title);
    if (subtitle) headingCopy.append(subtitle);
    heading.append(headingCopy, sketch);
    const opening = document.createElement('div');
    opening.className = 'bun-opening';
    const lede = document.createElement('p');
    lede.className = 'bun-lede';
    lede.textContent = t.intro;
    opening.append(heading, lede);
    card.replaceChildren(opening);

    const hunches = t.firstLabels.map((label, i) =>
      `<button type="button" class="bun-choice" data-hunch="${i}" aria-pressed="false">${label}</button>`).join('');
    const cuts = t.cutButtons.map((label, i) =>
      `<button type="button" class="bun-cut-button" data-cut="${i ? 'bottom' : 'top'}" aria-pressed="false">${label}</button>`).join('');
    const specimenButtons = samples.map((id, i) => `<button type="button" class="bun-sample" data-sample="${id}" aria-pressed="false">
      <span class="bun-letter">${id.toUpperCase()}</span><strong>${t.samples[i]}</strong><small>${t.specs[i]}</small></button>`).join('');
    const materials = t.materialLabels.map((label, i) =>
      `<label class="bun-option"><input type="checkbox" name="bun-source" value="${1 << i}"><span>${label}</span></label>`).join('');
    const queries = t.questions.map((label, i) =>
      `<label class="bun-option"><input type="radio" name="bun-question" value="${questions[i]}"><span>${label}</span></label>`).join('');
    const guesses = t.guessOptions.map((label, i) =>
      `<option value="${['', 'b', 'c', 'tie'][i]}">${label}</option>`).join('');

    card.insertAdjacentHTML('beforeend', `
      <section class="bun-bench" aria-labelledby="bun-first-title">
        <figure class="bun-board">
          <img class="bun-desk-art" alt="" loading="lazy" decoding="async">
          <figcaption class="bun-art-caption"></figcaption>
        </figure>
        <div class="bun-work">
          <div class="bun-first" data-pane="first">
            <h4 class="bun-step-title" id="bun-first-title">${t.firstTitle}</h4>
            <div class="bun-choices" role="group" aria-label="${t.firstGuess}">${hunches}</div>
            <p class="bun-live bun-hunch-reading" aria-live="polite" aria-atomic="true"></p>
            <button type="button" class="bun-begin" data-begin hidden>${t.begin}<span aria-hidden="true"> →</span></button>
          </div>
          <div class="bun-cut-work" data-pane="cut" hidden>
            <h4 class="bun-step-title" id="bun-cut-title" tabindex="-1">${t.cutTitle}</h4>
            <p class="bun-help">${t.cutIntro}</p>
            <div class="bun-cut-buttons">${cuts}</div>
            <div class="bun-scale"><div class="bun-weight-readout">
              <span>${t.bundle} <b data-weight></b></span>
              <span aria-hidden="true" class="bun-scale-mark">/</span>
              <span>${t.middle} <b>1</b></span>
            </div></div>
            <p class="bun-scale-key">${t.cutNote}</p>
            <p class="bun-live bun-cut-reading" role="status" aria-atomic="true"></p>
            <div class="bun-work-actions"><a class="bun-next-pair" href="#bun-compare" hidden>${t.nextPair}<span aria-hidden="true"> ↓</span></a>
              <button type="button" class="bun-reset" data-restart>${t.restart}</button></div>
          </div>
        </div>
      </section>
      <section class="bun-pair" id="bun-compare" aria-labelledby="bun-pair-title" hidden>
        <h4 class="bun-step-title" id="bun-pair-title" tabindex="-1">${t.pairTitle}</h4>
        <p class="bun-help">${t.pairHelp}</p>
        <div class="bun-samples" role="group" aria-labelledby="bun-pair-title">${specimenButtons}</div>
        <div class="bun-pair-response"><p class="bun-live bun-pair-feedback" role="status" aria-atomic="true"></p>
          <button type="button" class="bun-reset" data-clear-pair hidden>${t.clearPair}</button></div>
      </section>
      <section class="bun-notebook" aria-labelledby="bun-note-title" hidden>
        <h4 class="bun-step-title" id="bun-note-title">${t.noteTitle}</h4>
        <label for="bun-note">${t.noteHelp}</label>
        <textarea id="bun-note" rows="2" maxlength="800" placeholder="${t.notePlaceholder}"></textarea>
        <button type="button" class="bun-reference-button" aria-controls="bun-reference" aria-expanded="false">${t.showAnswer}</button>
        <p id="bun-reference" class="bun-reference" hidden>${t.answer}</p>
      </section>
      <details class="bun-model" hidden>
        <summary><span>${t.modelTitle}</span></summary>
        <div class="bun-model-body">
          <p class="bun-model-intro">${t.modelIntro}</p>
          <fieldset class="bun-questions"><legend>${t.questionTitle}</legend><div class="bun-options">${queries}</div></fieldset>
          <label class="bun-visitor-guess" for="bun-visitor-guess"><span>${t.visitor}</span><select id="bun-visitor-guess">${guesses}</select></label>
          <fieldset class="bun-materials"><legend>${t.materials}</legend><div class="bun-options">${materials}</div></fieldset>
          <div class="bun-evidence">
            <p class="bun-envelope-empty">${t.none}</p>
            <p class="bun-recipe" hidden>${t.recipe}</p>
            <figure class="bun-cross-sheet" hidden><div class="bun-cross-sections">${samples.map(id => crossSection(id, t)).join('')}</div>
              <figcaption>${t.crossCaption}</figcaption></figure>
          </div>
          <div class="bun-model-readings" aria-live="polite" aria-atomic="true">
            <div class="bun-prediction"><h5>${t.modelLabel}</h5><small>${t.modelNote}</small><p class="bun-model-answer"></p></div>
            <div class="bun-tasting"><h5>${t.tasting}</h5><p></p></div>
          </div>
        </div>
      </details>`);

    const find = selector => card.querySelector(selector);
    const all = selector => [...card.querySelectorAll(selector)];

    function drawTable() {
      const count = state.cuts.filter(Boolean).length;
      const art = state.making ? count + 1 : 0;
      const bench = find('.bun-bench');
      bench.dataset.phase = state.making ? (count === 2 ? 'weighed' : 'cut') : 'first';
      bench.dataset.weight = String(count);
      bench.setAttribute('aria-labelledby', state.making ? 'bun-cut-title' : 'bun-first-title');
      const picture = find('.bun-desk-art');
      const url = new URL(pictures[art], assets).href;
      if (picture.src !== url) picture.src = url;
      picture.alt = t.artAlt[art];
      find('.bun-art-caption').textContent = t.boardCaption[art];
      find('[data-pane="first"]').hidden = state.making;
      find('[data-pane="cut"]').hidden = !state.making;
      for (const button of all('[data-hunch]')) {
        button.setAttribute('aria-pressed', String(Number(button.dataset.hunch) === state.hunch));
      }
      find('.bun-hunch-reading').textContent = state.hunch === null ? '' : t.firstRead[state.hunch];
      find('[data-begin]').hidden = state.hunch === null;
      for (const [i, button] of all('[data-cut]').entries()) {
        button.setAttribute('aria-pressed', String(state.cuts[i]));
        button.textContent = state.cuts[i] ? t.undoButtons[i] : t.cutButtons[i];
      }
      find('.bun-weight-readout [data-weight]').textContent = t.weights[count];
      find('.bun-cut-reading').textContent = t.cutStatus[count];
      const balanced = state.making && count === 2;
      find('.bun-next-pair').hidden = !balanced;
      find('.bun-pair').hidden = !balanced;
      drawPair();
    }

    function drawPair() {
      const key = state.pair.slice().sort().join('');
      for (const button of all('.bun-sample')) button.setAttribute('aria-pressed', String(state.pair.includes(button.dataset.sample)));
      find('.bun-pair-feedback').textContent = t.pairReads[key] || (key ? t.pairWait : '');
      find('[data-clear-pair]').hidden = !key;
      const matched = state.making && state.cuts.every(Boolean) && key === 'bc';
      if (matched) state.comparedMatchedPair = true;
      find('.bun-notebook').hidden = !matched;
      const model = find('.bun-model');
      model.hidden = !state.comparedMatchedPair;
      if (model.hidden) {
        model.open = false;
        state.modelOpen = false;
      }
      find('#bun-reference').hidden = !state.reference;
      const reveal = find('.bun-reference-button');
      reveal.hidden = !state.draft.trim();
      reveal.setAttribute('aria-expanded', String(state.reference));
      reveal.textContent = state.reference ? t.hideAnswer : t.showAnswer;
    }

    function drawModel() {
      for (const input of all('[name="bun-source"]')) input.checked = Boolean(state.materials & Number(input.value));
      for (const input of all('[name="bun-question"]')) input.checked = input.value === state.question;
      find('#bun-visitor-guess').value = state.guesses[state.question] || '';
      find('.bun-envelope-empty').hidden = Boolean(state.materials);
      find('.bun-recipe').hidden = !(state.materials & 1);
      find('.bun-cross-sheet').hidden = !(state.materials & 2);
      find('.bun-model-answer').textContent = state.materials
        ? t.modelResponses[state.question][state.materials] : t.answerNone;
      find('.bun-tasting p').textContent = t.tests[questions.indexOf(state.question)];
    }

    card.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-hunch')) {
        state.hunch = Number(button.dataset.hunch);
        drawTable();
      } else if (button.hasAttribute('data-begin')) {
        state.making = true;
        drawTable();
        find('#bun-cut-title').focus({preventScroll:true});
      } else if (button.hasAttribute('data-cut')) {
        const i = button.dataset.cut === 'top' ? 0 : 1;
        state.cuts[i] = !state.cuts[i];
        if (!state.cuts[i]) {
          state.pair = [];
          state.comparedMatchedPair = false;
          state.reference = false;
        }
        drawTable();
      } else if (button.hasAttribute('data-restart')) {
        state.making = false;
        state.hunch = null;
        state.cuts = [false, false];
        state.pair = [];
        state.comparedMatchedPair = false;
        state.reference = false;
        drawTable();
        find('[data-hunch]').focus({preventScroll:true});
      } else if (button.matches('.bun-sample')) {
        const id = button.dataset.sample;
        if (state.pair.includes(id)) state.pair = state.pair.filter(item => item !== id);
        else state.pair = [...state.pair.slice(-1), id];
        state.reference = false;
        drawPair();
      } else if (button.hasAttribute('data-clear-pair')) {
        state.pair = [];
        state.reference = false;
        drawPair();
        find('.bun-sample').focus({preventScroll:true});
      } else if (button.matches('.bun-reference-button')) {
        state.reference = !state.reference;
        drawPair();
      }
    });
    const note = find('#bun-note');
    note.value = state.draft;
    note.addEventListener('input', () => {
      const hadDraft = Boolean(state.draft.trim());
      state.draft = note.value;
      if (hadDraft !== Boolean(state.draft.trim())) {
        state.reference = false;
        drawPair();
      }
    });
    find('.bun-model').open = state.modelOpen;
    find('.bun-model').addEventListener('toggle', event => { state.modelOpen = event.currentTarget.open; });
    find('.bun-model').addEventListener('change', event => {
      const input = event.target;
      if (input.name === 'bun-source') {
        const bit = Number(input.value);
        state.materials = input.checked ? state.materials | bit : state.materials & ~bit;
        drawModel();
      } else if (input.name === 'bun-question') {
        state.question = input.value;
        drawModel();
      } else if (input.id === 'bun-visitor-guess') {
        state.guesses[state.question] = input.value;
      }
    });
    drawTable();
    drawModel();
  }

  mount();
  new MutationObserver(mount).observe(grid, {childList:true});
})();
