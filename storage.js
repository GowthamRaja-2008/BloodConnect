/* localStorage "database". A real version would use a server + database. */
const Store = (() => {
  const K = {d:"bc_donors", r:"bc_requests", u:"bc_user", us:"bc_users"};
  const rd = (k, f) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } };
  const wr = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const id = p => p + "_" + Math.random().toString(36).slice(2, 9);
  const recalc = r => { if (r.status !== "Completed") r.status = r.sent.some(s => s.state === "accepted") ? "Donor Found" : "Pending"; return r; };

  const api = {
    id,
    init() {
      if (!localStorage.getItem(K.d)) wr(K.d, SEED_DONORS);
      if (!localStorage.getItem(K.us)) wr(K.us, [DEMO_USER]);
    },
    reset() { [K.d, K.r, K.u, K.us].forEach(k => localStorage.removeItem(k)); api.init(); },

    /* donors */
    donors: () => rd(K.d, []),
    donor: i => api.donors().find(x => x.id === i),
    donorOf: uid => uid ? api.donors().find(x => x.userId === uid) : null,
    addDonor(d) { const l = api.donors(); const n = {id: id("d"), created: Date.now(), ...d}; l.unshift(n); wr(K.d, l); return n; },
    updateDonor(i, p) { const l = api.donors().map(x => x.id === i ? {...x, ...p} : x); wr(K.d, l); return l.find(x => x.id === i); },
    removeDonor(i) { wr(K.d, api.donors().filter(x => x.id !== i)); },

    /* users + session */
    users: () => rd(K.us, []),
    user: () => rd(K.u, null),
    signup({name, email, phone, password}) {
      email = String(email).trim().toLowerCase();
      if (api.users().some(u => u.email === email)) throw new Error("An account with this email already exists.");
      const u = {id: id("u"), name: name.trim(), email, phone: phone.trim(), password, created: Date.now()};
      wr(K.us, [...api.users(), u]); api.session(u); return u;
    },
    login(email, password) {
      email = String(email).trim().toLowerCase();
      const u = api.users().find(x => x.email === email);
      if (!u) throw new Error("No account found for this email.");
      if (u.password !== password) throw new Error("Wrong password. Try again.");
      api.session(u); return u;
    },
    session(u) { const {password, ...safe} = u; wr(K.u, safe); },
    logout() { localStorage.removeItem(K.u); },
    updateUser(p) {
      const me = api.user(); if (!me) return;
      wr(K.us, api.users().map(u => u.id === me.id ? {...u, ...p} : u));
      wr(K.u, {...me, ...p});
    },

    /* requests */
    requests: () => rd(K.r, []),
    request: i => api.requests().find(x => x.id === i),
    addRequest(r) {
      const n = {id: id("r"), created: Date.now(), status: "Pending", sent: [], userId: (api.user() || {}).id || null, ...r};
      wr(K.r, [n, ...api.requests()]); return n;
    },
    mutate(i, fn) { const l = api.requests().map(r => { if (r.id === i) { fn(r); recalc(r); } return r; }); wr(K.r, l); return l.find(r => r.id === i); },
    sendTo(i, donorIds) { return api.mutate(i, r => donorIds.forEach(d => { if (!r.sent.some(s => s.donorId === d)) r.sent.push({donorId: d, state: "sent", at: Date.now()}); })); },
    reply(i, donorId, state) { return api.mutate(i, r => { const s = r.sent.find(x => x.donorId === donorId); if (s) { s.state = state; s.at = Date.now(); } }); },
    complete(i) { return api.mutate(i, r => { r.status = "Completed"; }); },
    removeRequest(i) { wr(K.r, api.requests().filter(r => r.id !== i)); }
  };
  api.init();
  return api;
})();
