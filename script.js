// Coordinates are in the original 571 × 857 Framer component before its 90° rotation.
const variants = {
  idle: {
    angle: 0,
    items: {
      bread: { rect: [61.81, 429.24, 305.47, 232, -103], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [61.8, 164.2, 305.47, 232, -90], shadow: "none" },
      beef: { rect: [202.34, 450.14, 305.47, 232, -75], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      receipt: { rect: [253.47, 315, 105.06, 214, -38], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [217.78, 175.93, 305.47, 232, -84], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  beef: {
    angle: -3,
    items: {
      bread: { rect: [67.73, 414.96, 305.47, 232, -84], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [75.77, 186.94, 305.47, 232, -96], shadow: "none" },
      beef: { rect: [189.68, 430.02, 504.29, 383, -77], shadow: "drop-shadow(0px -15px 15px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: 0, y: 0, angle: -2, skewX: 3, skewY: -3, duration: "1s" } },
      receipt: { rect: [239.47, 315, 105.06, 214, -47], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [192.33, 186.92, 305.47, 232, -78], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  bread: {
    angle: 4,
    items: {
      bread: { rect: [-115.98, 438.98, 492.44, 374, -79], shadow: "drop-shadow(5px 9px 20px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: 2, y: -2, angle: -3, skewX: 2, skewY: -4, duration: "1s" } },
      cheese: { rect: [68.77, 189.94, 305.47, 232, -97], shadow: "none" },
      beef: { rect: [197.35, 453.12, 305.47, 232, -95], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      receipt: { rect: [216.47, 315, 105.06, 214, -20], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [204.31, 203.93, 305.47, 232, -78], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  cheese: {
    angle: -3,
    items: {
      bread: { rect: [63.81, 451.14, 305.47, 232, -75], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [-90.77, 42.73, 475.32, 361, -99], shadow: "drop-shadow(-3px 12px 13px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: -2, y: -2, angle: -2, skewX: -1, skewY: -1, duration: "1s" } },
      beef: { rect: [213.34, 429.2, 305.47, 232, -92], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      receipt: { rect: [226.47, 315, 105.06, 214, -38], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [176.39, 189.91, 305.47, 232, -56], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
  fish: {
    angle: 4,
    items: {
      bread: { rect: [43.8, 442.18, 305.47, 232, -86], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [85.77, 184.94, 305.47, 232, -105], shadow: "none" },
      beef: { rect: [207.34, 457.23, 305.47, 232, -101], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      receipt: { rect: [253.47, 315, 105.06, 214, -38], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      fish: { rect: [177.79, 41.02, 512.19, 389, -103], shadow: "drop-shadow(0px -8px 21px rgba(0, 0, 0, 0.2))", motion: { x: 2, y: -2, angle: 1, skewX: 1, skewY: 1, duration: "1s" } },
    },
  },
  receipt: {
    angle: -5,
    items: {
      bread: { rect: [71.18, 424.83, 305.47, 232, -88], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      cheese: { rect: [72.18, 182.79, 305.47, 232, -102], shadow: "none" },
      beef: { rect: [201.71, 436.8, 305.47, 232, -95], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
      receipt: { rect: [164.8, -49.06, 309.79, 631, -72], shadow: "drop-shadow(-6px 4px 25px rgba(0, 0, 0, 0.2))", layer: 1, motion: { x: 0, y: 0, angle: -1, skewX: 0, skewY: 0, duration: "0.4s" } },
      fish: { rect: [201.71, 189.84, 305.47, 232, -78], shadow: "drop-shadow(0px 1px 2px rgba(0,0,0,0.25))" },
    },
  },
};

const basket = document.querySelector(".basket");
const items = [...basket.querySelectorAll(".basket-item")];
let current = null;

showVariant("idle");

function showVariant(name) {
  if (name === current) return;
  if (current !== null) basket.setAttribute("data-interacted", "");
  current = name;
  const variant = variants[name];
  basket.style.setProperty("--basket-angle", variant.angle + "deg");

  for (const item of items) {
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
    item.setAttribute("aria-pressed", String(item.dataset.item === name));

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

for (const item of items) {
  const lift = () => showVariant(item.dataset.item);
  item.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") lift();
  });
  item.addEventListener("click", lift);
  item.addEventListener("focus", () => {
    if (item.matches(":focus-visible")) lift();
  });
}

basket.addEventListener("pointerleave", event => {
  if (event.pointerType === "mouse") showVariant("idle");
});
basket.addEventListener("focusout", event => {
  if (!basket.contains(event.relatedTarget)) showVariant("idle");
});
document.addEventListener("pointerdown", event => {
  if (!basket.contains(event.target)) showVariant("idle");
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") showVariant("idle");
});
