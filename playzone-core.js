/* PLAYZONE 3.0 - Player profile, progress and records */
(() => {
  "use strict";
  const KEY = "playzone_player_v3";
  const OLD_KEYS = ["playzone_player_v2"];
  const GAME_NAMES = {
    "guess-number": "حدس عدد",
    "rps": "سنگ کاغذ قیچی",
    "tic-tac-toe": "بازی دوز",
    "color-hunt": "شکار رنگ",
    "hack": "HACK THE SYSTEM"
  };
  const BADGES = [
    {id:"first", icon:"🎮", name:"شروع مسیر", desc:"اولین دور بازی رو ثبت کن."},
    {id:"five", icon:"⚡", name:"گرم‌شدن", desc:"۵ دور بازی انجام بده."},
    {id:"score100", icon:"💎", name:"امتیازگیر", desc:"۱۰۰ امتیاز جمع کن."},
    {id:"score500", icon:"🏆", name:"ستاره بازی", desc:"۵۰۰ امتیاز جمع کن."},
    {id:"allgames", icon:"🌟", name:"همه‌فن‌حریف", desc:"هر ۵ بازی رو تجربه کن."},
    {id:"wins10", icon:"👑", name:"قهرمان", desc:"۱۰ دور رو با موفقیت تموم کن."}
  ];
  const fresh = () => ({
    name: "بازیکن", score: 0, played: 0, wins: 0, xp: 0,
    records: {}, badges: []
  });

  function normalize(raw) {
    const p = {...fresh(), ...(raw && typeof raw === "object" ? raw : {})};
    p.name = typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0,18) : "بازیکن";
    p.score = Math.max(0, Number(p.score) || 0);
    p.played = Math.max(0, Number(p.played) || 0);
    p.wins = Math.max(0, Number(p.wins) || 0);
    p.xp = Math.max(0, Number(p.xp) || p.score);
    p.badges = Array.isArray(p.badges) ? p.badges : [];
    const oldRecords = p.records && typeof p.records === "object" ? p.records : {};
    p.records = {};
    for (const [game, value] of Object.entries(oldRecords)) {
      if (typeof value === "number") {
        p.records[game] = {plays:value, wins:0, bestScore:0, lastPlayed:""};
      } else if (value && typeof value === "object") {
        p.records[game] = {
          plays: Math.max(0, Number(value.plays) || 0),
          wins: Math.max(0, Number(value.wins) || 0),
          bestScore: Math.max(0, Number(value.bestScore) || 0),
          lastPlayed: value.lastPlayed || ""
        };
      }
    }
    return p;
  }

  function load() {
    try {
      let saved = localStorage.getItem(KEY);
      if (!saved) {
        for (const oldKey of OLD_KEYS) {
          const old = localStorage.getItem(oldKey);
          if (old) { saved = old; break; }
        }
      }
      return normalize(saved ? JSON.parse(saved) : null);
    } catch (error) {
      return fresh();
    }
  }

  function save(player) {
    const clean = normalize(player);
    try { localStorage.setItem(KEY, JSON.stringify(clean)); } catch (error) {}
    return clean;
  }

  function level(xp) { return Math.floor((Number(xp) || 0) / 100) + 1; }

  function award(game, points = 0, won = false) {
    const p = load();
    const amount = Math.max(0, Math.floor(Number(points) || 0));
    if (!p.records[game]) p.records[game] = {plays:0, wins:0, bestScore:0, lastPlayed:""};
    const r = p.records[game];
    r.plays += 1;
    if (won) { r.wins += 1; p.wins += 1; }
    r.bestScore = Math.max(r.bestScore, amount);
    r.lastPlayed = new Date().toISOString();
    p.score += amount;
    p.xp += amount;
    p.played += 1;

    const earned = [];
    const unlock = id => {
      if (!p.badges.includes(id)) { p.badges.push(id); earned.push(id); }
    };
    if (p.played >= 1) unlock("first");
    if (p.played >= 5) unlock("five");
    if (p.score >= 100) unlock("score100");
    if (p.score >= 500) unlock("score500");
    if (Object.keys(p.records).filter(k => p.records[k].plays > 0).length >= 5) unlock("allgames");
    if (p.wins >= 10) unlock("wins10");

    save(p);
    window.dispatchEvent(new CustomEvent("playzone:update", {detail:{player:p, earned, game, points:amount, won}}));
    return {player:p, earned};
  }

  function updateName(name) {
    const p = load();
    p.name = String(name || "").trim().slice(0,18) || "بازیکن";
    save(p);
    window.dispatchEvent(new CustomEvent("playzone:update", {detail:{player:p}}));
    return p;
  }

  function render() {
    const p = load();
    const lvl = level(p.xp);
    const currentXP = p.xp % 100;
    const set = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    set("totalScore", p.score);
    set("playerLevel", lvl);
    set("gamesPlayed", p.played);
    set("achievementCount", p.badges.length);
    set("profileName", p.name);
    set("sideName", p.name);
    set("profileLevelText", "سطح " + lvl);
    set("sideLevel", "LV " + lvl);
    set("profileAvatar", (p.name[0] || "P").toUpperCase());
    set("sideAvatar", (p.name[0] || "P").toUpperCase());
    set("xpText", currentXP + " / 100 XP");
    const bar = document.getElementById("xpBar");
    if (bar) bar.style.width = currentXP + "%";
    const nameInput = document.getElementById("playerName");
    if (nameInput && document.activeElement !== nameInput) nameInput.value = p.name;

    const records = document.getElementById("recordsList");
    if (records) {
      const entries = Object.entries(p.records)
        .filter(([, r]) => r.plays > 0)
        .sort((a,b) => b[1].plays - a[1].plays);
      records.innerHTML = entries.length
        ? entries.map(([key, r]) => `
          <div class="record-row">
            <span>${GAME_NAMES[key] || key}<small class="record-sub">${r.wins} برد از ${r.plays} دور</small></span>
            <b>${r.bestScore} <small>بهترین امتیاز</small></b>
          </div>`).join("")
        : '<p class="empty-state">هنوز رکوردی ثبت نشده. اولین بازی رو شروع کن!</p>';
    }
    const grid = document.getElementById("badgesGrid");
    if (grid) {
      grid.innerHTML = BADGES.map(b => {
        const active = p.badges.includes(b.id);
        return `<div class="badge-item ${active ? "unlocked" : "locked"}">
          <span>${active ? b.icon : "🔒"}</span><div><b>${b.name}</b><small>${b.desc}</small></div>
        </div>`;
      }).join("");
    }
    set("badgeSummary", p.badges.length + " / " + BADGES.length);
  }

  window.Playzone = {load, save, award, updateName, level, render, gameNames:GAME_NAMES};
  document.addEventListener("DOMContentLoaded", () => {
    render();
    window.addEventListener("playzone:update", render);
    window.addEventListener("storage", event => {
      if (event.key === KEY || event.key === null) render();
    });
  });
})();