// Servers I host, with live player counts.
//
// DayZ and Rust counts come from gamemonitoring.net. Put the number from the
// server's address there in "id":
//   https://gamemonitoring.net/dayz/servers/21568012  ->  id: 21568012
// Minecraft counts come from mcstatus.io and only need the server address.
// A server with neither is shown as offline.
const SERVERS = [
  { game: "DayZ", slug: "dayz", id: 21568012, name: "FROSTBITE | Namalsk Survival" },
  { game: "Minecraft", name: "FROSTBITE | Survival", address: "swi-55854.dg.vg:26537" },
  { game: "Rust", slug: "rust", id: 21650971, name: "FROSTBITE | 5X Nodes | Vanilla+" },
];

{
  const list = document.getElementById("servers");
  const add = (parent, tag, text = "") => {
    const el = parent.appendChild(document.createElement(tag));
    el.textContent = text;
    return el;
  };
  const getJson = async (url) => {
    const res = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
    if (!res.ok) throw new Error("no data");
    return res.json();
  };

  // Each returns { online, players, max, name, detail }
  const fromMonitoring = async ({ id }) => {
    const s = (await getJson(`https://api.gamemonitoring.net/servers/${id}`)).response;
    const map = s.map ? s.map[0].toUpperCase() + s.map.slice(1) : "";
    return { online: s.status, players: s.numplayers, max: s.maxplayers, name: s.name, detail: map };
  };
  const fromMinecraft = async ({ address }) => {
    const s = await getJson(`https://api.mcstatus.io/v2/status/java/${address}`);
    return { online: s.online, players: s.players?.online, max: s.players?.max, detail: s.version?.name_clean };
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
    const field = add(document.body, "textarea", text);
    field.style.cssText = "position:fixed;opacity:0;user-select:text;-webkit-user-select:text";
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  };

  // The address can't be selected with the mouse, so a click copies it.
  const addAddress = (parent, address) => {
    const button = add(parent, "button", address);
    button.type = "button";
    button.title = "Copy address";
    button.addEventListener("click", async () => {
      button.textContent = (await copy(address)) ? "Address copied" : "Couldn't copy";
      setTimeout(() => { button.textContent = address; }, 1500);
    });
  };

  const rows = SERVERS.map((server) => {
    const li = add(list, "li");
    const box = add(li, server.id ? "a" : "div");
    box.className = "server";
    if (server.id) box.href = `https://gamemonitoring.net/${server.slug}/servers/${server.id}`;
    const info = add(box, "div");
    const name = add(info, "h3", server.name);
    const about = add(info, "p", server.game);
    if (server.address && !server.id) addAddress(info, server.address);
    const count = add(box, "div");
    const load = server.id ? fromMonitoring : server.game === "Minecraft" ? fromMinecraft : null;
    return {
      server, name, about, load,
      players: add(count, "strong", load ? "–" : "Offline"),
      note: add(count, "span", load ? "Checking players" : "right now"),
    };
  });

  const update = async (row) => {
    try {
      const s = await row.load(row.server);
      if (typeof s.online !== "boolean") throw new Error("no data");
      if (s.name) row.name.textContent = s.name;
      if (s.online) row.about.textContent = [row.server.game, s.detail].filter(Boolean).join(", ");
      row.players.textContent = s.online ? `${s.players}/${s.max}` : "Offline";
      row.note.textContent = s.online ? "players online" : "right now";
    } catch {
      row.players.textContent = "–";
      row.note.textContent = "player count unavailable";
    }
  };

  const refresh = () => { if (!document.hidden) rows.filter((row) => row.load).forEach(update); };
  refresh();
  setInterval(refresh, 60000);
  document.addEventListener("visibilitychange", refresh);
}
