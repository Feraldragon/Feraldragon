// Yearly countdowns. The year is always worked out from today's date,
// so nothing here needs updating when a new year starts.
const EVENTS = [
  { name: "New Year", month: 1, day: 1 },
  { name: "Midsummer Day", month: 6, day: 24 },
  { name: "My birthday", month: 7, day: 6 },
  { name: "Christmas Eve", month: 12, day: 24 },
];

// Time left until the next occurrence, in the visitor's own clock time.
function timeLeft(event, now) {
  const year = now.getFullYear();
  const today = Date.UTC(year, now.getMonth(), now.getDate());
  let target = Date.UTC(year, event.month - 1, event.day);
  if (target === today) return { today: true, total: 0 };
  if (target < today) target = Date.UTC(year + 1, event.month - 1, event.day);
  const clock = today + ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000;
  const total = Math.round((target - clock) / 1000);
  return {
    today: false,
    total,
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

// Age in the intro, counted from the birth date.
const BORN = { year: 2002, month: 7, day: 6 };
function ageOn(now) {
  const month = now.getMonth() + 1;
  const hadBirthday = month > BORN.month || (month === BORN.month && now.getDate() >= BORN.day);
  return now.getFullYear() - BORN.year - (hadBirthday ? 0 : 1);
}

if (typeof document !== "undefined") {
  const age = document.getElementById("age");
  const list = document.getElementById("countdowns");
  const two = (n) => String(n).padStart(2, "0");
  const items = EVENTS.map((event) => {
    const li = document.createElement("li");
    const [name, big, small] = ["h3", "strong", "span"].map((tag) => li.appendChild(document.createElement(tag)));
    name.textContent = event.name;
    return { event, li, big, small };
  });

  let order = "";
  const tick = () => {
    const now = new Date();
    age.textContent = ageOn(now);
    for (const item of items) {
      const t = (item.left = timeLeft(item.event, now));
      item.big.textContent = t.today ? "Today!" : t.days + (t.days === 1 ? " day" : " days");
      item.small.textContent = t.today ? "Enjoy the day" : `${two(t.hours)} h ${two(t.minutes)} min ${two(t.seconds)} s`;
    }
    // nearest first
    const sorted = [...items].sort((a, b) => a.left.total - b.left.total);
    const next = sorted.map((item) => item.event.name).join();
    if (next !== order) { list.replaceChildren(...sorted.map((item) => item.li)); order = next; }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
}
