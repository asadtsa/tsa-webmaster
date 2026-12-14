/* ===== School activity: build a better prompt =====
   Students add pieces to a vague prompt and watch the AI tutor's answer improve. */
const PromptSim = (() => {
  const BASE = "Tell me about photosynthesis.";
  const PARTS = [
    { id: "role",    label: "Role", ic: "user-round",          text: "Act as a patient 9th-grade biology tutor.", why: "Sets the tone and level of the answer." },
    { id: "context", label: "Context", ic: "map-pin",       text: "I understand that plants need sunlight, but I'm confused about the light reactions.", why: "Tells the AI exactly what you already know and where you're stuck." },
    { id: "format",  label: "Format", ic: "list",        text: "Explain it in 3 short bullet points with one everyday example.", why: "Controls the length and shape of the answer." },
    { id: "goal",    label: "Learning goal", ic: "target", text: "Don't do my homework for me. End with one question to check if I understand.", why: "Keeps the AI as a tutor, not an answer machine (academic honesty)." }
  ];
  const LEVELS = ["Vague", "Getting there", "Okay", "Strong", "Excellent"];

  function answer(on) {
    let out = "";
    if (on.role) out += `<p class="ai-open">Great question, let's break it down together.</p>`;

    if (on.format) {
      const pts = on.context
        ? ["<b>Where:</b> The light reactions happen in the thylakoids, tiny stacks inside the chloroplast.",
           "<b>What happens:</b> Chlorophyll absorbs sunlight and uses that energy to split water. That releases the oxygen we breathe.",
           "<b>Why it matters:</b> The energy gets stored in carrier molecules (ATP and NADPH) that the next stage uses to build sugar."]
        : ["Photosynthesis is how plants make food from light.",
           "It uses carbon dioxide and water and gives off oxygen.",
           "It happens in the chloroplasts."];
      out += `<ul>${pts.map(p => `<li>${p}</li>`).join("")}</ul>`;
      out += on.context
        ? `<p><b>Everyday example:</b> Think of chlorophyll as a solar panel charging a battery (ATP). Later, the plant \"spends\" that battery to make sugar.</p>`
        : `<p><b>Example:</b> A houseplant by a sunny window grows faster.</p>`;
    } else {
      out += on.context
        ? `<p>The light reactions are the first stage of photosynthesis and take place in the thylakoid membranes of the chloroplast. Chlorophyll absorbs light energy, which is used to split water molecules (photolysis), releasing oxygen as a by-product. The energy is captured in ATP via photophosphorylation and in NADPH through an electron transport chain involving photosystems II and I, and these molecules then power the Calvin cycle in the stroma…</p>`
        : `<p>Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy. It occurs in chloroplasts and consists of the light-dependent reactions and the light-independent reactions (Calvin cycle). The overall equation is 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. Factors affecting the rate include light intensity, carbon dioxide concentration, and temperature. Photosynthesis is essential for life on Earth because… <span class="ai-dim">(continues for 6 more paragraphs)</span></p>`;
    }

    if (on.goal) out += `<p class="ai-check"><b>Your turn:</b> In your own words, where does the oxygen released by plants come from?</p>`;
    return out;
  }

  function mount(el, onDone) {
    const on = {};
    let done = false;
    el.innerHTML = `
      <div class="pb-chips">${PARTS.map(p => `<button class="pb-chip" data-id="${p.id}" aria-pressed="false">${icon(p.ic, 15)} ${p.label}</button>`).join("")}</div>
      <div class="pb-box">
        <div class="pb-label">Your prompt</div>
        <div class="pb-prompt"></div>
      </div>
      <div class="pb-meter"><div class="pb-bar"><div class="pb-fill"></div></div><span class="pb-level"></span></div>
      <div class="pb-box ai">
        <div class="pb-label">AI tutor's answer</div>
        <div class="pb-answer"></div>
      </div>
      <div class="pb-why" aria-live="polite"></div>
      <div class="sim-verdict" aria-live="polite"></div>`;

    const promptEl = el.querySelector(".pb-prompt"), ansEl = el.querySelector(".pb-answer");

    function update(lastId) {
      const count = PARTS.filter(p => on[p.id]).length;
      // Prompt reads in a natural order: role, task, context, format, goal
      const pieces = [];
      if (on.role) pieces.push(`<mark class="r">${PARTS[0].text}</mark>`);
      pieces.push(on.context || on.role ? "Explain photosynthesis." : BASE);
      PARTS.slice(1).forEach(p => { if (on[p.id]) pieces.push(`<mark class="${p.id[0]}">${p.text}</mark>`); });
      promptEl.innerHTML = pieces.join(" ");

      ansEl.classList.remove("type"); void ansEl.offsetWidth; ansEl.classList.add("type");
      ansEl.innerHTML = answer(on);

      el.querySelector(".pb-fill").style.width = (20 + count * 20) + "%";
      el.querySelector(".pb-level").textContent = LEVELS[count];
      el.querySelectorAll(".pb-chip").forEach(c => {
        const active = !!on[c.dataset.id];
        c.classList.toggle("on", active);
        c.setAttribute("aria-pressed", active);
        const pt = PARTS.find(p => p.id === c.dataset.id);
        c.innerHTML = `${icon(active ? "check" : pt.ic, 15)} ${pt.label}`;
      });

      const part = PARTS.find(p => p.id === lastId);
      el.querySelector(".pb-why").innerHTML = part && on[lastId] ? `<b>${part.label}:</b> ${part.why}` : "";

      const v = el.querySelector(".sim-verdict");
      if (count === PARTS.length) {
        v.innerHTML = `<b>Excellent prompt!</b> Compare it to where Maya started ("${BASE.slice(0, -1)}"). The AI now answers at your level, on your exact question, in a format you can study from, and it checks your understanding instead of doing the work for you.`;
        v.className = "sim-verdict show";
        if (!done) { done = true; onDone(); }
      } else v.className = "sim-verdict";
    }

    el.querySelectorAll(".pb-chip").forEach(c => c.addEventListener("click", () => {
      on[c.dataset.id] = !on[c.dataset.id];
      update(c.dataset.id);
    }));
    update();
    return { destroy() {} };
  }

  return { mount };
})();
