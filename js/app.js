/* ===== AIverse core: state, XP, routing ===== */
const AIverse = (() => {
  const STORE_KEY = "aiverse-progress";
  const XP_PER_LEVEL = 100;

  const defaultState = () => ({ xp: 0, completed: [], badges: [], learned: [] });

  // ----- Saved progress (browser storage, safe if blocked) -----
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
    } catch (e) {
      return defaultState();
    }
  }
  let state = load();

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
  }

  // ----- XP -----
  function level() { return Math.floor(state.xp / XP_PER_LEVEL) + 1; }

  function renderXP() {
    document.getElementById("xp-total").textContent = state.xp;
    document.getElementById("xp-level").textContent = level();
    const pct = (state.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100;
    document.getElementById("xp-fill").style.width = pct + "%";
  }

  function addXP(amount, reason) {
    const before = level();
    state.xp += amount;
    save();
    renderXP();
    toast(`+${amount} XP${reason ? " · " + reason : ""}`);
    if (level() > before) setTimeout(() => toast(`Level up! You're now level ${level()}`), 1600);
  }

  // Give XP only the first time a key is earned (e.g. "city-q2")
  function awardOnce(key, amount, reason) {
    if (state.learned.includes(key)) return false;
    state.learned.push(key);
    addXP(amount, reason);
    return true;
  }

  // ----- Completion + badges -----
  function markComplete(id) {
    if (!state.completed.includes(id)) { state.completed.push(id); save(); }
  }
  function isComplete(id) { return state.completed.includes(id); }

  function awardBadge(id, name) {
    if (state.badges.includes(id)) return;
    state.badges.push(id);
    save();
    setTimeout(() => toast(`Badge unlocked: ${name}`), 800);
  }

  // Erase everything and restart from the world map
  function reset() {
    state = defaultState();
    save();
    try { sessionStorage.setItem("aiverse-reset", "1"); } catch (e) {}
    location.hash = "#/";
    location.reload();
  }

  // Turn a button into a two-click "are you sure?" reset button (no pop-up dialog)
  function resetButton(btn, label) {
    let armed = false, timer;
    btn.addEventListener("click", () => {
      if (!armed) {
        armed = true;
        btn.dataset.label = btn.innerHTML;
        btn.innerHTML = "Click again to erase everything";
        btn.classList.add("danger");
        timer = setTimeout(() => { armed = false; btn.innerHTML = btn.dataset.label; btn.classList.remove("danger"); }, 4000);
      } else {
        clearTimeout(timer);
        reset();
      }
    });
  }

  // ----- Toast -----
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ----- Router: #/ , #/loc/city , #/learn , #/progress -----
  const renderers = {}; // other files register page renderers here

  function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    let page = parts[0] || "map";
    if (page === "loc") page = "map"; // locations open on top of the zoomed map
    if (!document.getElementById("page-" + page)) page = "map";

    document.body.dataset.page = page;
    document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.dataset.page === page));
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === page));

    if (renderers[page]) renderers[page](parts.slice(1));
    window.scrollTo(0, 0);
  }

  function register(page, fn) { renderers[page] = fn; }

  window.addEventListener("hashchange", route);
  document.addEventListener("DOMContentLoaded", () => {
    renderXP(); route();
    try { if (sessionStorage.getItem("aiverse-reset")) { sessionStorage.removeItem("aiverse-reset"); setTimeout(() => toast("Progress reset. Your adventure starts over!"), 400); } } catch (e) {}
  });

  return { get state() { return state; }, addXP, awardOnce, markComplete, isComplete, awardBadge, toast, register, route, reset, resetButton };
})();
