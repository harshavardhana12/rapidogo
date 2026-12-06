const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[0-9+\-\s]{10,15}$/;
function safeNext() {
  const n = new URLSearchParams(location.search).get("next");
  return n && /^[a-z]+\.html$/.test(n) ? n : "dashboard.html";
}
document.addEventListener("rg:ready", ({ detail }) => {
  if (detail.session) location.replace(safeNext());
});
function busy(btn, on, label) { btn.disabled = on; btn.textContent = on ? "Please wait..." : label; }

$("#loginForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = $("button[type=submit]", f);
  const email = f.email.value.trim(), password = f.password.value;
  if (!sb) return showMsg("Supabase is not configured in js/config.js", "err");
  if (!EMAIL_RE.test(email)) return showMsg("Enter a valid email address.", "err");
  if (!password) return showMsg("Enter your password.", "err");
  busy(btn, true, "Login");
  const { error } = await sb.auth.signInWithPassword({ email, password });
  busy(btn, false, "Login");
  if (error) return showMsg(error.message, "err");
  showMsg("Login successful. Redirecting...", "ok");
  setTimeout(() => location.href = safeNext(), 600);
});

$("#signupForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = $("button[type=submit]", f);
  const fullName = f.fullName.value.trim(), email = f.email.value.trim(), phone = f.phone.value.trim();
  const password = f.password.value, confirm = f.confirm.value;
  if (!sb) return showMsg("Supabase is not configured in js/config.js", "err");
  if (fullName.length < 2) return showMsg("Enter your full name.", "err");
  if (!EMAIL_RE.test(email)) return showMsg("Enter a valid email address.", "err");
  if (!PHONE_RE.test(phone)) return showMsg("Enter a valid phone number (10-15 digits).", "err");
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return showMsg("Password needs 8+ characters with letters and numbers.", "err");
  if (password !== confirm) return showMsg("Passwords do not match.", "err");
  busy(btn, true, "Sign Up");
  const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: fullName, phone } } });
  busy(btn, false, "Sign Up");
  if (error) return showMsg(error.message, "err");
  if (data.session) { showMsg("Account created! Redirecting...", "ok"); setTimeout(() => location.href = "dashboard.html", 700); }
  else showMsg("Account created. Check your email to confirm, then log in.", "ok");
});
