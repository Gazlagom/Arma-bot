// Play the silent intro only when the visitor allows motion; controls let them pause it.
const intro = document.getElementById("about-intro");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function updateIntro() {
  if (reducedMotion.matches) intro.pause();
  else intro.play().catch(() => {});
}
reducedMotion.addEventListener("change", updateIntro);
updateIntro();

// The home page: live servers, the network numbers, the about text and this week's top five.
page("home", async () => {
  document.getElementById("about-title").textContent = `About ${SITE.name}`;
  document.getElementById("about-text").innerHTML = (SITE.about || "").split("\n").filter(Boolean).slice(0, 2).map(p => `<p>${esc(p)}</p>`).join("");
  if (SITE.discord && !document.getElementById("hero-discord")) {
    document.getElementById("hero-actions").insertAdjacentHTML("beforeend",
      `<a class="button outline" id="hero-discord" href="${esc(SITE.discord)}" rel="noopener">${DISCORD_ICON} Join Discord</a>`);
  }

  let view;
  try {
    view = await api("/servers");
  } catch (error) {
    if (!document.querySelector("#server-grid .srv")) {
      document.getElementById("live-text").textContent = "Server status unavailable";
      document.getElementById("server-grid").innerHTML = '<p class="empty">Could not load servers just now.</p>';
      document.getElementById("leaders").innerHTML = '<p class="empty">Leaderboard unavailable just now.</p>';
    }
    throw error;
  }
  const servers = view.servers;
  document.getElementById("live-dot").classList.toggle("on", view.online > 0);
  document.getElementById("live-text").textContent = !servers.length ? "No servers listed right now"
    : !view.online ? "No servers online right now"
    : `${view.playing} playing across ${plural(view.online, "online server")}`;
  document.getElementById("metrics").innerHTML = metrics(view);
  document.getElementById("server-grid").innerHTML = servers.length ? servers.map(serverCard).join("")
    : '<p class="empty">No servers are listed right now. Check the Discord for news.</p>';
  const live = document.getElementById("hero-live");
  live.hidden = !servers.length;
  live.innerHTML = `<p class="tag">Live now</p><ul>${servers.slice(0, 4).map(s => `
    <li class="${s.online ? "is-on" : "is-off"}"><a href="/servers/${encodeURIComponent(s.slug)}">
      <span class="hl-name"><span class="dot ${s.online ? "on" : ""}" aria-hidden="true"></span>${esc(s.name)}</span>
      <span class="hl-count"><b>${s.players}</b>${s.slots ? `<span> / ${s.slots}</span>` : ""}</span>
      ${s.slots ? `<span class="bar" aria-hidden="true"><i style="width: ${Math.min(100, Math.floor(s.players * 100 / s.slots))}%"></i></span>` : ""}</a></li>`).join("")}</ul>
    <a class="srv-link" href="/servers">All servers ${icon("arrow")}</a>`;

  let board;
  try {
    board = await api("/leaderboard?board=weekly&limit=5");
  } catch (error) {
    if (!document.querySelector("#leaders .leaders")) {
      document.getElementById("leaders").innerHTML = '<p class="empty">Leaderboard unavailable just now.</p>';
    }
    throw error;
  }
  document.getElementById("board-meta").textContent = board.rows.length
    ? `Since Monday ${board.since} · ${plural(board.players, "player")}. Linked players only, kills first.` : "";
  document.getElementById("leaders").innerHTML = board.rows.length
    ? `<ol class="leaders">${board.rows.map(r => `<li><span class="place">${r.place}</span><span class="who">${esc(r.name)}</span><span class="kd"><b>${r.kills}</b> kills <i>${r.deaths} deaths</i></span></li>`).join("")}</ol>`
    : '<p class="empty">No kills recorded this week yet. The board resets every Monday.</p>';
}, 30);
