/* Shared UI: navbar, footer, background, toasts, helpers */
document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const ICONS = {
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  check:'<polyline points="20 6 9 17 4 12"/>',
  phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  send:'<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  arrow:'<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  zap:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  menu:'<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
  spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
  list:'<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>'
};
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;
const logoSvg = id => `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2e4d"/><stop offset="1" stop-color="#ff7a45"/></linearGradient></defs><path d="M16 3c4.5 6 9 10.2 9 15.5A9 9 0 0 1 7 18.5C7 13.2 11.5 9 16 3z" fill="url(#${id})"/><path d="M12 19a4 4 0 0 0 4 4" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;

const UI = {
  params: new URLSearchParams(location.search),
  initials: n => String(n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase(),
  hue(n) { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 70; return 335 + h; },
  avatar(n, cls = "") { return `<span class="av ${cls}" style="--h:${UI.hue(n)}">${esc(UI.initials(n))}</span>`; },
  date: t => new Date(t).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"}),
  ago(t) { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return "just now"; if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 24) return h + " h ago"; return Math.round(h / 24) + " d ago"; },
  urgency: u => u === "critical" ? '<span class="tag bad">' + ic("zap", 13) + 'Critical</span>' : u === "urgent" ? '<span class="tag warn">' + ic("zap", 13) + 'Urgent</span>' : '<span class="tag">Normal</span>',

  toast(msg, type = "ok") {
    let box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; box.setAttribute("aria-live", "polite"); document.body.append(box); }
    const t = document.createElement("div"); t.className = "toast " + (type === "err" ? "err" : ""); t.textContent = msg; box.append(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 320); }, 3400);
  },
  burst(x, y) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement("i"); d.className = "drip"; d.style.left = x + "px"; d.style.top = y + "px"; document.body.append(d);
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 110;
      d.animate([{transform: "translate(0,0) scale(1)", opacity: 1}, {transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 80}px) scale(.2)`, opacity: 0}], {duration: 800 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)"}).onfinish = () => d.remove();
    }
  },
  pills(box, name, selected) {
    box.innerHTML = BLOOD_GROUPS.map(g => `<label class="pill"><input type="radio" name="${name}" value="${g}" ${g === selected ? "checked" : ""}><span>${g}</span></label>`).join("");
  },
  options: (list, sel, ph) => (ph ? `<option value="">${ph}</option>` : "") + list.map(c => `<option ${c === sel ? "selected" : ""}>${esc(c)}</option>`).join(""),

  /* donor card. item = {donor, pct, why, exact} or a plain donor */
  donorCard(item, o = {}) {
    const d = item.donor || item, pct = item.pct;
    const eligibleTag = Match.eligible(d) ? '<span class="tag ice">Eligible</span>' : '<span class="tag warn">Donated recently</span>';
    return `<article class="dcard" data-id="${d.id}" style="--i:${(o.i || 0) * 0.06}s">
      <div class="dc-top">${UI.avatar(d.name, "md")}
        <div class="dc-id"><h3>${esc(d.name || "Your name")}</h3><p>${esc([d.area, d.city].filter(Boolean).join(", ") || "Your location")}</p></div>
        ${pct ? `<div class="ring" data-v="${pct}" title="Match score"><b>${pct}%</b></div>` : `<span class="gbadge">${esc(d.group || "–")}</span>`}
      </div>
      <div class="tags">${pct ? `<span class="tag">${esc(d.group)}</span>${item.exact ? "" : '<span class="tag ice">Compatible</span>'}` : ""}
        <span class="tag">${ic("pin", 13)}${Number(d.km || 0).toFixed(1)} km</span>
        <span class="tag ${d.available ? "ok" : "bad"}">${d.available ? "Available" : "Unavailable"}</span>${eligibleTag}</div>
      ${o.actions ? `<div class="dc-act">${o.actions}</div>` : ""}</article>`;
  },
  animateRings(root = document) { requestAnimationFrame(() => requestAnimationFrame(() => $$(".ring[data-v]", root).forEach(r => r.style.setProperty("--v", r.dataset.v)))); },
  countUp(el, to, ms = 1200) {
    const t0 = performance.now(), from = 0;
    const tick = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  },
  reveal(root = document) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12});
    $$("[data-reveal]:not(.in)", root).forEach(el => io.observe(el));
    const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { UI.countUp(e.target, +e.target.dataset.count); cio.unobserve(e.target); } }), {threshold: .5});
    $$("[data-count]", root).forEach(el => cio.observe(el));
  },
  go(url) { document.body.classList.add("leaving"); setTimeout(() => location.href = url, 180); }
};

/* ---------- chrome: background, navbar, footer ---------- */
(function chrome() {
  const page = document.body.dataset.page;
  const bg = document.createElement("div"); bg.className = "bg"; bg.innerHTML = '<div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>'; document.body.prepend(bg);
  if (matchMedia("(pointer:fine)").matches) {
    const g = document.createElement("div"); g.className = "cursor-glow"; document.body.append(g);
    addEventListener("pointermove", e => { g.style.opacity = 1; g.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, {passive: true});
  }
  const nav = document.createElement("header"); nav.className = "nav";
  const link = (href, p, label) => `<a href="${href}" class="${page === p ? "on" : ""}">${label}</a>`;
  nav.innerHTML = `<div class="nav-in">
    <a class="logo" href="index.html" aria-label="BloodConnect home">${logoSvg("lg1")}<span>BloodConnect</span></a>
    <nav class="links" id="links" aria-label="Main">
      ${link("index.html", "home", "Home")}${link("need.html", "need", "Need blood")}${link("donate.html", "donate", "Donate")}${link("status.html", "status", "My requests")}
    </nav><div class="nav-right" id="navRight"></div>
    <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false">${ic("menu")}</button></div>`;
  document.body.prepend(nav);

  function drawUser() {
    const me = Store.user(), box = $("#navRight");
    if (!me) { box.innerHTML = `<a class="btn btn-ghost btn-sm" href="login.html">Log in</a><a class="btn btn-primary btn-sm" href="login.html?tab=signup">Sign up</a>`; return; }
    box.innerHTML = `<div class="user" id="user"><button class="user-btn" aria-haspopup="true" aria-expanded="false">${UI.avatar(me.name)}<span class="nm">${esc(me.name.split(" ")[0])}</span></button>
      <div class="menu" role="menu"><div class="who"><b>${esc(me.name)}</b>${esc(me.email)}</div><hr>
      <a href="profile.html" role="menuitem">${ic("user", 18)}View profile</a><a href="status.html" role="menuitem">${ic("list", 18)}My requests</a><a href="donate.html" role="menuitem">${ic("heart", 18)}Donor profile</a><hr>
      <button id="logout" role="menuitem">${ic("out", 18)}Log out</button></div></div>`;
    const u = $("#user"), b = $(".user-btn", u);
    b.onclick = e => { e.stopPropagation(); u.classList.toggle("open"); b.setAttribute("aria-expanded", u.classList.contains("open")); };
    $("#logout").onclick = () => { Store.logout(); UI.toast("You have been logged out."); setTimeout(() => location.href = "index.html", 600); };
  }
  drawUser();
  addEventListener("click", () => $("#user") && $("#user").classList.remove("open"));
  const burger = $("#burger"), links = $("#links");
  burger.onclick = e => { e.stopPropagation(); const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  addEventListener("click", e => { if (!links.contains(e.target)) links.classList.remove("open"); });
  addEventListener("keydown", e => { if (e.key === "Escape") { links.classList.remove("open"); $("#user") && $("#user").classList.remove("open"); } });
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 20); onScroll(); addEventListener("scroll", onScroll, {passive: true});

  const foot = document.createElement("footer"); foot.className = "foot";
  foot.innerHTML = `<div class="wrap"><a class="logo" href="index.html">${logoSvg("lg2")}<span>BloodConnect</span></a>
    <p>Prototype for learning. Data stays in your browser. In an emergency, contact the hospital or your local blood bank directly.</p></div>`;
  document.body.append(foot);

  /* smooth page transitions */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === "_blank") return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault(); UI.go(a.href);
  });
  addEventListener("pageshow", () => document.body.classList.remove("leaving"));

  /* glow follows the cursor on feature tiles */
  document.addEventListener("pointermove", e => { const t = e.target.closest && e.target.closest(".bx"); if (t) { const r = t.getBoundingClientRect(); t.style.setProperty("--mx", e.clientX - r.left + "px"); t.style.setProperty("--my", e.clientY - r.top + "px"); } }, {passive: true});
})();
