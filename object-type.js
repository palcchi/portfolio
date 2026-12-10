// The uploaded objects occupy ten equal cells. The basket collection uses individual cutouts.
(() => {
  const cells = "duck goldfish tap screw cube toast egg tomato clock camera".split(" ");
  const slots = [...document.querySelectorAll("[data-objects]")];
  const visible = new Set();
  const states = new Map();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.IntersectionObserver) return;

  const title = document.querySelector(".art-title");
  if (title && !motion.matches && !document.hidden) {
    title.dataset.beat = "engineer";
    const correction = setTimeout(() => { title.dataset.beat = "correction"; }, 1800);
    const finish = () => {
      clearTimeout(correction);
      clearTimeout(end);
      delete title.dataset.beat;
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    };
    const end = setTimeout(finish, 3300);
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", finish);
  }

  function reset(slot) {
    const state = states.get(slot);
    clearTimeout(state.timer);
    state.beat = 0;
    slot.classList.remove("is-object");
    slot.removeAttribute("style");
  }

  function cut(slot) {
    const state = states.get(slot);
    const letter = slot.classList.contains("object-letter");
    // Two photographic holds, then give the reader a longer hold on the glyph.
    const showObject = !letter || state.beat % 3 !== 2;
    slot.classList.toggle("is-object", letter && showObject);
    if (showObject) {
      const name = state.names[state.index++ % state.names.length];
      const cell = cells.indexOf(name);
      const sprite = cell >= 0;
      slot.style.setProperty("--picture", 'url("/assets/' + (sprite ? "hero/objects" : name) + '.webp")');
      slot.style.setProperty("--mask", sprite ? 'url("/assets/hero/silhouettes.png")' : "none");
      slot.style.setProperty("--fit", sprite ? "1000% 100%" : "contain");
      slot.style.setProperty("--position", sprite ? (100 * cell / 9) + "%" : "center");
      const variation = Math.random();
      slot.style.setProperty("--size", ((letter ? .70 : 1.12) + variation * .26) + "em");
      slot.style.setProperty("--shift", (.025 + variation * .075) + "em");
    }
    slot.animate?.([{ scale: "1.045 .96" }, { scale: "1 1" }], { duration: 100, easing: "ease-out" });
    state.beat++;
    state.timer = setTimeout(() => cut(slot), showObject ? 480 : 3200);
  }

  function sync(slot) {
    reset(slot);
    if (visible.has(slot) && !motion.matches && !document.hidden) {
      states.get(slot).timer = setTimeout(() => cut(slot), states.get(slot).delay);
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      sync(entry.target);
    }
  });
  slots.forEach((slot, index) => {
    states.set(slot, { names: slot.dataset.objects.split(" "), index: 0, beat: 0, delay: (index % 6) * 160 });
    observer.observe(slot);
  });
  motion.addEventListener("change", () => slots.forEach(sync));
  document.addEventListener("visibilitychange", () => slots.forEach(sync));
})();
