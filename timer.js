(() => {
  const css = document.createElement("style");
  css.textContent = `#tm{border:0;border-radius:20px;padding:20px;width:min(360px,92vw);background:#fff;color:#16173a}
#tm::backdrop{background:#0008}#tm button{margin:4px;border:2px solid #5b3df5;border-radius:10px;padding:8px 12px;background:#fff;color:#16173a;cursor:pointer}
#tm .go{background:#5b3df5;color:#fff}.wheels{display:flex;justify-content:center;gap:16px}
.wheel{height:132px;width:96px;overflow-y:auto;scroll-snap-type:y mandatory;text-align:center;background:#f0f1fc;border-radius:12px}
.wheel div{height:44px;line-height:44px;scroll-snap-align:center;font-size:1.3rem}.wheel div.pad{scroll-snap-align:none}
#chip{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9;border:0;border-radius:30px;padding:10px 20px;background:#101235;color:#fff;font-weight:700;cursor:pointer}`;
  document.head.append(css);

  const col = (values, unit) => '<div class="wheel"><div class="pad"></div>' + values.map(v => "<div>" + v + " " + unit + "</div>").join("") + '<div class="pad"></div></div>';
  const tm = document.createElement("dialog");
  tm.id = "tm";
  tm.innerHTML = "<h3>⏱ O‘qish vaqti</h3><div class='wheels'>" + col([0,1,2,3,4,5,6], "soat") + col([0,5,10,15,20,25,30,35,40,45,50,55], "daq") +
    "</div><p><button class='go' data-m='own'>▶ Teskari sanoqni boshlash</button></p><b>Usullar</b><br>" +
    "<button data-m='pom'>🍅 Pomodoro 25/5 ×4</button><button data-m='52'>⚡ 52/17 ×3</button><button data-m='90'>🧠 90/20 ×2</button>" +
    "<p><button id='pause'>⏸ Pauza / davom</button><button id='stop'>⏹ To‘xtatish</button><button id='close'>Yopish</button></p>";
  const chip = document.createElement("button");
  chip.id = "chip"; chip.hidden = true;
  document.body.append(tm, chip);

  const el = id => document.getElementById(id);
  const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
  const today = () => new Date().toLocaleDateString("en-CA");

  let state = load("timer", null);
  const [hw, mw] = tm.querySelectorAll(".wheel");
  const plan = (work, rest, n) => Array.from({ length: n * 2 - 1 }, (_, i) => i % 2 ? [rest * 60, false] : [work * 60, true]);
  const start = phases => {
    state = { phases, i: 0, left: phases[0][0], last: Date.now(), paused: false };
    save("timer", state); tm.close(); draw();
  };
  const beep = () => {
    try {
      const a = new AudioContext(), o = a.createOscillator();
      o.connect(a.destination); o.start(); o.stop(a.currentTime + 0.6);
    } catch (e) {}
  };
  const fmt = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s % 60)].map(x => String(x).padStart(2, "0")).join(":");

  function tick() {
    if (!state || state.paused) return;
    const now = Date.now();
    let passed = (now - state.last) / 1000;
    state.last = now;
    while (state && passed > 0) {
      const used = Math.min(passed, state.left);
      if (state.phases[state.i][1]) {
        const log = load("study", {});
        log[today()] = (log[today()] || 0) + used;
        save("study", log);
      }
      state.left -= used; passed -= used;
      if (state.left <= 0) {
        beep();
        state.i++;
        if (state.i >= state.phases.length) state = null;
        else state.left = state.phases[state.i][0];
      }
    }
    save("timer", state); draw();
  }
  function draw() {
    chip.hidden = !state;
    if (state) chip.textContent = (state.paused ? "⏸ " : state.phases[state.i][1] ? "📖 " : "☕ Tanaffus ") + fmt(Math.ceil(state.left));
  }

  tm.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    if (m === "pom") return start(plan(25, 5, 4));
    if (m === "52") return start(plan(52, 17, 3));
    if (m === "90") return start(plan(90, 20, 2));
    const mins = Math.round(hw.scrollTop / 44) * 60 + Math.round(mw.scrollTop / 44) * 5;
    start(plan(Math.min(360, Math.max(30, mins)), 0, 1));
  });
  tm.querySelector("#pause").onclick = () => {
    if (!state) return;
    tick();
    if (state) { state.paused = !state.paused; state.last = Date.now(); save("timer", state); draw(); }
  };
  tm.querySelector("#stop").onclick = () => { tick(); state = null; save("timer", null); draw(); patch(); };
  tm.querySelector("#close").onclick = () => tm.close();
  const open = () => { tm.showModal(); if (!hw.scrollTop && !mw.scrollTop) mw.scrollTop = 6 * 44; };
  chip.onclick = open;

  function patch() {
    const log = load("study", {});
    const stats = el("stats");
    const card = stats && stats.firstElementChild;
    const total = Object.values(log).reduce((a, b) => a + (Number(b) || 0), 0);
    const day = Number(log[today()] || 0);
    if (card) {
      const big = card.querySelector(".big");
      const bar = card.querySelector(".bar i");
      if (big) big.textContent = (total / 3600).toFixed(1) + " h";
      if (bar) bar.style.width = Math.min(100, total / 360) + "%";
      card.style.cursor = "pointer";
      card.onclick = open;
    }
    const goal = el("goal");
    if (goal) {
      const bar = goal.querySelector(".bar i");
      const label = goal.querySelector("p:last-child");
      if (bar) bar.style.width = Math.min(100, day / 72) + "%";
      if (label) label.textContent = (day / 3600).toFixed(1) + " / 2 h";
    }
  }
  const original = window.dashboard;
  if (typeof original === "function") {
    window.dashboard = () => { original(); patch(); };
  }
  patch(); draw();
  setInterval(tick, 1000);
  setInterval(() => { const home = el("home"); if (home && !home.hidden) { if (typeof window.dashboard === "function") window.dashboard(); else patch(); } }, 60000);
})();
