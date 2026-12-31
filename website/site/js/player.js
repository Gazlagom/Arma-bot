// Player lookup. /player?q=name searches; /player?id=<identity> shows one player.
const query = new URLSearchParams(location.search);
const wanted = query.get("id");
const search = (query.get("q") || "").trim();

function profile(p) {
  const table = (head, rows) => `<table class="lb"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
  return `<h2>${esc(p.name || p.id)}</h2>
    ${p.names.length > 1 ? `<p class="note">Also played as ${p.names.filter(n => n !== p.name).map(esc).join(", ")}</p>` : ""}
    <ul class="metrics">
      <li><b>${p.kills}</b><small>Kills</small></li>
      <li><b>${p.deaths}</b><small>Deaths</small></li>
      <li><b>${p.kd}</b><small>K/D</small></li>
      <li><b>${hours(p.playtime)}</b><small>Played</small></li>
    </ul>
    ${p.teamkills ? `<p class="note">${plural(p.teamkills, "teamkill")}.</p>` : ""}
    ${p.sides.length ? `<h3 class="small-head">By side</h3>${table(["Side", "K", "D", "TK"], p.sides.map(s => `<tr><td>${esc(s.side)}</td><td>${s.kills}</td><td>${s.deaths}</td><td>${s.teamkills}</td></tr>`))}` : ""}
    ${p.matches.length ? `<h3 class="small-head">Recent games</h3>${table(["Game", "When", "K", "D"], p.matches.map(m => `<tr><td>${esc(m.name || "Game")}</td><td>${ago(m.started)}</td><td>${m.kills}</td><td>${m.deaths}</td></tr>`))}` : ""}
    <p class="note">Player ID <code>${esc(p.id)}</code></p>`;
}

page("players", async () => {
  document.getElementById("q").value = search;
  if (wanted) {
    try {
      const p = await api(`/players/${encodeURIComponent(wanted)}`);
      document.title = `${p.name || p.id} · ${SITE.name} Gaming`;
      document.getElementById("page-title").textContent = p.name || "Player";
      document.getElementById("profile").innerHTML = profile(p);
    } catch {
      document.getElementById("profile").innerHTML = '<p class="empty">No player with that ID.</p>';
    }
    return;
  }
  if (search.length < 2) return;
  const found = (await api(`/players?q=${encodeURIComponent(search)}`)).players;
  document.getElementById("results").innerHTML = found.length
    ? `<ul class="links-list">${found.map(p => `<li><a href="/player?id=${encodeURIComponent(p.identity)}">${esc(p.name)}</a></li>`).join("")}</ul>`
    : `<p class="empty">Nobody called "${esc(search)}" found.</p>`;
});
