const assetRoot = './assets/research/bread-study/';

export function renderBreadStudy(item, heading, escape) {
  const study = item.breadStudy;
  const choices = Object.entries(study.questions);
  const options = choices.map(([key, question], index) => `
    <input type="radio" id="bread-${key}" name="bread-question" aria-describedby="bread-note-${key}"${index === 0 ? ' checked' : ''}>
    <label for="bread-${key}">${escape(question.label)}</label>`).join('');
  const answers = choices.map(([key, question]) =>
    `<p class="bread-answer" id="bread-note-${key}">${escape(question.note)}</p>`
  ).join('');
  const captions = study.cuts.map(cut =>
    `<div dir="auto"><strong>${escape(cut.label)}</strong><p>${escape(cut.note)}</p></div>`
  ).join('');

  return `<article class="research-card burger bread-study" aria-labelledby="research-title-burger">
    <header class="bread-heading">${heading}</header>
    <p class="bread-lede">${escape(item.description)}</p>
    <figure class="bread-figure">
      <picture>
        <source media="(max-width: 600px)" srcset="${assetRoot}bread-gestures-760.webp">
        <img class="bread-gestures" src="${assetRoot}bread-gestures-1440.webp" width="1440" height="720" loading="lazy" decoding="async" alt="">
      </picture>
      <figcaption>
        <div class="bread-captions" dir="ltr">${captions}</div>
        <p class="bread-weigh"><img src="${assetRoot}balance.webp" width="240" height="104" loading="lazy" alt="">
          <span><strong>${escape(study.weight)}</strong> ${escape(study.fillings)}</span></p>
      </figcaption>
    </figure>
    <p class="bread-method">${escape(item.details.approach)}</p>
    <fieldset class="bread-tasting">
      <legend>${escape(study.prompt)}</legend>
      <div class="bread-choices">${options}${answers}</div>
    </fieldset>
  </article>`;
}
