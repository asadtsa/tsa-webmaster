/* ===== Location page (full 5-step lesson engine comes in step 3) ===== */
AIverse.register("location", ([id]) => {
  const root = document.getElementById("location-root");
  const loc = (window.LOCATIONS || []).find(l => l.id === id);
  if (!loc) { location.hash = "#/"; return; }

  root.innerHTML = `
    <div class="loc-banner" style="--c:${loc.color};--img:url('${new URL(loc.img, document.baseURI).href}')">
      <a class="btn secondary back-btn" href="#/">← World Map</a>
      <h1>${loc.name}</h1>
      <p>${loc.blurb}</p>
    </div>
    <div class="card"><p class="placeholder">Lesson coming in the next step.</p></div>`;
});
