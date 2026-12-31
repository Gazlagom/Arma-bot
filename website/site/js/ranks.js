// The rank ladder and how XP is earned, both straight from the bot's own numbers.
page("players", async () => {
  if (document.getElementById("rank-content").hidden) return;
  const { ranks, xp } = await api("/ranks");
  document.getElementById("xp-list").innerHTML = [
    ["1 XP", `for every ${xp.minutes_per_xp} minutes you play on an ${esc(SITE.name)} server`],
    [`+${xp.match} XP`, "for each match you actually fought in. Idling in the lobby earns nothing."],
    [`+${xp.kill} XP`, "for every enemy kill"],
    [`−${xp.teamkill} XP`, "for every teamkill"],
    ["+1 XP", "for a message in the Discord, up to 10 a day"],
  ].map(([b, text]) => `<li><b>${b}</b><span>${text}</span></li>`).join("");
  document.getElementById("ladder-list").innerHTML = ranks.map((r, i) => {
    const start = i === 0, top = i === ranks.length - 1, next = ranks[i + 1];
    const gap = next && !start ? next.threshold - r.threshold : 0;
    return `<li class="rung${start ? " start" : ""}${top ? " top" : ""}">
      <img src="/img/ranks/${esc(r.slug)}.svg" alt="" width="80" height="80">
      <div class="rung-body"><h3>${esc(r.name)}</h3>
        ${start ? "<p>Where everyone starts, until they pick a side.</p>"
          : `<p><b>${r.threshold} XP</b>${r.hours ? ` · about ${r.hours} hours of play on time alone` : ""}</p>${top ? '<p class="rung-note">The top of the ladder.</p>' : ""}`}
      </div>${gap ? `<span class="rung-gap">+${gap} XP to next</span>` : ""}</li>`;
  }).join("");
});
