// Servers I host, with live player counts from gamemonitoring.net.
// To add a server, put the number from its gamemonitoring.net address in "id":
//   https://gamemonitoring.net/dayz/servers/21568012  ->  id: 21568012
// A server with id: null stays hidden on the page.
const SERVERS = [
  { game: "DayZ", slug: "dayz", id: 21568012, name: "FROSTBITE | Namalsk Survival" },
  { game: "Rust", slug: "rust", id: null, name: "Rust server" },
];

{
  const list = document.getElementById("servers");
  const add = (parent, tag, text = "") => {
    const el = parent.appendChild(document.createElement(tag));
    el.textContent = text;
    return el;
  };

  const rows = SERVERS.filter((s) => s.id).map((server) => {
    const link = add(add(list, "li"), "a");
    link.href = `https://gamemonitoring.net/${server.slug}/servers/${server.id}`;
    const info = add(link, "div");
    const name = add(info, "h3", server.name);
    const about = add(info, "p", server.game);
    const count = add(link, "div");
    return { server, name, about, players: add(count, "strong", "–"), note: add(count, "span", "Checking players") };
  });

  const update = async (row) => {
    try {
      const res = await fetch(`https://api.gamemonitoring.net/servers/${row.server.id}`, {
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      });
      const s = (await res.json()).response;
      if (!res.ok || typeof s.status !== "boolean") throw new Error("no data");
      if (s.name) row.name.textContent = s.name;
      const map = s.map ? s.map[0].toUpperCase() + s.map.slice(1) : "";
      row.about.textContent = [row.server.game, map].filter(Boolean).join(", ");
      row.players.textContent = s.status ? `${s.numplayers}/${s.maxplayers}` : "Offline";
      row.note.textContent = s.status ? "players online" : "right now";
    } catch {
      row.players.textContent = "–";
      row.note.textContent = "player count unavailable";
    }
  };

  const refresh = () => { if (!document.hidden) rows.forEach(update); };
  refresh();
  setInterval(refresh, 60000);
  document.addEventListener("visibilitychange", refresh);
}
