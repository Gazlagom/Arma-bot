// The kill feed. /kills shows every server; /kills?server=<id> shows one.
const only = new URLSearchParams(location.search).get("server") || "";
let names = null;

function who(id, name) {
  return id ? `<a href="/player?id=${encodeURIComponent(id)}">${esc(name || id)}</a>` : `<span>${esc(name || "AI")}</span>`;
}

function line(k) {
  const server = names[k.server] || k.server;
  const how = k.kind === "suicide" ? `${who(k.victim, k.victim_name)} died`
    : `${who(k.killer, k.killer_name || "AI")} ${k.kind === "teamkill" ? "teamkilled" : "killed"} ${who(k.victim, k.victim_name)}`;
  const extra = [k.distance ? `${k.distance} m` : "", esc(server), ago(k.at)].filter(Boolean).join(" · ");
  return `<li class="${esc(k.kind)}">${how} <small>${extra}</small></li>`;
}

page("players", async () => {
  if (!names) {
    const servers = (await api("/servers")).servers;
    names = Object.fromEntries(servers.map(s => [s.id, s.name]));
    document.getElementById("server-tabs").innerHTML = `<a href="/kills"${only ? "" : ' aria-current="page"'}>All</a>`
      + servers.map(s => `<a href="/kills?server=${encodeURIComponent(s.id)}"${only === s.id ? ' aria-current="page"' : ""}>${esc(s.name)}</a>`).join("");
  }
  const kills = (await api(`/kills?limit=50${only ? `&server=${encodeURIComponent(only)}` : ""}`)).kills;
  document.getElementById("feed").innerHTML = kills.length ? kills.map(line).join("") : '<li class="empty">No kills recorded yet.</li>';
}, 15);
