import http from "node:http";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "public");
const API_BASE = "https://api.json2video.com/v2";
const rateMap = new Map();

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": type.startsWith("text/html") ? "no-store" : "no-cache"
  });
  res.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
}
function getKey() {
  const key = process.env.JSON2VIDEO_API_KEY?.trim();
  if (!key) { const e = new Error("JSON2VIDEO_API_KEY saknas på servern."); e.status = 503; throw e; }
  return key;
}
function cleanText(value, max = 600) { return String(value || "").replace(/[<>]/g, "").trim().slice(0, max); }
function splitPrompt(prompt, sceneCount) {
  const parts = prompt.split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(Boolean);
  const fallback = [prompt, "Skapad med Nova Motion AI", "Redo att delas med världen"];
  return Array.from({ length: sceneCount }, (_, i) => parts[i] || fallback[i]);
}
function buildMovie({ prompt, imageUrl, duration, format, voiceover }) {
  const total = Math.min(30, Math.max(5, Number(duration) || 10));
  const count = total >= 15 ? 3 : 2;
  const sceneDuration = Number((total / count).toFixed(1));
  const resolution = { "9:16": "instagram-story", "1:1": "squared", "16:9": "full-hd" }[format] || "instagram-story";
  const scenes = splitPrompt(prompt, count).map((text) => {
    const elements = [];
    if (imageUrl) elements.push({ type: "image", src: imageUrl, duration: sceneDuration });
    elements.push({ type: "text", text, duration: sceneDuration });
    return { elements };
  });
  const movie = { resolution, quality: "high", cache: false, comment: "Created by Nova Motion AI", "client-data": { app: "nova-motion-ai", created_at: new Date().toISOString() }, scenes };
  if (voiceover) movie.elements = [{ type: "voice", text: prompt, voice: "sv-SE-SofieNeural", start: 0.2 }];
  return movie;
}
async function j2vFetch(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "x-api-key": getKey(), ...(options.body ? { "Content-Type": "application/json" } : {}) } });
  const data = await response.json().catch(() => ({ success: false, message: "Ogiltigt svar från videotjänsten." }));
  if (!response.ok || data.success === false) { const e = new Error(data.message || `Videotjänsten svarade med ${response.status}.`); e.status = response.status; throw e; }
  return data;
}
async function readBody(req) {
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 200000) throw Object.assign(new Error("För stor förfrågan."), { status: 413 }); }
  return raw ? JSON.parse(raw) : {};
}
function rateLimited(req) {
  const ip = req.socket.remoteAddress || "unknown", now = Date.now();
  const recent = (rateMap.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now); rateMap.set(ip, recent);
  return recent.length > 30;
}
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml" };
async function serveStatic(urlPath, res) {
  const safe = urlPath === "/" ? "/index.html" : urlPath;
  const file = path.normalize(path.join(publicDir, safe));
  if (!file.startsWith(publicDir)) return false;
  try { const data = await fs.readFile(file); send(res, 200, data, mime[path.extname(file)] || "application/octet-stream"); return true; } catch { return false; }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/") && rateLimited(req)) return send(res, 429, { error: "För många anrop. Försök igen om en minut." });
    if (req.method === "GET" && url.pathname === "/api/health") return send(res, 200, { ok: true, configured: Boolean(process.env.JSON2VIDEO_API_KEY) });
    if (req.method === "POST" && url.pathname === "/api/videos") {
      const body = await readBody(req), prompt = cleanText(body.prompt), imageUrl = cleanText(body.imageUrl, 1000);
      if (prompt.length < 5) return send(res, 400, { error: "Skriv en tydligare videobeskrivning." });
      if (imageUrl && !/^https:\/\//i.test(imageUrl)) return send(res, 400, { error: "Bildadressen måste börja med https:// och vara offentligt tillgänglig." });
      const data = await j2vFetch(`${API_BASE}/movies`, { method: "POST", body: JSON.stringify(buildMovie({ prompt, imageUrl, duration: Number(body.duration), format: cleanText(body.format, 10), voiceover: Boolean(body.voiceover) })) });
      return send(res, 202, { project: data.project, timestamp: data.timestamp });
    }
    const match = req.method === "GET" && url.pathname.match(/^\/api\/videos\/([A-Za-z0-9_-]{6,50})$/);
    if (match) { const data = await j2vFetch(`${API_BASE}/movies?project=${encodeURIComponent(match[1])}`); return send(res, 200, { movie: data.movie }); }
    if (req.method === "GET" && await serveStatic(url.pathname, res)) return;
    if (req.method === "GET") { const html = await fs.readFile(path.join(publicDir, "index.html")); return send(res, 200, html, "text/html; charset=utf-8"); }
    send(res, 404, { error: "Sidan hittades inte." });
  } catch (error) {
    console.error(error);
    send(res, error.status || 500, { error: error.message || "Ett oväntat fel inträffade." });
  }
});
server.listen(port, () => console.log(`Nova Motion AI körs på port ${port}`));
