const text = {
  zh: {
    intro: [
      '抽掉巨无霸中间那片面包，再把汉堡合上，两块肉饼就靠近了。如果味道变了，是面包少了，还是两层夹料挨得更近了？',
      '我想再做一份，留着中片，从外层削去同样重的面包。这借用了语言模型消融实验的思路。模型以 token 为单位处理文本，删去一段输入后，可以看原意保留了多少，模型的判断又变了没有。'
    ],
    samples: [
      ['原版', '三片面包照原样叠好。后面说“更像原版”，就以这一份为参照。', '原版巨无霸侧面示意，中间面包隔开上下两层夹料。'],
      ['抽中片', '整片抽走中间面包，顶包、底包不动。面包变少了，夹料之间也少了一层间隔。', '取下完整的中间面包，露出原来由它隔开的两层夹料。'],
      ['削外层', '中间面包留着，从顶包和底包的内侧各削去一些。这样可以减去同样重的面包，同时保留中间的分隔。', '中间面包保留，顶包和底包的内侧各削去一薄片。']
    ],
    controlTitle: '先称，再合上',
    controls: '把上下削片放在一起称，调到与取出的中片等重。三份汉堡的夹料用量和顺序一致。图里的厚薄只作示意，实际以秤为准。',
    limits: '削切还可能改变面包与夹料的接触面积、面包的受力和吸汁情况。即使减重相同，也只能比较这两种改法，单靠这一组分不清是哪种机制造成了差异。',
    weightAlt: '分别称取整片中间面包和两片外层削片。',
    question: '若要固定少掉的面包量，该比较哪两份？',
    choose: '选一对，看看它能回答什么，还有什么没法确定。',
    pairs: [
      ['原版与抽中片', '这组能看出抽走中片的总影响。面包总量和夹层位置一起变了，两者各起多大作用还分不开。'],
      ['原版与削外层', '这组能看出削薄外层的总影响。中间位置保留了，但面包总量和外层厚度同时改变。'],
      ['抽中片与削外层', '这两份减去的面包等重，可以比较减在中间或外层有什么差别。若表现不同，具体原因还需要另做实验。']
    ],
    forecastTitle: '第一口之前，我的预测',
    forecasts: [
      '两种改法吃起来可能都和原版差不多。留着中片的那份，可能更容易在盲尝时被认成巨无霸。要是抽掉中片后仍有同样多的人认出来，甚至更多，这个预测就站不住。',
      '我预计留着中片，第一口后夹料相对滑动会小一些。如果削薄的顶包或底包先塌了，结果也可能反过来。'
    ],
    testTitle: '让模型先答，再请人试吃',
    packetAlt: '夹着截面图的材料卡，旁边是待填写的试吃记录和铅笔。',
    test: [
      '试吃前，我会把三份食材说明和同角度拍的截面图交给模型，请它分别预测风味接近程度和第一口后的夹料滑动，并写一句依据。我会先保存回答，再开始试吃。',
      '我会给三份样品编码，在不同试吃者之间变换出样顺序。先不报品牌，请每个人说吃到的像什么汉堡。等三份都辨认完，再给原版作风味参照。大家会用相同握法，我会记录第一口前后夹料相对面包移动了多少，有没有滑落，再单独问本人更喜欢哪份。',
      '最后，我会把模型事先的预测和真实试吃评价逐项对照，看看哪些变化仅凭图文就能预见，哪些会猜错。'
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
      'Take out the middle slice of a Big Mac and close it again. The two beef patties sit closer together. If the flavour changes, is that because there is less bread, or because the two layers of filling are closer?',
      'I would make a third version that keeps the middle slice and loses the same weight of bread from the outer buns. The idea comes from language-model ablation experiments. A model processes text in units called tokens. Remove part of an input and you can test how much meaning survives and whether the model changes its judgment.'
    ],
    samples: [
      ['Original', 'Keep all three pieces of bread. This is the reference for every judgment about resemblance.', 'The original Big Mac, with the middle slice separating the upper and lower fillings.'],
      ['Middle out', 'Lift out the whole middle slice. The outer buns stay intact, but there is less bread and the fillings no longer have a layer between them.', 'The middle slice lifts out from between the two layers of filling.'],
      ['Outer buns shaved', 'Keep the middle slice and shave bread from the inside of the top and bottom buns. This removes the same weight of bread while keeping the middle divider.', 'The middle slice stays in place, with a thin shaving taken from each outer bun.']
    ],
    controlTitle: 'Weigh the cuts before reassembly',
    controls: 'Weigh the two shavings together and trim until they match the removed middle slice. Use the same amounts and order of fillings in all three samples. The drawings illustrate the cuts. The scale sets the actual amount.',
    limits: 'Cutting can also change the area in contact with the fillings, the way the buns bear weight and how they absorb sauce. Matching the weight lets us compare these two cuts, but it cannot isolate any one mechanism.',
    weightAlt: 'Weighing the middle slice and the two shavings from the outer buns.',
    question: 'Which pair keeps the amount of bread removed the same?',
    choose: 'Choose a pair to see what it can tell you and what it leaves open.',
    pairs: [
      ['Original and middle out', 'This measures the overall effect of removing the middle slice. Bread quantity and the division between the fillings change together.'],
      ['Original and outer buns shaved', 'This measures the overall effect of shaving the outer buns. The middle stays in place, but total bread and outer-bun thickness both change.'],
      ['Middle out and outer buns shaved', 'Both lose the same weight of bread, so this compares removing it from the middle or the outside. If they behave differently, another test would be needed to explain why.']
    ],
    forecastTitle: 'My predictions before the first bite',
    forecasts: [
      'The two cuts may taste equally close to the original. Keeping the middle slice may still make a Big Mac easier to recognise blind. Equal or better recognition with the middle removed would challenge that prediction.',
      'I expect less filling movement after the first bite when the middle stays in place. If a thinned outer bun buckles first, the order could reverse.'
    ],
    testTitle: 'Ask the model before the tasting',
    packetAlt: 'A cross-section picture clipped to a materials card, beside a blank tasting record and a pencil.',
    test: [
      'Before the tasting, I will give the model ingredient notes and a cross-section photographed from the same angle for each sample. I will ask how close each will taste to the original and how far its fillings will shift on the first bite, then save the predictions and a sentence of reasoning before anyone tastes a sample.',
      'I will code the samples and vary the serving order between tasters. I will ask what burger each sample reminds them of, without naming the brand. Only after they identify all three will I give them the original as a flavour reference. Everyone will use the same grip. I will record how far the fillings move relative to the bread on the first bite, whether anything falls out, and which sample each person would choose to eat again.',
      'I will then compare the predictions, item by item, with the tasting notes to find out which changes the model can anticipate from descriptions and pictures alone, and where it guesses wrong.'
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
  const title = escape(item.title).replace(/(中间面包)(是冗余\s*Token\s*吗[？?])/u, '<span class="bun-title-phrase">$1</span><wbr><span class="bun-title-phrase">$2</span>');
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
    <header class="bun-heading"><h3 id="research-title-burger" lang="${escape(language)}" dir="auto">${title}</h3><div class="research-card-top" aria-hidden="true">${sketch}</div></header>
    <div class="bun-intro">${paragraphs(copy.intro)}</div>
    <div class="bun-specimens">${specimens}</div>
    <figure class="bun-controls">${image('weigh', copy.weightAlt, escape)}<figcaption><h4>${escape(copy.controlTitle)}</h4><p>${escape(copy.controls)}</p><p>${escape(copy.limits)}</p></figcaption></figure>
    <section class="bun-comparison" aria-labelledby="bun-question"><fieldset disabled><legend id="bun-question">${escape(copy.question)}</legend><div class="bun-options">${choices}</div></fieldset><p class="bun-comparison-note" id="bun-comparison-note"><span class="bun-note-current" role="status" data-prompt="${escape(copy.choose)}">${escape(copy.choose)}</span><span class="bun-note-reserve" hidden aria-hidden="true">${[copy.choose, ...copy.pairs.map(([, note]) => note)].map(note => `<span>${escape(note)}</span>`).join('')}</span></p><noscript><dl>${definitionList(copy.pairs)}</dl></noscript></section>
    <section class="bun-prediction" aria-labelledby="bun-forecast"><h4 id="bun-forecast">${escape(copy.forecastTitle)}</h4>${paragraphs(copy.forecasts)}</section>
    <section class="bun-test" aria-labelledby="bun-test-title"><div class="bun-packet">${image('packet', copy.packetAlt, escape)}</div><div class="bun-test-copy"><h4 id="bun-test-title">${escape(copy.testTitle)}</h4>${paragraphs(copy.test)}</div></section>
    <section class="bun-measures" aria-labelledby="bun-measures-title"><h4 id="bun-measures-title">${escape(copy.measuresTitle)}</h4><dl>${definitionList(copy.measures)}</dl></section>
  </article>`;
}
