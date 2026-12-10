// The uploaded objects occupy ten equal cells. The basket collection uses individual cutouts.
(() => {
  const cells = "duck goldfish tap screw cube toast egg tomato clock camera".split(" ");
  const readingHold = 2500;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.IntersectionObserver) return;

  const title = document.querySelector(".art-title");
  let introducing = Boolean(title && !motion.matches && !document.hidden);

  const photoHold = 900;
  const letterStagger = 100;
  const morphDuration = photoHold + 6 * letterStagger;
  const timers = new Set();
  function after(ms, callback) {
    const timer = setTimeout(() => { timers.delete(timer); callback(); }, ms);
    timers.add(timer);
  }
  function cancelTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
  }

  function letters(word, parent) {
    return [...word].map(char => {
      const glyph = document.createElement("span");
      glyph.className = "intro-glyph";
      glyph.textContent = char;
      parent.append(glyph);
      return glyph;
    });
  }

  function photo(glyph, cell) {
    glyph.classList.add("object-letter", "is-object");
    const groceries = ["basket", "bread", "fish", "cheese", "beef"];
    if (cell >= cells.length) {
      glyph.style.setProperty("--picture", 'url("/assets/' + groceries[cell - cells.length] + '.webp")');
      glyph.style.setProperty("--mask", "none");
      glyph.style.setProperty("--fit", "contain");
    } else {
      glyph.style.setProperty("--position", (cell * 100 / 9) + "%");
    }
    glyph.style.setProperty("--size", ".72em");
  }
  function clearPhoto(glyph) {
    glyph.classList.remove("is-object");
    for (const name of ["--position", "--picture", "--mask", "--fit"]) glyph.style.removeProperty(name);
    glyph.style.removeProperty("--size");
  }
  function morph(glyphs, word, offset = 5) {
    glyphs.forEach((glyph, i) => {
      const next = word[i] || "";
      if (glyph.textContent === next) return;
      after(i * letterStagger, () => photo(glyph, (i + offset) % 15));
      after(photoHold + i * letterStagger, () => {
        glyph.textContent = next;
        clearPhoto(glyph);
      });
    });
  }
  function playIntroduction() {
    const line = document.createElement("span");
    line.setAttribute("aria-hidden", "true");
    title.classList.add("is-introducing");
    title.append(line);
    const middleRow = document.createElement("span");
    middleRow.className = "intro-middle";
    line.append(middleRow);
    const middle = letters("i mean ", middleRow);
    const role = letters("engineer", line);
    const period = document.createElement("span");
    period.className = "art-period";
    period.textContent = ".";
    line.append(period);

    // Reuse every shared letter, including the g that moves across the i.
    const order = [5, 0, 1, 3, 2, 4, 6, 7];
    const entrance = [[role[0], 0], [role[2], 6], [role[4], 8]];
    entrance.forEach(([glyph, cell], index) => {
      photo(glyph, cell);
      after(photoHold + index * letterStagger, () => clearPhoto(glyph));
    });
    const revealCorrection = photoHold + 2 * letterStagger + 2000;
    after(revealCorrection, () => {
      middleRow.classList.add("is-visible");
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
    const restoreProduct = revealCorrection + morphDuration + readingHold;
    after(restoreProduct, () => morph(middle, "product"));
    const openBrackets = restoreProduct + morphDuration + readingHold;
    after(openBrackets, () => title.classList.add("is-opening"));

    function finish() {
      cancelTimers();
      line.remove();
      title.classList.remove("is-introducing", "is-opening");
      introducing = false;
      syncLoop();
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    }
    after(openBrackets + 2200, finish);
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", finish);
  }

  const specialty = title.querySelector(".specialty");
  const aside = title.querySelector(".engineer-aside");
  const words = ["product", "motion", "graphic"];
  let inView = false;

  function syncLoop() {
    if (introducing) return;
    cancelTimers();
    aside.hidden = true;
    specialty.textContent = "product";
    if (!inView || motion.matches || document.hidden) return;
    specialty.replaceChildren();
    const glyphs = letters("product", specialty);
    let index = 0;
    function advance() {
      index = (index + 1) % words.length;
      morph(glyphs, words[index], index * 5);
      const hold = morphDuration + readingHold;
      if (words[index] === "graphic") {
        after(hold, () => { aside.hidden = false; });
        after(hold + readingHold, () => {
          aside.hidden = true;
          advance();
        });
      } else {
        after(hold, advance);
      }
    }
    after(readingHold, advance);
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncLoop();
  });
  observer.observe(title);
  if (introducing) playIntroduction();
  motion.addEventListener("change", syncLoop);
  document.addEventListener("visibilitychange", syncLoop);
})();
