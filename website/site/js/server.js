// One server. The address is /servers/<slug>; ?s=<slug> works too, for testing.
const slug = decodeURIComponent(location.pathname.split("/")[2] || new URLSearchParams(location.search).get("s") || "");

function chart(samples) {
  const points = samples.filter(r => r.players !== null);
  if (points.length < 2) return '<p class="empty">Not enough readings yet.</p>';
  const first = points[0].at, span = Math.max(1, points[points.length - 1].at - first);
  const top = Math.max(10, ...points.map(r => r.players));
  const line = points.map(r => `${((r.at - first) / span * 600).toFixed(1)},${(150 - r.players / top * 140).toFixed(1)}`).join(" ");
  return `<svg class="history" viewBox="0 0 600 150" role="img" aria-label="Players over the last 24 hours, up to ${top}">
    <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    <p class="note">Last 24 hours. Highest: ${Math.max(...points.map(r => r.players))} players.</p>`;
}

page("servers", async () => {
  const view = await api("/servers");
  const s = view.servers.find(x => x.slug === slug || x.id === slug);
  if (!s) {
    document.getElementById("server-name").textContent = "No such server";
    return;
  }
  document.title = `${s.name} · ${SITE.name} Gaming`;
  for (const id of ["crumb-name", "server-name", "step-name"]) document.getElementById(id).textContent = s.name;
  document.getElementById("server-game").textContent = s.game;
  document.getElementById("server-status").className = "head-status " + (s.online ? "is-on" : "is-off");
  document.getElementById("server-status").innerHTML = statusChip(s) + serverFacts(s);
  document.getElementById("server-pop").innerHTML = population(s) + '<p class="muted-line">Live: refreshes every 30 seconds.</p>';
  document.getElementById("join").innerHTML = (s.address ? `<p class="srv-ip">Join IP <code>${esc(s.address)}</code></p>` : "")
    + (s.join ? `<p class="join-note">${esc(s.join)}</p>` : "");
  const facts = [["Status", s.online ? "Online" : "Offline"], ["Game", s.game], ["Map", s.map], ["Mode", s.mode],
                 ["Setup", s.setup], ["Slots", s.slots], ["Game version", s.version]].filter(([, v]) => v);
  document.getElementById("facts").innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
  document.getElementById("others").innerHTML = view.servers.filter(x => x.id !== s.id).map(x =>
    `<li><a href="/servers/${encodeURIComponent(x.slug)}"><span>${esc(x.name)}</span><span class="side-count"><b>${x.players}</b> playing</span></a></li>`).join("")
    || "<li>No other servers listed.</li>";
  const rules = document.getElementById("rules-list");
  if (!rules.dataset.done) {
    const found = (await api("/rules")).rules;
    rules.innerHTML = found.length ? `<ol class="rules">${found.map(l => `<li>${esc(l)}</li>`).join("")}</ol>` : '<p class="empty">The rules are posted in the Discord.</p>';
    rules.dataset.done = "1";
  }
  document.getElementById("history-chart").innerHTML = chart((await api(`/servers/${encodeURIComponent(s.id)}/history?hours=24`)).samples);
}, 30);
