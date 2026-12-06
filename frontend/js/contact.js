$("#contactForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value) || !f.name.value.trim() || !f.message.value.trim()) return toast("Please fill all fields with a valid email.", "err");
  location.href = `mailto:support@rapidogo.example?subject=${encodeURIComponent("RapidoGo enquiry from " + f.name.value)}&body=${encodeURIComponent(f.message.value + "\n\n" + f.email.value)}`;
  toast("Opening your email app...");
});
