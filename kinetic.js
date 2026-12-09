/* Original Kinetic Design enhancements. Content and navigation work without them. */
(function () {
  "use strict";

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function motionPolicy({ reduced = true, fine = false, wide = false } = {}) {
    return { reveal: !reduced, pointer: !reduced && fine, drag: !reduced && fine && wide };
  }

  // Include the rotated object's visual bounds, not just its unrotated CSS box.
  function dragBounds(stage, item, position = { x: 0, y: 0 }, padding = 6) {
    function axis(start, end, objectStart, objectEnd, current) {
      const min = start + padding - objectStart + current;
      const max = end - padding - objectEnd + current;
      if (min <= max) return [min, max];
      const center = (start + end - objectStart - objectEnd) / 2 + current;
      return [center, center];
    }
    const [minX, maxX] = axis(stage.left, stage.right, item.left, item.right, position.x);
    const [minY, maxY] = axis(stage.top, stage.bottom, item.top, item.bottom, position.y);
    return { minX, maxX, minY, maxY };
  }

  function boundPosition(position, bounds) {
    return { x: clamp(position.x, bounds.minX, bounds.maxX), y: clamp(position.y, bounds.minY, bounds.maxY) };
  }

  function keyboardMove(key, shift = false) {
    const step = shift ? 30 : 10;
    return { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[key] || null;
  }

  function scrollRotation(scrollY, scrollHeight, viewportHeight) {
    const distance = scrollHeight - viewportHeight;
    return distance > 0 ? clamp(scrollY / distance, 0, 1) * 720 : 0;
  }

  // Pure geometry is also used by the dependency-free Node checks.
  if (typeof module === "object" && module.exports) {
    module.exports = { motionPolicy, dragBounds, boundPosition, keyboardMove, scrollRotation };
  }
  if (typeof document === "undefined" || !document.body) return;

  const doc = document;
  const win = doc.defaultView;
  const reduced = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const fine = win.matchMedia?.("(hover: hover) and (pointer: fine)");
  const wide = win.matchMedia?.("(min-width: 810px)");
  const removers = [];
  const runningAnimations = new Set();
  const revealed = new WeakSet();
  const positions = new Map();
  const draggables = [...doc.querySelectorAll("[data-drag-stage] [data-drag]")]
    .filter(element => !element.matches("a[href], input, textarea, select"));
  const resets = [...doc.querySelectorAll("[data-reset-collage]")];
  const sparks = [...doc.querySelectorAll(".wordmark-spark")];
  let policy;
  let observer;
  let activeDrag = null;
  let frame = 0;
  let cursorPoint = null;
  let cursorLabel = "";
  let disposed = false;

  function on(target, name, callback, options) {
    target.addEventListener(name, callback, options);
    removers.push(() => target.removeEventListener(name, callback, options));
  }

  const cursor = doc.createElement("div");
  cursor.className = "kinetic-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.setAttribute("inert", "");
  cursor.style.pointerEvents = "none";
  cursor.style.position = "fixed";
  cursor.style.top = "0";
  cursor.style.left = "0";
  cursor.hidden = true;
  doc.body.append(cursor);

  function hideCursor() {
    cursor.hidden = true;
    cursorPoint = null;
    cursorLabel = "";
    cursor.classList.remove("is-pressed");
  }

  function requestFrame() {
    if (!frame && !disposed) frame = win.requestAnimationFrame(updateFrame);
  }

  function updateFrame() {
    frame = 0;
    if (disposed) return;
    if (cursorPoint && cursorLabel && policy.pointer && !doc.hidden) {
      cursor.style.setProperty("--cursor-x", cursorPoint.x + "px");
      cursor.style.setProperty("--cursor-y", cursorPoint.y + "px");
      cursor.textContent = cursorLabel;
      cursor.hidden = false;
    }
    const angle = policy.drag ? scrollRotation(win.scrollY, doc.documentElement.scrollHeight, win.innerHeight) : 0;
    for (const spark of sparks) spark.style.setProperty("--spark-rotation", angle + "deg");
  }

  function cursorContext(target) {
    const context = target?.closest?.("[data-cursor], .editorial-project-link, [data-drag]");
    if (!context || context.disabled) return "";
    if (context.matches("[data-drag]") && !policy.drag) return "";
    return (context.dataset.cursor || (context.matches("[data-drag]") ? "drag" : "explore")).slice(0, 16);
  }

  on(doc, "pointermove", event => {
    if (!policy.pointer || event.pointerType !== "mouse" || doc.hidden) { hideCursor(); return; }
    cursorLabel = activeDrag ? "drag" : cursorContext(event.target);
    if (!cursorLabel) { hideCursor(); return; }
    cursorPoint = { x: event.clientX + 18, y: event.clientY + 18 };
    requestFrame();
  }, { passive: true });
  on(doc, "pointerdown", () => cursor.classList.add("is-pressed"), { passive: true });
  on(doc, "pointerup", () => cursor.classList.remove("is-pressed"), { passive: true });
  on(doc.documentElement, "pointerleave", hideCursor);
  on(doc, "focusin", hideCursor);
  on(win, "blur", () => { hideCursor(); endDrag(true); });

  function finishReveals() {
    observer?.disconnect();
    observer = null;
    for (const animation of runningAnimations) animation.cancel();
    runningAnimations.clear();
  }

  function observeReveals() {
    finishReveals();
    if (!policy.reveal || !win.IntersectionObserver) return;
    observer = new win.IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer?.unobserve(entry.target);
        if (revealed.has(entry.target)) continue;
        revealed.add(entry.target);
        if (!policy.reveal || doc.hidden || !entry.target.animate) continue;
        try {
          const animation = entry.target.animate(
            [{ opacity: 0.65, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
            { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)", fill: "none" }
          );
          runningAnimations.add(animation);
          animation.finished.then(() => runningAnimations.delete(animation), () => runningAnimations.delete(animation));
        } catch { /* The authored, fully visible state is the fallback. */ }
      }
    }, { threshold: 0.12 });
    for (const element of doc.querySelectorAll("[data-reveal]")) {
      if (!revealed.has(element)) observer.observe(element);
    }
  }

  function positionOf(element) { return positions.get(element) || { x: 0, y: 0 }; }
  function setPosition(element, position) {
    positions.set(element, position);
    element.style.setProperty("--drag-x", position.x + "px");
    element.style.setProperty("--drag-y", position.y + "px");
  }
  function boundsFor(element) {
    return dragBounds(element.closest("[data-drag-stage]").getBoundingClientRect(), element.getBoundingClientRect(), positionOf(element));
  }
  function announce(element, message) {
    const stage = element.closest("[data-drag-stage]");
    const status = stage.querySelector("[data-drag-status]") || doc.querySelector("[data-drag-status]");
    if (status) status.textContent = message;
  }
  function resetArrangement(announceChange = true) {
    endDrag(true);
    for (const element of draggables) setPosition(element, { x: 0, y: 0 });
    if (announceChange && draggables[0]) announce(draggables[0], "Collage returned to its original arrangement.");
  }

  function endDrag(cancel) {
    if (!activeDrag) return;
    const drag = activeDrag;
    activeDrag = null;
    drag.element.classList.remove("is-dragging");
    if (cancel) setPosition(drag.element, drag.startPosition);
    if (drag.element.hasPointerCapture?.(drag.pointerId)) drag.element.releasePointerCapture(drag.pointerId);
    cursor.classList.remove("is-pressed");
    if (drag.moved) {
      drag.element.dataset.dragged = "";
      // The click following pointerup must not reset an object just moved.
      win.setTimeout(() => delete drag.element.dataset.dragged, 0);
    }
  }

  for (const element of draggables) {
    setPosition(element, { x: 0, y: 0 });
    on(element, "pointerdown", event => {
      if (!policy.drag || event.pointerType !== "mouse" || event.button !== 0 || activeDrag) return;
      const interactive = event.target.closest?.("a, button, input, textarea, select, [contenteditable='true']");
      // The artifact itself may be a semantic button. Never hijack a nested link/control.
      if ((interactive && interactive !== element) || element.matches("a[href]")) return;
      if (!element.setPointerCapture) return;
      try { element.setPointerCapture(event.pointerId); } catch { return; }
      event.preventDefault();
      element.focus({ preventScroll: true });
      activeDrag = { element, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startPosition: { ...positionOf(element) }, moved: false };
      element.classList.add("is-dragging");
      cursor.classList.add("is-pressed");
    });
    on(element, "pointermove", event => {
      const drag = activeDrag;
      if (!drag || drag.element !== element || drag.pointerId !== event.pointerId) return;
      const x = event.clientX - drag.startX;
      const y = event.clientY - drag.startY;
      drag.moved ||= Math.abs(x) + Math.abs(y) > 4;
      setPosition(element, boundPosition({ x: drag.startPosition.x + x, y: drag.startPosition.y + y }, boundsFor(element)));
    });
    on(element, "pointerup", event => { if (activeDrag?.pointerId === event.pointerId) endDrag(false); });
    on(element, "pointercancel", event => { if (activeDrag?.pointerId === event.pointerId) endDrag(true); });
    on(element, "lostpointercapture", event => { if (activeDrag?.pointerId === event.pointerId) endDrag(true); });
    on(element, "dragstart", event => event.preventDefault());
    on(element, "click", event => {
      if (element.hasAttribute("data-dragged")) { event.preventDefault(); return; }
      if (policy.drag && element.matches("button")) {
        setPosition(element, { x: 0, y: 0 });
        announce(element, "Object returned to its original position.");
      }
    });
    on(element, "keydown", event => {
      if (!policy.drag || event.target !== element || event.altKey || event.ctrlKey || event.metaKey) return;
      const delta = keyboardMove(event.key, event.shiftKey);
      if (delta) {
        event.preventDefault();
        const current = positionOf(element);
        setPosition(element, boundPosition({ x: current.x + delta[0], y: current.y + delta[1] }, boundsFor(element)));
        announce(element, "Object moved. Use arrow keys to adjust, or Enter to reset.");
      } else if (["Home", "Escape"].includes(event.key)) {
        event.preventDefault();
        if (activeDrag) endDrag(true);
        else setPosition(element, { x: 0, y: 0 });
        announce(element, "Object returned to its previous position.");
      }
      // Native Enter/Space activation reaches the reset click handler.
    });
  }
  for (const reset of resets) on(reset, "click", () => resetArrangement());
  on(doc, "keydown", event => {
    hideCursor();
    if (event.key === "Escape") endDrag(true);
  });

  function syncPolicy() {
    policy = motionPolicy({ reduced: reduced?.matches ?? true, fine: fine?.matches ?? false, wide: wide?.matches ?? false });
    doc.documentElement.dataset.kineticMotion = policy.reveal ? "enabled" : "reduced";
    if (!policy.pointer) hideCursor();
    if (!policy.drag) resetArrangement(false);
    for (const element of draggables) {
      element.toggleAttribute("data-drag-enabled", policy.drag);
      if (element.matches("button")) element.disabled = !policy.drag;
    }
    for (const reset of resets) reset.hidden = !policy.drag;
    observeReveals();
    requestFrame();
  }
  for (const query of [reduced, fine, wide]) {
    if (query?.addEventListener) on(query, "change", syncPolicy);
    else if (query?.addListener) { query.addListener(syncPolicy); removers.push(() => query.removeListener(syncPolicy)); }
  }
  on(win, "scroll", () => { hideCursor(); requestFrame(); }, { passive: true });
  on(win, "resize", () => {
    endDrag(true);
    if (policy.drag) for (const element of draggables) setPosition(element, boundPosition(positionOf(element), boundsFor(element)));
    requestFrame();
  }, { passive: true });
  on(doc, "visibilitychange", () => {
    hideCursor();
    if (doc.hidden) { endDrag(true); for (const animation of runningAnimations) animation.cancel(); }
    else requestFrame();
  });
  on(win, "pageshow", () => { hideCursor(); requestFrame(); });
  on(win, "pagehide", event => {
    hideCursor();
    endDrag(true);
    for (const animation of runningAnimations) animation.cancel();
    if (event.persisted) return;
    disposed = true;
    finishReveals();
    if (frame) win.cancelAnimationFrame(frame);
    for (const remove of removers) remove();
    cursor.remove();
  });
  syncPolicy();
})();
