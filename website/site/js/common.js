// Shared by every page: talking to the API, the header and footer, and the menus.

// On the real site the API is on the same address. Opened from your own computer,
// pages read the live API instead, so you see real numbers while you work.
const LOCAL = ["localhost", "127.0.0.1", ""].includes(location.hostname);
const API_BASE = LOCAL ? "https://oybgaming.com" : "";

async function api(path) {
  const response = await fetch(API_BASE + "/api/v1" + path, { cache: "no-store" });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

// Names and text from the API are typed by players. Always put them through esc()
// (or textContent) before they go into the page.
function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function plural(n, word, many) {
  return `${n} ${n === 1 ? word : (many || word + "s")}`;
}

function ago(unix) {
  const s = Math.max(0, Math.floor(Date.now() / 1000 - unix));
  if (s < 60) return "just now";
  if (s < 3600) return plural(Math.floor(s / 60), "min") + " ago";
  if (s < 86400) return plural(Math.floor(s / 3600), "hour") + " ago";
  return plural(Math.floor(s / 86400), "day") + " ago";
}

function hours(seconds) {
  const h = Math.round(seconds / 3600);
  return h < 1 ? "under an hour" : plural(h, "hour");
}

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8 20h8M9.5 17h5"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6L12 3Z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
  squad: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.4 3.4 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.4-1.5 1.5-2.2 2.5-2.2s2.1.7 2.5 2.2M14 10h4M14 14h3"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="line">${ICONS[name] || ""}</svg>`;
}

const DISCORD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18a19.8 19.8 0 0 0 6 3l1.3-2a12.7 12.7 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4-2 1 1.3 2a19.7 19.7 0 0 0 6-3c.5-5.1-.8-9.6-3.6-13.6ZM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.4 8 10.4s2.2 1.1 2.2 2.5-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.5 2.2-2.5 2.2 1.1 2.2 2.5-1 2.4-2.2 2.4Z"/></svg>';

function wordmark(name) {
  return `<span class="wordmark small"><b>${esc(name)}</b><i>Gaming</i></span>`;
}

// The site's name, tagline and Discord invite. Every page waits for this once.
let SITE = { name: "OYB", tagline: "", about: "", discord: "https://discord.gg/oyb" };
const siteReady = api("/site").then(found => { SITE = found; }).catch(() => {});

function chrome(active) {
  const name = SITE.name, discord = SITE.discord;
  const play = [["Server network", "/servers"], ["How to join", "/servers#join"], ["Server rules", "/servers#rules"]];
  const links = list => list.map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join("");
  const current = key => active === key ? ' aria-current="page"' : "";
  const discordLink = label => discord ? `<a href="${esc(discord)}" rel="noopener">${label}</a>` : "";
  document.getElementById("site-bar").innerHTML = `
  <div class="wrap bar-in">
    <a class="logo" href="/" aria-label="${esc(name)} Gaming home"><img src="/img/oyb-header-crest.webp" alt="" width="960" height="600"></a>
    <nav class="site-nav" aria-label="Main">
      <a href="/"${current("home")}>Home</a>
      <details class="drop"><summary${current("servers")}>Servers ${icon("chevron")}</summary><div class="drop-list">${links(play)}</div></details>
      <details class="drop"><summary${current("players")}>Players ${icon("chevron")}</summary><div class="drop-list"><a href="/players">Leaderboard</a><a href="/player">Find a player</a><a href="/kills">Kill feed</a><a href="/ranks" hidden>Rank progression</a></div></details>
      <a href="/mortar">Battlefield</a>
      <details class="drop"><summary>Community ${icon("chevron")}</summary><div class="drop-list"><a href="/#about">About ${esc(name)}</a>${discordLink("Discord")}</div></details>
    </nav>
    ${discord ? `<a class="button primary small bar-discord" href="${esc(discord)}" rel="noopener">${DISCORD_ICON}<span>Join Discord</span></a>` : ""}
    <details class="menu">
      <summary aria-label="Menu"><span class="open">${icon("menu")}</span><span class="shut">${icon("close")}</span></summary>
      <nav class="menu-sheet" aria-label="Menu">
        <a class="menu-home" href="/">Home</a>
        <p class="menu-group">Play</p>${links(play)}
        <p class="menu-group">Track</p><a href="/players">Leaderboard</a><a href="/player">Find a player</a><a href="/kills">Kill feed</a><a href="/ranks" hidden>Rank progression</a>
        <p class="menu-group">Battlefield</p><a href="/mortar">Mortar calculator</a>
        <p class="menu-group">Community</p><a href="/#about">About ${esc(name)}</a>
        ${discord ? `<a class="button primary menu-cta" href="${esc(discord)}" rel="noopener">${DISCORD_ICON} Join Discord</a>` : ""}
      </nav>
    </details>
  </div>`;
  document.getElementById("site-foot").innerHTML = `
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="logo" href="/" aria-label="Back to top"><img src="/img/oyb-icon.png" alt="" width="40" height="40">${wordmark(name)}</a>
        <p>${esc(SITE.tagline || "Old heads and young guns, same squad.")}</p>
      </div>
      <nav aria-label="Play"><h2>Play</h2>${links(play)}</nav>
      <nav aria-label="Tools"><h2>Tools</h2><a href="/mortar">Mortar calculator</a><a href="/players">Leaderboard</a><a href="/kills">Kill feed</a><a href="/ranks" hidden>Rank progression</a></nav>
      <nav aria-label="Community"><h2>Community</h2><a href="/#about">About ${esc(name)}</a>${discordLink("Discord")}</nav>
      <nav aria-label="Support"><h2>Support</h2>${discordLink("Help in Discord")}<a href="/servers#rules">Rules</a><a href="/servers#faq">FAQ</a></nav>
    </div>
    <p class="legal">© ${new Date().getFullYear()} ${esc(name)} Gaming. Arma Reforger and other game names belong to their owners; we aren't connected to them.</p>
  </div>`;
  document.querySelectorAll("main [data-discord]").forEach(a => { a.href = discord; a.hidden = !discord || a.hasAttribute("data-rank-content"); });
  menus();
}

function menus() {
  const root = document.documentElement;
  const menu = document.querySelector(".menu");
  if (menu) {
    const summary = menu.querySelector("summary");
    const close = () => { menu.open = false; };
    menu.addEventListener("toggle", () => {
      root.classList.toggle("menu-open", menu.open);
      if (menu.open) menu.querySelector(".menu-sheet a")?.focus();
    });
    menu.querySelectorAll(".menu-sheet a").forEach(a => a.addEventListener("click", close));
    window.matchMedia("(min-width: 960px)").addEventListener("change", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { close(); summary.focus(); } });
  }
  const drops = document.querySelectorAll(".drop");
  for (const drop of drops) {
    drop.addEventListener("toggle", () => { if (drop.open) drops.forEach(other => { if (other !== drop) other.open = false; }); });
    drop.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { drop.open = false; }));
  }
  document.addEventListener("click", e => drops.forEach(drop => { if (drop.open && !drop.contains(e.target)) drop.open = false; }));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    drops.forEach(drop => { if (drop.open) { drop.open = false; drop.querySelector("summary").focus(); } });
  });
}

// Server cards and the numbers across the top, shared by the home and servers pages.
function statusChip(s) {
  const [text, cls] = !s.online ? ["Offline", "off"] : s.players ? ["Online", "on"] : ["Online · empty", "on empty"];
  return `<span class="chip ${cls}">${text}</span>`;
}

function bar(s) {
  return s.slots ? `<div class="bar" role="img" aria-label="${s.players} of ${s.slots} slots in use"><i style="width: ${Math.min(100, Math.floor(s.players * 100 / s.slots))}%"></i></div>` : "";
}

function population(s) {
  return `<div class="pop"><div class="pop-num"><b>${s.players}</b>${s.slots ? `<span class="pop-cap">/ ${s.slots}</span>` : ""}<small>playing</small></div>${bar(s)}</div>`;
}

function serverFacts(s) {
  const bits = [s.map, s.mode, s.setup].filter(Boolean);
  return bits.length ? `<p class="srv-facts">${esc(bits.join(" · "))}</p>` : "";
}

function serverCard(s) {
  return `<article class="srv ${s.online ? "is-on" : "is-off"}">
    <div class="srv-head"><h3><a href="/servers/${encodeURIComponent(s.slug)}">${esc(s.name)}</a></h3>${statusChip(s)}</div>
    ${population(s)}${serverFacts(s)}
    ${s.address ? `<p class="srv-ip">Join IP <code>${esc(s.address)}</code></p>` : ""}
    <p class="srv-find">In Arma Reforger: <b>Multiplayer</b>, then search <b>${esc(SITE.name)}</b>.</p>
    <a class="srv-link" href="/servers/${encodeURIComponent(s.slug)}">View server ${icon("arrow")}</a>
  </article>`;
}

function metrics(view) {
  const label = { healthy: "Healthy", partial: "Partly up", down: "Offline", unknown: "Unknown" }[view.health] || "Unknown";
  return `<ul class="metrics" aria-label="Network at a glance">
    <li><b>${view.online}<span class="of"> / ${view.servers.length}</span></b><small>Servers online</small></li>
    <li><b>${view.playing}</b><small>Players now</small></li>
    <li><b>${view.slots ?? "—"}</b><small>Total slots</small></li>
    <li><b class="health ${esc(view.health)}">${label}</b><small>Network</small></li>
  </ul>`;
}

// Runs a page: draws the header and footer, then the page's own drawing, then again every
// `every` seconds if asked. A failed read shows the page's [data-stale] note instead of breaking.
async function page(active, draw, every) {
  await siteReady;
  chrome(active);
  const run = async () => {
    try {
      await draw();
      document.querySelectorAll("[data-stale]").forEach(el => el.hidden = true);
    } catch (error) {
      console.error(error);
      document.querySelectorAll("[data-stale]").forEach(el => el.hidden = false);
    }
  };
  await run();
  ease();
  if (every) setInterval(run, every * 1000);
}

// Sections ease in once as they scroll into view. Without JS, or with reduced
// motion, nothing is hidden.
function ease() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("in"); seen.unobserve(entry.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("main .band").forEach(band => {
    band.querySelectorAll(".section-head, .srv, .tool, .rung, .steps li, .xp-list, .faq details, .facts > *").forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.style.setProperty("--d", Math.min(i % 4, 3) * 0.06 + "s");
      el.classList.add("reveal");
      seen.observe(el);
    });
  });
}
