/* ===== AIverse World Map ===== */
const LOCATIONS = [
  { id: "city",     name: "City",            color: "#3ee6ff", x: 725, y: 215, xp: 100, blurb: "Smart traffic lights and transportation that learn from traffic patterns." },
  { id: "hospital", name: "Hospital",        color: "#ff6b6b", x: 285, y: 215, xp: 100, blurb: "How AI helps doctors spot diseases and speeds up medical research." },
  { id: "school",   name: "School",          color: "#ffd23f", x: 505, y: 335, xp: 100, blurb: "AI tutors, study tools, and learning that adapts to you." },
  { id: "farm",     name: "Farm",            color: "#4ade80", x: 285, y: 455, xp: 100, blurb: "Monitoring crops and predicting weather with sensors and AI." },
  { id: "security", name: "Security Center", color: "#8b6cff", x: 735, y: 455, xp: 100, blurb: "Catching spam, scams, and suspicious activity before it spreads." }
];
window.LOCATIONS = LOCATIONS;

const MapView = (() => {
  const FULL = [0, 0, 1000, 620];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let svg, wrap, tip, flash, vb = [...FULL], busy = false, built = false;
  let lastLoc = null;

  // ---------- Landmark artwork (drawn around 0,0) ----------
  const windows = (x, y, cols, rows, gx, gy, fill) => {
    let s = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = (r * 3 + c * 7) % 5 !== 0;
      s += `<rect x="${x + c * gx}" y="${y + r * gy}" width="5" height="6" rx="1" fill="${fill}" opacity="${lit ? 0.95 : 0.25}"/>`;
    }
    return s;
  };

  const ART = {
    city: `
      <rect x="-56" y="-40" width="26" height="58" rx="3" fill="#56619f"/>${windows(-52, -34, 3, 6, 8, 9, "#ffe9a0")}
      <rect x="-26" y="-74" width="32" height="92" rx="3" fill="#6f7fd0"/>${windows(-21, -68, 3, 9, 9, 9.5, "#ffe9a0")}
      <rect x="-22" y="-84" width="4" height="12" fill="#6f7fd0"/>
      <rect x="10" y="-54" width="26" height="72" rx="3" fill="#4a5496"/>${windows(14, -48, 3, 7, 8, 9.5, "#9ff3ff")}
      <rect x="40" y="-28" width="20" height="46" rx="3" fill="#56619f"/>${windows(44, -23, 2, 4, 8, 10, "#ffe9a0")}
      <rect x="68" y="-18" width="3" height="36" fill="#2a2f55"/>
      <rect x="63" y="-38" width="13" height="26" rx="3" fill="#1b1f3d"/>
      <circle class="tl tl-r" cx="69.5" cy="-32" r="3" fill="#ff5a5a"/>
      <circle class="tl tl-y" cx="69.5" cy="-25" r="3" fill="#ffd23f"/>
      <circle class="tl tl-g" cx="69.5" cy="-18" r="3" fill="#4ade80"/>`,
    hospital: `
      <rect x="-52" y="-44" width="104" height="62" rx="4" fill="#eef1ff"/>
      ${windows(-44, -36, 4, 3, 10, 12, "#8fd3ff")}${windows(14, -36, 4, 3, 10, 12, "#8fd3ff")}
      <rect x="-20" y="-68" width="40" height="26" rx="4" fill="#dfe4ff"/>
      <rect x="-4" y="-65" width="8" height="20" rx="1" fill="#ff5a5a"/>
      <rect x="-10" y="-59" width="20" height="8" rx="1" fill="#ff5a5a"/>
      <rect x="-10" y="-2" width="20" height="20" rx="2" fill="#8fd3ff"/>
      <rect x="-16" y="-6" width="32" height="5" rx="2" fill="#ff5a5a"/>`,
    school: `
      <rect x="-56" y="-30" width="112" height="48" rx="3" fill="#f2b84b"/>
      <polygon points="-64,-28 0,-62 64,-28" fill="#c0392b"/>
      <circle cx="0" cy="-40" r="9" fill="#fff"/>
      <line x1="0" y1="-40" x2="0" y2="-46" stroke="#222" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="0" y1="-40" x2="4" y2="-40" stroke="#222" stroke-width="1.6" stroke-linecap="round"/>
      ${windows(-46, -20, 3, 2, 10, 13, "#9ff3ff")}${windows(22, -20, 3, 2, 10, 13, "#9ff3ff")}
      <rect x="-9" y="-2" width="18" height="20" rx="2" fill="#7a4a1f"/>
      <rect x="44" y="-86" width="2.5" height="30" fill="#ddd"/>
      <path class="flag" d="M46.5,-86 h18 l-4,6 l4,6 h-18 z" fill="#3ee6ff"/>`,
    farm: `
      <g opacity="0.95">
        <rect x="-84" y="-6" width="40" height="24" rx="3" fill="#8bc34a"/>
        <rect x="-84" y="-2" width="40" height="3" fill="#6a9a32"/><rect x="-84" y="5" width="40" height="3" fill="#6a9a32"/><rect x="-84" y="12" width="40" height="3" fill="#6a9a32"/>
        <rect x="-84" y="-32" width="40" height="24" rx="3" fill="#ffd23f"/>
        <rect x="-84" y="-28" width="40" height="3" fill="#e0a800"/><rect x="-84" y="-21" width="40" height="3" fill="#e0a800"/><rect x="-84" y="-14" width="40" height="3" fill="#e0a800"/>
      </g>
      <rect x="-36" y="-52" width="20" height="70" rx="10" fill="#cfd6e6"/>
      <path d="M-36,-42 a10,10 0 0 1 20,0" fill="#a9b1d6"/>
      <rect x="-8" y="-32" width="50" height="50" rx="2" fill="#c0392b"/>
      <polygon points="-13,-32 17,-58 47,-32" fill="#8e2a20"/>
      <rect x="6" y="-4" width="22" height="22" fill="#fff"/>
      <path d="M6,-4 L28,18 M28,-4 L6,18" stroke="#c0392b" stroke-width="3"/>
      <g transform="translate(62,-30)">
        <rect x="-1.5" y="0" width="3" height="48" fill="#ddd"/>
        <g class="blades"><rect x="-1.5" y="-18" width="3" height="18" rx="1" fill="#fff"/><rect x="-1.5" y="-18" width="3" height="18" rx="1" fill="#fff" transform="rotate(120)"/><rect x="-1.5" y="-18" width="3" height="18" rx="1" fill="#fff" transform="rotate(240)"/><circle r="2.5" fill="#a9b1d6"/></g>
      </g>`,
    security: `
      <rect x="-60" y="-18" width="34" height="36" rx="3" fill="#2f3366"/>${windows(-54, -12, 3, 2, 9, 12, "#b9a8ff")}
      <rect x="26" y="-18" width="34" height="36" rx="3" fill="#2f3366"/>${windows(32, -12, 3, 2, 9, 12, "#b9a8ff")}
      <rect x="-22" y="-56" width="44" height="74" rx="4" fill="#3b3f73"/>
      <path d="M0,-44 l15,6 v10 c0,10 -7,17 -15,21 c-8,-4 -15,-11 -15,-21 v-10 z" fill="#8b6cff"/>
      <path d="M-6,-28 l4,4 l9,-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="-1.5" y="-70" width="3" height="16" fill="#a9b1d6"/>
      <g class="radar" transform="translate(0,-72)">
        <path d="M-12,0 a12,12 0 0 0 24,0 z" fill="#cfd6e6"/>
        <line x1="0" y1="0" x2="0" y2="-9" stroke="#cfd6e6" stroke-width="2"/>
      </g>`
  };

  const TREES = [[180,300],[200,250],[165,370],[390,150],[430,128],[600,120],[640,140],[870,250],[880,330],[400,470],[420,540],[600,540],[640,560],[560,440],[460,250],[880,410],[150,430]];

  // ---------- Build SVG ----------
  function build() {
    wrap = document.getElementById("map-root");
    const trees = TREES.map(([x, y], i) =>
      `<g transform="translate(${x},${y})"><ellipse cx="0" cy="10" rx="9" ry="3" fill="rgba(0,0,0,.18)"/><rect x="-1.5" y="0" width="3" height="9" fill="#6b4a2b"/><circle cx="0" cy="-3" r="${8 + (i % 3) * 2}" fill="${i % 2 ? "#2fa35a" : "#38b86a"}"/></g>`).join("");

    const roads = LOCATIONS.filter(l => l.id !== "school").map(l =>
      `<path d="M505,345 Q${(505 + l.x) / 2 + (l.y < 300 ? 0 : 0)},${(345 + l.y) / 2 + (l.x < 500 ? -30 : 30)} ${l.x},${l.y + 10}" />`).join("");

    const locs = LOCATIONS.map((l, i) => {
      const w = l.name.length * 9.5 + 34;
      const done = AIverse.isComplete(l.id);
      return `
      <g class="loc" data-id="${l.id}" transform="translate(${l.x},${l.y})" tabindex="0" role="button" aria-label="Enter ${l.name}: ${l.blurb}" style="--c:${l.color};--d:${-i * 0.6}s">
        <circle class="pulse" cx="0" cy="4" r="62" fill="none" stroke="${l.color}" stroke-width="2"/>
        <ellipse class="glow" cx="0" cy="12" rx="78" ry="26" fill="${l.color}"/>
        <g class="loc-art">${ART[l.id]}</g>
        <g class="pin" transform="translate(0,-108)">
          <rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="15" fill="#141a3a" stroke="${l.color}" stroke-width="2"/>
          <text x="${done ? -8 : 0}" y="5.5" text-anchor="middle">${l.name}</text>
          ${done ? `<circle cx="${w / 2 - 14}" cy="0" r="8" fill="#4ade80"/><path d="M${w / 2 - 18},0 l3,3 l5,-6" stroke="#0b1026" stroke-width="2" fill="none"/>` : ""}
          <path d="M-6,15 L0,23 L6,15 Z" fill="${l.color}"/>
        </g>
      </g>`;
    }).join("");

    wrap.innerHTML = `
      <svg id="world" viewBox="${FULL.join(" ")}" aria-label="AIverse world map">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a4f8f"/><stop offset="1" stop-color="#0f2f63"/></linearGradient>
          <radialGradient id="grass" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#5fcf7a"/><stop offset="1" stop-color="#36985a"/></radialGradient>
        </defs>
        <rect x="-500" y="-500" width="2000" height="1620" fill="url(#sea)"/>
        <g class="waves" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none" stroke-linecap="round">
          <path d="M60,90 q10,-6 20,0 t20,0"/><path d="M900,80 q10,-6 20,0 t20,0"/><path d="M40,560 q10,-6 20,0 t20,0"/>
          <path d="M920,560 q10,-6 20,0 t20,0"/><path d="M500,40 q10,-6 20,0 t20,0"/><path d="M480,600 q10,-6 20,0 t20,0"/>
        </g>
        <path d="M110,310 C95,165 255,80 425,92 C570,62 775,62 885,165 C975,250 965,430 870,510 C770,595 560,595 420,575 C250,575 110,490 110,310Z" fill="#f1d38b"/>
        <path d="M130,310 C118,180 265,102 428,112 C570,84 765,86 866,178 C948,256 940,420 852,492 C758,570 560,572 422,555 C262,555 130,476 130,310Z" fill="url(#grass)"/>
        <g class="roads" stroke="#e9dcb0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".85">${roads}</g>
        <g class="roads-dash" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 8" fill="none" opacity=".6">${roads}</g>
        ${trees}
        ${locs}
        <g class="clouds" fill="#fff">
          <g class="cloud c1" opacity=".85"><ellipse cx="160" cy="130" rx="40" ry="14"/><ellipse cx="185" cy="120" rx="26" ry="14"/></g>
          <g class="cloud c2" opacity=".7"><ellipse cx="820" cy="560" rx="44" ry="14"/><ellipse cx="795" cy="550" rx="24" ry="12"/></g>
          <g class="cloud c3" opacity=".6"><ellipse cx="620" cy="60" rx="36" ry="12"/><ellipse cx="640" cy="52" rx="20" ry="10"/></g>
        </g>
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
        <span class="loc-dot"></span>
        <span class="loc-card-name">${l.name}${AIverse.isComplete(l.id) ? ' <span class="done">✓</span>' : ""}</span>
        <span class="loc-card-blurb">${l.blurb}</span>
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
    tip.innerHTML = `<b style="color:${loc.color}">${loc.name}</b><p>${loc.blurb}</p><span>+${loc.xp} XP · Click to explore</span>`;
    tip.style.left = (pin.left + pin.width / 2 - box.left) + "px";
    tip.style.top = (pin.top - box.top) + "px";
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

  function focusVB(loc) { const w = 250, h = w * 0.62; return [loc.x - w / 2, loc.y - h / 2 - 25, w, h]; }

  function enter(loc) {
    if (busy) return;
    busy = true;
    hideTip();
    lastLoc = loc;
    svg.dataset.focus = loc.id;
    wrap.classList.add("zooming");
    flash.style.background = `radial-gradient(circle, ${loc.color}, #0b1026 70%)`;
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
