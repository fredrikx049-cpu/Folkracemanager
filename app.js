const $ = (id) => document.getElementById(id);
const state = { format: "9:16", duration: 10, polling: null };
const promptEl = $("prompt"), imageUrlEl = $("imageUrl"), createBtn = $("createBtn");

function selectGroup(id, key) {
  $(id).addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    [...$(id).querySelectorAll("button")].forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    state[key] = key === "duration" ? Number(button.dataset.value) : button.dataset.value;
  });
}
selectGroup("formatGroup", "format"); selectGroup("durationGroup", "duration");
promptEl.addEventListener("input", () => $("promptCount").textContent = promptEl.value.length);

function showError(message) { $("error").textContent = message; $("error").classList.remove("hidden"); }
function clearMessages() { $("error").classList.add("hidden"); $("result").classList.add("hidden"); }
function setProgress(progress, title, text) {
  $("status").classList.remove("hidden");
  $("statusPercent").textContent = `${Math.round(progress || 0)}%`;
  $("progressBar").style.width = `${Math.max(3, progress || 0)}%`;
  $("statusTitle").textContent = title;
  $("statusText").textContent = text;
}
async function api(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Serverfel");
  return data;
}
async function checkHealth() {
  try { const data = await api("/api/health"); $("apiBadge").textContent = data.configured ? "API redo" : "API-nyckel saknas"; $("apiBadge").className = `badge ${data.configured ? "ok" : "bad"}`; }
  catch { $("apiBadge").textContent = "Server offline"; $("apiBadge").className = "badge bad"; }
}
function historyItems() { return JSON.parse(localStorage.getItem("nova_history") || "[]"); }
function saveHistory(item) { const items = [item, ...historyItems().filter(x => x.project !== item.project)].slice(0, 8); localStorage.setItem("nova_history", JSON.stringify(items)); renderHistory(); }
function renderHistory() {
  const items = historyItems();
  $("history").innerHTML = items.length ? items.map(item => `<div class="historyItem"><div class="historyIcon">▶</div><div><strong>${escapeHtml(item.prompt)}</strong><small>${new Date(item.date).toLocaleString("sv-SE")}</small></div>${item.url ? `<a href="${item.url}" target="_blank" rel="noopener">Öppna</a>` : `<small>${item.status || "Renderar"}</small>`}</div>`).join("") : '<div class="empty">Dina färdiga videor visas här.</div>';
}
function escapeHtml(text) { const div = document.createElement("div"); div.textContent = text; return div.innerHTML; }

async function poll(project, prompt) {
  let attempts = 0;
  const run = async () => {
    try {
      attempts += 1;
      const { movie } = await api(`/api/videos/${project}`);
      const progress = Number(movie.progress || (movie.status === "done" ? 100 : 8));
      if (movie.status === "done") {
        clearInterval(state.polling); state.polling = null;
        setProgress(100, "Videon är klar!", "Din MP4 är redo.");
        $("videoPlayer").src = movie.url; $("downloadLink").href = movie.url; $("result").classList.remove("hidden");
        saveHistory({ project, prompt, url: movie.url, status: "Klar", date: new Date().toISOString() });
        createBtn.disabled = false; createBtn.innerHTML = "<span>✦</span> Skapa video";
      } else if (["error", "timeout"].includes(movie.status)) {
        throw new Error(movie.message || "Renderingen misslyckades.");
      } else {
        setProgress(progress, "Videon renderas…", `Status: ${movie.status || "väntar"}. Projekt ${project}`);
      }
      if (attempts > 120) throw new Error("Renderingen tog för lång tid. Kontrollera projektet senare.");
    } catch (error) {
      clearInterval(state.polling); state.polling = null; showError(error.message); createBtn.disabled = false; createBtn.innerHTML = "<span>✦</span> Försök igen";
    }
  };
  await run(); if (!state.polling) state.polling = setInterval(run, 5000);
}

createBtn.addEventListener("click", async () => {
  clearMessages(); const prompt = promptEl.value.trim();
  if (prompt.length < 5) return showError("Skriv minst fem tecken om videon du vill skapa.");
  createBtn.disabled = true; createBtn.textContent = "Skickar…"; setProgress(3, "Skapar projekt…", "Din API-nyckel skickas aldrig till webbläsaren.");
  try {
    const data = await api("/api/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, imageUrl: imageUrlEl.value.trim(), format: state.format, duration: state.duration, voiceover: $("voiceover").checked }) });
    saveHistory({ project: data.project, prompt, status: "Renderar", date: new Date().toISOString() });
    await poll(data.project, prompt);
  } catch (error) { showError(error.message); $("status").classList.add("hidden"); createBtn.disabled = false; createBtn.innerHTML = "<span>✦</span> Försök igen"; }
});
$("newBtn").addEventListener("click", () => { $("result").classList.add("hidden"); $("status").classList.add("hidden"); promptEl.focus(); scrollTo({ top: 250, behavior: "smooth" }); });
$("clearBtn").addEventListener("click", () => { localStorage.removeItem("nova_history"); renderHistory(); });
checkHealth(); renderHistory();
