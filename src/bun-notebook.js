(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;
  const assets = new URL('assets/research/bun-notebook/', document.currentScript.src);
  const recipe = 'https://www.mcdonalds.com/us/en-us/product/big-mac.html';

  const text = {
    zh: {
      status: '研究设想 · 尚未试吃',
      lede: '抽走中间那片，汉堡里少了一些面包，两块肉饼也靠近了。下一口若有不同，尝出来的是哪一种变化？',
      drawing: '半个巨无霸摊在蜡纸上。一只手拈起单独的中片，下方落着面包屑和一条卷起的薄片。',
      experiment: '一片面包，两种减法',
      controls: '原版留作参照。三份都用两块牛肉饼；生菜、芝士、酸黄瓜、洋葱和酱的用量与叠放顺序也相同。',
      fallback: '一份抽走整片中层，再合上汉堡。另一份保留中片，从顶盖和底托内侧削去等重的面包。',
      weigh: '称的是削下来的面包',
      masses: ['上盖削屑', '底托削屑', '整片中层'],
      protocol: '组装前用同一台秤，空盘归零。先称整片中层，再边削边称两份削屑，直到合重与中片一致。切面只示意切口，实际重量待测。',
      contrast: '保留中片，咬下第一口时，肉饼会不会更少滑动？两组减去的面包等重。若表现不同，还要考虑切法怎样改变了接触面和面包分布。',
      model: '让模型先猜，再端上桌',
      analogy: '删去同样多的 token，留下哪些内容相邻，取决于删的是哪一段。我想把食材说明和三份实物的截面图交给 LLM，看它能否预判同等减量、不同切法的后果。试吃检验食物预测，token 的作用仍需另做文本实验。',
      sheet: '打开给 LLM 的提问单',
      prompt: '请根据随附的食材说明和三份实际样品的截面照片，比较完整原版、抽掉中片并合拢、保留中片但从顶底内侧等重削薄三种做法。肉饼和夹料的用量、顺序相同。\n\n请分别预测风味与原版的接近程度、被认作巨无霸的可能性、拿起并咬下时的稳定性，以及不同口感偏好的人可能更喜欢哪份。每项写出预期方向、依据和不确定之处。资料不足时可以答“无法判断”。',
      copy: '复制提问', copied: '已复制', select: '提问已选中，可手动复制',
      tasting: '怎样和试吃对照',
      plan: '先保存模型的回答，再将三份样品编码、随机呈样。先不提示名称，记下试吃者认出什么，再给原版作风味参照。四项分开记录，最后揭码逐项核对。',
      measures: [
        ['风味相似度', '味道和原版有多接近？'],
        ['巨无霸辨识度', '不看名称，会认作哪款？'],
        ['结构稳定性', '拿起、咬下时，夹层会滑移或散开吗？'],
        ['个人喜好', '你还想吃哪一份，为什么？']
      ],
      source: '巨无霸配料说明'
    },
    en: {
      status: 'Proposed study · Before tasting',
      lede: 'Slip out the middle slice. There is less bread, and the patties sit closer together. If the next bite feels different, which change are you tasting?',
      drawing: 'Half a Big Mac rests on wax paper. A hand lifts a separate plain middle slice above falling crumbs and a curl of bread.',
      experiment: 'Two cuts, the same bread mass',
      controls: 'Keep an intact Big Mac as the reference. All three get two patties, with the same amounts of lettuce, cheese, pickles, onion and sauce in the same order.',
      fallback: 'Remove the middle slice and close one burger. In the other, keep the middle slice and shave the same mass from the inner faces of the top and bottom buns.',
      weigh: 'Weigh what comes off',
      masses: ['Top shavings', 'Bottom shavings', 'Middle slice'],
      protocol: 'Before assembly, tare the empty dish on the same scale. Weigh the middle slice, then shave and weigh the two portions until their combined mass matches it. The drawing shows where to cut. Weights have yet to be measured.',
      contrast: 'Would the patties slip less on the first bite if the middle slice stayed in place? Both cuts remove the same mass of bread. Any difference could reflect the changed contact surfaces or where the remaining bread sits.',
      model: 'Ask the model before serving',
      analogy: 'Deleting the same number of tokens can bring different passages together. Here I’ll give an LLM the ingredient description and photos of the three actual cross-sections. Can it anticipate what changes when the same mass comes from different places? Tasting tests its food predictions. Its use of tokens needs a separate text experiment.',
      sheet: 'Open the prompt for the LLM',
      prompt: 'Using the ingredient description and cross-section photographs of the three prepared samples, compare the intact original, a burger closed after removing the middle slice, and one with that slice intact but the same mass shaved from the inner faces of the outer buns. The patties and fillings have the same amounts and order.\n\nPredict flavor similarity to the original, recognizability as a Big Mac, stability when lifted and bitten, and which version people with different texture preferences might favor. For each, give your expected direction, reasoning and uncertainty. Say “cannot tell” where the evidence is insufficient.',
      copy: 'Copy prompt', copied: 'Copied', select: 'Prompt selected for manual copying',
      tasting: 'How the tasting will work',
      plan: 'Save the model’s answers first. Code the three samples and vary the serving order at random. Ask tasters what they recognize before naming the burger, then provide the original for the flavor comparison. Reveal the codes after recording four separate judgments.',
      measures: [
        ['Flavor similarity', 'How close is the flavor to the original?'],
        ['Big Mac identity', 'What would you call it without the name?'],
        ['Structural stability', 'Do layers slip or fall apart as you lift it and bite?'],
        ['Personal preference', 'Which would you eat again, and why?']
      ],
      source: 'Big Mac ingredients'
    }
  };
  let promptOpen = false;

  function mount() {
    const card = grid.querySelector('article.burger');
    if (!card || card.classList.contains('bun-notebook')) return;
    const lang = document.documentElement.lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    const t = text[lang];
    const title = card.querySelector('h3');
    const icon = card.querySelector('.research-card-top');
    if (!title || !icon) return;
    card.classList.add('bun-notebook');
    card.id = 'bun-study';
    card.setAttribute('aria-labelledby', title.id);
    card.innerHTML = `
      <div class="bun-leaf" dir="ltr" lang="${lang}">
        <header class="bun-opening">
          <div class="bun-question">
            <div class="bun-lockup"></div>
            <p class="bun-status">${t.status}</p>
            <p class="bun-lede">${t.lede}</p>
          </div>
          <figure class="bun-observation"><img src="${assets}observation.webp"
            srcset="${assets}observation-small.webp 640w, ${assets}observation.webp 1200w"
            sizes="(max-width: 710px) 89vw, (max-width: 1200px) 45vw, 530px"
            width="1200" height="600" loading="lazy" decoding="async" alt="${t.drawing}"></figure>
        </header>
        <section class="bun-experiment" aria-labelledby="bun-cuts-title">
          <h4 id="bun-cuts-title">${t.experiment}</h4>
          <p class="bun-controls-note">${t.controls}</p>
          <div data-bun-comparison><p>${t.fallback}</p></div>
          <aside class="bun-weighing" aria-labelledby="bun-weigh-title">
            <img src="${assets}weighing.webp" width="180" height="90" loading="lazy" decoding="async" alt="">
            <div class="bun-scale-record">
              <h5 id="bun-weigh-title">${t.weigh}</h5>
              <p class="bun-equation"><span>${t.masses[0]}</span> + <span>${t.masses[1]}</span> = <span>${t.masses[2]}</span></p>
              <p class="bun-protocol">${t.protocol}</p>
            </div>
          </aside>
          <p class="bun-inference">${t.contrast}</p>
        </section>
        <div class="bun-method">
          <section aria-labelledby="bun-prompt-title">
            <h4 id="bun-prompt-title">${t.model}</h4>
            <p>${t.analogy}</p>
            <details class="bun-prompt"${promptOpen ? ' open' : ''}>
              <summary>${t.sheet}</summary>
              <div class="bun-slip"><p class="bun-prompt-text"></p>
                <button type="button" class="bun-copy">${t.copy}</button>
                <span class="bun-copy-status" role="status" aria-live="polite"></span>
              </div>
            </details>
          </section>
          <section aria-labelledby="bun-tasting-title">
            <h4 id="bun-tasting-title">${t.tasting}</h4>
            <p>${t.plan}</p>
            <dl class="bun-measures">${t.measures.map(([name, question]) => `<div><dt>${name}</dt><dd>${question}</dd></div>`).join('')}</dl>
          </section>
        </div>
        <footer class="bun-source"><a href="${recipe}">${t.source}<span aria-hidden="true"> ↗</span></a></footer>
      </div>`;
    if (lang === 'zh') {
      const heading = title.textContent;
      const split = heading.indexOf('冗余');
      if (split > 0) {
        title.textContent = heading.slice(0, split);
        const phrase = document.createElement('span');
        phrase.className = 'bun-title-phrase';
        phrase.textContent = heading.slice(split);
        title.append(phrase);
      }
    }
    card.querySelector('.bun-lockup').append(title, icon);
    const prompt = card.querySelector('.bun-prompt');
    const contents = prompt.querySelector('.bun-prompt-text');
    contents.textContent = t.prompt;
    prompt.addEventListener('toggle', () => { if (prompt.isConnected) promptOpen = prompt.open; });
    prompt.querySelector('button').addEventListener('click', async () => {
      const status = prompt.querySelector('[role="status"]');
      try {
        await navigator.clipboard.writeText(t.prompt);
        status.textContent = t.copied;
      } catch {
        const selection = window.getSelection();
        if (!selection) return;
        const range = document.createRange();
        range.selectNodeContents(contents);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = t.select;
      }
    });
  }

  mount();
  new MutationObserver(mount).observe(grid, {childList:true});
})();