// The uploaded objects occupy ten equal cells. The basket collection uses individual cutouts.
(() => {
  const cells = "duck goldfish tap screw cube toast egg tomato clock camera".split(" ");
  const readingHold = 2500;
  const slots = [...document.querySelectorAll("[data-objects]")];
  const visible = new Set();
  const states = new Map();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.IntersectionObserver) return;

  const title = document.querySelector(".art-title");
  let introducing = Boolean(title && !motion.matches && !document.hidden);

  function playIntroduction() {
    const line = document.createElement("span");
    line.setAttribute("aria-hidden", "true");
    title.classList.add("is-introducing");
    title.append(line);
    const photoHold = 900;
    const letterStagger = 100;
    const timers = [];
    function after(ms, callback) { timers.push(setTimeout(callback, ms)); }

    function letters(word) {
      return [...word].map(char => {
        const glyph = document.createElement("span");
        glyph.className = "intro-glyph";
        glyph.textContent = char;
        line.append(glyph);
        return glyph;
      });
    }

    const middle = letters("product");
    const morphDuration = photoHold + (middle.length - 1) * letterStagger;
    line.append(document.createElement("br"));
    const role = letters("engineer");
    const period = document.createElement("span");
    period.className = "art-period";
    period.textContent = ".";
    line.append(period);

    function photo(glyph, cell) {
      glyph.classList.add("object-letter", "is-object");
      glyph.style.setProperty("--position", (cell * 100 / 9) + "%");
      glyph.style.setProperty("--size", ".72em");
    }
    function clearPhoto(glyph) {
      glyph.classList.remove("is-object");
      glyph.style.removeProperty("--position");
      glyph.style.removeProperty("--size");
    }
    function morph(glyphs, word) {
      glyphs.forEach((glyph, i) => {
        const next = word[i] || "";
        if (glyph.textContent === next) return;
        after(i * letterStagger, () => photo(glyph, (i + 5) % 10));
        after(photoHold + i * letterStagger, () => {
          glyph.textContent = next;
          clearPhoto(glyph);
        });
      });
    }
    // Reuse every shared letter, including the g that moves across the i.
    const order = [5, 0, 1, 3, 2, 4, 6, 7];
    const creative = title.querySelector(".object-letter");
    after(readingHold, () => {
      photo(creative, 0);
      after(photoHold, () => clearPhoto(creative));
      morph(middle, "i mean");
      const before = role.map(glyph => glyph.getBoundingClientRect().left);
      const reordered = order.map(i => role[i]);
      reordered.forEach(glyph => line.insertBefore(glyph, period));
      reordered.forEach((glyph, i) => {
        const offset = before[order[i]] - glyph.getBoundingClientRect().left;
        glyph.animate([{ transform: "translateX(" + offset + "px)" }, { transform: "none" }],
          { duration: 800, easing: "steps(5, end)" });
      });
      morph(reordered, "designer");
    });
    const restoreProduct = readingHold * 2 + morphDuration;
    const openBrackets = restoreProduct + morphDuration + readingHold;
    after(restoreProduct, () => morph(middle, "product"));
    after(openBrackets, () => title.classList.add("is-opening"));

    function finish() {
      timers.forEach(clearTimeout);
      line.remove();
      clearPhoto(creative);
      title.classList.remove("is-introducing", "is-opening");
      introducing = false;
      slots.forEach(sync);
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    }
    after(openBrackets + 2200, finish);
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
    state.timer = setTimeout(() => cut(slot), showObject ? readingHold : 3200);
  }

  function sync(slot) {
    reset(slot);
    if (!introducing && visible.has(slot) && !motion.matches && !document.hidden) {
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
  if (introducing) playIntroduction();
  motion.addEventListener("change", () => slots.forEach(sync));
  document.addEventListener("visibilitychange", () => slots.forEach(sync));
})();
