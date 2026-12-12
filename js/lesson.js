/* ===== Lesson panel (full 5-step lesson engine comes in the next step) ===== */
const LessonView = {
  render(loc, el) {
    el.innerHTML = `
      <div class="lp-head" style="--c:${loc.color}">
        <a class="lp-back" href="#/" aria-label="Back to world map">← World Map</a>
        <h2>${loc.name}</h2>
        <p>${loc.blurb}</p>
      </div>
      <div class="lp-body">
        <p class="placeholder">Lesson coming in the next step.</p>
      </div>`;
  }
};
