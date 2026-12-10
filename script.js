// Ordinary links and history remain native; the curtain is optional.
(() => {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const curtain = document.createElement("div");
  curtain.className = "page-curtain";
  curtain.setAttribute("aria-hidden", "true");
  document.body.append(curtain);
  let leaving = false;
  let navigationTimer;
  window.addEventListener("pageshow", () => {
    clearTimeout(navigationTimer);
    leaving = false;
    curtain.classList.remove("is-leaving");
  });
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !reduced || reduced.matches) return;
    const link = event.target.closest?.("a[href]");
    if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    const next = new URL(link.href, location.href);
    if (next.origin !== location.origin || next.pathname === location.pathname || /\.[^/]+$/.test(next.pathname)) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    curtain.classList.add("is-leaving");
    navigationTimer = window.setTimeout(() => location.assign(next.href), 120);
  });
})();

document.querySelectorAll(".study-frames").forEach(gallery => {
  const frames = [...gallery.querySelectorAll("figure")];
  const controls = document.createElement("div");
  controls.className = "frame-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Choose a project view");
  const buttons = frames.map((frame, index) => {
    const button = document.createElement("button");
    button.textContent = frame.querySelector("figcaption").textContent;
    button.addEventListener("click", () => select(index));
    controls.append(button);
    return button;
  });
  function select(index) {
    frames.forEach((frame, i) => {
      frame.hidden = i !== index;
      buttons[i].setAttribute("aria-pressed", String(i === index));
    });
  }
  gallery.prepend(controls);
  select(0);
});
const copyEmail = document.querySelector(".copy-email");
if (copyEmail && navigator.clipboard) {
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    const address = document.querySelector(".contact-email").textContent.trim();
    const status = document.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = "Copied";
    } catch {
      status.textContent = "Select the email address to copy it.";
    }
  });
}
