/* ===== Hospital activity: set the AI's alert threshold =====
   20 chest scans, each with an AI confidence score. Students pick the
   cutoff for flagging scans and see what gets caught, missed, or falsely flagged. */
const ScanSim = (() => {
  // score = AI confidence (%) that the scan shows a problem; sick = the truth
  const SCANS = [
    { s: 92, sick: 1 }, { s: 12, sick: 0 }, { s: 54, sick: 0 }, { s: 77, sick: 1 }, { s: 30, sick: 0 },
    { s: 66, sick: 1 }, { s: 8, sick: 0 },  { s: 41, sick: 0 }, { s: 85, sick: 1 }, { s: 20, sick: 0 },
    { s: 37, sick: 0 }, { s: 58, sick: 1 }, { s: 62, sick: 0 }, { s: 25, sick: 0 }, { s: 88, sick: 1 },
    { s: 49, sick: 0 }, { s: 71, sick: 1 }, { s: 16, sick: 0 }, { s: 81, sick: 1 }, { s: 33, sick: 0 }
  ];
  const SICK = SCANS.filter(x => x.sick).length;
  const MAX_FALSE = 3;

  function mount(el, onDone) {
    let done = false;
    el.innerHTML = `
      <div class="scan-goal"><b>Goal:</b> catch <b>all ${SICK}</b> sick patients with no more than <b>${MAX_FALSE}</b> false alarms.</div>
      <div class="scan-grid">
        ${SCANS.map((x, i) => `
          <div class="scan" data-i="${i}" style="--spot-x:${20 + (i * 37) % 55}%;--spot-y:${30 + (i * 23) % 40}%">
            <div class="lung l"></div><div class="lung r"></div>
            ${x.sick ? '<div class="spot"></div>' : x.s > 45 ? '<div class="spot faint"></div>' : ""}
            <span class="score">${x.s}%</span>
            <span class="mark" aria-hidden="true"></span>
          </div>`).join("")}
      </div>
      <label class="scan-slider">
        <span>Flag scans when the AI is at least <b class="th-val">80</b>% sure</span>
        <input type="range" min="0" max="100" value="80" aria-label="AI alert threshold">
      </label>
      <div class="scan-stats">
        <div class="st good"><b class="n-caught">0</b><span>Caught</span></div>
        <div class="st bad"><b class="n-missed">0</b><span>Missed</span></div>
        <div class="st warn"><b class="n-false">0</b><span>False alarms</span></div>
      </div>
      <div class="scan-legend"><span class="lg c">${icon("check", 13)} Caught</span><span class="lg m">${icon("x", 13)} Missed</span><span class="lg f">${icon("triangle-alert", 13)} False alarm</span></div>
      <div class="sim-verdict" aria-live="polite"></div>`;

    const slider = el.querySelector("input"), tiles = el.querySelectorAll(".scan");
    const verdict = el.querySelector(".sim-verdict");

    function update() {
      const th = +slider.value;
      el.querySelector(".th-val").textContent = th;
      let caught = 0, missed = 0, fa = 0;
      tiles.forEach((t, i) => {
        const x = SCANS[i], flagged = x.s >= th;
        t.className = "scan" + (flagged ? " flagged" : "");
        const mark = t.querySelector(".mark");
        if (x.sick && flagged) { caught++; t.classList.add("caught"); mark.innerHTML = icon("check", 13); }
        else if (x.sick) { missed++; t.classList.add("missed"); mark.innerHTML = icon("x", 13); }
        else if (flagged) { fa++; t.classList.add("falsealarm"); mark.innerHTML = icon("triangle-alert", 13); }
        else mark.innerHTML = "";
      });
      el.querySelector(".n-caught").textContent = `${caught}/${SICK}`;
      el.querySelector(".n-missed").textContent = missed;
      el.querySelector(".n-false").textContent = fa;

      if (missed === 0 && fa <= MAX_FALSE) {
        verdict.innerHTML = `<b>Nice balance!</b> Every sick patient gets flagged, and doctors only double-check ${fa} healthy scan${fa === 1 ? "" : "s"}. In real hospitals the AI never makes the final call: it sorts the pile so a doctor reviews the most urgent scans first.`;
        verdict.className = "sim-verdict show";
        if (!done) { done = true; onDone(); }
      } else if (missed > 0) {
        verdict.innerHTML = `<b>${missed} sick patient${missed === 1 ? " was" : "s were"} missed.</b> In medicine a missed case can be dangerous. Try a lower threshold.`;
        verdict.className = "sim-verdict show bad";
      } else {
        verdict.innerHTML = `<b>Too many false alarms (${fa}).</b> Doctors would waste time on healthy scans and might start ignoring alerts. Try a higher threshold.`;
        verdict.className = "sim-verdict show warn";
      }
    }

    slider.addEventListener("input", update);
    update();
    return { destroy() {} };
  }

  return { mount };
})();
