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
  function morphIn(slot, word, pictures, delay = 0) {
    slot.replaceChildren();
    pictures.forEach((cell, index) => {
      const pair = document.createElement("span");
      const offset = index * 2;
      pair.className = "intro-glyph";
      pair.textContent = word.slice(offset, offset + 2);
      slot.append(pair);
      photo(pair, cell);
      const direction = index % 2 === 0 ? -1 : 1;
      pair.animate([{ transform: "translateX(" + (.12 * direction) + "em) scaleX(1.08)" },
        { transform: "none" }], { duration: 440, easing: "ease-out" });
      after(delay + 120 + index * 90, () => clearPhoto(pair));
    });
    after(delay + Math.max(480, 140 + (pictures.length - 1) * 90), () => { slot.textContent = word; });
  }

  function playIntroduction() {
    const creative = title.firstElementChild;
    const role = title.querySelector(".hero-role");
    const phrases = [
      ["hi, i’m a", "creative", "engineer."],
      ["i mean,", "i’m a", "designer."],
      ["very creative", "designer,", "i swear."]
    ];
    const intro = document.createElement("span");
    intro.className = "hero-intro";
    intro.setAttribute("aria-hidden", "true");
    const rows = phrases[0].map(text => {
      const row = document.createElement("span");
      row.className = "hero-intro-line";
      row.textContent = text;
      intro.append(row);
      return row;
    });
    title.classList.add("is-introducing");
    title.append(intro);

    const openingPictures = [[7, 3, 5, 2, 4], [0, 4, 3, 2], [6, 1, 8, 9, 5]];
    rows.forEach((row, index) => morphIn(row, phrases[0][index], openingPictures[index], index * 70));

    function fitLines() {
      const available = title.clientWidth * .94;
      rows.forEach(row => {
        row.style.setProperty("--line-fit", Math.min(1, available / Math.max(1, row.offsetWidth)));
      });
    }
    fitLines();
    const lineSizes = new ResizeObserver(fitLines);
    lineSizes.observe(title);
    rows.forEach(row => lineSizes.observe(row));

    const firstChange = 650 + readingHold;
    const interval = readingHold + specialtyMorph;
    phrases.slice(1).forEach((phrase, index) => {
      after(firstChange + index * interval, () => {
        rows.forEach((row, rowIndex) =>
          morphWord(row, phrase[rowIndex], index * 3 + rowIndex, specialtyMorph));
      });
    });
    const openBrackets = firstChange + (phrases.length - 1) * interval;
    after(openBrackets, () => {
      lineSizes.disconnect();
      intro.remove();
      title.classList.add("is-opening");
      morphIn(creative, "creative", [0, 4, 3, 2]);
      role.textContent = "i swear";
      morphWord(role, "designer", 6, specialtyMorph);
    });

    const revealProduct = openBrackets + 1650;
    after(revealProduct, () => {
      title.classList.add("has-specialty");
      photo(specialty, 10);
      specialty.style.setProperty("--size", ".84em");
      after(280, () => {
        clearPhoto(specialty);
        morphIn(specialty, "product", [5, 6, 7, 9]);
      });
    });

    function finish() {
      cancelTimers();
      lineSizes.disconnect();
      intro.remove();
      creative.textContent = "creative";
      role.textContent = "designer";
      title.classList.remove("is-introducing", "is-opening", "has-specialty");
      introducing = false;
      syncLoop(1600);
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    }
    after(revealProduct + 880, finish);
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
