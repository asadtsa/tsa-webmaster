/* ===== AIverse World Map ===== */
const LOCATIONS = [
  { id: "city",     name: "City",            color: "#3ee6ff", x: 1680, y: 520,  rx: 420, ry: 290, px: 1440, py: 270, xp: 100, blurb: "Smart traffic lights and transportation that learn from traffic patterns." },
  { id: "hospital", name: "Hospital",        color: "#ff6b6b", x: 820,  y: 470,  rx: 260, ry: 170, px: 820,  py: 290, xp: 100, blurb: "How AI helps doctors spot diseases and speeds up medical research." },
  { id: "school",   name: "School",          color: "#ffd23f", x: 1270, y: 770,  rx: 330, ry: 200, px: 1200, py: 545, xp: 100, blurb: "AI tutors, study tools, and learning that adapts to you." },
  { id: "farm",     name: "Farm",            color: "#4ade80", x: 780,  y: 1060, rx: 330, ry: 210, px: 640,  py: 860, xp: 100, blurb: "Monitoring crops and predicting weather with sensors and AI." },
  { id: "security", name: "Security Center", color: "#8b6cff", x: 1830, y: 1070, rx: 280, ry: 200, px: 1830, py: 840, xp: 100, blurb: "Catching spam, scams, and suspicious activity before it spreads." }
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
      const w = l.name.length * 19 + 72;
      const done = AIverse.isComplete(l.id);
      return `
      <g class="loc" data-id="${l.id}" tabindex="0" role="button" aria-label="Enter ${l.name}: ${l.blurb}" style="--c:${l.color};--d:${-i * 0.6}s">
        <ellipse class="zone" cx="${l.x}" cy="${l.y}" rx="${l.rx}" ry="${l.ry}" fill="${l.color}" stroke="${l.color}" stroke-width="6"/>
        <ellipse class="pulse" cx="${l.x}" cy="${l.y}" rx="${l.rx * 0.8}" ry="${l.ry * 0.8}" fill="none" stroke="${l.color}" stroke-width="5"/>
        <g class="pin" transform="translate(${l.px},${l.py})">
          <rect x="${-w / 2}" y="-32" width="${w}" height="64" rx="32" fill="rgba(11,16,38,.88)" stroke="${l.color}" stroke-width="4"/>
          <text x="${done ? -16 : 0}" y="11" text-anchor="middle">${l.name}</text>
          ${done ? `<circle cx="${w / 2 - 30}" cy="0" r="16" fill="#4ade80"/><path d="M${w / 2 - 38},0 l6,6 l10,-12" stroke="#0b1026" stroke-width="4" fill="none"/>` : ""}
          <path d="M-12,32 L0,48 L12,32 Z" fill="${l.color}"/>
        </g>
      </g>`;
    }).join("");

    wrap.innerHTML = `
      <svg id="world" viewBox="${FULL.join(" ")}" preserveAspectRatio="xMidYMid slice" aria-label="AIverse world map">
        <defs>
          <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-color="#0b1026" stop-opacity="0"/><stop offset="1" stop-color="#0b1026" stop-opacity=".6"/></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="40"/></filter>
        </defs>
        <rect x="-3000" y="-3000" width="${W + 6000}" height="${H + 6000}" fill="#1a56a8"/>
        <image href="assets/map.jpg" x="0" y="0" width="${W}" height="${H}"/>
        <g class="shadows" fill="#000" opacity=".16" filter="url(#soft)">
          <ellipse class="cloud c1" cx="500" cy="400" rx="260" ry="110"/>
          <ellipse class="cloud c2" cx="1900" cy="1250" rx="300" ry="120"/>
          <ellipse class="cloud c3" cx="1300" cy="200" rx="240" ry="90"/>
        </g>
        ${locs}
      </svg>
      <div class="map-vignette"></div>
      <div class="map-tip" id="map-tip" aria-hidden="true"></div>
      <div class="map-hint">Click a location to zoom in</div>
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
    built = true;
  }

  const byId = id => LOCATIONS.find(l => l.id === id);

  function buildCards() {
    let cards = document.getElementById("loc-cards");
    if (!cards) {
      cards = document.createElement("div");
      cards.id = "loc-cards";
      cards.className = "loc-cards";
      wrap.after(cards);
    }
    cards.innerHTML = LOCATIONS.map(l => `
      <button class="loc-card" data-id="${l.id}" style="--c:${l.color}">
        <img src="${l.img}" alt="" loading="lazy">
        <span class="loc-card-text">
          <span class="loc-card-name">${l.name}${AIverse.isComplete(l.id) ? ' <span class="done">✓</span>' : ""}</span>
          <span class="loc-card-blurb">${l.blurb}</span>
        </span>
      </button>`).join("");
    cards.querySelectorAll(".loc-card").forEach(b =>
      b.addEventListener("click", () => enter(byId(b.dataset.id))));
  }

  // ---------- Tooltip ----------
  function showTip(g, loc) {
    if (current) return;
    const pin = g.querySelector(".pin rect").getBoundingClientRect();
    const box = wrap.getBoundingClientRect();
    tip.innerHTML = `<img src="${loc.img}" alt=""><div class="tip-body"><b style="color:${loc.color}">${loc.name}</b><p>${loc.blurb}</p><span>+${loc.xp} XP · Click to explore</span></div>`;
    tip.style.left = (pin.left + pin.width / 2 - box.left) + "px";
    const below = pin.top - box.top < tip.offsetHeight + 20;
    tip.classList.toggle("below", below);
    tip.style.top = (below ? pin.bottom - box.top : pin.top - box.top) + "px";
    tip.classList.add("show");
  }
  function hideTip() { tip.classList.remove("show"); }

  // ---------- Camera ----------
  function setVB(v) { vb = v; svg.setAttribute("viewBox", v.map(n => n.toFixed(2)).join(" ")); }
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
    panel.classList.remove("show");
    delete svg.dataset.focus;
    setTimeout(() => {
      page.classList.remove("in-location");
      buildPins();
      buildCards();
      animateVB(FULL, 1200);
    }, reduceMotion ? 0 : 250);
  }

  // Redraw pins so checkmarks show up after finishing a location
  function buildPins() {
    LOCATIONS.forEach(l => {
      const g = svg.querySelector(`.loc[data-id="${l.id}"]`);
      if (g && AIverse.isComplete(l.id) && !g.dataset.done) {
        g.dataset.done = "1";
        const pin = g.querySelector(".pin");
        const w = +pin.querySelector("rect").getAttribute("width");
        pin.querySelector("text").setAttribute("x", -16);
        pin.insertAdjacentHTML("beforeend", `<circle cx="${w / 2 - 30}" cy="0" r="16" fill="#4ade80"/><path d="M${w / 2 - 38},0 l6,6 l10,-12" stroke="#0b1026" stroke-width="4" fill="none"/>`);
      }
    });
  }

  // ---------- Route: #/ or #/loc/<id> ----------
  function render(args) {
    const firstLoad = !built;
    if (!built) { build(); buildCards(); }
    const loc = byId(args[0]);
    if (loc) {
      if (current !== loc.id) open(loc, firstLoad || reduceMotion);
    } else if (current) {
      close();
    } else {
      page.classList.remove("in-location");
      setVB(FULL);
    }
  }

  window.addEventListener("resize", () => { if (current) setVB(focusVB(byId(current))); });

  AIverse.register("map", render);
  return { enter };
})();
