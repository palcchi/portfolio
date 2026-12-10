// The uploaded objects occupy ten equal cells. The basket collection uses individual cutouts.
(() => {
  const cells = "duck goldfish tap screw cube toast egg tomato clock camera".split(" ");
  const readingHold = 2500;
  const specialtyHold = 4000;
  const specialtyMorph = 700;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.IntersectionObserver) return;

  const title = document.querySelector(".art-title");
  let introducing = Boolean(title && !motion.matches && !document.hidden);

  const morphDuration = 450;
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

  function setPicture(glyph, cell) {
    for (const name of ["--picture", "--position", "--mask", "--fit"]) glyph.style.removeProperty(name);
    const groceries = ["basket", "bread", "fish", "cheese", "beef"];
    if (cell >= cells.length) {
      glyph.style.setProperty("--picture", 'url("/assets/' + groceries[cell - cells.length] + '.webp")');
      glyph.style.setProperty("--mask", "none");
      glyph.style.setProperty("--fit", "contain");
    } else {
      glyph.style.setProperty("--position", (cell * 100 / 9) + "%");
    }
  }
  function photo(glyph, cell) {
    setPicture(glyph, cell);
    glyph.classList.add("object-letter", "is-object");
    glyph.style.setProperty("--size", ".72em");
  }
  function clearPhoto(glyph) {
    glyph.classList.remove("is-object");
    for (const name of ["--position", "--picture", "--mask", "--fit"]) glyph.style.removeProperty(name);
    glyph.style.removeProperty("--size");
  }
  function morphWord(slot, word, cell, duration = morphDuration) {
    const old = slot.textContent;
    const pairs = [];
    slot.replaceChildren();
    for (let i = 0; i < Math.max(old.length, word.length); i += 2) {
      const pair = document.createElement("span");
      pair.className = "intro-glyph";
      pair.textContent = old.slice(i, i + 2);
      slot.append(pair);
      const next = word.slice(i, i + 2);
      if (pair.textContent !== next) pairs.push({ pair, next });
    }
    // Shuffle the timing without changing the reading order of the letters.
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    const photoIndex = pairs.findIndex(({ pair, next }) =>
      pair.textContent.length === 2 && next.length === 2);
    const settlePair = (pair, next) => {
      pair.textContent = next;
      pair.animate([{ transform: "scale(1.03, .96)" }, { transform: "none" }],
        { duration: 140, easing: "ease-out" });
    };
    pairs.forEach(({ pair, next }, i) => {
      const beat = duration * i / pairs.length;
      if (i === photoIndex) {
        after(beat, () => photo(pair, cell));
        after(beat + duration * .36, () => {
          clearPhoto(pair);
          settlePair(pair, next);
        });
      } else {
        after(beat, () => settlePair(pair, next));
      }
    });
    after(duration, () => { slot.textContent = word; });
  }
  function playIntroduction() {
    const creative = title.firstElementChild;
    const line = document.createElement("span");
    const easing = "cubic-bezier(.22, 1, .36, 1)";
    function reposition(change, duration) {
      const rows = [creative, line];
      const tops = rows.map(row => row.getBoundingClientRect().top);
      change();
      const offsets = rows.map((row, index) => tops[index] - row.getBoundingClientRect().top);
      rows.forEach((row, index) => {
        row.animate([{ transform: "translateY(" + offsets[index] + "px)" }, { transform: "none" }],
          { duration, easing });
      });
    }

    line.setAttribute("aria-hidden", "true");
    title.classList.add("is-introducing");
    title.append(line);
    const middleRow = document.createElement("span");
    middleRow.className = "intro-middle";
    line.append(middleRow);
    const middle = document.createElement("span");
    middle.textContent = "i mean";
    middleRow.append(middle);
    const roleWord = document.createElement("span");
    line.append(roleWord);
    const role = letters("engineer", roleWord);
    const period = document.createElement("span");
    period.className = "art-period";
    period.textContent = ".";
    line.append(period);

    // Reuse every shared letter, including the g that moves across the i.
    const order = [5, 0, 1, 3, 2, 4, 6, 7];
    const creativePairs = ["cr", "ea", "ti", "ve"];
    creative.replaceChildren();
    const opening = creativePairs.map(text => {
      const pair = document.createElement("span");
      pair.className = "intro-glyph";
      pair.textContent = text;
      creative.append(pair);
      return pair;
    });
    const engineerPairs = [0, 4].map(index => {
      const pair = document.createElement("span");
      role[index].before(pair);
      pair.append(role[index], role[index + 1]);
      return pair;
    });
    [opening[2], engineerPairs[0], opening[0], engineerPairs[1]].forEach((pair, index) => {
      const first = [4, 0, 1, 6][index];
      photo(pair, first);
      after(170 + index * 80, () => setPicture(pair, first + 1));
      after(360 + index * 110, () => clearPhoto(pair));
    });
    const openingDuration = 720;
    after(openingDuration, () => {
      creative.textContent = "creative";
      engineerPairs.forEach(pair => pair.replaceWith(...pair.childNodes));
    });
    const correctionMorph = 1000;
    const revealCorrection = openingDuration + 2000;
    after(revealCorrection, () => {
      const before = role.map(glyph => glyph.getBoundingClientRect().left);
      const reordered = order.map(i => role[i]);
      reposition(() => {
        middleRow.classList.add("is-visible");
        roleWord.append(...reordered);
      }, 650);
      // Keep each photo in the space of its letters and cut between two poses.
      middle.replaceChildren();
      const [first, center, end] = ["i ", "me", "an"].map(text => {
        const pair = document.createElement("span");
        pair.className = "intro-glyph";
        pair.textContent = text;
        middle.append(pair);
        return pair;
      });
      first.style.visibility = "hidden";
      photo(end, 7);
      center.style.visibility = "hidden";
      after(160, () => {
        center.style.visibility = "";
        photo(center, 6);
      });
      after(320, () => setPicture(end, 4));
      after(490, () => {
        first.style.visibility = "";
        setPicture(center, 5);
      });
      after(730, () => clearPhoto(end));
      reordered.forEach((glyph, i) => {
        const offset = before[order[i]] - glyph.getBoundingClientRect().left;
        glyph.animate([{ transform: "translateX(" + offset + "px)" }, { transform: "none" }],
          { duration: morphDuration, easing });
      });
      // Only two letters change. One photo covers the correction while the shared letters move.
      const changed = reordered.filter((glyph, i) => glyph.textContent !== "designer"[i]);
      photo(changed[0], 0);
      after(330, () => setPicture(changed[0], 3));
      after(670, () => setPicture(changed[0], 9));
      changed[1].style.visibility = "hidden";
      after(correctionMorph, () => {
        clearPhoto(center);
        reordered.forEach((glyph, i) => { glyph.textContent = "designer"[i]; });
        clearPhoto(changed[0]);
        changed[1].style.visibility = "";
      });
    });
    const restoreProduct = revealCorrection + correctionMorph + readingHold;
    after(restoreProduct, () => morphWord(middle, "product", 5));
    const openBrackets = restoreProduct + morphDuration + readingHold;
    after(openBrackets, () => reposition(() => title.classList.add("is-opening"), 780));

    function finish() {
      cancelTimers();
      creative.textContent = "creative";
      creative.getAnimations().forEach(animation => animation.cancel());
      line.remove();
      title.classList.remove("is-introducing", "is-opening");
      introducing = false;
      syncLoop(1600);
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    }
    after(openBrackets + 1050, finish);
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", finish);
  }

  const specialty = title.querySelector(".specialty");
  const aside = title.querySelector(".engineer-aside");
  const words = ["product", "motion", "graphic"];
  let inView = false;
  let objectIndex = 10;
  const insert = title.querySelector(".object-insert");
  let insertIndex = 0;
  function advanceInsert() {
    insertIndex = (insertIndex + 1) % 15;
    setPicture(insert, insertIndex);
    after(readingHold, advanceInsert);
  }

  function syncLoop(firstHold = specialtyHold) {
    if (introducing) return;
    cancelTimers();
    aside.hidden = true;
    clearPhoto(specialty);
    specialty.textContent = "product";
    if (!inView || motion.matches || document.hidden) return;

    after(readingHold, advanceInsert);
    let index = 0;
    function advance() {
      index = (index + 1) % words.length;
      morphWord(specialty, words[index], objectIndex, specialtyMorph);
      objectIndex = (objectIndex + 1) % 15;
      const hold = specialtyMorph + specialtyHold;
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
    after(firstHold, advance);
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncLoop();
  });
  observer.observe(title);
  if (introducing) playIntroduction();
  motion.addEventListener("change", () => syncLoop());
  document.addEventListener("visibilitychange", () => syncLoop());
})();
