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
    function moveFrom(element, x, y, duration) {
      element.animate(
        [{ transform: "translate(" + x + "px, " + y + "px)" }, { transform: "none" }],
        { duration, easing: "cubic-bezier(.35,.2,.25,1)" }
      );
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
    const morphCreative = revealCorrection + correctionMorph + 850;
    after(morphCreative, () => morphWord(middle, "creative", 4, morphDuration));
    const openBrackets = morphCreative + morphDuration + 500;
    after(openBrackets, () => {
      const top = middle.getBoundingClientRect().top;
      const bottom = roleWord.getBoundingClientRect().top;
      creative.textContent = middle.textContent;
      creative.hidden = false;
      middleRow.classList.remove("is-visible");
      title.classList.add("is-opening");
      moveFrom(creative, 0, top - creative.getBoundingClientRect().top, 680);
      moveFrom(line, 0, bottom - roleWord.getBoundingClientRect().top, 680);
    });

    // Give the bracket photo a short beat after its 400 ms fade.
    const revealProduct = openBrackets + 1050;
    after(revealProduct, () => {
      const space = specialty.parentElement;
      const typing = ["pr", "o", "d", "u", "c", "t"];
      const beats = [175, 340, 415, 490, 565, 640];
      const chunks = typing.map(text => {
        const chunk = document.createElement("span");
        chunk.className = "intro-glyph";
        chunk.textContent = text;
        chunk.style.visibility = "hidden";
        return chunk;
      });
      specialty.replaceChildren(...chunks);
      title.classList.add("has-specialty");

      const start = specialty.getBoundingClientRect().left;
      const padding = getComputedStyle(space).paddingInlineStart;
      const widths = chunks.map(chunk => chunk.getBoundingClientRect().right - start + parseFloat(padding));
      const duration = beats.at(-1);
      const keyframes = [{ width: "0px", paddingInlineStart: "0px", offset: 0 }];
      widths.forEach((width, index) => {
        if (index > 0) {
          keyframes.push({
            width: widths[index - 1] + "px", paddingInlineStart: padding,
            offset: (beats[index] - 65) / duration, easing: "ease-out"
          });
        }
        keyframes.push({ width: width + "px", paddingInlineStart: padding, offset: (beats[index] - 24) / duration });
      });
      keyframes.push({ ...keyframes.at(-1), offset: 1 });
      keyframes[0].easing = "ease-out";
      space.animate(keyframes, { duration });

      const [lead] = chunks;
      lead.style.visibility = "";
      photo(lead, 10);
      lead.animate([{ scale: ".15", transformOrigin: "left center" }, { scale: "1", transformOrigin: "left center" }],
        { duration: beats[0], easing: "ease-out" });
      after(245, () => {
        clearPhoto(lead);
        lead.animate([{ scale: "1 .96" }, { scale: "1" }], { duration: 110, easing: "ease-out" });
      });
      chunks.slice(1).forEach((chunk, index) => {
        after(beats[index + 1], () => { chunk.style.visibility = ""; });
      });
    });

    function finish() {
      cancelTimers();
      clearPhoto(creative);
      creative.textContent = "creative";
      creative.hidden = false;
      creative.getAnimations().forEach(animation => animation.cancel());
      line.remove();
      specialty.parentElement.getAnimations().forEach(animation => animation.cancel());
      title.classList.remove("is-introducing", "is-opening", "has-specialty");
      introducing = false;
      syncLoop(1600);
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    }
    after(revealProduct + 760, finish);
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
