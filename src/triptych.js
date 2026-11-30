function createLifeTriptych(album, links, {selectedId, translate, reducedMotion, openPhoto, canPrefetchPhotos}) {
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
  const lightbox = album.ownerDocument.getElementById('lightbox');
  const inlinePhotos = JSON.parse(album.querySelector('#album-instant-previews')?.textContent || '{}');
  const tinyImages = new Map();
  const decoding = new WeakMap();
  const decoded = new WeakSet();
  const offsets = size > 2 ? [-1, 0, 1] : size === 2 ? [0, 1] : [0];
  const wrap = index => (index % size + size) % size;
  let currentIndex = -1;
  let detailTimer;
  let warmTimer;
  let direction = 1;
  let inView = false;
  let queuedTurns = 0;
  let lastTurnTime = -Infinity;
  let turnVersion = 0;

  // Start preparing the album a little before it scrolls into view.
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) prepareVisible();
    else clearTimeout(detailTimer);
  }, {rootMargin:'320px 0px'}) : null;
  inView = !observer;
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

  function decodeImage(image) {
    if (decoded.has(image) && image.complete && image.naturalWidth) return;
    if (!decoding.has(image)) {
      const promise = image.decode().then(() => { decoded.add(image); });
      decoding.set(image, promise);
      promise.then(() => decoding.delete(image), () => decoding.delete(image));
    }
    return decoding.get(image);
  }

  function tinyImage(index) {
    const photo = photos[index];
    const url = inlinePhotos[photo.id];
    if (!url) return null;
    if (!tinyImages.has(index)) {
      const image = stageImage(photo.image);
      image.src = url;
      image.dataset.photoWidth = String(Math.round(112 * image.width / Math.max(image.width, image.height)));
      tinyImages.set(index, image);
      decodeImage(image)?.catch(() => {});
    }
    return tinyImages.get(index);
  }

  function instantPreview(index) {
    const image = frames.get(index)?.querySelector('img');
    if (image && decoded.has(image) && image.complete && image.naturalWidth) return image;
    const tiny = tinyImage(index);
    return tiny && decoded.has(tiny) ? tiny : null;
  }

  function displaySize(frame, source, candidate, centerOnly, priority = centerOnly ? 'high' : 'auto') {
    const button = frame.firstElementChild;
    const displayed = button.firstElementChild;
    if (displayed.srcset || Number(displayed.dataset.photoWidth) >= candidate.width) return;
    let jobs = upgrades.get(frame);
    if (!jobs) { jobs = new Map(); upgrades.set(frame, jobs); }
    let job = jobs.get(candidate.url);
    if (!job) {
      const image = stageImage(source);
      image.dataset.photoWidth = String(candidate.width);
      image.fetchPriority = priority;
      image.src = candidate.url;
      job = {image, ready:decodeImage(image)};
      jobs.set(candidate.url, job);
    } else if (priority === 'high') {
      job.image.fetchPriority = 'high';
    }
    return job.ready.then(() => {
      const current = button.firstElementChild;
      if (frame.isConnected && (!centerOnly || frame.dataset.slot === '0') &&
          Number(current.dataset.photoWidth) < candidate.width) current.replaceWith(job.image);
    }).catch(() => { /* The decoded preview remains on screen. */ })
      .finally(() => jobs.delete(candidate.url));
  }

  function sharpen(index, warming = false) {
    const frame = frames.get(index);
    if (!inView || lightbox?.open || !frame || !frame.clientWidth) return;
    const source = photos[index].image;
    const sizes = candidatesFor(source);
    const pixels = frame.clientWidth * window.devicePixelRatio;
    const target = canPrefetchPhotos()
      ? sizes.find(candidate => candidate.width >= pixels) || sizes[sizes.length - 1]
      : sizes[0];
    return displaySize(frame, source, target, !warming, warming ? 'low' : 'high');
  }

  function prepareVisible(fast = false) {
    clearTimeout(detailTimer);
    clearTimeout(warmTimer);
    if (!inView || lightbox?.open || currentIndex < 0 || !stage.isConnected) return;
    for (const offset of [-2, 2]) tinyImage(wrap(currentIndex + offset));
    // During a burst every real preview is immediately available. Give bandwidth
    // to the photograph the visitor settles on, then improve the blurred wings.
    if (fast) { detailTimer = setTimeout(prepareVisible, 115); return; }
    const selected = currentIndex;
    Promise.resolve(sharpen(selected)).then(() => {
      if (selected !== currentIndex || !inView || !stage.isConnected || lightbox?.open) return;
      for (const offset of offsets) {
        const index = wrap(selected + offset);
        const frame = frames.get(index);
        if (offset && frame) displaySize(frame, photos[index].image, candidatesFor(photos[index].image)[0], false);
      }
      if (size > 1 && canPrefetchPhotos() && navigator.connection?.effectiveType !== '3g') {
        warmTimer = setTimeout(() => {
          if (inView && stage.isConnected && !document.hidden && !lightbox?.open && currentIndex === selected) {
            sharpen(wrap(selected + direction), true);
          }
        }, 400);
      }
    });
  }

  const resumeStage = () => prepareVisible();
  lightbox?.addEventListener('close', resumeStage);
  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (inView) prepareVisible();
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
    const tiny = tinyImage(index);
    const image = tiny || stageImage(photo.image);
    if (!tiny) {
      image.loading = inView ? 'eager' : 'lazy';
      const sizes = candidatesFor(photo.image);
      image.dataset.photoWidth = String(sizes[0].width);
      if (offset === 0 && canPrefetchPhotos()) {
        image.sizes = 'auto, (max-width: 650px) 61vw, min(51.5vw, 580px)';
        image.srcset = sizes.map(({url, width}) => url + ' ' + width + 'w').join(', ');
      }
      image.src = sizes[0].url;
      image.addEventListener('load', () => decodeImage(image)?.catch(() => {}), {once:true});
    }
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

  function coordinateSlide(outgoing, incoming, step) {
    if (!outgoing || !incoming) return;
    const box = stage.getBoundingClientRect();
    const midpoint = (box.left + box.right) / 2;
    const oldBox = outgoing.getBoundingClientRect();
    const newBox = incoming.getBoundingClientRect();
    const style = getComputedStyle(stage);
    const travel = box.width * Number(style.getPropertyValue('--wing-distance'));
    const scale = Number(style.getPropertyValue('--side-scale'));
    if (!travel || Math.min(outgoing.offsetWidth, incoming.offsetWidth) <= 6) return;

    // Start at the actual painted edges, including a previous glide interrupted
    // by another tap. Each picture has its own remaining distance to the center.
    const forward = size > 2 ? step : -1;
    const oldEdge = forward > 0 ? oldBox.right - midpoint : midpoint - oldBox.left;
    const oldEnd = outgoing.offsetWidth * scale / 2 - travel;
    const nearEdge = Math.max(newBox.left - midpoint, midpoint - newBox.right);
    const halfWidth = incoming.offsetWidth / 2;
    if (oldEnd >= 3 || nearEdge <= -3) return;
    const from = Math.max(.001, Math.min(1, (oldEdge - 3) / (oldEdge - oldEnd)));
    const to = (halfWidth - 3) / (nearEdge + halfWidth);
    if (from + to >= 1) return;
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

  function show(index, {focus = false, instant = false, duration = 260} = {}) {
    const next = wrap(index);
    if (next === currentIndex) return;
    const step = Math.sign(index - currentIndex);
    const slide = currentIndex >= 0 && !instant && !reducedMotion.matches && Math.abs(index - currentIndex) === 1;
    for (const frame of frames.values()) frame.style.removeProperty('--slide-ease');
    const interrupted = [];
    if (slide) {
      const outgoing = frames.get(currentIndex);
      const incoming = frames.get(next);
      stage.style.setProperty('--turn-duration', duration + 'ms');
      coordinateSlide(outgoing, incoming, step);
      // CSS shortens a reversing transition. Pin an interrupted pair at its
      // actual painted position so both start the new glide on the same clock.
      for (const frame of [outgoing, incoming]) {
        if (frame?.getAnimations().some(a => a.transitionProperty === 'transform')) {
          interrupted.push([frame, getComputedStyle(frame).transform]);
        }
      }
      for (const [frame, transform] of interrupted) {
        frame.style.transition = 'none';
        frame.style.transform = transform;
      }
      if (interrupted.length) stage.getBoundingClientRect();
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
    for (const [frame] of interrupted) {
      frame.style.removeProperty('transition');
      frame.style.removeProperty('transform');
    }
    prepareVisible(slide && duration < 180);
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

  function seek(index, options) {
    queuedTurns = 0;
    ++turnVersion;
    show(index, options);
  }

  // The next tap can redirect the glide as soon as a decoded picture covers
  // the middle. The frames at the far edges do not hold up navigation.
  function waitForCover(incoming, version) {
    const current = frames.get(currentIndex);
    if (!current || !incoming || reducedMotion.matches || !stage.offsetWidth) return;
    const bounds = stage.getBoundingClientRect();
    const midpoint = (bounds.left + bounds.right) / 2;
    function covered(frame) {
      const rect = frame.getBoundingClientRect();
      return rect.left <= midpoint - 3 && rect.right >= midpoint + 3;
    }
    if (covered(current) || covered(incoming)) return;
    return new Promise(resolve => {
      function check() {
        if (version !== turnVersion || !stage.isConnected || covered(current) || covered(incoming)) resolve();
        else requestAnimationFrame(check);
      }
      requestAnimationFrame(check);
    });
  }

  function turn(step, focus = false) {
    if (size < 2) return;
    const now = performance.now();
    const duration = Math.max(110, Math.min(260, now - lastTurnTime));
    lastTurnTime = now;
    queuedTurns += step;
    const version = ++turnVersion;
    async function advance() {
      while (version === turnVersion && queuedTurns && stage.isConnected) {
        const offset = Math.sign(queuedTurns);
        const next = currentIndex + offset;
        const nextFrame = frames.get(wrap(next));
        const incoming = nextFrame?.querySelector('img');
        try {
          await Promise.all([incoming && decodeImage(incoming), waitForCover(nextFrame, version)]);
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
    getInstantPreview: instantPreview,
    get currentId() { return photos[currentIndex].id; },
    get currentButton() { return frames.get(currentIndex).firstElementChild; },
    select(index) { seek(index, {instant:true}); },
    destroy() {
      observer?.disconnect();
      resizeObserver?.disconnect();
      lightbox?.removeEventListener('close', resumeStage);
      clearTimeout(warmTimer);
      clearTimeout(detailTimer);
    }
  };
}
