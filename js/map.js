/* ===== AIverse World Map ===== */
const LOCATIONS = [
  { id: "city",     name: "City",            color: "#5b9cff", icon: "building-2", x: 1680, y: 520,  rx: 420, ry: 290, px: 1440, py: 270, xp: 100, blurb: "Smart traffic lights and transportation that learn from traffic patterns." },
  { id: "hospital", name: "Hospital",        color: "#f2705f", icon: "hospital", x: 820,  y: 470,  rx: 260, ry: 170, px: 820,  py: 290, xp: 100, blurb: "How AI helps doctors spot diseases and speeds up medical research." },
  { id: "school",   name: "School",          color: "#e6b740", icon: "school", x: 1270, y: 770,  rx: 330, ry: 200, px: 1200, py: 545, xp: 100, blurb: "AI tutors, study tools, and learning that adapts to you." },
  { id: "farm",     name: "Farm",            color: "#4cc38a", icon: "tractor", x: 780,  y: 1060, rx: 330, ry: 210, px: 640,  py: 860, xp: 100, blurb: "Monitoring crops and predicting weather with sensors and AI." },
  { id: "security", name: "Security Center", color: "#9b87f5", icon: "shield", x: 1830, y: 1070, rx: 280, ry: 200, px: 1830, py: 840, xp: 100, blurb: "Catching spam, scams, and suspicious activity before it spreads." }
];
LOCATIONS.forEach(l => (l.img = `assets/${l.id}.jpg`));
window.LOCATIONS = LOCATIONS;

const MapView = (() => {
  const W = 2512, H = 1680, FULL = [0, 0, W, H];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let page, svg, wrap, tip, panel, vb = [...FULL], built = false;
  let current = null;   // id of the location we're zoomed into
  let anim = 0;         // cancels an older camera move when a new one starts

  // ---------- Build ----------
  function build() {
    page = document.getElementById("page-map");
    wrap = document.getElementById("map-root");

    const locs = LOCATIONS.map((l, i) => {
      const w = l.name.length * 17 + 92;
      return `
      <g class="loc" data-id="${l.id}" tabindex="0" role="button" aria-label="Enter ${l.name}: ${l.blurb}" style="--c:${l.color};--d:${-i * 0.7}s">
        <ellipse class="zone" cx="${l.x}" cy="${l.y}" rx="${l.rx}" ry="${l.ry}"/>
        <g class="pin" transform="translate(${l.px},${l.py})">
          <line x1="0" y1="30" x2="0" y2="74" class="pin-stem"/>
          <circle cx="0" cy="78" r="7" class="pin-foot" fill="${l.color}"/>
          <rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="12" class="pin-box"/>
          <circle cx="${-w / 2 + 30}" cy="0" r="8" fill="${l.color}"/>
          <text x="${-w / 2 + 52}" y="10" class="pin-text">${l.name}</text>
          <g class="pin-check" transform="translate(${w / 2 - 30},0)"><circle r="13"/><path d="M-6,0 l4,4 l8,-8"/></g>
        </g>
      </g>`;
    }).join("");

    wrap.innerHTML = `
      <svg id="world" viewBox="${FULL.join(" ")}" preserveAspectRatio="xMidYMid slice" aria-label="AIverse world map">
        <defs>
          <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-color="#0b1026" stop-opacity="0"/><stop offset="1" stop-color="#0b1026" stop-opacity=".6"/></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="40"/></filter>
          <radialGradient id="edgefade" cx=".5" cy=".5" r=".5"><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
          <mask id="edgemask"><rect width="${W}" height="${H}" fill="url(#edgefade)"/></mask>
        </defs>
        <rect x="-3000" y="-3000" width="${W + 6000}" height="${H + 6000}" fill="#165593"/>
        <image href="assets/map.jpg" x="0" y="0" width="${W}" height="${H}" mask="url(#edgemask)" preserveAspectRatio="none"/>
        <g class="shadows" fill="#000" opacity=".16" filter="url(#soft)">
          <ellipse class="cloud c1" cx="500" cy="400" rx="260" ry="110"/>
          <ellipse class="cloud c2" cx="1900" cy="1250" rx="300" ry="120"/>
          <ellipse class="cloud c3" cx="1300" cy="200" rx="240" ry="90"/>
        </g>
        ${locs}
      </svg>
      <div class="map-vignette"></div>
      <div class="map-tip" id="map-tip" aria-hidden="true"></div>
      <div class="map-side">
      <div class="map-intro">
        <p class="eyebrow">Interactive world</p>
        <h2>See how AI works in the real world</h2>
        <p>Pick a location on the island to start its lesson. Each one has a short lesson, a hands-on activity, and a quiz.</p>
        <div class="map-intro-prog"><span class="mip-bar"><span></span></span><span class="mip-text"></span></div>
        <button class="mip-reset" id="map-reset" hidden>${icon("rotate-ccw", 13)} Start over</button>
      </div>
      <nav class="loc-bar" id="loc-cards" aria-label="Locations"></nav>
      </div>
      <aside class="lesson-panel" id="lesson-panel" aria-live="polite"></aside>`;

    svg = wrap.querySelector("#world");
    tip = wrap.querySelector("#map-tip");
    panel = wrap.querySelector("#lesson-panel");

    svg.querySelectorAll(".loc").forEach(g => {
      const loc = byId(g.dataset.id);
      g.addEventListener("click", () => enter(loc));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(loc); } });
      g.addEventListener("mouseenter", () => showTip(g, loc));
      g.addEventListener("focus", () => showTip(g, loc));
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("blur", hideTip);
    });

    LOCATIONS.forEach(l => { const im = new Image(); im.src = l.img; });
    AIverse.resetButton(wrap.querySelector("#map-reset"));
    built = true;
  }

  const byId = id => LOCATIONS.find(l => l.id === id);

  function buildCards() {
    const bar = wrap.querySelector("#loc-cards");
    bar.innerHTML = `<p class="eyebrow lb-head">Locations</p>` + LOCATIONS.map(l => {
      const done = AIverse.isComplete(l.id);
      return `
      <button class="loc-chip ${done ? "done" : ""}" data-id="${l.id}" style="--c:${l.color}">
        <span class="lc-thumb"><img src="${l.img}" alt=""><span class="lc-ic">${icon(l.icon, 14)}</span></span>
        <span class="lc-txt"><b>${l.name}</b><small>${l.blurb}</small></span>
        <span class="lc-status">${done ? icon("circle-check", 16, "lc-done") : `${l.xp} XP`}</span>
      </button>`;
    }).join("");
    bar.querySelectorAll(".loc-chip").forEach(b => {
      const g = () => svg.querySelector(`.loc[data-id="${b.dataset.id}"]`);
      b.addEventListener("click", () => enter(byId(b.dataset.id)));
      b.addEventListener("mouseenter", () => g().classList.add("hot"));
      b.addEventListener("mouseleave", () => g().classList.remove("hot"));
      b.addEventListener("focus", () => g().classList.add("hot"));
      b.addEventListener("blur", () => g().classList.remove("hot"));
    });
  }

  // ---------- Tooltip ----------
  function showTip(g, loc) {
    if (current) return;
    const pin = g.querySelector(".pin rect").getBoundingClientRect();
    const box = wrap.getBoundingClientRect();
    tip.innerHTML = `<img src="${loc.img}" alt=""><div class="tip-body"><b>${loc.name}</b><p>${loc.blurb}</p><span>${loc.xp} XP · Click to explore</span></div>`;
    tip.style.left = (pin.left + pin.width / 2 - box.left) + "px";
    const below = pin.top - box.top < tip.offsetHeight + 20;
    tip.classList.toggle("below", below);
    tip.style.top = (below ? pin.bottom - box.top : pin.top - box.top) + "px";
    tip.classList.add("show");
  }
  function hideTip() { tip.classList.remove("show"); }

  // ---------- Camera ----------
  function setVB(v) { vb = v; svg.setAttribute("viewBox", v.map(n => n.toFixed(2)).join(" ")); }

  // Default camera: always fit the whole island (with its labels) on any screen shape.
  // We stretch the island's box to the screen's shape ourselves, so the camera
  // never has to switch fit modes (no jumps when zooming).
  const ISLAND = { x: 110, y: 190, w: 2290, h: 1330 };
  function homeVB() {
    const box = wrap.getBoundingClientRect();
    const Wp = box.width || 1200, Hp = box.height || 800;
    // Keep the island clear of the welcome card (left) and location bar (bottom)
    const side = Wp > 860 ? wrap.querySelector(".map-side").offsetWidth + 24 : 0;
    const left = side, bottom = Wp > 860 ? 0 : 70, top = Wp > 860 ? 0 : 90;
    const aw = Wp - left, ah = Hp - bottom - top;
    const sc = Math.min(aw / ISLAND.w, ah / ISLAND.h);            // screen px per map unit
    const x = ISLAND.x - left / sc - (aw / sc - ISLAND.w) / 2;
    const y = ISLAND.y - top / sc - (ah / sc - ISLAND.h) / 2;
    return [x, y, Wp / sc, Hp / sc];
  }

  function fitMode() {
    const box = wrap.getBoundingClientRect();
    svg.classList.toggle("compact", box.width > 0 && box.width < 700);
  }

  const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function animateVB(to, dur, done) {
    const id = ++anim;
    if (reduceMotion || dur <= 0) { setVB(to); done && done(); return; }
    const from = [...vb], t0 = performance.now();
    const step = t => {
      if (id !== anim) return;
      const p = Math.min(1, (t - t0) / dur), e = ease(p);
      setVB(from.map((f, i) => f + (to[i] - f) * e));
      p < 1 ? requestAnimationFrame(step) : done && done();
    };
    requestAnimationFrame(step);
  }

  // Frame the location; on wide screens push it left so the lesson panel fits on the right
  function focusVB(loc) {
    const box = wrap.getBoundingClientRect();
    const sidePanel = window.innerWidth > 860;
    const aspect = box.width && box.height ? box.height / box.width : H / W;
    const w = loc.rx * (sidePanel ? 3.4 : 2.6), h = w * aspect;
    const cx = sidePanel ? 0.29 : 0.5;
    return [loc.x - w * cx, loc.y - h / 2, w, h];
  }

  // ---------- Enter / leave ----------
  function enter(loc) {
    if (current === loc.id) return;
    location.hash = "#/loc/" + loc.id;
  }

  function open(loc, instant) {
    hideTip();
    current = loc.id;
    page.classList.add("in-location");
    svg.dataset.focus = loc.id;
    wrap.style.setProperty("--c", loc.color);
    if (!instant) wrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

    // Let the layout settle (hero collapses) before framing the camera
    setTimeout(() => {
      animateVB(focusVB(loc), instant ? 0 : 1300, () => {
        panel.innerHTML = "";
        if (typeof LessonView !== "undefined") LessonView.render(loc, panel);
        panel.classList.add("show");
        panel.scrollTop = 0;
      });
    }, instant ? 0 : 60);
  }

  function close() {
    current = null;
    fitMode();
    panel.classList.remove("show");
    delete svg.dataset.focus;
    setTimeout(() => {
      page.classList.remove("in-location");
      buildPins();
      buildCards();
      animateVB(homeVB(), 1200);
    }, reduceMotion ? 0 : 250);
  }

  // Show checkmarks on finished locations
  function buildPins() {
    LOCATIONS.forEach(l => {
      const g = svg.querySelector(`.loc[data-id="${l.id}"]`);
      if (g) g.classList.toggle("done", AIverse.isComplete(l.id));
    });
    const n = LOCATIONS.filter(l => AIverse.isComplete(l.id)).length;
    wrap.querySelector(".mip-bar span").style.width = (n / LOCATIONS.length * 100) + "%";
    wrap.querySelector(".mip-text").textContent = `${n} of ${LOCATIONS.length} locations complete`;
    // Only offer "Start over" once there is something to reset
    wrap.querySelector("#map-reset").hidden = AIverse.state.xp === 0 && !AIverse.state.completed.length;
  }

  // ---------- Route: #/ or #/loc/<id> ----------
  function render(args) {
    const firstLoad = !built;
    if (!built) { build(); buildCards(); buildPins(); }
    const loc = byId(args[0]);
    if (loc) {
      if (current !== loc.id) open(loc, firstLoad || reduceMotion);
      fitMode();
    } else if (current) {
      close();
    } else {
      page.classList.remove("in-location");
      setVB(homeVB());
    }
    fitMode();
  }

  window.addEventListener("resize", () => { if (!svg) return; fitMode(); setVB(current ? focusVB(byId(current)) : homeVB()); });

  AIverse.register("map", render);
  return { enter };
})();
