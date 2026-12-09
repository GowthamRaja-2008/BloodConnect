/* Floating AI match assistant.
   It runs fully in the browser: it reads plain English (blood group, city, urgency),
   then calls the same Match.find() used by the site. No server or API key needed. */
(function () {
  const ctx = {group: null, city: null, urgent: false};
  const bubble = document.createElement("button");
  bubble.className = "ai-bubble"; bubble.setAttribute("aria-label", "Open AI match assistant");
  bubble.innerHTML = ic("spark", 28) + '<span class="badge"></span>';
  const tip = document.createElement("div"); tip.className = "ai-tip"; tip.textContent = "Need blood? Ask me to match a donor";
  const panel = document.createElement("section"); panel.className = "ai-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "BloodConnect AI");
  panel.innerHTML = `<div class="ai-h"><span class="orb2">${ic("spark", 20)}</span><div><b>BloodConnect AI</b><small>Finds matches in seconds</small></div><span class="sp"></span>
    <button id="aiReset" aria-label="Start over" title="Start over">${ic("refresh", 16)}</button><button id="aiClose" aria-label="Close">${ic("x", 16)}</button></div>
    <div class="ai-log" id="aiLog" aria-live="polite"></div>
    <form class="ai-f" id="aiForm"><input id="aiIn" autocomplete="off" placeholder="e.g. O+ blood in Coimbatore, urgent" aria-label="Message"><button aria-label="Send">${ic("send", 18)}</button></form>`;
  document.body.append(tip, bubble, panel);
  const log = $("#aiLog"), input = $("#aiIn");
  let started = false;

  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const add = (html, cls) => { const m = document.createElement("div"); m.className = "msg " + cls; m.innerHTML = html; log.append(m); scroll(); return m; };
  const chips = (list, cls = "") => { const c = document.createElement("div"); c.className = "qchips " + cls; list.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => say(t); c.append(b); }); log.append(c); scroll(); };
  const reply = (fn, delay = 650) => new Promise(res => {
    const t = add("<i></i><i></i><i></i>", "bot typing");
    setTimeout(() => { t.remove(); fn(); res(); }, delay + Math.random() * 350);
  });

  /* ---------- tiny language parser ---------- */
  function parseGroup(t) {
    const m = t.match(/(?:^|[^a-z])(ab|a|b|o)\s*(\+|-|−|–|positive|negative|pos(?![a-z])|neg(?![a-z])|pve|nve)/i);
    if (!m) return null;
    const s = /^(\+|positive|pos|pve)/i.test(m[2]) ? "+" : "-";
    return m[1].toUpperCase() + s;
  }
  function parseCity(t) {
    const l = t.toLowerCase();
    for (const [k, v] of Object.entries(CITY_ALIAS)) if (l.includes(k)) return v;
    return CITIES.find(c => l.includes(c.toLowerCase())) || null;
  }
  const isUrgent = t => /urgent|emergency|asap|immediate|critical|right now|quick/i.test(t);

  /* ---------- answers ---------- */
  function how() {
    add("It works in three steps: <b>post a request</b> with blood group and city, I <b>match donors</b> by group, location and availability, then <b>donors accept</b> and the hospital gets their contact.", "bot");
    chips(["O+ in Coimbatore, urgent", "Who can donate to A-?"]);
  }
  function compat(t, g) {
    if (/donate to|give to|give blood to|receive from|can give/.test(t) && /who|which/.test(t) && !/\b(can|do)\b.*\bdonate to\b.*\bwho\b/.test(t)) {
      add(`Donors who can give red cells to <b>${g}</b>: <b>${Match.givers(g).join(", ")}</b>. The hospital always confirms compatibility.`, "bot");
    } else {
      add(`<b>${g}</b> donors can give to: <b>${Match.receivers(g).join(", ")}</b>. The hospital always confirms compatibility.`, "bot");
    }
    chips(["Find " + g + " donors"]);
  }
  function donate() {
    add('Want to help? <a href="donate.html">Register as a donor</a>. You choose when you are available, and your contact is shared only after you accept a request. Wait about 3 months between whole blood donations; the hospital makes the final eligibility check.', "bot");
  }
  function runMatch() {
    const {group, city} = ctx;
    let res = Match.find({group, city}), usedCompat = false;
    if (!res.length) { res = Match.find({group, city, compat: true}); usedCompat = res.length > 0; }
    const url = `match.html?group=${encodeURIComponent(group)}&city=${encodeURIComponent(city)}`;
    if (!res.length) {
      const other = Match.byCity(group).filter(x => x.city !== city).slice(0, 3);
      add(`I couldn't find an available <b>${group}</b> donor in <b>${city}</b> right now.` + (other.length ? ` Nearby options: ${other.map(o => `${o.city} (${o.n})`).join(", ")}.` : ` No available donors for that group yet.`), "bot");
      chips([...other.map(o => group + " in " + o.city), "Register as a donor"]);
      return;
    }
    const top = res.slice(0, 3);
    add(`Found <b>${res.length} matching ${res.length === 1 ? "donor" : "donors"}</b> for <b>${group}</b> in <b>${city}</b>${ctx.urgent ? " (marked urgent)" : ""}.` + (usedCompat ? ` No exact ${group} donor is free, so these have compatible groups.` : "") + " Best matches:", "bot");
    top.forEach((r, i) => { const m = document.createElement("div"); m.className = "mini"; m.style.animationDelay = i * .1 + "s";
      m.innerHTML = `${UI.avatar(r.donor.name)}<div><b>${esc(r.donor.name)}</b><small>${esc(r.donor.group)} · ${esc(r.donor.area)} · ${Number(r.donor.km).toFixed(1)} km</small></div><span class="pc">${r.pct}%</span>`; log.append(m); });
    const act = document.createElement("div"); act.className = "qchips";
    const send = document.createElement("button"); send.type = "button"; send.textContent = `Send request to top ${top.length}`;
    send.onclick = () => {
      const req = Store.addRequest({group, city, units: 1, hospital: "", patient: "", contact: "", urgency: ctx.urgent ? "urgent" : "normal"});
      Store.sendTo(req.id, top.map(r => r.donor.id)); send.disabled = true; send.textContent = "Request sent";
      reply(() => add(`Done. Request sent to ${top.length} donors. Track replies in <a href="status.html">My requests</a>.`, "bot"), 500);
    };
    const all = document.createElement("button"); all.type = "button"; all.textContent = "See all matches"; all.onclick = () => UI.go(url);
    act.append(send, all); log.append(act); scroll();
  }
  function askMissing() {
    if (!ctx.group) { add("Which blood group is needed?", "bot"); chips(BLOOD_GROUPS); return true; }
    if (!ctx.city) { add(`Got it, <b>${ctx.group}</b>. Which city?`, "bot"); chips(["Coimbatore", "Chennai", "Madurai", "Tiruchirappalli"]); return true; }
    return false;
  }

  function handle(text) {
    const t = text.trim(), l = t.toLowerCase();
    const g = parseGroup(t), c = parseCity(t);
    if (/^(hi|hello|hey|vanakkam)\b/.test(l) && !g && !c) { add("Hi! Tell me the blood group and city you need, like <b>B+ in Chennai</b>.", "bot"); chips(["O+ in Coimbatore, urgent", "How does it work?"]); return; }
    if (g && /who|which|can .* (give|donate)|donate to|receive/.test(l) && !c && !/find|need/.test(l)) return compat(l, g);
    if (/how (does|do)|what is|how it works|help/.test(l) && !g && !c) return how();
    if (/register|become a donor|i want to donate|can i donate|eligib/.test(l) && !g) return donate();
    if (/reset|start over|clear/.test(l)) return resetChat();
    if (g) ctx.group = g; if (c) ctx.city = c; if (isUrgent(t)) ctx.urgent = true;
    if (g || c || /need|find|match|looking|require|donor/.test(l)) { if (!askMissing()) runMatch(); return; }
    add("I can match donors, explain blood group compatibility, or help you register. Try one of these:", "bot");
    chips(["O+ in Coimbatore, urgent", "Who can donate to AB+?", "How does it work?"]);
  }
  function say(text) {
    add(esc(text), "user"); $$(".qchips", log).forEach(x => x.remove());
    reply(() => handle(text));
  }
  function resetChat() { log.innerHTML = ""; ctx.group = ctx.city = null; ctx.urgent = false; greet(); }
  function greet() {
    add("Hi, I'm the BloodConnect AI. Tell me what blood you need and where, and I'll find matching donors. For example: <b>O+ blood in Coimbatore, urgent</b>.", "bot");
    chips(["O+ in Coimbatore, urgent", "Who can donate to A-?", "How does it work?"]);
  }

  function toggle(open) {
    const o = open === undefined ? !panel.classList.contains("open") : open;
    panel.classList.toggle("open", o); tip.classList.remove("show"); const b = $(".badge", bubble); if (b) b.remove();
    bubble.setAttribute("aria-expanded", o);
    if (o) { if (!started) { started = true; greet(); } setTimeout(() => input.focus(), 350); }
  }
  bubble.onclick = () => toggle(); $("#aiClose").onclick = () => toggle(false); $("#aiReset").onclick = resetChat;
  addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
  $("#aiForm").onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ""; say(v); };
  setTimeout(() => { if (!panel.classList.contains("open")) { tip.classList.add("show"); setTimeout(() => tip.classList.remove("show"), 5200); } }, 3500);
  window.BloodAI = {open: () => toggle(true)};
})();
