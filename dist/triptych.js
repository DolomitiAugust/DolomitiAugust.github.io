function createLifeTriptych(album, links, {selectedId, translate, reducedMotion, openPhoto, canPrefetchPhotos, loadPhoto}) {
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
  const upgrades = new WeakMap();
  const offsets = size > 2 ? [-1, 0, 1] : size === 2 ? [0, 1] : [0];
  const wrap = index => (index % size + size) % size;
  let currentIndex = -1;
  let direction = 1;
  let warmTimer;
  let inView = false;
  let queuedTurns = 0;
  let lastTurnTime = -Infinity;
  let turnVersion = 0;

  // After the stage settles, prepare only the next incoming wing at low priority.
  function warmNextWing() {
    clearTimeout(warmTimer);
    if (!inView || size < 4) return;
    warmTimer = setTimeout(() => {
      if (!stage.isConnected || !inView || document.hidden || !canPrefetchPhotos() || navigator.connection?.effectiveType === '3g') return;
      const image = photos[wrap(currentIndex + 2 * direction)].image;
      loadPhoto(new URL(image.dataset.previewSrc || image.src, document.baseURI).href).catch(() => {});
    }, 350);
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) sharpenCenter();
    warmNextWing();
  }) : null;
  observer?.observe(stage);

  function candidatesFor(source) {
    const width = Number(source.getAttribute('width'));
    const height = Number(source.getAttribute('height'));
    const scaledWidth = edge => Math.max(1, Math.round(edge * width / Math.max(width, height)));
    const candidates = [];
    if (source.dataset.previewSrc) candidates.push({url: source.dataset.previewSrc, width: scaledWidth(360)});
    candidates.push({url: source.src, width});
    if (source.dataset.stageSrc) candidates.push({url: source.dataset.stageSrc, width: scaledWidth(1120)});
    return candidates;
  }

  function stageImage(source) {
    const image = new Image();
    image.width = Number(source.getAttribute('width'));
    image.height = Number(source.getAttribute('height'));
    image.alt = source.alt;
    image.style.objectPosition = source.style.objectPosition;
    image.decoding = 'async';
    image.draggable = false;
    return image;
  }

  function sharpenCenter() {
    const frame = frames.get(currentIndex);
    if (!frame || !canPrefetchPhotos()) return;
    const current = frame.firstElementChild.firstElementChild;
    // A newly created center already has responsive sources. A promoted wing
    // keeps its decoded image mounted throughout the separate upgrade request.
    if (current.srcset || !current.clientWidth) return;
    const source = photos[currentIndex].image;
    const candidates = candidatesFor(source);
    const pixels = current.clientWidth * window.devicePixelRatio;
    const target = candidates.find(candidate => candidate.width >= pixels) || candidates[candidates.length - 1];
    const absoluteUrl = url => new URL(url, document.baseURI).href;
    const displayed = candidates.find(candidate => absoluteUrl(candidate.url) === current.src);
    if (displayed?.width >= target.width || upgrades.get(frame)?.src === absoluteUrl(target.url)) return;
    const sharper = stageImage(source);
    upgrades.set(frame, sharper);
    sharper.src = target.url;
    sharper.decode().then(() => {
      if (upgrades.get(frame) === sharper && current.isConnected && frame.dataset.slot === '0') {
        current.replaceWith(sharper);
      }
    }).catch(() => { /* Keep the displayed photo when an upgrade fails. */ }).finally(() => {
      if (upgrades.get(frame) === sharper) upgrades.delete(frame);
    });
  }

  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (inView) sharpenCenter();
  }) : null;
  resizeObserver?.observe(stage);

  function newFrame(index, offset) {
    const photo = photos[index];
    const frame = element('figure', 'trip-frame');
    frame.dataset.photo = photo.id;
    frame.style.setProperty('--frame-ratio',
      Number(photo.image.getAttribute('width')) / Number(photo.image.getAttribute('height')) || 1);
    const button = element('button', 'photo-open');
    button.type = 'button';
    button.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End');
    const image = stageImage(photo.image);
    image.loading = 'lazy';
    if (offset === 0 && canPrefetchPhotos()) {
      image.sizes = 'auto, (max-width: 650px) 61vw, min(51.5vw, 580px)';
      image.srcset = candidatesFor(photo.image).map(({url, width}) => url + ' ' + width + 'w').join(', ');
    }
    image.src = photo.image.dataset.previewSrc || photo.image.src;
    button.append(image);
    frame.append(button);
    return frame;
  }

  // Sample the usual cubic-bezier(.22, .74, .26, 1). The weight gently
  // advances or delays the middle of the slide while preserving both endpoints.
  function slideCurve(weight) {
    const stops = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = 3 * (1 - t) ** 2 * t;
      const b = 3 * (1 - t) * t ** 2;
      const time = a * .22 + b * .26 + t ** 3;
      const progress = a * .74 + b + t ** 3;
      const adjusted = weight * progress / (1 - progress + weight * progress);
      stops.push(adjusted.toFixed(5) + ' ' + (time * 100).toFixed(3) + '%');
    }
    return 'linear(' + stops.join(',') + ')';
  }

  function coordinateSlide(outgoing, incoming) {
    if (!outgoing || !incoming) return;
    const oldBox = outgoing.getBoundingClientRect();
    const newBox = incoming.getBoundingClientRect();
    const travel = Math.abs((newBox.left + newBox.right - oldBox.left - oldBox.right) / 2);
    const scale = Number(getComputedStyle(stage).getPropertyValue('--side-scale'));
    if (!travel || Math.min(outgoing.offsetWidth, incoming.offsetWidth) <= 6) return;

    // Fraction of a slide for which each image still covers the midpoint.
    // Include three pixels on each side for subpixel rounding.
    const reach = width => (width - 6) / (2 * travel + (1 - scale) * width);
    const from = reach(outgoing.offsetWidth);
    const to = reach(incoming.offsetWidth);
    if (from + to >= 1) return; // Both photographs can use the original curve.
    if (!CSS.supports('transition-timing-function', 'linear(0, 1)')) {
      outgoing.style.setProperty('--slide-ease', 'cubic-bezier(.6, 0, .82, .4)');
      return;
    }
    // Balance the correction so the incoming and outgoing edges reach the
    // middle together. Wider pairs need little or no change in timing.
    const weight = Math.sqrt((1 - from) * (1 - to) / (from * to));
    outgoing.style.setProperty('--slide-ease', slideCurve(1 / weight));
    incoming.style.setProperty('--slide-ease', slideCurve(weight));
  }

  function show(index, {focus = false, instant = false, duration = 320} = {}) {
    const next = wrap(index);
    if (next === currentIndex) return;
    const step = Math.sign(index - currentIndex);
    const slide = currentIndex >= 0 && !instant && !reducedMotion.matches && Math.abs(index - currentIndex) === 1;
    for (const frame of frames.values()) frame.style.removeProperty('--slide-ease');
    if (slide) {
      stage.style.setProperty('--turn-duration', duration + 'ms');
      coordinateSlide(frames.get(currentIndex), frames.get(next));
    }
    if (currentIndex >= 0) direction = step;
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
        frame = newFrame(id, offset);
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
    sharpenCenter();
    const photo = photos[next];
    title.textContent = photo.title;
    caption.textContent = photo.caption;
    status.textContent = photo.title;
    if (!slide) {
      stage.getBoundingClientRect();
      delete stage.dataset.seeking;
    }
    if (focus) frames.get(next).firstElementChild.focus({preventScroll:true});
    warmNextWing();
  }

  function seek(index, options) {
    queuedTurns = 0;
    ++turnVersion;
    show(index, options);
  }

  // When another turn is queued, skip only the last two pixels of the easing
  // tail. An isolated slide plays in full, and a moving frame never speeds up.
  function finishGlide(version) {
    const slides = stage.getAnimations({subtree:true}).filter(animation =>
      animation.transitionProperty === 'transform' && animation.effect.target.classList.contains('trip-frame'));
    if (!slides.length) return;
    const maxTravel = stage.clientWidth * .55; // includes the shift and the scaled image edge
    return new Promise(resolve => {
      function check() {
        if (version !== turnVersion || !stage.isConnected) { resolve(); return; }
        const moving = slides.filter(animation => animation.playState === 'running');
        if (moving.some(animation => (1 - (animation.effect.getComputedTiming().progress ?? 0)) * maxTravel > 2)) {
          requestAnimationFrame(check);
          return;
        }
        for (const animation of moving) animation.finish();
        resolve();
      }
      check();
    });
  }

  function turn(step, focus = false) {
    if (size < 2) return;
    const now = performance.now();
    const duration = Math.max(110, Math.min(320, now - lastTurnTime));
    lastTurnTime = now;
    queuedTurns += step;
    const version = ++turnVersion;
    async function advance() {
      while (version === turnVersion && queuedTurns && stage.isConnected) {
        const offset = Math.sign(queuedTurns);
        const next = currentIndex + offset;
        const incoming = frames.get(wrap(next))?.querySelector('img');
        try {
          await Promise.all([incoming?.decode(), finishGlide(version)]);
        } catch {
          // A thumbnail request can fail. Try the existing gallery thumbnail once.
          if (version !== turnVersion) return;
          const fallback = photos[wrap(next)].image.src;
          if (!incoming || incoming.src === fallback) { queuedTurns = 0; return; }
          incoming.removeAttribute('srcset');
          incoming.src = fallback;
          continue;
        }
        if (version !== turnVersion || !stage.isConnected) return;
        queuedTurns -= offset;
        show(next, {focus, duration});
      }
    }
    advance();
  }

  stage.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') turn(event.key === 'ArrowLeft' ? -1 : 1, true);
    else if (event.key === 'Home' || event.key === 'End') seek(event.key === 'Home' ? 0 : size - 1, {focus:true});
    else return;
    event.preventDefault();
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
      turn(direction);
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
      turn(dx < 0 ? 1 : -1);
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', event => {
    // Touch starts with implicit capture on the image. Only cancel when the stage itself loses capture.
    if (event.target === stage) endDrag(event);
  });
  stage.addEventListener('pointerleave', () => { if (drag && !drag.panning) drag = null; });
  let lastWingClick = null;
  stage.addEventListener('click', event => {
    if (blockClick && event.detail) {
      blockClick = false;
      lastWingClick = null;
      event.preventDefault();
      return;
    }
    const frame = event.target.closest('.trip-frame');
    let slot = Number(frame?.dataset.slot);
    // A newly promoted photo may pass under a finger tapping the same wing.
    // Keep that second tap on the wing; a tap in the center opens the original.
    if (event.detail && lastWingClick && event.timeStamp - lastWingClick.time <= 320 &&
        Math.hypot(event.clientX - lastWingClick.x, event.clientY - lastWingClick.y) <= 18) {
      const box = stage.getBoundingClientRect();
      const offset = event.clientX - (box.left + box.width / 2);
      if (offset * lastWingClick.slot > frames.get(currentIndex).offsetWidth / 2) slot = lastWingClick.slot;
    }
    lastWingClick = null;
    if (Math.abs(slot) === 1) {
      if (event.detail) lastWingClick = {slot, x:event.clientX, y:event.clientY, time:event.timeStamp};
      turn(slot, event.detail === 0);
    } else if (slot === 0 && frame) {
      openPhoto(currentIndex, frame.firstElementChild);
    }
  });

  const selected = photos.findIndex(photo => photo.id === selectedId);
  show(selected < 0 ? Math.min(1, size - 1) : selected);
  album.dataset.enhanced = 'true';
  return {
    get currentId() { return photos[currentIndex].id; },
    get currentButton() { return frames.get(currentIndex).firstElementChild; },
    select(index) { seek(index, {instant:true}); },
    destroy() {
      observer?.disconnect();
      resizeObserver?.disconnect();
      clearTimeout(warmTimer);
    }
  };
}
