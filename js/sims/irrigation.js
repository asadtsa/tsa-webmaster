/* ===== Farm activity: plan a week of watering, then compare with the AI =====
   Soil moisture each day = yesterday − evaporation + rain + (20 if watered). */
const IrrigationSim = (() => {
  const START = 55, WATER = 20, GALLONS = 5000;
  const LOW = 35, HIGH = 80;   // healthy soil moisture range
  const DAYS = [
    { d: "Mon", icon: "sun", temp: 95, chance: 0,  evap: 14, rain: 0 },
    { d: "Tue", icon: "sun", temp: 97, chance: 5,  evap: 15, rain: 0 },
    { d: "Wed", icon: "cloud-rain", temp: 84, chance: 90, evap: 8,  rain: 22 },
    { d: "Thu", icon: "cloud-sun-rain", temp: 79, chance: 80, evap: 5,  rain: 18 },
    { d: "Fri", icon: "cloud-sun", temp: 88, chance: 10, evap: 10, rain: 0 },
    { d: "Sat", icon: "sun", temp: 96, chance: 0,  evap: 15, rain: 0 },
    { d: "Sun", icon: "sun", temp: 99, chance: 0,  evap: 16, rain: 0 }
  ];

  function simulate(plan) {
    let m = START; const levels = [];
    DAYS.forEach((day, i) => { m = Math.max(0, Math.min(100, m - day.evap + day.rain + (plan[i] ? WATER : 0))); levels.push(m); });
    const healthy = levels.filter(v => v >= LOW && v <= HIGH).length;
    return { levels, healthy, water: plan.filter(Boolean).length * GALLONS };
  }

  // The "AI": checks the forecast and only waters if tomorrow's soil would drop below 40
  function aiPlan() {
    let m = START; const plan = [];
    DAYS.forEach(day => {
      const predicted = m - day.evap + day.rain;
      const water = predicted < 40;
      plan.push(water);
      m = predicted + (water ? WATER : 0);
    });
    return plan;
  }

  const status = v => (v < LOW ? "thirsty" : v > HIGH ? "soggy" : "healthy");

  function mount(el, onDone) {
    const plan = DAYS.map(() => false);
    let mine = null, ai = null, running = false, alive = true;

    el.innerHTML = `
      <div class="ir-week">
        ${DAYS.map((d, i) => `
          <div class="ir-day">
            <b>${d.d}</b>
            <span class="ir-ico">${icon(d.icon, 20)}</span>
            <span class="ir-temp">${d.temp}°</span>
            <span class="ir-rain" title="Chance of rain">${icon("droplet", 11)}${d.chance}%</span>
            <button class="ir-water" data-i="${i}" aria-pressed="false" aria-label="Water on ${d.d}">Water</button>
          </div>`).join("")}
      </div>
      <svg class="ir-chart" viewBox="0 0 400 190" aria-label="Soil moisture chart">
        <rect x="34" y="${y(HIGH)}" width="356" height="${y(LOW) - y(HIGH)}" fill="rgba(74,222,128,.13)"/>
        <text x="386" y="${y(HIGH) + 13}" text-anchor="end" class="ir-zone">healthy zone</text>
        ${[0, 25, 50, 75, 100].map(v => `<line x1="34" x2="390" y1="${y(v)}" y2="${y(v)}" class="ir-grid"/><text x="28" y="${y(v) + 4}" text-anchor="end" class="ir-axis">${v}</text>`).join("")}
        ${DAYS.map((d, i) => `<text x="${x(i)}" y="186" text-anchor="middle" class="ir-axis">${d.d}</text>`).join("")}
        <polyline class="ir-line ai" points=""/>
        <polyline class="ir-line me" points=""/>
        <g class="ir-dots"></g>
      </svg>
      <div class="ir-legend"><span class="me">● Your plan</span><span class="ai">● AI plan</span><span>Soil moisture %</span></div>
      <div class="sim-controls"><button class="btn sim-btn" id="ir-run">${icon("play", 15)} Run my week</button><button class="btn secondary sim-btn" id="ir-ai" disabled>${icon("cpu", 15)} Show AI plan</button></div>
      <table class="sim-table">
        <thead><tr><th></th><th>Healthy days</th><th>Water used</th></tr></thead>
        <tbody>
          <tr data-row="me"><td>Your plan</td><td>—</td><td>—</td></tr>
          <tr data-row="ai"><td>AI plan</td><td>—</td><td>—</td></tr>
        </tbody>
      </table>
      <div class="sim-verdict" aria-live="polite"></div>`;

    function x(i) { return 34 + 25 + i * 50; }
    function y(v) { return 10 + (100 - v) * 1.55; }

    el.querySelectorAll(".ir-water").forEach(b => b.addEventListener("click", () => {
      if (running) return;
      const i = +b.dataset.i;
      plan[i] = !plan[i];
      b.classList.toggle("on", plan[i]);
      b.setAttribute("aria-pressed", plan[i]);
      b.innerHTML = plan[i] ? `${icon("droplets", 12)} Water` : "Water";
    }));

    function drawLine(cls, levels, upto) {
      const pts = [`34,${y(START)}`].concat(levels.slice(0, upto).map((v, i) => `${x(i)},${y(v)}`));
      el.querySelector(`.ir-line.${cls}`).setAttribute("points", pts.join(" "));
    }

    function animate(cls, result, done) {
      running = true;
      el.querySelector("#ir-run").disabled = true;
      el.querySelector("#ir-ai").disabled = true;
      const dots = el.querySelector(".ir-dots");
      if (cls === "me") dots.innerHTML = "";
      let i = 0;
      const tick = () => {
        if (!alive) return;
        i++;
        drawLine(cls, result.levels, i);
        if (cls === "me") {
          const v = result.levels[i - 1];
          dots.insertAdjacentHTML("beforeend", `<circle cx="${x(i - 1)}" cy="${y(v)}" r="5" class="ir-dot ${status(v)}"><title>${status(v)}</title></circle>`);
        }
        if (i < DAYS.length) setTimeout(tick, 380); else { running = false; done(); }
      };
      tick();
    }

    function fill(row, r) {
      const tr = el.querySelector(`[data-row="${row}"]`);
      tr.children[1].textContent = `${r.healthy} / 7`;
      tr.children[2].textContent = `${r.water.toLocaleString()} gal`;
      tr.classList.add("filled");
    }

    el.querySelector("#ir-run").addEventListener("click", () => {
      mine = simulate(plan);
      animate("me", mine, () => {
        fill("me", mine);
        el.querySelector("#ir-run").disabled = false;
        el.querySelector("#ir-run").innerHTML = `${icon("rotate-ccw", 15)} Run again`;
        el.querySelector("#ir-ai").disabled = false;
        const thirsty = mine.levels.filter(v => v < LOW).length, soggy = mine.levels.filter(v => v > HIGH).length;
        const v = el.querySelector(".sim-verdict");
        v.innerHTML = thirsty || soggy
          ? `Your crops had ${thirsty ? `<b>${thirsty} thirsty</b>` : ""}${thirsty && soggy ? " and " : ""}${soggy ? `<b>${soggy} soggy</b>` : ""} day${thirsty + soggy === 1 ? "" : "s"}. Now see what the AI would do with the same forecast.`
          : `Every day was healthy. Nice planning! Now compare your water use with the AI's.`;
        v.className = "sim-verdict show" + (thirsty || soggy ? " warn" : "");
        if (ai) compare();
      });
    });

    el.querySelector("#ir-ai").addEventListener("click", () => {
      const p = aiPlan();
      ai = simulate(p);
      el.querySelectorAll(".ir-day").forEach((d, i) => d.classList.toggle("ai-water", p[i]));
      animate("ai", ai, () => {
        fill("ai", ai);
        el.querySelector("#ir-run").disabled = false;
        el.querySelector("#ir-ai").disabled = false;
        compare();
        onDone();
      });
    });

    function compare() {
      const v = el.querySelector(".sim-verdict");
      const saved = mine.water - ai.water;
      v.innerHTML = `<b>The AI kept the crops healthy all 7 days${saved > 0 ? ` and used ${saved.toLocaleString()} fewer gallons than your plan` : ""}.</b> It watered only on Tuesday and Sunday (marked AI), because it combined the soil sensor reading with the rain forecast and skipped watering before the storms.`;
      v.className = "sim-verdict show";
    }

    return { destroy() { alive = false; } };
  }

  return { mount };
})();
