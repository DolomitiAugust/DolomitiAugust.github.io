const text = {
  zh: {
    intro: [
      '两份巨无霸少掉同样重的面包。把中间那片整片抽走，和从外侧两片各削去一些，吃起来会一样吗？',
      '做语言模型的消融实验时，我会删去部分 token，看判断怎么变。这里也要分开看：究竟是面包少了，还是少在了不同位置？'
    ],
    samples: [
      ['原版', '三片面包照原样叠好。后面说“更像原版”，就以这一份为参照。', '原版巨无霸侧面示意，中间面包隔开上下两层夹料。'],
      ['抽中片', '整片抽走中间面包，顶包、底包不动。面包变少了，夹料之间也少了一层间隔。', '取下完整的中间面包，露出原来由它隔开的两层夹料。'],
      ['削外层', '中间面包留着，从顶包和底包的内侧各削去一些。这样可以减去同样重的面包，同时保留中间的分隔。', '中间面包保留，顶包和底包的内侧各削去一薄片。']
    ],
    controlTitle: '先称，再合上',
    controls: '把削下的两片一起称，调到与抽出的整片中包等重。三份汉堡的夹料用量和顺序一致。图里的厚薄只作示意，实际以秤为准。',
    weightAlt: '分别称取整片中间面包和两片外层削片。',
    question: '若要固定少掉的面包量，该比较哪两份？',
    pairs: [
      ['原版与抽中片', '这组能看出抽走中片的总影响。面包总量和夹层位置一起变了，两者各起多大作用还分不开。'],
      ['原版与削外层', '这组能看出削薄外层的总影响。中间位置保留了，但面包总量和外层厚度同时改变。'],
      ['抽中片与削外层', '这两份减去的面包等重，可以比较减在中间或外层有什么差别。接触面积、受力和吸汁也会随切法改变，这组对照还分不开它们。']
    ],
    forecastTitle: '第一口之前，我的预测',
    forecasts: [
      '两份改法的风味可能同样接近原版，但留着中片的那份，可能更容易在盲尝时被认成巨无霸。要是抽中片的辨识率相同或更高，后半句就站不住。',
      '我预计留着中片，第一口后夹料相对滑动会小一些。如果削薄的顶包或底包先塌了，结果也可能反过来。'
    ],
    testTitle: '让模型先答，再请人试吃',
    packetAlt: '交给模型的材料示意，包括三份汉堡的食材说明和同角度截面图。',
    test: [
      '先给模型三份食材说明和同角度拍的截面图，请它分别预测风味接近程度和第一口后的夹料滑动，并写一句依据。在任何试吃评分出来前，保存它的回答。',
      '试吃时给三份样品编码，在不同试吃者之间变换出样顺序。先不报品牌，请每个人说像什么汉堡，再给原版作风味参照。约定相同握法，记录第一口前后夹料相对面包的位移，以及有没有滑落。最后单独问本人更喜欢哪份。'
    ],
    measuresTitle: '试吃时分开记四件事',
    measures: [
      ['风味相似度', '以原版为参照，味道有多接近。'],
      ['巨无霸辨识度', '不提示品牌时，多少人能主动说出巨无霸。'],
      ['结构稳定性', '第一口前后，夹料移动了多远，有没有滑落。'],
      ['个人喜好', '试吃者本人更想再吃哪一份。']
    ]
  },
  en: {
    intro: [
      'Take the same weight of bread out of two Big Macs. If you remove the middle slice from one and shave the outer buns of the other, which still tastes like the original?',
      'In a language-model ablation, I remove tokens and see how the answer changes. Here I want to tell the amount of bread removed apart from its place in the stack.'
    ],
    samples: [
      ['Original', 'Keep all three pieces of bread. This is the reference for every judgment about resemblance.', 'The original Big Mac, with the middle slice separating the upper and lower fillings.'],
      ['Middle out', 'Lift out the whole middle slice. The outer buns stay intact, but there is less bread and the fillings no longer have a layer between them.', 'The middle slice lifts out from between the two layers of filling.'],
      ['Outer buns shaved', 'Keep the middle slice and shave bread from the inside of the top and bottom buns. This removes the same weight of bread while keeping the middle divider.', 'The middle slice stays in place, with a thin shaving taken from each outer bun.']
    ],
    controlTitle: 'Weigh the cuts before reassembly',
    controls: 'Weigh the two shavings together and trim until they match the removed middle slice. Use the same amounts and order of fillings in all three samples. The drawings illustrate the cuts. The scale sets the actual amount.',
    weightAlt: 'Weighing the middle slice and the two shavings from the outer buns.',
    question: 'Which pair keeps the amount of bread removed the same?',
    pairs: [
      ['Original and middle out', 'This measures the overall effect of removing the middle slice. Bread quantity and the division between the fillings change together.'],
      ['Original and outer buns shaved', 'This measures the overall effect of shaving the outer buns. The middle stays in place, but total bread and outer-bun thickness both change.'],
      ['Middle out and outer buns shaved', 'Both lose the same weight of bread, so this compares removing it from the middle or the outside. The cuts also change contact area, load distribution and sauce absorption. This pair cannot isolate those mechanisms.']
    ],
    forecastTitle: 'My predictions before the first bite',
    forecasts: [
      'The two cuts may taste equally close to the original. Keeping the middle slice may still make a Big Mac easier to recognise blind. Equal or better recognition with the middle removed would challenge that prediction.',
      'I expect less filling movement after the first bite when the middle stays in place. If a thinned outer bun buckles first, the order could reverse.'
    ],
    testTitle: 'Ask the model before the tasting',
    packetAlt: 'A sketch of the model inputs, with an ingredient list and a cross-section photographed at the same angle for each sample.',
    test: [
      'Give the model the ingredient notes and a cross-section taken from the same angle for each sample. Ask how close each will taste to the original and how far the fillings will shift on the first bite. Save the predictions and a sentence of reasoning before anyone scores a sample.',
      'Code the samples and vary the serving order between tasters. Before naming the brand, ask what burger each reminds them of. Then give them the original as a flavour reference. Agree on one grip and record how far the fillings move relative to the bread between the start and end of the first bite, including anything that falls out. Ask each taster separately which they would choose to eat again.'
    ],
    measuresTitle: 'Four entries in the tasting notes',
    measures: [
      ['Flavour similarity', 'How closely the taste matches the original.'],
      ['Big Mac recognition', 'How many tasters name a Big Mac without a brand cue.'],
      ['Structural stability', 'How far the fillings shift on the first bite and whether anything falls out.'],
      ['Personal preference', 'Which sample each taster would like to eat again.']
    ]
  }
};

const sampleIds = ['whole', 'middle', 'outer'];
const pairs = ['whole-middle', 'whole-outer', 'middle-outer'];
const image = (id, description, escape) => `<img src="./assets/research/bun-story/${id}.webp" alt="${escape(description)}" loading="lazy" decoding="async">`;

export function renderBunStory(item, language, sketch, escape) {
  const lang = language === 'zh' ? 'zh' : 'en';
  const copy = text[lang];
  const paragraphs = items => items.map(value => `<p>${escape(value)}</p>`).join('');
  const specimens = copy.samples.map(([label, reason, alt], index) => {
    const id = sampleIds[index];
    return `<figure class="bun-specimen" data-sample="${id}">${image(id, alt, escape)}<figcaption><h4>${escape(label)}</h4><p>${escape(reason)}</p></figcaption></figure>`;
  }).join('');
  const choices = copy.pairs.map(([label, note], index) =>
    `<label><input type="radio" name="bun-pair" value="${pairs[index]}" data-note="${escape(note)}" aria-controls="bun-comparison-note"><span>${escape(label)}</span></label>`
  ).join('');
  const definitionList = items => items.map(([term, definition]) =>
    `<div><dt>${escape(term)}</dt><dd>${escape(definition)}</dd></div>`
  ).join('');
  return `<article id="burger-study" class="research-card burger bun-story" lang="${lang}" dir="ltr" aria-labelledby="research-title-burger">
    <header class="bun-heading"><h3 id="research-title-burger" lang="${escape(language)}" dir="auto">${escape(item.title)}</h3><div class="research-card-top" aria-hidden="true">${sketch}</div></header>
    <div class="bun-intro">${paragraphs(copy.intro)}</div>
    <div class="bun-specimens">${specimens}</div>
    <figure class="bun-controls">${image('weigh', copy.weightAlt, escape)}<figcaption><h4>${escape(copy.controlTitle)}</h4><p>${escape(copy.controls)}</p></figcaption></figure>
    <section class="bun-comparison" aria-labelledby="bun-question"><fieldset disabled><legend id="bun-question">${escape(copy.question)}</legend><div class="bun-options">${choices}</div></fieldset><p class="bun-comparison-note" id="bun-comparison-note" role="status"></p><noscript><dl>${definitionList(copy.pairs)}</dl></noscript></section>
    <section class="bun-prediction" aria-labelledby="bun-forecast"><h4 id="bun-forecast">${escape(copy.forecastTitle)}</h4>${paragraphs(copy.forecasts)}</section>
    <section class="bun-test" aria-labelledby="bun-test-title"><div class="bun-packet">${image('packet', copy.packetAlt, escape)}</div><div class="bun-test-copy"><h4 id="bun-test-title">${escape(copy.testTitle)}</h4>${paragraphs(copy.test)}</div></section>
    <section class="bun-measures" aria-labelledby="bun-measures-title"><h4 id="bun-measures-title">${escape(copy.measuresTitle)}</h4><dl>${definitionList(copy.measures)}</dl></section>
  </article>`;
}
