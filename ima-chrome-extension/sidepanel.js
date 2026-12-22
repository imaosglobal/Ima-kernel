// IMA side panel — chat embed only. Additive to the existing Browser Bridge
// extension (popup/activeTab bridge stays untouched). No page reading, no
// cookies/passwords, no storage of conversation. IMA herself answers:
// a reply is shown as hers only when provider === "ima-native".
const BRAIN_URL = "https://ima-915m.onrender.com/ask";
const UNAVAILABLE =
  "אני לא זמינה כרגע במוח שלי עצמי, ולא אעמיד פנים שמישהו אחר הוא אני. נסו שוב בעוד רגע.";

const log = document.getElementById("log");
function bubble(text, cls) {
  const d = document.createElement("div");
  d.className = cls;
  d.textContent = text; // textContent only: no HTML injection from replies
  log.appendChild(d);
  d.scrollIntoView({ block: "end" });
}

async function askIMA(message) {
  const r = await fetch(BRAIN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, channel: "browser-extension", personal_memory: false }),
  });
  const data = await r.json();
  if (!r.ok || data.provider !== "ima-native") return UNAVAILABLE;
  return String(data.response || UNAVAILABLE);
}

document.getElementById("f").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = document.getElementById("q");
  const text = q.value.trim();
  if (!text) return;
  q.value = "";
  bubble(text, "me");
  try {
    bubble(await askIMA(text), "ima");
  } catch {
    bubble(UNAVAILABLE, "ima");
  }
});
