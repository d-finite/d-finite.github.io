(function initReveal() {
  // Sections below the fold fade up once as they enter the viewport.
  window.__revealReady = true;
  const items = Array.from(document.querySelectorAll("[data-reveal]"));
  if (items.length === 0) return;

  function show(el) {
    el.classList.add("is-revealed");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach(show);
    return;
  }

  let firstBatch = true;

  function flush(batch) {
    // Stagger what arrives together, top to bottom; the first batch waits for the header to settle.
    const base = firstBatch ? 700 : 0;
    firstBatch = false;
    batch
      .sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; })
      .forEach(function (el, i) {
        el.style.animationDelay = base + Math.min(i * 70, 420) + "ms";
        show(el);
      });
  }

  // One callback carries every block that entered in the same frame, so it is one staggered batch.
  const observer = new IntersectionObserver(function (entries) {
    const batch = [];
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      batch.push(entry.target);
    });
    if (batch.length) flush(batch);
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

  items.forEach(function (el) { observer.observe(el); });

  // Never leave content hidden behind a jump (anchor links, printing).
  function revealPassed() {
    items.forEach(function (el) {
      if (!el.classList.contains("is-revealed") && el.getBoundingClientRect().top < window.innerHeight) show(el);
    });
  }
  window.addEventListener("hashchange", revealPassed);
  window.addEventListener("beforeprint", function () { items.forEach(show); });
})();

(function initPrintDetails() {
  // A printed page cannot be clicked, so open every collapsed "More details" while printing.
  let opened = [];
  window.addEventListener("beforeprint", function () {
    opened = Array.from(document.querySelectorAll("details:not([open])"));
    opened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  });
})();
