/* ===== City activity: fixed timer vs AI traffic light =====
   Both runs use the same seeded car arrivals so the comparison is fair. */
const TrafficSim = (() => {
  const DURATION = 60;        // simulated seconds per run
  const SPEED = 5;            // simulated seconds per real second
  const SERVE = 1.0;          // seconds for one car to clear the light
  const SWITCH = 1.5;         // yellow/all-red time when the light changes
  const RATE = { ns: 0.55, ew: 0.18 }; // cars per second (north-south is busy)
  const COLORS = ["#e4e4e7", "#5b9cff", "#f2705f", "#e6b740", "#3f3f46", "#a1a1aa", "#9b87f5"];

  function rng(seed) { // mulberry32
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  function arrivals() {
    const r = rng(2026), list = [];
    for (const dir of ["ns", "ew"]) {
      let t = 0;
      while (t < DURATION) { t += -Math.log(1 - r()) / RATE[dir]; if (t < DURATION) list.push({ t, dir, color: COLORS[Math.floor(r() * COLORS.length)] }); }
    }
    return list.sort((a, b) => a.t - b.t);
  }

  function mount(el, onDone) {
    el.innerHTML = `
      <canvas class="sim-canvas" width="400" height="300" aria-label="Traffic intersection simulation"></canvas>
      <div class="sim-controls">
        <button class="btn sim-btn" data-mode="fixed">${icon("timer", 15)} Fixed timer</button>
        <button class="btn sim-btn" data-mode="ai">${icon("cpu", 15)} AI control</button>
      </div>
      <table class="sim-table">
        <thead><tr><th>Mode</th><th>Avg. wait</th><th>Longest line</th></tr></thead>
        <tbody>
          <tr data-row="fixed"><td>Fixed timer</td><td>—</td><td>—</td></tr>
          <tr data-row="ai"><td>AI control</td><td>—</td><td>—</td></tr>
        </tbody>
      </table>
      <div class="sim-verdict" aria-live="polite"></div>`;

    const canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    const results = {};
    let running = false, raf = 0, alive = true;

    // ---------- Simulation state ----------
    let S;
    function reset(mode) {
      S = { mode, t: 0, queue: { ns: [], ew: [] }, pending: arrivals(), green: "ns", phaseT: 0, switching: 0,
            serveT: 0, moving: [], waits: [], maxLine: 0, note: "" };
    }

    function aiDecide() {
      const cur = S.green, other = cur === "ns" ? "ew" : "ns";
      const qc = S.queue[cur].length, qo = S.queue[other].length;
      if (S.phaseT < 4) return;                                   // minimum green
      if ((qc === 0 && qo > 0) || qo > qc + 2 || (S.phaseT > 20 && qo > 0)) {
        S.note = `${other === "ns" ? "North–south" : "East–west"} line is longer (${qo} vs ${qc}) → switch`;
        switchTo(other);
      } else S.note = `Sensors: N–S ${S.queue.ns.length} · E–W ${S.queue.ew.length} → keep ${cur === "ns" ? "N–S" : "E–W"} green`;
    }

    function switchTo(dir) { S.green = dir; S.switching = SWITCH; S.phaseT = 0; S.serveT = 0; }

    function step(dt) {
      S.t += dt;
      while (S.pending.length && S.pending[0].t <= S.t) { const c = S.pending.shift(); S.queue[c.dir].push(c); }

      if (S.switching > 0) { S.switching -= dt; }
      else {
        S.phaseT += dt;
        if (S.mode === "fixed") { if (S.phaseT >= 10) switchTo(S.green === "ns" ? "ew" : "ns"); }
        else aiDecide();

        if (S.switching <= 0) {
          S.serveT += dt;
          const q = S.queue[S.green];
          if (q.length && S.serveT >= SERVE) {
            S.serveT = 0;
            const c = q.shift();
            S.waits.push(S.t - c.t);
            S.moving.push({ dir: S.green, p: 0, color: c.color });
          }
        }
      }
      S.moving.forEach(m => (m.p += dt * 0.6));
      S.moving = S.moving.filter(m => m.p < 1);
      S.maxLine = Math.max(S.maxLine, S.queue.ns.length + S.queue.ew.length);
    }

    // ---------- Drawing ----------
    function car(x, y, horizontal, color) {
      ctx.fillStyle = color;
      const w = horizontal ? 13 : 8, h = horizontal ? 8 : 13;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 2); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.35)";
      if (horizontal) ctx.fillRect(x + 1, y - 3, 3, 6); else ctx.fillRect(x - 3, y + 1, 6, 3);
    }

    function light(x, y, on) {
      ctx.fillStyle = "#09090b"; ctx.beginPath(); ctx.roundRect(x - 7, y - 16, 14, 32, 4); ctx.fill();
      const col = S && S.switching > 0 ? (on ? "#f5b546" : "#f87171") : (on ? "#3ecf8e" : "#f87171");
      ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(x, on && !(S.switching > 0) ? y + 8 : y - 8, 5, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }

    function draw() {
      ctx.fillStyle = "#3b5e40"; ctx.fillRect(0, 0, 400, 300);
      ctx.fillStyle = "#26272c"; ctx.fillRect(175, 0, 50, 300); ctx.fillRect(0, 125, 400, 50);
      ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(200, 120); ctx.moveTo(200, 180); ctx.lineTo(200, 300);
      ctx.moveTo(0, 150); ctx.lineTo(170, 150); ctx.moveTo(230, 150); ctx.lineTo(400, 150); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,255,255,.75)";  // crosswalks
      for (let i = 0; i < 5; i++) { ctx.fillRect(179 + i * 9, 113, 5, 9); ctx.fillRect(163, 129 + i * 9, 9, 5); }

      if (!S) { ctx.fillStyle = "rgba(9,9,11,.6)"; ctx.fillRect(0, 0, 400, 300); ctx.fillStyle = "#f4f4f5"; ctx.font = "500 15px Geist, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Pick a mode below to start", 200, 155); ctx.textAlign = "left"; return; }

      // Queues: north-south waits on the north arm, east-west on the west arm
      S.queue.ns.slice(0, 7).forEach((c, i) => car(212, 104 - i * 17, false, c.color));
      S.queue.ew.slice(0, 9).forEach((c, i) => car(158 - i * 18, 162, true, c.color));
      ctx.font = "500 11px 'Geist Mono', monospace"; ctx.fillStyle = "#f4f4f5";
      if (S.queue.ns.length > 7) ctx.fillText(`+${S.queue.ns.length - 7} more`, 224, 14);
      if (S.queue.ew.length > 9) ctx.fillText(`+${S.queue.ew.length - 9}`, 4, 190);

      S.moving.forEach(m => m.dir === "ns" ? car(212, 110 + m.p * 200, false, m.color) : car(165 + m.p * 250, 162, true, m.color));

      light(240, 100, S.green === "ns");
      light(158, 198, S.green === "ew");

      // HUD
      ctx.fillStyle = "rgba(9,9,11,.85)"; ctx.beginPath(); ctx.roundRect(8, 8, 140, 46, 6); ctx.fill();
      ctx.fillStyle = "#f4f4f5"; ctx.font = "500 11px 'Geist Mono', monospace";
      ctx.fillText(S.mode === "ai" ? "AI CONTROL" : "FIXED TIMER", 16, 27);
      ctx.fillStyle = "#a1a1aa"; ctx.font = "400 11px 'Geist Mono', monospace";
      ctx.fillText(`TIME ${Math.min(DURATION, S.t).toFixed(0)}s / ${DURATION}s`, 16, 44);

      if (S.mode === "ai" && S.note) {
        ctx.fillStyle = "rgba(9,9,11,.85)"; ctx.beginPath(); ctx.roundRect(8, 262, 384, 30, 6); ctx.fill();
        ctx.fillStyle = "#f4f4f5"; ctx.font = "400 12px Geist, sans-serif"; ctx.fillText(S.note, 16, 281);
      }
    }

    // ---------- Run ----------
    function run(mode) {
      if (running) return;
      running = true;
      setBtns();
      reset(mode);
      let last = performance.now();
      const loop = now => {
        if (!alive || !canvas.isConnected) return;
        let dt = Math.min(0.1, (now - last) / 1000) * SPEED; last = now;
        while (dt > 0) { const d = Math.min(0.05, dt); step(d); dt -= d; }
        draw();
        if (S.t < DURATION) raf = requestAnimationFrame(loop);
        else finish();
      };
      raf = requestAnimationFrame(loop);
    }

    function finish() {
      running = false;
      // Cars still waiting count too, so a long line isn't hidden
      const stillWaiting = [...S.queue.ns, ...S.queue.ew].map(c => DURATION - c.t);
      const all = S.waits.concat(stillWaiting);
      const avg = all.reduce((a, b) => a + b, 0) / all.length;
      results[S.mode] = { avg, max: S.maxLine };
      const row = el.querySelector(`[data-row="${S.mode}"]`);
      row.children[1].textContent = avg.toFixed(1) + " s";
      row.children[2].textContent = S.maxLine + " cars";
      row.classList.add("filled");
      setBtns();

      const v = el.querySelector(".sim-verdict");
      if (results.fixed && results.ai) {
        const cut = Math.round((1 - results.ai.avg / results.fixed.avg) * 100);
        v.innerHTML = `<b>The AI cut the average wait by ${cut}%.</b> It gave green time to the busy road instead of switching on a schedule, using the same data-driven loop you just learned: <i>sensors → model → decision</i>.`;
        v.classList.add("show");
        onDone();
      } else {
        v.innerHTML = `Nice! Now run <b>${results.fixed ? "AI control" : "Fixed timer"}</b> to compare.`;
        v.classList.add("show");
      }
    }

    function setBtns() {
      el.querySelectorAll(".sim-btn").forEach(b => {
        b.disabled = running;
        const m = b.dataset.mode;
        b.innerHTML = icon(results[m] ? "rotate-ccw" : (m === "ai" ? "cpu" : "timer"), 15) + (m === "ai" ? " AI control" : " Fixed timer");
      });
    }

    el.querySelectorAll(".sim-btn").forEach(b => b.addEventListener("click", () => run(b.dataset.mode)));
    draw();

    return { destroy() { alive = false; cancelAnimationFrame(raf); } };
  }

  return { mount };
})();
