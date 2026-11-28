function createLifeTriptych(album, links, {selectedId, translate, reducedMotion, openPhoto, bindPhotoIntent}) {
  const panel = album.querySelector('#album-display');
  const photos = links.map(link => ({
    link,
    image: link.querySelector('img'),
    id: link.closest('figure').dataset.photo,
    title: link.dataset.title,
    caption: link.dataset.caption
  }));
  const size = photos.length;
  if (!panel || !size) return null;

  function element(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  const shell = element('div', 'print-carousel');
  const stage = element('div', 'trip-stage');
  stage.dir = 'ltr';
  const meta = element('div', 'trip-meta');
  const story = element('div', 'trip-story');
  const status = element('span', 'trip-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');

  // Reserve the tallest translated title and caption at the actual reading width.
  // Only the current text is selectable and exposed to assistive technology.
  function makeCaptionLine(tag, field) {
    const line = element(tag, 'trip-' + field);
    const current = element('span', 'trip-current-copy');
    const reserve = element('span', 'trip-copy-reserve');
    reserve.setAttribute('aria-hidden', 'true');
    for (const photo of photos) {
      const sample = document.createElement('span');
      sample.dataset.copy = photo[field];
      reserve.append(sample);
    }
    line.append(current, reserve);
    story.append(line);
    return current;
  }
  const title = makeCaptionLine('strong', 'title');
  const caption = makeCaptionLine('p', 'caption');
  meta.append(story, status);
  shell.append(stage, meta);
  panel.replaceChildren(shell);

  const frames = new Map();
  const departures = new Map();
  const offsets = size > 2 ? [-1, 0, 1] : size === 2 ? [0, 1] : [0];
  const wrap = index => (index % size + size) % size;
  let currentIndex = -1;

  function newFrame(index) {
    const photo = photos[index];
    const frame = element('figure', 'trip-frame');
    frame.dataset.photo = photo.id;
    frame.style.setProperty('--frame-ratio',
      Number(photo.image.getAttribute('width')) / Number(photo.image.getAttribute('height')) || 1);
    const button = element('button', 'photo-open');
    button.type = 'button';
    button.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End');
    const image = photo.image.cloneNode(false);
    image.draggable = false;
    image.srcset = photo.image.src + ' 1x, ' + photo.link.href + ' 2x';
    button.append(image);
    button.addEventListener('click', event => {
      const slot = Number(frame.dataset.slot);
      if (slot === 0) openPhoto(index, button);
      else show(currentIndex + slot, {focus: event.detail === 0});
    });
    bindPhotoIntent(button, photo.link);
    frame.append(button);
    return frame;
  }

  function show(index, {focus = false, instant = false} = {}) {
    const next = wrap(index);
    if (next === currentIndex) return;
    const step = Math.sign(index - currentIndex);
    const slide = currentIndex >= 0 && !instant && !reducedMotion.matches && Math.abs(index - currentIndex) === 1;
    currentIndex = next;
    if (!slide) stage.dataset.seeking = '';

    const keep = new Set(offsets.map(offset => wrap(next + offset)));
    for (const [id, frame] of frames) {
      if (keep.has(id)) continue;
      if (!slide) {
        departures.delete(id);
        frames.delete(id);
        frame.remove();
      } else if (!departures.has(id)) {
        frame.inert = true;
        frame.setAttribute('aria-hidden', 'true');
        frame.dataset.slot = String(-2 * step);
        frame.firstElementChild.style.opacity = '0';
        const finish = Promise.allSettled(frame.getAnimations({subtree:true}).map(animation => animation.finished));
        departures.set(id, finish);
        finish.then(() => {
          if (departures.get(id) !== finish) return; // A fast reversal can reuse this frame.
          departures.delete(id);
          frames.delete(id);
          frame.remove();
        });
      }
    }
    for (const offset of offsets) {
      const id = wrap(next + offset);
      let frame = frames.get(id);
      if (!frame) {
        frame = newFrame(id);
        frame.dataset.slot = String(slide ? offset + step : offset);
        if (offset < 0) stage.prepend(frame);
        else stage.append(frame);
        frames.set(id, frame);
        if (slide) frame.getBoundingClientRect();
      }
      const button = frame.firstElementChild;
      if (departures.delete(id)) {
        frame.inert = false;
        frame.removeAttribute('aria-hidden');
        button.style.removeProperty('opacity');
      }
      frame.dataset.slot = String(offset);
      const action = offset === 0 ? translate('albumEnlarge', 'Enlarge photograph')
        : offset < 0 ? translate('lightboxPrev', 'Previous photograph') : translate('lightboxNext', 'Next photograph');
      button.setAttribute('aria-label', action + ' · ' + photos[id].title);
    }
    const photo = photos[next];
    title.textContent = photo.title;
    caption.textContent = photo.caption;
    status.textContent = photo.title;
    if (!slide) {
      stage.getBoundingClientRect();
      delete stage.dataset.seeking;
    }
    if (focus) frames.get(next).firstElementChild.focus({preventScroll:true});
  }

  stage.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = {ArrowLeft:currentIndex - 1, ArrowRight:currentIndex + 1, Home:0, End:size - 1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    show(keys[event.key], {focus:true});
  });

  // Consume deliberate horizontal gestures, leaving pinch and vertical scrolling native.
  let lastWheelTime = -Infinity;
  let wheelDirection = 0;
  let wheelDistance = 0;
  let wheelTurned = false;
  stage.addEventListener('wheel', event => {
    if (size < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    const sideways = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (!sideways || (!event.shiftKey && Math.abs(sideways) < Math.abs(event.deltaY) * 1.2)) return;
    event.preventDefault();
    const direction = Math.sign(sideways);
    if (event.timeStamp - lastWheelTime > 180 || direction !== wheelDirection) {
      wheelDistance = 0;
      wheelTurned = false;
    }
    lastWheelTime = event.timeStamp;
    wheelDirection = direction;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1;
    wheelDistance += Math.abs(sideways) * units;
    if (!wheelTurned && wheelDistance >= 32) {
      wheelTurned = true;
      show(currentIndex + direction);
    }
  }, {passive:false});

  let drag = null;
  let blockClick = false;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || size < 2) return;
    blockClick = false;
    drag = {x:event.clientX, y:event.clientY, pointer:event.pointerId, panning:false};
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.panning) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.panning = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = '';
    }
    const pull = reducedMotion.matches ? 0 : Math.max(-48, Math.min(48, dx * .24));
    stage.style.setProperty('--pull', pull + 'px');
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.x;
    const moved = drag.panning;
    drag = null;
    delete stage.dataset.dragging;
    stage.style.removeProperty('--pull');
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (!moved) return;
    blockClick = true;
    if (event.type === 'pointerup' && Math.abs(dx) > Math.min(65, stage.clientWidth * .1)) {
      show(currentIndex + (dx < 0 ? 1 : -1));
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', event => {
    // Touch starts with implicit capture on the image. Only cancel when the stage itself loses capture.
    if (event.target === stage) endDrag(event);
  });
  stage.addEventListener('pointerleave', () => { if (drag && !drag.panning) drag = null; });
  stage.addEventListener('click', event => {
    if (!blockClick || !event.detail) return;
    blockClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  const selected = photos.findIndex(photo => photo.id === selectedId);
  show(selected < 0 ? Math.min(1, size - 1) : selected);
  album.dataset.enhanced = 'true';
  return {
    get currentId() { return photos[currentIndex].id; },
    get currentButton() { return frames.get(currentIndex).firstElementChild; },
    select(index) { show(index, {instant:true}); }
  };
}
