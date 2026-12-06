const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "\u20B9" + Number(n || 0).toFixed(0);
const fmtDate = d => d ? new Date(d).toLocaleString() : "-";

function toast(msg, type = "ok") {
  const t = document.createElement("div");
  t.className = "toast " + (type === "err" ? "err" : "");
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 4000);
}
function showMsg(text, type) {
  const m = $("#msg"); if (!m) return toast(text, type);
  m.textContent = text; m.className = "msg " + type;
}
async function getSession() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}
async function api(path, opts = {}) {
  const s = await getSession();
  const res = await fetch((CFG.API_BASE_URL || "") + "/api" + path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(s ? { Authorization: "Bearer " + s.access_token } : {}), ...(opts.headers || {}) }
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) { await sb.auth.signOut(); location.href = "login.html"; }
    throw new Error(body.message || "Request failed");
  }
  return body;
}
async function requireAuth() {
  const s = await getSession();
  if (!s) { location.href = "login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() || "dashboard.html"); return null; }
  return s;
}
async function logout() { if (sb) await sb.auth.signOut(); location.href = "login.html"; }

document.addEventListener("DOMContentLoaded", async () => {
  $("#burger")?.addEventListener("click", () => $("#menu").classList.toggle("open"));
  $$("[data-eye]").forEach(b => b.addEventListener("click", () => {
    const i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; b.textContent = i.type === "password" ? "Show" : "Hide";
  }));
  $$("[data-logout]").forEach(b => b.addEventListener("click", logout));
  if (!sb && document.body.dataset.page !== "index") {
    const bar = document.createElement("div");
    bar.className = "msg err"; bar.style.cssText = "margin:0;text-align:center;border-radius:0";
    bar.textContent = "Supabase is not configured. Edit frontend/js/config.js with your project URL and anon key.";
    document.body.prepend(bar);
  }
  const session = await getSession();
  $$('[data-auth="in"]').forEach(e => e.classList.toggle("hidden", !session));
  $$('[data-auth="out"]').forEach(e => e.classList.toggle("hidden", !!session));
  document.dispatchEvent(new CustomEvent("rg:ready", { detail: { session } }));
  if (document.body.dataset.protected) {
    const s = await requireAuth();
    if (s) document.dispatchEvent(new CustomEvent("rg:authed", { detail: { session: s } }));
  }
});
