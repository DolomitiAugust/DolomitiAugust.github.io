(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;

  const printDirectory = new URL('assets/research/lick-study/prints/', document.currentScript.src);
  const policies = ['every', 'oily', 'wipe'];
  // Equal meals, uneven bites. Each number is an illustrative amount of seasoned oil.
  const oilPerBite = [1, 2, 1, 1];
  const prints = ['', 'light', 'medium', 'medium', 'rich', 'heavy'];
  let selectedPolicy = 'oily';
  let selectedBite = 1;
  let selectedRow = 'comparison';
  let imageObserver;

  const copy = {
    en: {
      sceneAlt: 'A bitten piece of fried chicken steams on its wrapper. A greasy hand hovers beside a folded napkin. Eat, lick, or wipe?',
      steamLabel: 'Still warm?',
      fingersLabel: 'Greasy fingers',
      legend: 'Each column is one bite, before cleanup. A fuller print means more oil. Licking or wiping clears it all. Pick a print to see how the oil adds up. Both meals end with clean fingers.',
      choose: 'Try another way',
      names: { every: 'Lick after each bite', oily: 'Lick at 3 measures', wipe: 'Wipe at 3 measures' },
      caption: 'The same four bites, twice',
      key: 'Start with hot chicken and clean hands. In this model each bite leaves one measure of oil, except the second, which leaves two. A bite, lick or wipe takes one beat. The chicken cools with every beat.',
      rules: { end: 'Lick at the end', every: 'Lick after each bite', oily: 'Lick at 3 measures', wipe: 'Wipe at 3 measures' },
      roles: ['First time round', 'Your way'],
      actions: { keep: 'Another bite', lick: 'Lick', wipe: 'Wipe' },
      bites: ['First bite', 'Crispy second bite', 'Third bite', 'Last bite'],
      step: (bite, oil, action) => `${bite}, ${oil} ${oil === 1 ? 'measure' : 'measures'} of oil. Next: ${action}.`,
      terms: { carried:'Carried in', added:'This bite', keep:'Removed', lick:'Licked off', wipe:'Wiped off', next:'Carried on', end:'At the finish' },
      flavour: amount => `Seasoning tasted: ${amount}`,
      left: n => n ? `${n} ${n === 1 ? 'bite' : 'bites'} left` : 'Chicken finished',
      warmth: (d, beats, last) => {
        const time = last ? `Meal: ${beats} beats` : `Next bite in ${beats} ${beats === 1 ? 'beat' : 'beats'}`;
        const n = Math.abs(d);
        const heat = n ? `${n} ${n === 1 ? 'beat' : 'beats'} ${d > 0 ? 'later, cooler' : 'earlier, warmer'}` : 'equally warm';
        return last ? `Last bite: ${heat}. ${beats} beats in all.` : `${time} (${heat})`;
      },
      score: ['Meal score', 'seasoning licked off', 'warm bites', 'oily discomfort', 'time'],
      takeaway: {
        every: 'Licking after every bite still gives you all the seasoning. By the third bite, your thumb carries one measure of oil instead of four. Two extra licks have let the chicken cool for two extra beats.',
        oily: 'Both ways, you taste all the seasoning. Licking after the second bite leaves one measure of oil on your thumb after the third bite instead of four. The third bite reaches you one beat later, a little cooler.',
        wipe: 'Wipe after the second bite and the third print carries one measure of oil instead of four. The chicken has cooled for one extra beat, and three measures of seasoned oil are on the napkin.'
      },
      note: 'How much is a hotter bite worth to you? I’d weight the meal score for different tastes, work backward to find the best timing (dynamic programming), then test whether Q-learning can learn it by trial and error.'
    },
    zh: {
      sceneAlt: '咬过的鸡块还冒着热气，指尖沾着油，手边放着折好的纸巾。这时要接着吃、舔手指，还是擦一擦？',
      steamLabel: '脆皮还热吗？',
      fingersLabel: '指尖沾了油',
      legend: '同一列是同一口。指印取在刚咬完时，油越多，纹路越完整。舔或擦都能清干净，吃完也清一次。点指印看算式。',
      choose: '换种吃法',
      names: { every: '每口都舔', oily: '攒够三份再舔', wipe: '攒够三份再擦' },
      caption: '同一块鸡，吃两遍',
      key: '两次都从热鸡和干净的手开始。假设每口沾一份油，只有第二口脆皮沾两份。咬、舔、擦各花一拍，每过一拍，鸡肉就凉一点。',
      rules: { end: '吃完才舔', every: '每口都舔', oily: '攒够三份再舔', wipe: '攒够三份再擦' },
      roles: ['第一遍', '你的吃法'],
      actions: { keep: '再咬一口', lick: '舔手指', wipe: '用纸擦' },
      bites: ['第一口', '第二口脆皮', '第三口', '最后一口'],
      step: (bite, oil, action) => `${bite}，手上有${oil}份油。接下来${action}。`,
      terms: { carried:'上一口余油', added:'这一口沾油', keep:'清去的油', lick:'舔掉的油', wipe:'擦去的油', next:'留给下一口', end:'收尾余油' },
      flavour: amount => `本次舔到 ${amount} 份调味油`,
      left: n => n ? `鸡肉剩 ${n} 口` : '鸡肉吃完',
      warmth: (d, beats, last) => {
        const time = last ? `整餐 ${beats} 拍` : `${beats} 拍后吃下一口`;
        const heat = d > 0 ? `晚 ${d} 拍，更凉` : d < 0 ? `早 ${-d} 拍，更热` : '两边一样热';
        return last ? `末口${heat}，整餐共 ${beats} 拍` : `${time}（${heat}）`;
      },
      score: ['整餐得分', '舔到的滋味', '每口的热度', '油腻不适', '用时'],
      takeaway: {
        every: '两种吃法最后尝到的调味油一样多。每口都舔，咬完第三口时手上只有一份油，等到最后才舔则有四份。可前两次停顿，也让第三口晚了两拍。',
        oily: '两种吃法最后尝到的调味油一样多。咬完第三口时，一直没舔的手上有四份油。若在第二口后舔过，就只留一份，但这口脆皮晚了一拍才吃到。',
        wipe: '第二口后用纸擦，咬完第三口时手上只有一份油，等到最后才舔则有四份。擦手让第三口晚了一拍，那三份本能尝到的胡椒油也留在了纸巾上。'
      },
      note: '你愿意为了手更干净，让脆皮多等多久？按不同偏好给整餐打分，我想用动态规划从最后一口倒推最佳时机，再看 Q 学习能否靠一次次模拟试吃学到它。'
    }
  };

  function runMeal(policy) {
    let oil = 0;
    let elapsed = 0;
    return oilPerBite.map((deposit, i) => {
      const carried = oil;
      oil += deposit;
      const finish = i === oilPerBite.length - 1;
      const shouldClean = finish || policy === 'every' || (policy !== 'end' && oil >= 3);
      const action = shouldClean ? (policy === 'wipe' ? 'wipe' : 'lick') : 'keep';
      const removed = shouldClean ? oil : 0;
      const sample = { carried, deposit, removed, rest: oil - removed, oil, action, elapsed };
      elapsed += 1;
      if (shouldClean) {
        oil = 0;
        elapsed += 1;
      }
      return sample;
    });
  }

  function lane(rule, samples, t, reference = false) {
    const row = reference ? 'reference' : 'comparison';
    const marks = samples.map(({ oil, action }, i) => {
      const src = new URL(prints[oil] + '.webp', printDirectory);
      const description = t.step(t.bites[i], oil, t.actions[action]);
      const contents = `<img data-src="${src}" alt="" width="256" height="352" decoding="async" draggable="false"${oil === 2 ? ' style="opacity:.85"' : ''}><span class="pair-action" data-action="${action}">${t.actions[action]}</span>`;
      return `<li class="pair-step"><button class="pair-imprint-button" type="button" data-row="${row}" data-bite="${i}" data-matching="${row !== selectedRow && i === selectedBite}" aria-label="${t.rules[rule]}. ${description}" aria-pressed="${row === selectedRow && i === selectedBite}" aria-controls="pair-reading">${contents}</button></li>`;
    }).join('');
    return `<div class="pair-lane ${reference ? 'pair-reference' : 'pair-comparison'}">
      <div class="pair-lane-head"><span class="pair-role">${t.roles[reference ? 0 : 1]}</span><span class="pair-name">${t.rules[rule]}</span></div>
      <ol class="pair-marks" aria-label="${t.rules[rule]}">${marks}</ol>
    </div>`;
  }

  function loadStudyImages() {
    imageObserver?.disconnect();
    imageObserver = null;
    grid.querySelector('.pair-study')?.setAttribute('data-art-ready', '');
    grid.querySelectorAll('.pair-study img[data-src]').forEach(image => {
      if (image.dataset.srcset) image.srcset = image.dataset.srcset;
      image.src = image.dataset.src;
      image.removeAttribute('data-src');
    });
  }

  function mount() {
    const card = grid.querySelector('.research-card.chicken');
    if (!card || card.classList.contains('pair-study')) return;
    const introduction = card.querySelector('.research-description').textContent;
    const pageLanguage = document.documentElement.lang.split('-')[0];
    const language = Object.hasOwn(copy, pageLanguage) ? pageLanguage : 'en';
    const t = copy[language];
    const header = document.createElement('header');
    header.className = 'pair-head';
    header.append(...card.querySelectorAll(':scope > .research-card-top, :scope > h3, :scope > .research-subtitle'));
    card.classList.add('pair-study');
    const opening = document.createElement('div');
    opening.className = 'pair-opening';
    opening.append(header);
    card.replaceChildren(opening);
    if (!card.id) card.id = 'lick-study';
    else if (!document.getElementById('lick-study')) header.id = 'lick-study';

    const signs = ['=', '+', '−', '−'];
    const mealScore = t.score.slice(1).map((term, index) =>
      `<span><i>${signs[index]}</i> ${term}</span>`
    ).join(' ');
    const baseline = runMeal('end');
    let trial = runMeal(selectedPolicy);
    opening.insertAdjacentHTML('beforeend', `
      <div class="pair-story"><p class="pair-lede"></p></div>
      <figure class="pair-scene" lang="${language}" dir="ltr">
        <div class="pair-marginalia" aria-hidden="true"><span>${t.steamLabel}</span><span>${t.fingersLabel}</span></div>
        <img data-src="./assets/research/lick-study/meal-art/table-scene-640.webp"
          data-srcset="./assets/research/lick-study/meal-art/table-scene-640.webp 640w, ./assets/research/lick-study/meal-art/table-scene-1080.webp 1080w"
          sizes="(max-width: 740px) 90vw, (max-width: 1100px) 45vw, 480px"
          width="1728" height="912" alt="${t.sceneAlt}" decoding="async">
      </figure>`);
    opening.querySelector('.pair-lede').textContent = introduction;
    card.insertAdjacentHTML('beforeend', `
      <figure class="pair-figure" lang="${language}" dir="ltr">
        <figcaption class="pair-caption">${t.caption}</figcaption>
        <p class="pair-key">${t.key}</p>
        <fieldset class="pair-controls"><legend>${t.choose}</legend>
          <div class="pair-options">${policies.map(rule => `<label><input type="radio" name="meal-comparison" value="${rule}" ${selectedPolicy === rule ? 'checked' : ''}><span>${t.names[rule]}</span></label>`).join('')}</div>
        </fieldset>
        <div class="pair-paper-main">
          <p class="pair-chart-note">${t.legend}</p>
          <div class="pair-lanes">${lane('end', baseline, t, true)}${lane(selectedPolicy, trial, t)}</div>
          <div class="pair-reading" id="pair-reading" role="status" aria-atomic="true"></div>
        </div>
      </figure>
      <div class="pair-method" lang="${language}" dir="ltr"><p class="pair-takeaway" aria-live="polite">${t.takeaway[selectedPolicy]}</p><div class="pair-score"><b>${t.score[0]}</b> ${mealScore}</div><p class="pair-note">${t.note}</p></div>`);

    const lanes = card.querySelector('.pair-lanes');
    const reading = card.querySelector('.pair-reading');
    function describeBite() {
      const [thisMeal, otherMeal] = selectedRow === 'reference' ? [baseline, trial] : [trial, baseline];
      const bite = thisMeal[selectedBite];
      const remaining = thisMeal.length - selectedBite - 1;
      const last = remaining === 0;
      const compareAt = last ? selectedBite : selectedBite + 1;
      const delay = thisMeal[compareAt].elapsed - otherMeal[compareAt].elapsed;
      const rule = selectedRow === 'reference' ? 'end' : selectedPolicy;
      const labels = t.terms;
      const terms = [[bite.carried, labels.carried], [bite.deposit, labels.added], [bite.removed, labels[bite.action]], [bite.rest, last ? labels.end : labels.next]];
      const operators = ['', '+', '−', '='];
      const equation = terms.map(([value, label], i) => {
        const op = i ? `<span class="pair-op">${operators[i]}</span>` : '';
        return `${op}<span class="pair-term"><b>${value}</b><small>${label}</small></span>`;
      }).join('');
      const tasted = bite.action === 'lick' ? bite.removed : 0;
      const beats = last ? bite.elapsed + 1 + Number(bite.removed > 0) : thisMeal[compareAt].elapsed - bite.elapsed;
      // The sketch uses the same scale for both meals. Sample when the compared
      // bite reaches the mouth, even if the meal ends with a lick or a wipe.
      const elapsedAtTaste = thisMeal[compareAt].elapsed;
      const latestTaste = 2 * (thisMeal.length - 1);
      const warmthFraction = 1 - elapsedAtTaste / latestTaste;
      const liquidHeight = 0.12 + 0.49 * warmthFraction;
      reading.innerHTML = `<span class="pair-focus">${t.rules[rule]} · ${t.bites[selectedBite]}</span>
        <div class="pair-equation">${equation}</div>
        <div class="pair-stats">
          <span class="pair-flavour">${t.flavour(tasted)}</span>
          <span class="pair-left" data-remaining="${remaining}">${t.left(remaining)}</span>
          <span class="pair-warmth">
            <i class="pair-thermometer" aria-hidden="true" style="--mercury-height:${liquidHeight * 100}%"><i class="pair-mercury"></i></i>
            ${t.warmth(delay, beats, last)}
          </span>
        </div>`;
    }

    card.querySelector('.pair-options').addEventListener('change', event => {
      if (!policies.includes(event.target.value)) return;
      selectedPolicy = event.target.value;
      trial = runMeal(selectedPolicy);
      card.querySelector('.pair-takeaway').textContent = t.takeaway[selectedPolicy];
      lanes.querySelector('.pair-comparison').outerHTML = lane(selectedPolicy, trial, t);
      loadStudyImages();
      describeBite();
    });
    lanes.addEventListener('click', event => {
      const button = event.target.closest('.pair-imprint-button');
      if (!button) return;
      selectedBite = Number(button.dataset.bite);
      selectedRow = button.dataset.row;
      for (const mark of lanes.querySelectorAll('.pair-imprint-button')) {
        mark.setAttribute('aria-pressed', String(mark === button));
        mark.dataset.matching = String(mark.dataset.row !== selectedRow && Number(mark.dataset.bite) === selectedBite);
      }
      describeBite();
    });
    describeBite();
    imageObserver?.disconnect();
    if ('IntersectionObserver' in window) {
      imageObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting && entry.target === card && card.isConnected)) loadStudyImages();
      }, { rootMargin: '400px 0px' });
      imageObserver.observe(card);
    } else loadStudyImages();
  }

  mount();
  window.addEventListener('beforeprint', loadStudyImages);
  new MutationObserver(mount).observe(grid, { childList: true });
})();
