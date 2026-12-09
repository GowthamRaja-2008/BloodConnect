/* Page logic. Each page has a function keyed by <body data-page="..."> */
const P = {};
const reqTitle = r => `${r.units || 1} unit${(r.units || 1) > 1 ? "s" : ""} of ${r.group} in ${r.city}`;
const phoneOk = v => /^[6-9]\d{9}$/.test(String(v).replace(/[\s+-]/g, "").replace(/^91(?=\d{10}$)/, ""));
const cleanPhone = v => String(v).replace(/[\s+-]/g, "").replace(/^91(?=\d{10}$)/, "");
const setErr = (form, name, msg) => { const e = $(`[data-for="${name}"]`, form); if (e) e.textContent = msg || ""; const f = form.elements[name]; if (f && f.classList) f.classList.toggle("bad", !!msg); };

/* ================= HOME ================= */
P.home = () => {
  $("#fg").innerHTML = UI.options(BLOOD_GROUPS, "", "Blood group");
  $("#fc").innerHTML = UI.options(CITIES, "Coimbatore");
  $("#finder").onsubmit = e => {
    e.preventDefault();
    if (!$("#fg").value) { UI.toast("Choose a blood group first.", "err"); $("#fg").focus(); return; }
    UI.go(`match.html?group=${encodeURIComponent($("#fg").value)}&city=${encodeURIComponent($("#fc").value)}`);
  };
  const ds = Store.donors();
  $("#sDonors").dataset.count = ds.filter(d => d.available).length;
  $("#sCities").dataset.count = new Set(ds.map(d => d.city)).size;
  $("#sReq").dataset.count = Store.requests().length;

  /* compatibility explorer */
  UI.pills($("#cxp"), "cx", "O+");
  const draw = g => {
    const row = (list, sel) => BLOOD_GROUPS.map(x => `<span class="tag ${sel.includes(x) ? "on" : ""}">${x}</span>`).join("");
    $("#cxGive").innerHTML = row(0, Match.receivers(g));
    $("#cxGet").innerHTML = row(0, Match.givers(g));
    $("#cxName").textContent = g;
  };
  $("#cxp").onchange = e => draw(e.target.value); draw("O+");

  heroNet($("#net"));
  UI.reveal();
};

function heroNet(cv) {
  const c = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, dpr, nodes = [], cx, cy, sr = 0, pause = 0, run = true;
  const mouse = {x: -999, y: -999};
  const maxR = () => Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  function seed() {
    const n = Math.round(Math.min(80, Math.max(28, w * h / 15000)));
    nodes = Array.from({length: n}, () => ({x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, r: 1.5 + Math.random() * 2, g: BLOOD_GROUPS[Math.random() * 8 | 0], km: (Math.random() * 8 + .6).toFixed(1), lit: 0, hit: false}));
  }
  function resize() {
    const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = w > 980 ? w * .72 : w * .5; cy = w > 980 ? h * .5 : h * .8; seed();
    if (reduce) { sr = maxR() * .5; nodes.forEach(n => { if (Math.hypot(n.x - cx, n.y - cy) < sr) { n.hit = true; n.lit = 1; } }); frame(); }
  }
  function frame() {
    c.clearRect(0, 0, w, h);
    if (!reduce) {
      if (sr <= maxR() + 40) sr += 2.6; else if (++pause > 70) { sr = 0; pause = 0; nodes.forEach(n => n.hit = false); }
    }
    for (const n of nodes) {
      if (!reduce) {
        n.x += n.vx; n.y += n.vy; if (n.x < -10) n.x = w + 10; if (n.x > w + 10) n.x = -10; if (n.y < -10) n.y = h + 10; if (n.y > h + 10) n.y = -10;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy); if (d < 120) { n.x += dx / d * 1.4; n.y += dy / d * 1.4; }
        if (!n.hit && Math.abs(Math.hypot(n.x - cx, n.y - cy) - sr) < 8) { n.hit = true; n.lit = 1; }
        n.lit = Math.max(0, n.lit - .0035);
      }
    }
    c.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) { c.strokeStyle = `rgba(255,255,255,${(1 - d / 120) * .09})`; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    }
    if (!reduce && sr < maxR() + 40) { c.strokeStyle = `rgba(111,243,255,${Math.max(0, 1 - sr / maxR()) * .45})`; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, sr, 0, 6.2832); c.stroke(); }
    for (const n of nodes) if (n.lit > 0) {
      c.strokeStyle = `rgba(255,46,77,${n.lit * .65})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(n.x, n.y); c.stroke();
    }
    for (const n of nodes) {
      c.beginPath(); c.arc(n.x, n.y, n.r + n.lit * 2.4, 0, 6.2832);
      if (n.lit > 0) { c.fillStyle = `rgba(255,${80 + (1 - n.lit) * 140},${100 + (1 - n.lit) * 120},${.5 + n.lit * .5})`; c.shadowColor = "#ff2e4d"; c.shadowBlur = 16 * n.lit; }
      else { c.fillStyle = "rgba(255,255,255,.35)"; c.shadowBlur = 0; }
      c.fill(); c.shadowBlur = 0;
      if (n.lit > .45) { c.font = "700 11px Manrope,system-ui,sans-serif"; c.fillStyle = `rgba(255,255,255,${n.lit})`; c.fillText(`${n.g} · ${n.km} km`, n.x + 10, n.y - 8); }
    }
    const p = 1 + Math.sin(performance.now() / 380) * .12;
    c.beginPath(); c.arc(cx, cy, 26 * p, 0, 6.2832); c.strokeStyle = "rgba(255,46,77,.35)"; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(cx, cy, 11, 0, 6.2832); c.fillStyle = "#ff2e4d"; c.shadowColor = "#ff2e4d"; c.shadowBlur = 34; c.fill(); c.shadowBlur = 0;
    c.beginPath(); c.arc(cx - 3, cy - 3, 3.2, 0, 6.2832); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  }
  function loop() { if (run && !document.hidden) frame(); requestAnimationFrame(loop); }
  addEventListener("resize", resize);
  addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, {passive: true});
  new IntersectionObserver(es => run = es[0].isIntersecting).observe(cv);
  resize(); if (!reduce) loop();
}

/* ================= DONATE ================= */
P.donate = () => {
  const f = $("#donateForm"), me = Store.user(), mine = me ? Store.donorOf(me.id) : null;
  UI.pills($("#gPills"), "group", mine ? mine.group : "");
  f.city.innerHTML = UI.options(CITIES, mine ? mine.city : "Coimbatore");
  if (me) { f.name.value = me.name; f.phone.value = me.phone || ""; }
  if (mine) { f.name.value = mine.name; f.phone.value = mine.phone; f.area.value = mine.area || ""; f.last.value = mine.lastDonation || ""; f.available.checked = mine.available; $("#donateTitle").textContent = "Update your donor profile"; $("#submitBtn").textContent = "Save changes"; }
  f.last.max = new Date().toISOString().slice(0, 10);
  if (!me) $("#loginNote").hidden = false;
  const val = () => ({name: f.name.value.trim(), group: (f.group.value || ""), city: f.city.value, area: f.area.value.trim(), phone: cleanPhone(f.phone.value), available: f.available.checked, lastDonation: f.last.value || null, km: mine ? mine.km : 2.4});
  const prev = () => { $("#prev").innerHTML = UI.donorCard(val()); };
  f.addEventListener("input", prev); f.addEventListener("change", prev); prev();
  f.onsubmit = e => {
    e.preventDefault(); const v = val(); let bad = false;
    const chk = (name, cond, msg) => { setErr(f, name, cond ? "" : msg); if (!cond) bad = true; };
    chk("name", v.name.length >= 2, "Enter your full name.");
    chk("group", !!v.group, "Choose your blood group.");
    chk("phone", phoneOk(v.phone), "Enter a 10-digit mobile number.");
    chk("consent", f.consent.checked, "Please agree to be contacted.");
    if (bad) { UI.toast("Fix the highlighted fields.", "err"); return; }
    const data = {...v, userId: me ? me.id : null};
    if (mine) Store.updateDonor(mine.id, data); else Store.addDonor(data);
    const r = $("#submitBtn").getBoundingClientRect(); UI.burst(r.left + r.width / 2, r.top + r.height / 2);
    UI.toast(mine ? "Donor profile updated." : "You are now a registered donor. Thank you!");
    setTimeout(() => UI.go(me ? "profile.html" : "need.html"), 1300);
  };
  UI.reveal();
};

/* ================= NEED BLOOD ================= */
P.need = () => {
  const f = $("#needForm");
  UI.pills($("#gPills"), "group", UI.params.get("group") || "");
  f.city.innerHTML = UI.options(CITIES, UI.params.get("city") || "Coimbatore");
  const units = f.units; $("#minus").onclick = () => { units.value = Math.max(1, +units.value - 1); }; $("#plus").onclick = () => { units.value = Math.min(10, +units.value + 1); };
  const me = Store.user(); if (me) { f.contact.value = me.phone || ""; }
  const live = () => {
    const g = f.group.value, c = f.city.value, n = g ? Match.find({group: g, city: c}).length : 0;
    $("#rc").textContent = n; $("#rcTxt").textContent = g ? `matching donors in ${c}` : "pick a blood group";
    $("#giveTags").innerHTML = g ? Match.givers(g).map(x => `<span class="tag ${x === g ? "ice" : ""}">${x}</span>`).join("") : '<span class="tag">–</span>';
    $("#giveLbl").textContent = g ? `Groups that can give to ${g}` : "Compatible donor groups";
  };
  f.addEventListener("change", live); f.addEventListener("input", live); live();
  f.onsubmit = e => {
    e.preventDefault(); let bad = false;
    const chk = (name, cond, msg) => { setErr(f, name, cond ? "" : msg); if (!cond) bad = true; };
    chk("group", !!f.group.value, "Choose the blood group needed.");
    chk("hospital", f.hospital.value.trim().length >= 2, "Enter the hospital name.");
    chk("contact", phoneOk(f.contact.value), "Enter a 10-digit contact number.");
    if (bad) { UI.toast("Fix the highlighted fields.", "err"); return; }
    const req = Store.addRequest({group: f.group.value, city: f.city.value, units: +f.units.value || 1, hospital: f.hospital.value.trim(), patient: f.patient.value.trim(), contact: cleanPhone(f.contact.value), urgency: f.urgency.value});
    UI.toast("Request created. Finding donors…"); UI.go("match.html?req=" + req.id);
  };
  UI.reveal();
};

/* ================= MATCH RESULTS ================= */
P.match = () => {
  let req = UI.params.get("req") ? Store.request(UI.params.get("req")) : null;
  const group = req ? req.group : UI.params.get("group"), city = req ? req.city : UI.params.get("city");
  const box = $("#results");
  if (!group || !city) { $("#mHead").hidden = true; box.innerHTML = `<div class="empty">${ic("search", 44)}<h2>Start a search</h2><p>Choose a blood group and city to see matching donors.</p><a class="btn btn-primary" href="need.html">Request blood</a></div>`; return; }
  const st = {compat: false, sort: "best"};
  $("#mTitle").innerHTML = `<span id="cnt">0</span> matching donors found`;
  $("#mSub").textContent = `${group} in ${city}` + (req ? ` · ${req.units} unit${req.units > 1 ? "s" : ""} · ${req.hospital}` : "");
  if (req) $("#urgTag").innerHTML = UI.urgency(req.urgency);
  const ensure = () => req || (req = Store.addRequest({group, city, units: 1, hospital: "", patient: "", contact: "", urgency: "normal"}));
  const sentSet = () => new Set(((req && Store.request(req.id)) || {sent: []}).sent.map(s => s.donorId));
  function render() {
    let res = Match.find({group, city, compat: st.compat});
    if (st.sort === "near") res.sort((a, b) => a.donor.km - b.donor.km);
    UI.countUp($("#cnt"), res.length, 700);
    $("#mTitle").firstChild.nextSibling && ($("#mTitle").lastChild.textContent = res.length === 1 ? " matching donor found" : " matching donors found");
    const sent = sentSet();
    $("#sendAll").hidden = !res.length; $("#sendAll").textContent = `Send to all (${res.length})`;
    if (!res.length) {
      box.innerHTML = `<div class="empty">${ic("search", 44)}<h2>No donors available right now</h2><p>${st.compat ? "No available, eligible donor for " + group + " in " + esc(city) + "." : "Try including compatible blood groups."}</p><div class="dc-act" style="justify-content:center"><button class="btn btn-primary" id="askAI">Ask the AI assistant</button><a class="btn btn-ghost" href="donate.html">Register as a donor</a></div></div>`;
      $("#askAI").onclick = () => window.BloodAI && BloodAI.open(); return;
    }
    box.innerHTML = `<div class="cards">${res.map((r, i) => UI.donorCard(r, {i, actions: `<button class="btn btn-primary btn-sm" data-send="${r.donor.id}" ${sent.has(r.donor.id) ? "disabled" : ""}>${sent.has(r.donor.id) ? "Request sent" : ic("send", 15) + "Send request"}</button><span class="tag">${ic("lock", 13)}Contact shared after accept</span>`})).join("")}</div>`;
    UI.animateRings(box);
  }
  box.onclick = e => {
    const b = e.target.closest("[data-send]"); if (!b) return;
    ensure(); Store.sendTo(req.id, [b.dataset.send]); b.disabled = true; b.textContent = "Request sent";
    const rect = b.getBoundingClientRect(); UI.burst(rect.left + rect.width / 2, rect.top); showBar();
    UI.toast("Request sent. Waiting for the donor to reply.");
  };
  $("#sendAll").onclick = () => {
    const res = Match.find({group, city, compat: st.compat}); ensure(); Store.sendTo(req.id, res.map(r => r.donor.id)); render(); showBar();
    UI.toast(`Request sent to ${res.length} donors.`);
  };
  function showBar() { const n = sentSet().size; $("#sentBar").hidden = false; $("#sentTxt").innerHTML = `<b>${n}</b> donor${n > 1 ? "s" : ""} contacted.`; $("#sentLink").href = "status.html"; }
  $("#optCompat").onchange = e => { st.compat = e.target.checked; render(); };
  $("#optSort").onchange = e => { st.sort = e.target.value; render(); };
  render(); if (sentSet().size) showBar(); UI.reveal();
};

/* ================= STATUS ================= */
P.status = () => {
  const list = $("#list");
  const lvl = r => r.status === "Completed" ? 2 : r.status === "Donor Found" ? 1 : 0;
  const step = (r, i, label) => { const l = lvl(r); const cls = i < l || (i === 2 && l === 2) ? "done" : i === l ? "now" : ""; return `<div class="st ${cls}"><span class="dot">${ic("check", 16)}</span>${label}</div>`; };
  function row(r, s) {
    const d = Store.donor(s.donorId); if (!d) return "";
    const state = s.state === "accepted" ? '<span class="tag ok">Accepted</span>' : s.state === "declined" ? '<span class="tag bad">Declined</span>' : '<span class="tag warn">Waiting for reply</span>';
    let right = "";
    if (s.state === "sent") right = `<button class="btn btn-ghost btn-sm" data-act="reply" data-r="${r.id}" data-d="${d.id}">Simulate reply</button>`;
    if (s.state === "accepted") right = `<a class="btn btn-primary btn-sm" href="tel:+91${d.phone}">${ic("phone", 15)}Call +91 ${esc(d.phone)}</a><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/91${d.phone}">WhatsApp</a>`;
    return `<div class="drow ${s.state === "accepted" ? "acc" : ""}">${UI.avatar(d.name)}<div class="dc-id"><h3>${esc(d.name)}</h3><p>${esc(d.group)} · ${esc(d.area)}</p></div>${state}<div class="dc-act">${right}</div></div>`;
  }
  function card(r, i) {
    const open = r.sent.some(s => s.state === "sent");
    return `<article class="rq card" data-id="${r.id}" style="animation-delay:${i * .08}s">
      <header class="rq-h"><span class="gbadge lg">${esc(r.group)}</span><div><h3>${esc(reqTitle(r))}</h3><p>${esc(r.hospital || "Hospital not set")} · ${UI.ago(r.created)}</p></div>${UI.urgency(r.urgency)}<span class="tag ${r.status === "Completed" ? "ok" : r.status === "Donor Found" ? "ice" : "warn"}">${r.status}</span></header>
      <div class="steps" data-prog="${lvl(r) * 50}">${step(r, 0, "Pending")}${step(r, 1, "Donor found")}${step(r, 2, "Completed")}</div>
      <div>${r.sent.length ? r.sent.map(s => row(r, s)).join("") : `<p>No donors contacted yet.</p>`}</div>
      <footer class="dc-act">
        <a class="btn btn-ghost btn-sm" href="match.html?req=${r.id}">${ic("search", 15)}Find more donors</a>
        ${open ? `<button class="btn btn-ghost btn-sm" data-act="all" data-r="${r.id}">Simulate all replies</button>` : ""}
        ${r.status === "Donor Found" ? `<button class="btn btn-primary btn-sm" data-act="done" data-r="${r.id}">${ic("check", 15)}Mark completed</button>` : ""}
        <button class="btn btn-danger btn-sm" data-act="del" data-r="${r.id}">${ic("trash", 15)}Delete</button></footer></article>`;
  }
  function render() {
    const rs = Store.requests();
    $("#rqCount").textContent = rs.length ? `${rs.length} request${rs.length > 1 ? "s" : ""}` : "";
    list.innerHTML = rs.length ? rs.map(card).join("") : `<div class="empty">${ic("list", 44)}<h2>No requests yet</h2><p>Post a blood request and track every donor reply here.</p><a class="btn btn-primary" href="need.html">Request blood</a></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $$(".steps", list).forEach(s => s.style.setProperty("--prog", s.dataset.prog + "%"))));
  }
  list.onclick = e => {
    const b = e.target.closest("[data-act]"); if (!b) return; const id = b.dataset.r, a = b.dataset.act;
    if (a === "reply") { const ok = Math.random() < .78; Store.reply(id, b.dataset.d, ok ? "accepted" : "declined"); if (ok) { const r = b.getBoundingClientRect(); UI.burst(r.left + r.width / 2, r.top); } UI.toast(ok ? "A donor accepted. Contact details unlocked." : "A donor declined. Try another donor.", ok ? "ok" : "err"); }
    if (a === "all") { const r = Store.request(id); r.sent.filter(s => s.state === "sent").forEach(s => Store.reply(id, s.donorId, Math.random() < .7 ? "accepted" : "declined")); UI.toast("Replies received."); }
    if (a === "done") { Store.complete(id); UI.toast("Request marked as completed."); }
    if (a === "del") { if (!confirm("Delete this request?")) return; Store.removeRequest(id); }
    render();
  };
  render(); UI.reveal();
};

/* ================= LOGIN / SIGN UP ================= */
P.login = () => {
  if (Store.user()) { location.replace("profile.html"); return; }
  const next = /^[a-z]+\.html$/i.test(UI.params.get("next") || "") ? UI.params.get("next") : "profile.html";
  const tabs = $$(".tabs button"), lf = $("#loginForm"), sf = $("#signupForm");
  const show = t => { tabs.forEach(b => b.classList.toggle("on", b.dataset.t === t)); lf.hidden = t !== "login"; sf.hidden = t !== "signup"; $("#authTitle").textContent = t === "login" ? "Welcome back" : "Join the network"; $("#authSub").textContent = t === "login" ? "Log in to manage your requests and donor profile." : "Create an account in under a minute."; };
  tabs.forEach(b => b.onclick = () => show(b.dataset.t)); show(UI.params.get("tab") === "signup" ? "signup" : "login");
  $$(".pw button").forEach(b => b.onclick = () => { const i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; b.textContent = i.type === "password" ? "Show" : "Hide"; });
  const fail = (f, m) => { $(".err[data-for=form]", f).textContent = m; };
  const done = u => { UI.toast("Welcome, " + u.name.split(" ")[0] + "!"); setTimeout(() => UI.go(next), 700); };
  lf.onsubmit = e => { e.preventDefault(); fail(lf, ""); try { done(Store.login(lf.email.value, lf.password.value)); } catch (er) { fail(lf, er.message); } };
  sf.onsubmit = e => {
    e.preventDefault(); fail(sf, "");
    if (sf.name.value.trim().length < 2) return fail(sf, "Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(sf.email.value)) return fail(sf, "Enter a valid email address.");
    if (!phoneOk(sf.phone.value)) return fail(sf, "Enter a 10-digit mobile number.");
    if (sf.password.value.length < 6) return fail(sf, "Password needs at least 6 characters.");
    try { done(Store.signup({name: sf.name.value, email: sf.email.value, phone: cleanPhone(sf.phone.value), password: sf.password.value})); } catch (er) { fail(sf, er.message); }
  };
  $("#demoBtn").onclick = () => { try { done(Store.login(DEMO_USER.email, DEMO_USER.password)); } catch (er) { fail(lf, er.message); } };
  UI.reveal();
};

/* ================= PROFILE ================= */
P.profile = () => {
  const me = Store.user(); if (!me) { UI.go("login.html?next=profile.html"); return; }
  const donor = Store.donorOf(me.id), reqs = Store.requests().filter(r => r.userId === me.id);
  const contacted = reqs.reduce((n, r) => n + r.sent.length, 0), doneN = reqs.filter(r => r.status === "Completed").length;
  $("#idc").innerHTML = `${UI.avatar(me.name, "lg")}<h2>${esc(me.name)}</h2><p>${esc(me.email)}</p>
    <div class="kv"><div><span>Phone</span><b>+91 ${esc(me.phone || "–")}</b></div><div><span>Member since</span><b>${UI.date(me.created)}</b></div><div><span>Role</span><b>${donor ? "Donor" : "Requester"}</b></div></div>
    <div class="dc-act" style="margin-top:20px;justify-content:center"><button class="btn btn-ghost btn-sm" id="editBtn">Edit profile</button><button class="btn btn-danger btn-sm" id="outBtn">${ic("out", 15)}Log out</button></div>`;
  $("#outBtn").onclick = () => { Store.logout(); UI.go("index.html"); };
  $("#editBtn").onclick = () => { const ed = $("#editBox"); ed.hidden = !ed.hidden; };
  const ef = $("#editForm"); ef.name.value = me.name; ef.phone.value = me.phone || "";
  ef.onsubmit = e => { e.preventDefault(); if (ef.name.value.trim().length < 2) return UI.toast("Enter your full name.", "err"); if (!phoneOk(ef.phone.value)) return UI.toast("Enter a 10-digit mobile number.", "err"); Store.updateUser({name: ef.name.value.trim(), phone: cleanPhone(ef.phone.value)}); UI.toast("Profile saved."); setTimeout(() => location.reload(), 600); };
  $("#kpis").innerHTML = `<div class="kpi"><b>${reqs.length}</b><span>Requests made</span></div><div class="kpi"><b>${contacted}</b><span>Donors contacted</span></div><div class="kpi"><b>${doneN}</b><span>Completed</span></div>`;
  function drawDonor() {
    const d = Store.donorOf(me.id);
    $("#donorBox").innerHTML = d ? `${UI.donorCard(d)}<div class="dc-act" style="margin-top:16px"><button class="btn btn-ghost btn-sm" id="togAv">${d.available ? "Mark as unavailable" : "Mark as available"}</button><a class="btn btn-ghost btn-sm" href="donate.html">Edit details</a><button class="btn btn-danger btn-sm" id="rmD">${ic("trash", 15)}Remove</button></div>`
      : `<div class="empty" style="padding:34px 16px">${ic("heart", 40)}<h3>You are not a donor yet</h3><p>Register your blood group and city so people nearby can reach you.</p><a class="btn btn-primary" href="donate.html">Become a donor</a></div>`;
    if (d) { $("#togAv").onclick = () => { Store.updateDonor(d.id, {available: !d.available}); UI.toast(d.available ? "You are now unavailable." : "You are now available."); drawDonor(); }; $("#rmD").onclick = () => { if (confirm("Remove your donor profile?")) { Store.removeDonor(d.id); drawDonor(); } }; }
  }
  drawDonor();
  $("#recent").innerHTML = reqs.length ? reqs.slice(0, 3).map(r => `<a class="drow" href="status.html"><span class="gbadge">${esc(r.group)}</span><div class="dc-id"><h3>${esc(reqTitle(r))}</h3><p>${UI.ago(r.created)}</p></div><span class="tag ${r.status === "Completed" ? "ok" : r.status === "Donor Found" ? "ice" : "warn"}">${r.status}</span></a>`).join("") : `<p>No requests yet. <a href="need.html" style="color:var(--ice);font-weight:700">Request blood</a></p>`;
  UI.reveal();
};

(P[document.body.dataset.page] || (() => {}))();
