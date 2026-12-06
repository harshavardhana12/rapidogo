function estimate(type, km, kg = 0) {
  const p = CFG.PRICING[type]; if (!p || !(km > 0)) return 0;
  return Math.max(p.min, Math.round(p.base + p.perKm * km + (type === "parcel" ? p.perKg * kg : 0)));
}
const form = $("#rideForm") || $("#parcelForm");
if (form) {
  const type = form.dataset.type;
  const upd = () => { $("#fare").textContent = money(estimate(type, parseFloat(form.distance.value), parseFloat(form.weight?.value || 0))); };
  form.addEventListener("input", upd); upd();
  if (form.date) {
    const now = new Date(), pad = n => String(n).padStart(2, "0");
    form.date.min = form.date.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    form.time.value = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("button[type=submit]", form), v = n => form[n].value.trim();
    let payload = { type, pickup: v("pickup"), drop: v("drop"), distanceKm: parseFloat(form.distance.value) };
    if (type === "parcel") {
      const ph = /^[0-9+\-\s]{10,15}$/;
      if (!ph.test(v("senderPhone")) || !ph.test(v("receiverPhone"))) return toast("Enter valid sender and receiver phone numbers.", "err");
      Object.assign(payload, { senderName: v("senderName"), senderPhone: v("senderPhone"), receiverName: v("receiverName"), receiverPhone: v("receiverPhone"), description: v("description"), weightKg: parseFloat(form.weight.value) });
    } else Object.assign(payload, { date: form.date.value, time: form.time.value });
    if (payload.pickup.length < 3 || payload.drop.length < 3) return toast("Enter pickup and drop locations.", "err");
    if (!(payload.distanceKm > 0)) return toast("Enter a valid distance.", "err");
    btn.disabled = true;
    try {
      const { booking } = await api("/bookings", { method: "POST", body: JSON.stringify(payload) });
      const r = $("#result"); r.classList.remove("hidden");
      r.innerHTML = `<h3>Booking saved</h3><p class="muted">Reference: ${esc(booking.id.slice(0, 8).toUpperCase())}</p>
        <p>Status: <span class="badge ${esc(booking.status)}">${esc(booking.status)}</span></p><p>Estimated fare: <b>${money(booking.estimated_fare)}</b></p>
        <p class="muted">A driver is not auto-assigned in this demo.</p><a class="btn btn-sm" href="bookings.html">View my bookings</a>`;
      toast("Booking confirmed and saved."); form.reset(); upd();
    } catch (err) { toast(err.message, "err"); } finally { btn.disabled = false; }
  });
}

/* ---- My Bookings page ---- */
if ($("#list")) {
  let all = [];
  const CANCELLABLE = ["pending", "confirmed"];
  const render = () => {
    const t = $("#fType").value, s = $("#fStatus").value;
    const rows = all.filter(b => (!t || b.booking_type === t) && (!s || b.status === s));
    if (!rows.length) return $("#list").innerHTML = '<p class="muted">No bookings found. <a href="bike.html"><b>Book a ride</b></a></p>';
    $("#list").innerHTML = `<table><thead><tr><th>Ref</th><th>Type</th><th>From</th><th>To</th><th>When</th><th>Fare</th><th>Status</th><th></th></tr></thead><tbody>` +
      rows.map(b => `<tr><td>${esc(b.id.slice(0, 8).toUpperCase())}</td><td>${esc(b.booking_type)}</td><td>${esc(b.pickup_location.slice(0, 28))}</td><td>${esc(b.drop_location.slice(0, 28))}</td>
      <td>${b.scheduled_date ? esc(b.scheduled_date + " " + (b.scheduled_time || "").slice(0, 5)) : fmtDate(b.created_at)}</td><td>${money(b.estimated_fare)}</td>
      <td><span class="badge ${esc(b.status)}">${esc(b.status)}</span></td>
      <td><button class="small-btn" data-view="${esc(b.id)}">View</button>${CANCELLABLE.includes(b.status) ? `<button class="small-btn" data-cancel="${esc(b.id)}">Cancel</button>` : ""}</td></tr>`).join("") + "</tbody></table>";
  };
  const load = async () => { try { all = (await api("/bookings")).bookings; render(); } catch (e) { $("#list").innerHTML = `<p class="msg err">${esc(e.message)}</p>`; } };
  const cancel = async id => {
    if (!confirm("Cancel this booking?")) return;
    try { await api(`/bookings/${id}/cancel`, { method: "PATCH" }); toast("Booking cancelled."); $("#modal").classList.add("hidden"); load(); } catch (e) { toast(e.message, "err"); }
  };
  const view = async id => {
    try {
      const { booking: b } = await api("/bookings/" + id), p = b.parcel_details?.[0] || b.parcel_details;
      const hist = (b.booking_history || []).sort((x, y) => x.created_at < y.created_at ? -1 : 1).map(h => `<li>${esc(h.new_status)} - ${fmtDate(h.created_at)}</li>`).join("");
      $("#mBody").innerHTML = `<h3>${esc(b.booking_type.toUpperCase())} booking</h3><dl class="kv"><dt>Reference</dt><dd>${esc(b.id)}</dd><dt>Status</dt><dd><span class="badge ${esc(b.status)}">${esc(b.status)}</span></dd>
      <dt>Pickup</dt><dd>${esc(b.pickup_location)}</dd><dt>Drop</dt><dd>${esc(b.drop_location)}</dd><dt>Distance</dt><dd>${esc(b.distance_km)} km</dd><dt>Estimated fare</dt><dd>${money(b.estimated_fare)}</dd>
      ${b.scheduled_date ? `<dt>Scheduled</dt><dd>${esc(b.scheduled_date)} ${esc((b.scheduled_time || "").slice(0, 5))}</dd>` : ""}
      ${p ? `<dt>Sender</dt><dd>${esc(p.sender_name)} (${esc(p.sender_phone)})</dd><dt>Receiver</dt><dd>${esc(p.receiver_name)} (${esc(p.receiver_phone)})</dd><dt>Parcel</dt><dd>${esc(p.parcel_description)} - ${esc(p.weight_kg)} kg</dd>` : ""}
      <dt>Created</dt><dd>${fmtDate(b.created_at)}</dd></dl><h4>History</h4><ul>${hist}</ul>
      ${CANCELLABLE.includes(b.status) ? `<button class="btn btn-sm btn-dark" data-cancel="${esc(b.id)}" style="margin-top:12px">Cancel booking</button>` : '<p class="muted">This booking can no longer be cancelled.</p>'}`;
      $("#modal").classList.remove("hidden");
    } catch (e) { toast(e.message, "err"); }
  };
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-view]"), c = e.target.closest("[data-cancel]");
    if (v) view(v.dataset.view); if (c) cancel(c.dataset.cancel);
  });
  $("#mClose").onclick = () => $("#modal").classList.add("hidden");
  $("#fType").onchange = $("#fStatus").onchange = render;
  document.addEventListener("rg:authed", load);
}
