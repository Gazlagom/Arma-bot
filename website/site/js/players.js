// The leaderboard: /players for this week, ?board=lifetime for all time, ?q= to search, ?page= to turn pages.
const PER_PAGE = 25;
const asked = new URLSearchParams(location.search);
const kind = asked.get("board") === "lifetime" ? "lifetime" : "weekly";
const search = (asked.get("q") || "").trim().slice(0, 40);

function link(changes) {
  const query = new URLSearchParams();
  const wanted = { board: kind, q: search, page: 1, ...changes };
  if (wanted.board === "lifetime") query.set("board", "lifetime");
  if (wanted.q) query.set("q", wanted.q);
  if (wanted.page > 1) query.set("page", wanted.page);
  return "/players" + (query.size ? "?" + query : "");
}

page("players", async () => {
  document.getElementById("tab-weekly").href = link({ board: "weekly" });
  document.getElementById("tab-lifetime").href = link({ board: "lifetime" });
  document.getElementById(`tab-${kind}`).setAttribute("aria-current", "page");
  document.getElementById("board-kind").value = kind;
  const box = document.getElementById("q");
  if (document.activeElement !== box) box.value = search;
  document.getElementById("page-title").textContent = kind === "lifetime" ? "All-time leaders" : "This week's leaders";

  const board = await api(`/leaderboard?board=${kind}`);
  const out = document.getElementById("board");
  if (!board.rows.length) {
    out.innerHTML = `<p class="empty">${kind === "weekly" ? "No kills recorded this week yet. The board resets every Monday." : "No games have been recorded yet."}</p>`;
    return;
  }
  const rows = board.rows.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
  if (!rows.length) {
    out.innerHTML = `<p class="empty">Nobody called "${esc(search)}" is on this board. <a class="inline" href="${esc(link({ q: "" }))}">Clear the search</a></p>`;
    return;
  }
  const pages = Math.ceil(rows.length / PER_PAGE);
  const at = Math.min(Math.max(1, parseInt(asked.get("page"), 10) || 1), pages);
  const shown = rows.slice((at - 1) * PER_PAGE, at * PER_PAGE);
  out.innerHTML = `<p class="board-meta">${plural(board.players, "player")}${kind === "weekly" ? ` · since Monday ${esc(board.since)}` : ""}${search ? ` · ${plural(rows.length, "match", "matches")}` : ""} · page ${at} of ${pages}</p>
    <table class="lb">
      <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col" title="Kills">K</th><th scope="col" title="Deaths">D</th><th scope="col" title="Kills per death">K/D</th></tr></thead>
      <tbody>${shown.map(r => `<tr${r.place <= 3 ? ' class="top"' : ""}><td>${r.place}</td><td class="who">${esc(r.name)}</td><td>${r.kills}</td><td>${r.deaths}</td><td>${r.kd.toFixed(2)}</td></tr>`).join("")}</tbody>
    </table>
    ${pages > 1 ? `<nav class="pager" aria-label="Pages">
      ${at > 1 ? `<a class="button small outline" href="${esc(link({ page: at - 1 }))}" rel="prev">Previous</a>` : "<span></span>"}
      ${at < pages ? `<a class="button small outline" href="${esc(link({ page: at + 1 }))}" rel="next">Next</a>` : ""}
    </nav>` : ""}`;
}, 60);
