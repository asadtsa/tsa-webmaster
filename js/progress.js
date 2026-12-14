/* ===== My Progress dashboard ===== */
const ProgressView = (() => {
  const RANKS = ["New Explorer", "AI Apprentice", "AI Navigator", "AI Specialist", "AI Master", "AIverse Legend"];
  const LOC_XP = 100;   // 10 learn + 30 activity + 4×10 quiz + 20 complete
  const SECTION_XP = 30;

  function badges() {
    const list = (window.LOCATIONS || []).map(l => {
      const b = (window.LESSONS[l.id] || {}).badge;
      return b && { ...b, how: `Complete the ${l.name}`, color: l.color };
    }).filter(Boolean);
    list.push({ id: "ai-scholar", name: "AI Scholar", icon: "graduation-cap", how: "Pass all 3 Learning Center checks", color: "#e879a6" });
    list.push({ id: "world-explorer", name: "World Explorer", icon: "globe", how: "Complete all 5 locations", color: "#e6b740" });
    return list;
  }

  function render() {
    const root = document.getElementById("progress-root");
    const st = AIverse.state, has = k => st.learned.includes(k);
    const locs = window.LOCATIONS || [];
    const sections = typeof LearningCenter !== "undefined" ? LearningCenter.SECTIONS : [];
    const allBadges = badges();
    const maxXP = locs.length * LOC_XP + sections.length * SECTION_XP;
    const level = Math.floor(st.xp / 100) + 1, into = st.xp % 100;
    const rank = RANKS[Math.min(RANKS.length - 1, level - 1)];
    const doneLocs = locs.filter(l => st.completed.includes(l.id)).length;
    const doneSecs = sections.filter(s => has(`lc-${s.id}`)).length;
    const correct = st.learned.filter(k => /-q\d+$/.test(k)).length;
    const nextLoc = locs.find(l => !st.completed.includes(l.id));
    const R = 54, C = 2 * Math.PI * R;

    root.innerHTML = `
      <div class="pg-top">
        <div class="pg-level card">
          <div class="pg-ring-wrap">
          <svg viewBox="0 0 130 130" class="pg-ring" aria-hidden="true">
            <circle cx="65" cy="65" r="${R}" class="bg"/>
            <circle cx="65" cy="65" r="${R}" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${C}" data-off="${C * (1 - into / 100)}"/>
          </svg>
          <div class="pg-level-num"><small>Level</small><b>${level}</b></div>
          </div>
          <div class="pg-level-text">
            <span class="pg-rank">${rank}</span>
            <b>${st.xp} XP</b>
            <small>${100 - into} XP to level ${level + 1} · ${st.xp} of ${maxXP} XP earned</small>
            <div class="pg-total"><div style="width:${Math.min(100, st.xp / maxXP * 100)}%"></div></div>
          </div>
        </div>
        ${nextLoc ? `
          <a class="pg-next card" href="#/loc/${nextLoc.id}" style="--c:${nextLoc.color}">
            <img src="${nextLoc.img}" alt="">
            <div><small>Up next</small><b>${nextLoc.name}</b><span>${nextLoc.blurb}</span><em>Start ${icon("arrow-right", 15)}</em></div>
          </a>` : `
          <div class="pg-next card done"><div><small>All locations complete!</small><b>You explored the whole AIverse</b><span>Retake quizzes or review the Learning Center anytime.</span></div></div>`}
      </div>

      <div class="pg-stats">
        <div class="card"><b>${doneLocs}/${locs.length}</b><span>Locations</span></div>
        <div class="card"><b>${doneSecs}/${sections.length}</b><span>Learning sections</span></div>
        <div class="card"><b>${st.badges.length}/${allBadges.length}</b><span>Badges</span></div>
        <div class="card"><b>${correct}</b><span>Quiz answers correct</span></div>
      </div>

      <h2 class="pg-h">Locations</h2>
      <div class="pg-locs">
        ${locs.map(l => {
          const steps = [
            ["Learn", has(`${l.id}-learn`)],
            ["Activity", has(`${l.id}-interact`)],
            ["Quiz", [0, 1, 2, 3].some(i => has(`${l.id}-q${i}`)) || st.completed.includes(l.id)],
            ["Complete", st.completed.includes(l.id)]
          ];
          const n = steps.filter(s => s[1]).length;
          const label = n === 4 ? "Review" : n ? "Continue" : "Start";
          return `
          <div class="pg-loc card" style="--c:${l.color}">
            <img src="${l.img}" alt="">
            <div class="pg-loc-main">
              <div class="pg-loc-head"><b>${l.name}</b>${n === 4 ? `<span class="pg-done">${icon("check", 12)} Complete</span>` : ""}</div>
              <div class="pg-steps">${steps.map(([s, ok]) => `<span class="${ok ? "ok" : ""}">${icon(ok ? "circle-check" : "circle-dashed", 14)} ${s}</span>`).join("")}</div>
              <div class="pg-bar"><div style="width:${n * 25}%"></div></div>
            </div>
            <a class="btn" href="#/loc/${l.id}">${label}</a>
          </div>`;
        }).join("")}
      </div>

      <h2 class="pg-h">Learning Center</h2>
      <div class="pg-secs">
        ${sections.map(s => `
          <a class="pg-sec card ${has(`lc-${s.id}`) ? "ok" : ""}" href="#/learn/${s.id}" style="--c:${s.color}">
            <span class="ic">${icon(s.icon, 20)}</span><div><b>${s.name}</b><small>${has(`lc-${s.id}`) ? "Section check passed" : "Section check not passed yet"}</small></div>
          </a>`).join("")}
      </div>

      <h2 class="pg-h">Badges</h2>
      <div class="pg-badges">
        ${allBadges.map(b => {
          const got = st.badges.includes(b.id);
          return `<div class="pg-badge card ${got ? "got" : "locked"}" style="--c:${b.color}">
            <span class="ic">${icon(got ? b.icon : "lock-keyhole", got ? 26 : 20)}</span><b>${b.name}</b><small>${got ? "Unlocked!" : b.how}</small>
          </div>`;
        }).join("")}
      </div>

      <div class="pg-reset">
        <button class="btn secondary" id="pg-reset">Reset all progress</button>
        <small>Progress is saved in this browser only.</small>
      </div>`;

    // Animate the level ring
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const fg = root.querySelector(".pg-ring .fg");
      if (fg) fg.style.strokeDashoffset = fg.dataset.off;
    }));

    // Two-click reset (no pop-up dialog)
    const btn = root.querySelector("#pg-reset");
    let armed = false, timer;
    btn.addEventListener("click", () => {
      if (!armed) {
        armed = true; btn.textContent = "Click again to erase everything"; btn.classList.add("danger");
        timer = setTimeout(() => { armed = false; btn.textContent = "Reset all progress"; btn.classList.remove("danger"); }, 4000);
      } else {
        clearTimeout(timer);
        AIverse.reset();
        AIverse.toast("Progress reset");
      }
    });
  }

  AIverse.register("progress", render);
  return { render };
})();
