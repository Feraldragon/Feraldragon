// YouTube subscriber count in the footer. Refreshes every minute while the page is open.
// If the count can't be loaded, the last known one is shown, or nothing at all.
{
  const URL = "https://api.socialcounts.org/youtube-live-subscriber-count/UCF7iwUkZz-bTBIa2xnSgEdw";
  const box = document.getElementById("subs");
  const show = (n) => {
    box.querySelector("b").textContent = n.toLocaleString("en");
    box.querySelector("span").textContent = n === 1 ? "YouTube subscriber" : "YouTube subscribers";
    box.hidden = false;
  };
  const store = (n) => { try { if (n === undefined) return localStorage.getItem("subs"); localStorage.setItem("subs", n); } catch { return null; } };

  const saved = store();
  if (saved !== null && saved !== undefined) show(Number(saved));

  const load = async () => {
    if (document.hidden) return;
    try {
      const res = await fetch(URL, { credentials: "omit", referrerPolicy: "no-referrer" });
      const n = (await res.json())?.counters?.api?.subscriberCount;
      if (Number.isInteger(n) && n >= 0) { show(n); store(n); }
    } catch { /* keep what is shown */ }
  };
  load();
  setInterval(load, 60000);
  document.addEventListener("visibilitychange", load);
}
