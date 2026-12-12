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
  const FULL = [0, 0, 2512, 1680];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let svg, wrap, tip, flash, vb = [...FULL], busy = false, built = false;
  let lastLoc = null;

  // ---------- Build SVG ----------
  function build() {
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
      <svg id="world" viewBox="${FULL.join(" ")}" aria-label="AIverse world map">
        <defs>
          <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#0b1026" stop-opacity="0"/><stop offset="1" stop-color="#0b1026" stop-opacity=".55"/></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="40"/></filter>
        </defs>
        <image href="assets/map.jpg" x="0" y="0" width="2512" height="1680" preserveAspectRatio="xMidYMid slice"/>
        <g class="shadows" fill="#000" opacity=".16" filter="url(#soft)">
          <ellipse class="cloud c1" cx="500" cy="400" rx="260" ry="110"/>
          <ellipse class="cloud c2" cx="1900" cy="1250" rx="300" ry="120"/>
          <ellipse class="cloud c3" cx="1300" cy="200" rx="240" ry="90"/>
        </g>
        ${locs}
        <rect class="vignette" x="-2000" y="-2000" width="6512" height="5680" fill="url(#vig)" pointer-events="none"/>
      </svg>
      <div class="map-tip" id="map-tip" aria-hidden="true"></div>
      <div class="map-flash" id="map-flash"></div>
      <div class="map-hint">Click a location to zoom in</div>`;

    svg = wrap.querySelector("#world");
    tip = wrap.querySelector("#map-tip");
    flash = wrap.querySelector("#map-flash");

    svg.querySelectorAll(".loc").forEach(g => {
      const loc = LOCATIONS.find(l => l.id === g.dataset.id);
      g.addEventListener("click", () => enter(loc));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(loc); } });
      g.addEventListener("mouseenter", () => showTip(g, loc));
      g.addEventListener("focus", () => showTip(g, loc));
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("blur", hideTip);
    });

    LOCATIONS.forEach(l => { const im = new Image(); im.src = l.img; });
    buildCards();
    built = true;
  }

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
      b.addEventListener("click", () => {
        wrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        setTimeout(() => enter(LOCATIONS.find(l => l.id === b.dataset.id)), reduceMotion ? 0 : 350);
      }));
  }

  // ---------- Tooltip ----------
  function showTip(g, loc) {
    if (busy) return;
    const pin = g.querySelector(".pin rect").getBoundingClientRect();
    const box = wrap.getBoundingClientRect();
    tip.innerHTML = `<img src="${loc.img}" alt=""><div class="tip-body"><b style="color:${loc.color}">${loc.name}</b><p>${loc.blurb}</p><span>+${loc.xp} XP · Click to explore</span></div>`;
    tip.style.left = (pin.left + pin.width / 2 - box.left) + "px";
    // Flip below the pin if there isn't room above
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
    if (reduceMotion) { setVB(to); done && done(); return; }
    const from = [...vb], t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = ease(p);
      setVB(from.map((f, i) => f + (to[i] - f) * e));
      p < 1 ? requestAnimationFrame(step) : done && done();
    };
    requestAnimationFrame(step);
  }

  function focusVB(loc) { const w = loc.rx * 2.4, h = w * (1680 / 2512); return [loc.x - w / 2, loc.y - h / 2, w, h]; }

  function enter(loc) {
    if (busy) return;
    busy = true;
    hideTip();
    lastLoc = loc;
    svg.dataset.focus = loc.id;
    wrap.classList.add("zooming");
    flash.style.background = `center / cover no-repeat url(${loc.img})`;
    animateVB(focusVB(loc), 1100, () => {
      flash.classList.add("show");
      setTimeout(() => { location.hash = "#/loc/" + loc.id; }, reduceMotion ? 0 : 350);
    });
  }

  // ---------- Page render ----------
  function render() {
    if (!built) build(); else buildCards();
    busy = false;
    flash.classList.remove("show");
    wrap.classList.remove("zooming");
    if (lastLoc) {
      // Coming back from a location: start zoomed in, then pull out
      svg.dataset.focus = lastLoc.id;
      setVB(focusVB(lastLoc));
      busy = true;
      requestAnimationFrame(() => {
        delete svg.dataset.focus;
        animateVB(FULL, 1200, () => { busy = false; });
      });
      lastLoc = null;
    } else {
      delete svg.dataset.focus;
      setVB(FULL);
    }
  }

  // Rebuild pins when progress changes (e.g. checkmarks)
  function refresh() { built = false; }

  AIverse.register("map", render);
  return { enter, refresh };
})();
