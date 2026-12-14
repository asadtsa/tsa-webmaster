/* ===== AIverse lesson engine =====
   Every location follows: Intro → Learn → Interact → Quiz → Complete.
   Lesson content lives in js/locations/<id>.js as LESSONS.<id> = { ... } */
window.LESSONS = window.LESSONS || {};

const LessonView = (() => {
  const STEPS = ["Intro", "Learn", "Interact", "Quiz", "Complete"];
  let loc, data, el, body, prevBtn, nextBtn, step, learnIdx, quiz, simDone, sim;

  function render(location, panel) {
    loc = location; el = panel; data = LESSONS[loc.id];
    if (sim && sim.destroy) sim.destroy();
    sim = null;

    el.innerHTML = `
      <div class="lp-head" style="--c:${loc.color}">
        <a class="lp-back" href="#/" aria-label="Back to world map">${icon("map", 14)} World map</a>
        <h2>${loc.name}</h2>
        <ol class="lp-steps" aria-label="Lesson steps">
          ${STEPS.map((s, i) => `<li data-i="${i}"><span class="dot">${i + 1}</span><span class="lbl">${s}</span></li>`).join("")}
        </ol>
      </div>
      <div class="lp-body"><div class="lp-content"></div></div>
      <div class="lp-foot">
        <button class="btn secondary" id="lp-prev">${icon("arrow-left", 16)} Back</button>
        <button class="btn" id="lp-next">Next</button>
      </div>`;

    body = el.querySelector(".lp-content");
    prevBtn = el.querySelector("#lp-prev");
    nextBtn = el.querySelector("#lp-next");
    el.style.setProperty("--c", loc.color);

    if (!data) {
      body.innerHTML = `<p class="placeholder">This lesson is still being built. Check back soon!</p>`;
      el.querySelector(".lp-foot").remove();
      el.querySelector(".lp-steps").remove();
      return;
    }

    step = 0; learnIdx = 0; quiz = { i: 0, correct: 0, answered: false }; simDone = false;
    prevBtn.addEventListener("click", back);
    nextBtn.addEventListener("click", next);
    show(0, true);
  }

  // ---------- Navigation ----------
  function next() {
    if (step === 1 && learnIdx < data.learn.length - 1) { learnIdx++; return show(1); }
    if (step === 1) AIverse.awardOnce(`${loc.id}-learn`, 10, "Lesson read");
    if (step === 3 && quiz.i < data.quiz.length - 1) { quiz.i++; quiz.answered = false; return show(3); }
    if (step < STEPS.length - 1) show(step + 1);
  }

  function back() {
    if (step === 1 && learnIdx > 0) { learnIdx--; return show(1); }
    if (step === 3 && quiz.i > 0) return; // no going back once quiz starts
    if (step > 0) show(step - 1);
  }

  function show(n, first) {
    const changingStep = n !== step;
    step = n;
    if (sim && sim.destroy && n !== 2) { sim.destroy(); sim = null; }

    // Step bar
    el.querySelectorAll(".lp-steps li").forEach((li, i) => {
      li.classList.toggle("done", i < step);
      li.classList.toggle("active", i === step);
    });

    // Slide content out, swap, slide in
    body.classList.add("out");
    setTimeout(() => {
      [renderIntro, renderLearn, renderInteract, renderQuiz, renderComplete][step]();
      body.classList.remove("out");
      if (changingStep && !first) el.scrollTo({ top: 0, behavior: "smooth" });
    }, first ? 0 : 180);
  }

  function setButtons({ prev = true, next = true, nextLabel = "Next →", nextDisabled = false, hide = false }) {
    const foot = el.querySelector(".lp-foot");
    foot.style.display = hide ? "none" : "";
    prevBtn.style.visibility = prev ? "visible" : "hidden";
    nextBtn.style.display = next ? "" : "none";
    const arrow = nextLabel.endsWith("→");
    nextBtn.innerHTML = nextLabel.replace(/\s*→$/, "") + (arrow ? icon("arrow-right", 16) : "");
    nextBtn.disabled = nextDisabled;
  }

  // ---------- Step 1: Intro ----------
  function renderIntro() {
    const d = data.intro;
    body.innerHTML = `
      <p class="lp-kicker">Real-world situation</p>
      <h3>${d.title}</h3>
      ${d.text.map(t => `<p>${t}</p>`).join("")}
      ${d.fact ? `<div class="lp-fact"><b>Did you know?</b><p>${d.fact}</p></div>` : ""}`;
    setButtons({ prev: false, nextLabel: "Start learning →" });
  }

  // ---------- Step 2: Learn ----------
  function renderLearn() {
    const c = data.learn[learnIdx];
    body.innerHTML = `
      <p class="lp-kicker">Concept ${learnIdx + 1} of ${data.learn.length}${c.tag ? ` · <span class="lp-tag">${c.tag}</span>` : ""}</p>
      <div class="lp-card">
        ${c.icon ? `<div class="lp-icon">${icon(c.icon, 20)}</div>` : ""}
        <h3>${c.title}</h3>
        ${c.text.map(t => `<p>${t}</p>`).join("")}
        ${c.example ? `<div class="lp-example"><b>Example</b><p>${c.example}</p></div>` : ""}
      </div>
      <div class="lp-dots">${data.learn.map((_, i) => `<span class="${i === learnIdx ? "on" : ""}"></span>`).join("")}</div>`;
    const last = learnIdx === data.learn.length - 1;
    setButtons({ nextLabel: last ? "Try it yourself →" : "Next concept →" });
  }

  // ---------- Step 3: Interact ----------
  function renderInteract() {
    const d = data.interact;
    body.innerHTML = `
      <p class="lp-kicker">Interactive activity</p>
      <h3>${d.title}</h3>
      <p>${d.instructions}</p>
      <div class="lp-sim"></div>`;
    const simEl = body.querySelector(".lp-sim");
    simEl.addEventListener("click", e => {
      if (!e.target.closest(".sim-btn")) return;
      const head = el.querySelector(".lp-head");
      const sticky = getComputedStyle(head).position === "sticky" ? head.offsetHeight : 0;
      el.scrollTo({ top: simEl.offsetTop - sticky - 8, behavior: "smooth" });
    });
    sim = d.mount(simEl, () => {
      simDone = true;
      AIverse.awardOnce(`${loc.id}-interact`, 30, "Activity complete");
      setButtons({ nextLabel: "Take the quiz →" });
    });
    setButtons({ nextLabel: simDone ? "Take the quiz →" : "Finish the activity first", nextDisabled: !simDone });
  }

  // ---------- Step 4: Quiz ----------
  function renderQuiz() {
    const q = data.quiz[quiz.i];
    body.innerHTML = `
      <p class="lp-kicker">Knowledge check · Question ${quiz.i + 1} of ${data.quiz.length}</p>
      <h3>${q.q}</h3>
      <div class="lp-options">
        ${q.options.map((o, i) => `<button class="lp-opt" data-i="${i}"><span class="letter">${"ABCD"[i]}</span>${o}</button>`).join("")}
      </div>
      <div class="lp-explain" aria-live="polite"></div>`;

    body.querySelectorAll(".lp-opt").forEach(b => b.addEventListener("click", () => {
      if (quiz.answered) return;
      quiz.answered = true;
      const pick = +b.dataset.i, right = pick === q.answer;
      body.querySelectorAll(".lp-opt").forEach(o => {
        o.disabled = true;
        if (+o.dataset.i === q.answer) o.classList.add("right");
      });
      if (!right) b.classList.add("wrong");
      if (right) { quiz.correct++; AIverse.awardOnce(`${loc.id}-q${quiz.i}`, 10, "Correct!"); }
      const ex = body.querySelector(".lp-explain");
      ex.innerHTML = `<b>${right ? "Correct!" : "Not quite."}</b> ${q.explain}`;
      ex.className = "lp-explain show " + (right ? "good" : "bad");
      const last = quiz.i === data.quiz.length - 1;
      setButtons({ prev: false, nextLabel: last ? "See results →" : "Next question →" });
    }));
    setButtons({ prev: false, nextLabel: "Pick an answer", nextDisabled: true });
  }

  // ---------- Step 5: Complete ----------
  const PASS = 0.75; // need 75% (3 of 4) to complete a location

  function renderComplete() {
    const total = data.quiz.length;
    const need = Math.ceil(total * PASS);
    const passed = quiz.correct >= need;
    const retry = () => { quiz = { i: 0, correct: 0, answered: false }; show(3); };

    if (!passed) {
      const already = AIverse.isComplete(loc.id);
      body.innerHTML = `
        <div class="lp-done">
          <div class="lp-trophy fail">${icon("rotate-ccw", 28)}</div>
          <h3>Almost there</h3>
          <p>You got <b>${quiz.correct} / ${total}</b> right. You need at least <b>${need} / ${total}</b> to complete ${loc.name}${data.badge ? ` and earn the <b>${data.badge.name}</b> badge` : ""}.</p>
          ${already ? `<p class="lp-note">You already completed this location before, so your badge is safe.</p>` : ""}
          <div class="lp-fact"><b>Tip</b><p>Review the concept cards, then try the quiz again. The explanations after each question point to the right ideas.</p></div>
          <div class="lp-done-btns">
            <button class="btn" id="lp-retry">Retake quiz</button>
            <button class="btn secondary" id="lp-review">${icon("book-open", 16)} Review lesson</button>
          </div>
        </div>`;
      body.querySelector("#lp-retry").addEventListener("click", retry);
      body.querySelector("#lp-review").addEventListener("click", () => { learnIdx = 0; show(1); });
      setButtons({ hide: true });
      return;
    }

    const firstTime = AIverse.awardOnce(`${loc.id}-complete`, 20, `${loc.name} complete`);
    AIverse.markComplete(loc.id);
    if (data.badge) AIverse.awardBadge(data.badge.id, data.badge.name);
    if ((window.LOCATIONS || []).every(l => AIverse.isComplete(l.id))) AIverse.awardBadge("world-explorer", "World Explorer");

    body.innerHTML = `
      <div class="lp-done">
        <div class="lp-trophy">${icon("trophy", 30)}</div>
        <h3>${loc.name} complete!</h3>
        <p>You got <b>${quiz.correct} / ${total}</b> questions right.</p>
        ${data.badge ? `<div class="lp-badge"><span class="lp-badge-ic">${icon(data.badge.icon || "award", 22)}</span><div><b>${data.badge.name}</b><small>Badge unlocked</small></div></div>` : ""}
        ${data.summary ? `<div class="lp-fact"><b>Key takeaway</b><p>${data.summary}</p></div>` : ""}
        ${!firstTime ? `<p class="lp-note">You already earned the XP for this location. Try another one!</p>` : ""}
        <div class="lp-done-btns">
          <a class="btn" href="#/">Back to World Map</a>
          <button class="btn secondary" id="lp-retry">Retake quiz</button>
        </div>
      </div>`;
    body.querySelector("#lp-retry").addEventListener("click", retry);
    setButtons({ hide: true });
  }

  return { render };
})();
