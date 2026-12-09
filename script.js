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
