// The page as a small world: night and day, a keyword map, and an agent on the portrait's orbit.
// Everything here is an extra; the page reads the same without it.

(function initTheme() {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const label = button && button.querySelector(".theme-toggle__label");

  function apply(theme) {
    root.dataset.theme = theme;
    if (themeColor) themeColor.content = theme === "dark" ? "#0b1120" : "#ffffff";
    if (!button) return;
    const dark = theme === "dark";
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? "Switch to day mode" : "Switch to night mode");
    button.title = dark ? "Day · 破曉" : "Night · 晚燈";
    if (label) label.textContent = dark ? "Day" : "Night";
  }

  // The new side spreads out from wherever the switch was thrown.
  function change(theme, origin) {
    if (theme === root.dataset.theme) return;
    if (!document.startViewTransition || reducedMotion.matches || document.hidden) {
      apply(theme);
      return;
    }
    const x = origin ? origin.x : window.innerWidth / 2;
    const y = origin ? origin.y : 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("theme-switching");
    const transition = document.startViewTransition(function () {
      apply(theme);
    });
    transition.ready
      .then(function () {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
          { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(function () {});
    transition.finished.finally(function () {
      root.classList.remove("theme-switching");
    });
  }

  function set(theme, origin) {
    try {
      localStorage.setItem("theme", theme);
    } catch (error) {}
    change(theme, origin);
  }

  apply(root.dataset.theme === "dark" ? "dark" : "light");

  if (button) {
    button.addEventListener("click", function () {
      const box = button.getBoundingClientRect();
      set(root.dataset.theme === "dark" ? "light" : "dark", { x: box.left + box.width / 2, y: box.top + box.height / 2 });
    });
  }
})();

// Keyword cloud as a map: a word leads to the works and internships it describes, and (when
// both are on screen) pointing at a work lights up its words.
(function initKeywordMap() {
  const cloud = document.querySelector(".kw-cloud");
  if (!cloud) return;

  const words = Array.from(cloud.querySelectorAll("[data-kw-key]"));
  const entries = Array.from(document.querySelectorAll("[data-kw]")).map(function (element) {
    return { element: element, keys: element.dataset.kw.split(/\s+/) };
  });
  if (words.length === 0 || entries.length === 0) return;

  // Glyphs alone make a jittery target; give every word its whole box.
  words.forEach(function (word) {
    const box = word.getBBox();
    const hit = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    hit.setAttribute("x", box.x - 2);
    hit.setAttribute("y", box.y - 1);
    hit.setAttribute("width", box.width + 4);
    hit.setAttribute("height", box.height + 2);
    hit.setAttribute("fill", "transparent");
    hit.setAttribute("pointer-events", "all");
    word.insertBefore(hit, word.firstChild);
    const tip = document.createElementNS("http://www.w3.org/2000/svg", "title");
    tip.textContent = "Show what relates to " + word.dataset.kwLabel;
    word.appendChild(tip);
  });

  const note = document.createElement("div");
  note.className = "kw-note";
  note.setAttribute("role", "status");
  note.innerHTML =
    '<span class="kw-note__dot" aria-hidden="true"></span><span class="kw-note__text"></span>' +
    '<button class="kw-note__close" type="button" aria-label="Clear the highlight">×</button>';
  document.body.appendChild(note);
  const noteText = note.querySelector(".kw-note__text");

  let clearTimer = 0;

  function clear() {
    clearTimeout(clearTimer);
    document.documentElement.classList.remove("kw-focus");
    note.classList.remove("is-on");
    entries.forEach(function (entry) {
      entry.element.classList.remove("kw-hit");
    });
  }

  function focus(word) {
    const key = word.dataset.kwKey;
    const hue = getComputedStyle(word).fill;
    const hits = entries.filter(function (entry) {
      return entry.keys.indexOf(key) !== -1;
    });
    clear();
    if (hits.length === 0) return;

    entries.forEach(function (entry) {
      const hit = hits.indexOf(entry) !== -1;
      entry.element.classList.toggle("kw-hit", hit);
      if (hit) entry.element.style.setProperty("--kw-hue", hue);
    });
    note.style.setProperty("--kw-hue", hue);
    noteText.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = word.dataset.kwLabel;
    noteText.append(strong, " · " + hits.length + (hits.length === 1 ? " related entry" : " related entries"));

    document.documentElement.classList.add("kw-focus");
    note.classList.add("is-on");
    hits[0].element.scrollIntoView({ block: "center" });
    clearTimer = setTimeout(clear, 9000);
  }

  words.forEach(function (word) {
    word.addEventListener("click", function (event) {
      event.stopPropagation();
      focus(word);
    });
  });

  note.querySelector(".kw-note__close").addEventListener("click", clear);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") clear();
  });
  document.addEventListener("click", function (event) {
    if (!note.contains(event.target) && !event.target.closest("a, button, summary")) clear();
  });

  // The echo back up: only worth doing while the cloud is actually on screen.
  let cloudVisible = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (records) {
      cloudVisible = records[records.length - 1].isIntersecting;
      if (!cloudVisible) cloud.classList.remove("is-echo");
    }).observe(cloud);
  }
  entries.forEach(function (entry) {
    entry.element.addEventListener("pointerenter", function (event) {
      if (!cloudVisible || event.pointerType !== "mouse") return;
      words.forEach(function (word) {
        word.classList.toggle("is-lit", entry.keys.indexOf(word.dataset.kwKey) !== -1);
      });
      cloud.classList.add("is-echo");
    });
    entry.element.addEventListener("pointerleave", function () {
      cloud.classList.remove("is-echo");
    });
  });
})();

// The agent on the portrait's orbit. It drifts slowly by itself and turns towards the pointer;
// its trail is as long as it is fast, so at rest there is only the dot.
(function initAgent() {
  const portrait = document.querySelector(".portrait");
  const agent = document.querySelector(".portrait__agent");
  const trail = document.querySelector(".portrait__agent-trail");
  if (!portrait || !agent || !trail) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const DRIFT = 5; // degrees per second, clockwise
  const STIFFNESS = 26;
  const DAMPING = 2 * Math.sqrt(STIFFNESS);

  let angle = 38; // degrees clockwise from the top, matching the static style
  let velocity = 0;
  let target = angle;
  let pointerAt = -Infinity;
  let visible = false;
  let frame = 0;
  let last = 0;

  function step(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;

    const following = now - pointerAt < 3500;
    if (following) {
      // A critically damped spring along the shorter way round.
      const diff = ((((target - angle) % 360) + 540) % 360) - 180;
      velocity += (STIFFNESS * diff - DAMPING * velocity) * dt;
    } else {
      velocity += (DRIFT - velocity) * Math.min(1, dt * 2.5);
    }
    angle += velocity * dt;

    agent.style.transform = "rotate(" + angle.toFixed(2) + "deg)";
    const length = Math.min(70, Math.max(0, Math.abs(velocity) * 0.16 - 1.2));
    trail.style.strokeDasharray = length.toFixed(1) + " " + (360 - length).toFixed(1);
    // The orbit path starts at three o'clock; the dot sits at 270 along it.
    trail.style.strokeDashoffset = String(velocity >= 0 ? -(270 - length) : -270);

    if (visible && !document.hidden) frame = requestAnimationFrame(step);
  }

  function wake() {
    if (frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  window.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType !== "mouse" || !visible) return;
      const box = portrait.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      if (Math.hypot(dx, dy) < 12) return;
      target = (Math.atan2(dx, -dy) * 180) / Math.PI;
      pointerAt = performance.now();
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (records) {
      visible = records[records.length - 1].isIntersecting;
      wake();
    }).observe(portrait);
  } else {
    visible = true;
    wake();
  }
  document.addEventListener("visibilitychange", wake);
})();
