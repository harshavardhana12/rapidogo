document.addEventListener("rg:authed", async ({ detail }) => {
  const user = detail.session.user;
  $("#welcome").textContent = "Welcome, " + (user.user_metadata?.full_name || user.email) + "!";
  try {
    const { profile } = await api("/profile"); if (profile.full_name) $("#welcome").textContent = "Welcome, " + profile.full_name + "!";
    const { bookings } = await api("/bookings"), c = s => bookings.filter(b => b.status === s).length;
    $("#sTotal").textContent = bookings.length; $("#sActive").textContent = c("pending") + c("confirmed");
    $("#sDone").textContent = c("completed"); $("#sCan").textContent = c("cancelled");
    const rec = bookings.slice(0, 5);
    $("#recent").innerHTML = rec.length ? `<table><thead><tr><th>Type</th><th>From</th><th>To</th><th>Fare</th><th>Status</th></tr></thead><tbody>${rec.map(b =>
      `<tr><td>${esc(b.booking_type)}</td><td>${esc(b.pickup_location.slice(0, 28))}</td><td>${esc(b.drop_location.slice(0, 28))}</td><td>${money(b.estimated_fare)}</td><td><span class="badge ${esc(b.status)}">${esc(b.status)}</span></td></tr>`).join("")}</tbody></table><p style="margin-top:12px"><a href="bookings.html"><b>View all bookings &rarr;</b></a></p>`
      : '<p class="muted">No bookings yet. Use quick booking above!</p>';
  } catch (e) { toast(e.message, "err"); }
});
