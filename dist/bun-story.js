(() => {
  const grid = document.querySelector('.research-grid');
  if (!grid) return;
  let selectedPair = '';

  function showPair(story, option) {
    const selected = option ? option.value.split('-') : [];
    for (const figure of story.querySelectorAll('.bun-specimen')) {
      figure.toggleAttribute('data-selected', selected.includes(figure.dataset.sample));
    }
    const reading = story.querySelector('.bun-note-current');
    reading.textContent = option?.dataset.note || reading.dataset.prompt;
  }

  function bindStory() {
    const story = grid.querySelector('#burger-study');
    if (!story) return;
    const fieldset = story.querySelector('.bun-comparison fieldset');
    fieldset.disabled = false;
    const selected = Array.from(fieldset.elements).find(input => input.value === selectedPair);
    if (selected) selected.checked = true;
    showPair(story, selected);
  }

  grid.addEventListener('change', event => {
    const option = event.target.closest('#burger-study input[name="bun-pair"]');
    if (!option?.checked) return;
    selectedPair = option.value;
    showPair(option.closest('#burger-study'), option);
  });

  bindStory();
  // Switching language replaces the research cards with the new static translation.
  new MutationObserver(bindStory).observe(grid, {childList: true});
})();
