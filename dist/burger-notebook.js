(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;
  const script = document.currentScript;
  const path = (key, file) => script.dataset[key] ||
    new URL('assets/research/burger-notebook/' + file + '.webp', script.src || document.baseURI).href;
  const plates = [path('reference', 'reference-cutaway'), path('lift', 'lift-middle'), path('shave', 'shave-and-weigh')];
  const notes = path('notes', 'tasting-notes');

  const copy = {
    zh: {
      status: '巨无霸 · 试吃实验设计',
      lead: '抽掉中间那片面包，两块肉饼就靠近了。',
      question: '面包也少了一片。如果第一口尝起来变了，是因为面包少了，还是因为两块肉饼之间少了一层？',
      token: '语言模型把文字分成叫作 token 的小单位。删去一段文字，可以追问原意还剩多少。这也引出了餐桌上的问题。同样少掉一些面包，删在哪里，会不会影响我们认出这一口？',
      prep: '三份汉堡，只动面包',
      variants: ['完整原版', '抽去中片', '削薄外层'],
      descriptions: [
        '保留三层面包和两块肉饼，留下原版的味道与层次作参照。',
        '取出完整中片，称重后把汉堡合上。两块肉饼之间少了一层面包。',
        '保留中片，从顶包和底包的内侧削下薄片。把薄片合在一起称，直到与取出的中片等重。'
      ],
      alts: [
        '完整巨无霸的截面，两块肉饼分在整片中层面包上下。',
        '手指把完整的中片抽离上下两组夹料，面包屑从边缘落下。',
        '翻开的外层面包露出内侧，刀口前卷起一片面包；天平用来核对削片和中片的质量。'
      ],
      fixed: '三组会使用相同份量、相同顺序的夹料。图中厚薄只作示意，等重以称量为准。削切可能改变表面积、受力和吸汁情况。',
      compare: '哪两份能比较删减的位置？',
      invitation: '选两份样品，看看面包的用量和位置分别发生了什么变化。',
      labels: ['第一份', '第二份'],
      mass: '面包用量', middle: '肉饼之间',
      pairs: {
        '01': ['抽中片的一份少了一整片', '只有原版保留中片', '这对能告诉我们抽掉中片的整体影响。即使尝出差异，少掉的面包和改变的间隔仍混在一起。'],
        '02': ['削外层的一份少了面包', '两份都保留中片', '这对能检验保留中片、只削外层时会怎样。外层面包也变薄了，拿起时的支撑可能随之改变。'],
        '12': ['两份移除的面包等重', '只有削外层的一份保留中片', '这对把移除的质量配平了，能比较两种删减位置。即使风味或稳定性有差异，还得考虑削切改变表面积、受力和吸汁的可能。']
      },
      predict: '同样少了面包，第一口会一样吗？',
      hypothesis: '如果面包和肉的比例主导风味，两份等重删减的样品可能尝起来很接近。如果中片能托住夹料，保留它的那份可能更稳，也可能更容易被认成巨无霸。哪一份更好吃，要另问。',
      test: '模型先看截面，人再尝第一口',
      model: '试吃前，我会把食材说明、称量记录和同角度拍的截面照片交给多模态语言模型（LLM），请它预测哪份尝着最像原版、哪份最容易被人认出、哪份夹料最容易滑动，写下理由和拿不准之处。先封存回答，再看只凭这些材料，模型能预判哪些入口后的差异。',
      tasting: '样品会用无品牌包装、随机编号并打乱上样顺序。试吃者会先在不知道菜名时辨认；之后再尝标明的原版作风味参照。各组从制作到试吃的时间尽量一致。',
      noteAlt: '封好的预测、素纸包裹的试吃样品和一张空白记录单摆在一起。',
      metrics: [
        ['风味相似度', '对照原版，面包、肉和酱的味道有多接近？'],
        ['巨无霸辨识度', '没看菜名时，你觉得这是哪款汉堡？也可以答“认不出”。'],
        ['结构稳定性', '用同样握法咬第一口，夹料移了多少？有没有掉出来？'],
        ['个人喜好', '三份都尝过，你更愿意再吃哪一份？']
      ],
      finish: '我会逐项对照预测和试吃记录。如果保留中片的那份并没有更稳，就要重新考虑“中片托住夹料”的解释。个人喜好会单列，最想再吃的一份未必最像原版。',
      source: '原版食材说明 · 麦当劳中国'
    },
    en: {
      status: 'Big Mac · A planned tasting study',
      lead: 'Pull out the middle bun and the two patties sit closer together.',
      question: 'You also have one less slice of bread. If the first bite tastes different, is it the amount of bread or the missing layer between the patties?',
      token: 'Language models read text in units called tokens. After a passage is cut, how much of its meaning survives? At the table, the question becomes: if we remove the same weight of bread, does where we take it from change how we recognise a bite?',
      prep: 'Three burgers, two ways to remove bread',
      variants: ['Intact original', 'Middle slice out', 'Outer buns shaved'],
      descriptions: [
        'Keep all three pieces of bun and both patties as the reference for flavour and structure.',
        'Lift out the entire middle slice, weigh it and close the burger. The bread between the patties is gone.',
        'Keep the middle slice. Shave the inner faces of the crown and heel, weighing the shavings together until they match the removed slice.'
      ],
      alts: [
        'Cross-section of an intact Big Mac, with one patty on either side of the middle bun.',
        'Fingers lift out the whole middle slice between the two sets of fillings. A few crumbs fall from the edge.',
        'The blade lifts a curled shaving from the inner face of an outer bun. A balance compares the shavings with the middle slice.'
      ],
      fixed: 'The amounts and order of the fillings will stay the same. The thicknesses are schematic. A scale will establish equal mass. Cutting may change surface area, pressure and sauce absorption.',
      compare: 'Which pair tests where the cut is made?',
      invitation: 'Choose two samples. What changes in the amount of bread and in the space between the patties?',
      labels: ['First sample', 'Second sample'],
      mass: 'Amount of bread', middle: 'Between the patties',
      pairs: {
        '01': ['The middle-out version loses a whole slice', 'Only the original has the middle layer', 'This pair tests the overall effect of taking out the middle. A difference in taste could come from less bread, the changed spacing, or both.'],
        '02': ['The shaved version has less bread', 'Both keep the middle layer', 'This pair tests shaving the outer buns while retaining the separator. The thinner outer buns may also flex differently in the hand.'],
        '12': ['Equal weight removed in both', 'Only the shaved version keeps the middle', 'With the removed mass matched, we can compare the two cut locations. Shaving also changes the cut surface and may alter how the bun carries pressure or absorbs sauce.']
      },
      predict: 'Same weight removed, same first bite?',
      hypothesis: 'If the bread-to-meat ratio drives flavour, the two reduced versions may taste much alike. If the middle slice supports the fillings, the version that keeps it may slip less. Its familiar layers might also make it easier to identify. People may still prefer the other one.',
      test: 'The model sees the cross-section. The taster gets a bite.',
      model: 'Before the tasting, I will give a multimodal language model (LLM) the ingredient descriptions, weights and cross-sections photographed from the same angle. I will ask which sample will taste most like the original, which people will recognise, and which will slip. I will save its reasons and uncertainties before anyone tastes, to see what a recipe and a photograph let it anticipate.',
      tasting: 'Samples will be served in plain wrappers, with random codes and in shuffled order. Tasters will identify them before hearing the product name. A labelled original will then serve as the flavour reference. I will match the time from preparation to tasting as closely as possible.',
      noteAlt: 'A sealed prediction, a plain sample wrapper and an unfilled tasting sheet.',
      metrics: [
        ['Flavour similarity', 'Compared with the reference, how similar are the tastes of bread, beef and sauce?'],
        ['Big Mac identity', 'Without the name, which burger do you think it is? “I can’t tell” is a valid answer.'],
        ['Structural stability', 'With the same grip, how far do the fillings slip on the first bite? Does any fall out?'],
        ['Personal preference', 'After tasting all three, which would you choose to eat again?']
      ],
      finish: 'I will compare each prediction with the corresponding tasting record. If keeping the middle does not improve stability, the support hypothesis needs another look. Preference gets its own entry. A favourite may taste less like the original.',
      source: 'Original ingredients · McDonald’s China'
    }
  };

  // The comparison follows the recipes, whichever order the reader selects them in.
  const pair = [0, 1];
  function mount() {
    const card = grid.querySelector('.research-card.burger');
    const language = document.documentElement.lang.split('-')[0];
    const t = copy[language];
    if (!card || !t || card.classList.contains('burger-notebook')) return;
    const title = card.querySelector(':scope > h3');
    const icon = card.querySelector(':scope > .research-card-top');
    if (!title || !icon) return;

    card.id = 'burger-notebook';
    card.classList.add('burger-notebook');
    card.setAttribute('aria-labelledby', title.id);
    const header = document.createElement('header');
    header.className = 'bn-heading';
    const titleGroup = document.createElement('div');
    titleGroup.className = 'bn-title-group';
    titleGroup.append(title, icon);
    const subtitle = document.createElement('p');
    subtitle.className = 'bn-status';
    subtitle.textContent = t.status;
    header.append(titleGroup, subtitle);
    card.replaceChildren(header);
    card.insertAdjacentHTML('beforeend', `
      <div class="bn-opening"><p class="bn-lead">${t.lead}</p><p>${t.question}</p><p class="bn-token">${t.token}</p></div>
      <section class="bn-specimens" aria-labelledby="bn-prep"><h4 id="bn-prep" class="bn-rule">${t.prep}</h4>
        <div class="bn-plates">${t.variants.map((name, i) => `<figure class="bn-plate">
          <img src="${plates[i]}" width="900" height="600" loading="lazy" decoding="async" alt="${t.alts[i]}">
          <figcaption><h5>${name}</h5><p>${t.descriptions[i]}</p></figcaption>
        </figure>`).join('')}</div>
        <p class="bn-fixed">${t.fixed}</p>
      </section>
      <section class="bn-bench" aria-labelledby="bn-compare"><div class="bn-pair-form">
        <h4 id="bn-compare">${t.compare}</h4><p>${t.invitation}</p>
        <div class="bn-picks">${t.labels.map((label, i) => `<label for="bn-${i ? 'right' : 'left'}">
          <span>${label}</span><select id="bn-${i ? 'right' : 'left'}" aria-controls="bn-reading">${t.variants.map((v, j) => `<option value="${j}">${v}</option>`).join('')}</select>
        </label>`).join('')}</div></div>
        <div id="bn-reading" class="bn-reading" role="status" aria-live="polite" aria-atomic="true"></div>
      </section>
      <section class="bn-hypothesis" aria-labelledby="bn-predict"><h4 id="bn-predict">${t.predict}</h4><p>${t.hypothesis}</p></section>
      <section class="bn-verification" aria-labelledby="bn-test">
        <div class="bn-protocol"><h4 id="bn-test">${t.test}</h4><p>${t.model}</p><p>${t.tasting}</p></div>
        <img class="bn-notes-art" src="${notes}" width="800" height="533" loading="lazy" decoding="async" alt="${t.noteAlt}">
        <dl class="bn-metrics">${t.metrics.map(([label, q]) => `<div><dt>${label}</dt><dd>${q}</dd></div>`).join('')}</dl>
        <p class="bn-finish">${t.finish}</p>
      </section>
      <a class="bn-source" href="https://www.mcdonalds.com.cn/know_your_icon/big-mac-star-product">${t.source}</a>`);

    const controls = [...card.querySelectorAll('.bn-picks select')];
    const reading = card.querySelector('#bn-reading');
    function update() {
      controls.forEach((select, side) => {
        select.value = String(pair[side]);
        for (const option of select.options) option.disabled = Number(option.value) === pair[1 - side];
      });
      const key = [...pair].sort().join('');
      const [mass, middle, inference] = t.pairs[key];
      reading.innerHTML = `<dl><div><dt>${t.mass}</dt><dd>${mass}</dd></div><div><dt>${t.middle}</dt><dd>${middle}</dd></div></dl><p>${inference}</p>`;
    }
    controls.forEach((select, side) => select.addEventListener('change', () => {
      const next = Number(select.value);
      if (next !== pair[1 - side]) pair[side] = next;
      update();
    }));
    update();
  }

  mount();
  new MutationObserver(mount).observe(grid, {childList:true});
})();
