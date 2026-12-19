// Discord card: live member and online counts, read from the invite itself.
// To change the server, replace the invite code here and in the link in index.html.
{
  const card = document.getElementById("discord");
  const [members, online] = card.querySelectorAll("strong");
  const load = async () => {
    if (document.hidden) return;
    try {
      const res = await fetch("https://discord.com/api/v10/invites/CHQSSra4MZ?with_counts=true", {
        credentials: "omit", referrerPolicy: "no-referrer",
      });
      const d = await res.json();
      if (!res.ok || !Number.isInteger(d.approximate_member_count)) throw new Error("no data");
      members.textContent = d.approximate_member_count.toLocaleString("en");
      members.nextElementSibling.textContent = d.approximate_member_count === 1 ? "member" : "members";
      online.textContent = d.approximate_presence_count.toLocaleString("en");
      card.querySelector(".numbers").hidden = false;
    } catch { /* keep the last counts, or just the link */ }
  };
  load();
  setInterval(load, 60000);
  document.addEventListener("visibilitychange", load);
}
