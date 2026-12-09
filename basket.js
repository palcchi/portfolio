// The original basket remains an ordinary set of navigable links.
(function () {
"use strict";
if (typeof document === "undefined") return;

// Coordinates are in the original 571 × 857 Framer component before its 90° rotation.
const variants = {
  idle: {
    angle: 0,
    items: {
      bread: { rect: [61.81, 429.24, 305.47, 232, -103], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [61.8, 164.2, 305.47, 232, -90], shadow: "none" },
      beef: { rect: [202.34, 450.14, 305.47, 232, -75], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [217.78, 175.93, 305.47, 232, -84], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  beef: {
    angle: -3,
    items: {
      bread: { rect: [67.73, 414.96, 305.47, 232, -84], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [75.77, 186.94, 305.47, 232, -96], shadow: "none" },
      beef: { rect: [189.68, 430.02, 504.29, 383, -77], shadow: "drop-shadow(0px -15px 15px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: 0, y: 0, angle: -2, skewX: 3, skewY: -3, duration: "1s" } },
      fish: { rect: [192.33, 186.92, 305.47, 232, -78], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  bread: {
    angle: 4,
    items: {
      bread: { rect: [-115.98, 438.98, 492.44, 374, -79], shadow: "drop-shadow(5px 9px 20px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: 2, y: -2, angle: -3, skewX: 2, skewY: -4, duration: "1s" } },
      cheese: { rect: [68.77, 189.94, 305.47, 232, -97], shadow: "none" },
      beef: { rect: [197.35, 453.12, 305.47, 232, -95], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [204.31, 203.93, 305.47, 232, -78], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  cheese: {
    angle: -3,
    items: {
      bread: { rect: [63.81, 451.14, 305.47, 232, -75], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [-90.77, 42.73, 475.32, 361, -99], shadow: "drop-shadow(-3px 12px 13px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: -2, y: -2, angle: -2, skewX: -1, skewY: -1, duration: "1s" } },
      beef: { rect: [213.34, 429.2, 305.47, 232, -92], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [176.39, 189.91, 305.47, 232, -56], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  fish: {
    angle: 4,
    items: {
      bread: { rect: [43.8, 442.18, 305.47, 232, -86], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [85.77, 184.94, 305.47, 232, -105], shadow: "none" },
      beef: { rect: [207.34, 457.23, 305.47, 232, -101], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [177.79, 41.02, 512.19, 389, -103], shadow: "drop-shadow(0px -8px 21px rgba(0, 0, 0, 0.2))", motion: { x: 2, y: -2, angle: 1, skewX: 1, skewY: 1, duration: "1s" } },
    },
  },
};

const basket = document.querySelector(".basket");
const stage = document.querySelector(".basket-stage");
const targets = document.querySelector(".basket-targets");
if (!basket || !stage || !targets) return;

const items = [...basket.querySelectorAll(".basket-item")];
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const removers = [];
let current = null;
let disposed = false;

function on(target, name, callback, options) {
  target.addEventListener(name, callback, options);
  removers.push(() => target.removeEventListener(name, callback, options));
}

showVariant("idle");

function showVariant(name) {
  if (reducedMotion?.matches ?? true) name = "idle";
  if (!Object.prototype.hasOwnProperty.call(variants, name)) name = "idle";
  if (name === current) return;
  if (current !== null) basket.setAttribute("data-interacted", "");
  current = name;
  basket.dataset.variant = name;
  const variant = variants[name];
  basket.style.setProperty("--basket-angle", variant.angle + "deg");

  for (const item of items) {
    if (!variant.items[item.dataset.item]) continue;
    const { rect, shadow, layer, motion } = variant.items[item.dataset.item];
    const [x, y, width, height, angle] = rect;
    item.style.setProperty("--x", x + "px");
    item.style.setProperty("--y", y + "px");
    item.style.setProperty("--width", width + "px");
    item.style.setProperty("--height", height + "px");
    item.style.setProperty("--angle", angle + "deg");
    item.style.setProperty("--layer", layer ?? 0);
    item.style.setProperty("--shadow", shadow);
    item.toggleAttribute("data-active", Boolean(motion));

    if (motion) {
      item.style.setProperty("--drift-x", motion.x + "px");
      item.style.setProperty("--drift-y", motion.y + "px");
      item.style.setProperty("--drift-angle", motion.angle + "deg");
      item.style.setProperty("--skew-x", motion.skewX + "deg");
      item.style.setProperty("--skew-y", motion.skewY + "deg");
      item.style.setProperty("--duration", motion.duration);
    }
  }
}

for (const target of targets.querySelectorAll(".basket-target")) {
  const lift = () => showVariant(target.dataset.item);
  on(target, "pointerenter", event => {
    if (event.pointerType === "mouse") lift();
  });
  on(target, "pointerleave", event => {
    if (event.pointerType === "mouse") showVariant("idle");
  });
  on(target, "pointerdown", event => {
    if (event.pointerType !== "mouse") lift();
  }, { passive: true });
  on(target, "pointercancel", () => showVariant("idle"));
  on(target, "focus", () => {
    if (target.matches(":focus-visible")) lift();
  });
}

on(targets, "focusout", event => {
  if (!targets.contains(event.relatedTarget)) showVariant("idle");
});
on(document, "keydown", event => {
  if (event.key === "Escape") showVariant("idle");
});

function resizeBasket() {
  if (!stage.clientWidth || !stage.clientHeight || disposed) return;
  const scale = Math.min(1.08, stage.clientWidth / 900, stage.clientHeight / 668);
  stage.style.setProperty("--basket-scale", scale);
}
resizeBasket();
let observer;
if (window.ResizeObserver) {
  observer = new window.ResizeObserver(resizeBasket);
  observer.observe(stage);
} else on(window, "resize", resizeBasket, { passive: true });

const resetMotion = () => showVariant("idle");
if (reducedMotion?.addEventListener) on(reducedMotion, "change", resetMotion);
else if (reducedMotion?.addListener) {
  reducedMotion.addListener(resetMotion);
  removers.push(() => reducedMotion.removeListener(resetMotion));
}

on(window, "pageshow", event => {
  if (event.persisted) showVariant("idle");
  resizeBasket();
});
on(window, "pagehide", event => {
  showVariant("idle");
  if (event.persisted) return;
  disposed = true;
  observer?.disconnect();
  for (const remove of removers) remove();
});
})();
