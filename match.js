/* Matching logic: blood group + city + availability + eligibility */
const Match = (() => {
  const days = d => d ? Math.floor((Date.now() - new Date(d).getTime()) / 864e5) : null;
  const eligible = d => { const n = days(d.lastDonation); return n === null || n >= 90; };
  const canGive = (donorGroup, reqGroup) => (COMPAT[donorGroup] || []).includes(reqGroup);
  const receivers = g => COMPAT[g] || [];
  const givers = g => BLOOD_GROUPS.filter(x => canGive(x, g));

  function find({group, city, compat = false, onlyAvailable = true}) {
    if (!group || !city) return [];
    const out = [];
    for (const d of Store.donors()) {
      if (d.city.toLowerCase() !== city.toLowerCase()) continue;
      if (onlyAvailable && !d.available) continue;
      if (!eligible(d)) continue;
      const exact = d.group === group;
      if (!exact && !(compat && canGive(d.group, group))) continue;
      const km = Number(d.km) || 5, since = days(d.lastDonation);
      let s = (exact ? 62 : 42) + Math.max(0, 24 - km * 2.4) + (d.available ? 6 : 0) + (since === null ? 4 : Math.min(4, since / 90));
      const why = [exact ? "Exact blood group" : d.group + " can give to " + group, km.toFixed(1) + " km away"];
      if (d.available) why.push("Available now");
      out.push({donor: d, exact, pct: Math.min(99, Math.round(s)), why});
    }
    return out.sort((a, b) => b.pct - a.pct);
  }

  /* how many matches in each city (used by the AI when a city has none) */
  function byCity(group) {
    return CITIES.map(c => ({city: c, n: find({group, city: c}).length})).filter(x => x.n).sort((a, b) => b.n - a.n);
  }
  return {find, byCity, eligible, canGive, givers, receivers, days};
})();
