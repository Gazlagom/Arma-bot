// The server network: every listed server, how to join, the rules.
function rulesList(rules) {
  return rules.length ? `<ol class="rules">${rules.map(line => `<li>${esc(line)}</li>`).join("")}</ol>`
    : '<p class="empty">The rules are posted in the Discord.</p>';
}

page("servers", async () => {
  const view = await api("/servers");
  document.getElementById("metrics").innerHTML = metrics(view);
  document.getElementById("server-grid").innerHTML = view.servers.length ? view.servers.map(serverCard).join("")
    : '<p class="empty">No servers are listed right now. Check the Discord for news.</p>';
  const notes = view.servers.filter(s => s.join);
  document.getElementById("join-notes").innerHTML = notes.length
    ? `<h3 class="small-head">Server notes</h3><ul class="notes">${notes.map(s => `<li><b>${esc(s.name)}</b> ${esc(s.join)}</li>`).join("")}</ul>` : "";
  const rules = document.getElementById("rules-list");
  if (!rules.dataset.done) {
    rules.innerHTML = rulesList((await api("/rules")).rules);
    rules.dataset.done = "1";
  }
}, 30);
