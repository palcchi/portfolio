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
  function morphIn(slot, word, pictures) {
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
      after(120 + index * 90, () => clearPhoto(pair));
    });
    after(480, () => { slot.textContent = word; });
  }

  function playIntroduction() {
    const creative = title.firstElementChild;
    const line = document.createElement("span");
    const easing = "cubic-bezier(.22, 1, .36, 1)";
    function reposition(change, duration) {
      const roleTop = roleWord.getBoundingClientRect().top;
      change();
      const offset = roleTop - roleWord.getBoundingClientRect().top;
      line.animate([{ transform: "translateY(" + offset + "px)" }, { transform: "none" }],
        { duration, easing });
    }

    line.setAttribute("aria-hidden", "true");
    title.classList.add("is-introducing");
    title.append(line);
    const middleRow = document.createElement("span");
    middleRow.className = "intro-middle";
    line.append(middleRow);
    const middle = document.createElement("span");
    middle.textContent = creative.textContent;
    middleRow.append(middle);
    const roleWord = document.createElement("span");
    line.append(roleWord);
    const role = letters("engineer", roleWord);
    const period = document.createElement("span");
    period.className = "art-period";
    period.textContent = ".";
    line.append(period);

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
      // The correction takes creative's existing line, so the role keeps its baseline.
      creative.hidden = true;
      middleRow.classList.add("is-visible");
      morphWord(roleWord, "designer", 6, specialtyMorph);
      morphWord(middle, "i mean", 7, correctionMorph);
    });
    const openBrackets = revealCorrection + correctionMorph + 850;
    after(openBrackets, () => {
      const correctionTop = middleRow.getBoundingClientRect().top;
      const pair = document.createRange();
      pair.setStart(middle.firstChild, 2);
      pair.setEnd(middle.firstChild, 4);
      const pairBounds = pair.getBoundingClientRect();
      const source = document.createElement("span");
      source.className = "insert-source";
      source.textContent = pair.toString();
      reposition(() => {
        creative.hidden = false;
        middleRow.classList.remove("is-visible");
        title.classList.add("is-opening", "is-splitting");
      }, 780);
      const destination = insert.getBoundingClientRect();
      const x = (pairBounds.left + pairBounds.width / 2) - (destination.left + destination.width / 2);
      const y = (pairBounds.top + pairBounds.height / 2) - (destination.top + destination.height / 2);
      insert.append(source);
      insert.animate([
        { transform: "translate(" + x + "px, " + y + "px)" },
        { transform: "translate(" + x + "px, " + y + "px)", offset: .16 },
        { transform: "none" }
      ], { duration: 780, easing: "ease-in-out" });
      after(125, () => {
        source.remove();
        setPicture(insert, 6);
      });
      after(425, () => setPicture(insert, 0));
      const rise = correctionTop - creative.getBoundingClientRect().top;
      creative.animate([{ transform: "translateY(" + rise + "px)" }, { transform: "none" }],
        { duration: 780, easing });
      morphIn(creative, "creative", [0, 4, 3, 2]);
      morphWord(roleWord, "i swear", 8, specialtyMorph);
    });
    // Let the completed brackets hold on their own before the word cuts in.
    const revealProduct = openBrackets + 1650;
    after(revealProduct, () => {
      title.classList.add("has-specialty");
      photo(specialty, 10);
      specialty.style.setProperty("--size", ".84em");
      morphWord(roleWord, "designer", 6, specialtyMorph);
      after(280, () => {
        clearPhoto(specialty);
        morphIn(specialty, "product", [5, 6, 7, 9]);
      });
    });

    function finish() {
      cancelTimers();
      creative.textContent = "creative";
      creative.hidden = false;
      creative.getAnimations().forEach(animation => animation.cancel());
      line.remove();
      insert.replaceChildren();
      insert.getAnimations().forEach(animation => animation.cancel());
      title.classList.remove("is-introducing", "is-opening", "has-specialty", "is-splitting");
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
