const { supabaseAdmin } = require("../config/supabase");
const { asyncHandler } = require("../middleware/errorHandler");
const { estimateFare } = require("../config/pricing");

exports.createBooking = asyncHandler(async (req, res) => {
  const b = req.body, isParcel = b.type === "parcel";
  const fare = estimateFare(b.type, b.distanceKm, isParcel ? b.weightKg : 0);
  const { data: booking, error } = await supabaseAdmin.from("bookings").insert({
    user_id: req.user.id, booking_type: b.type,
    pickup_location: b.pickup.trim(), drop_location: b.drop.trim(),
    scheduled_date: isParcel ? null : b.date, scheduled_time: isParcel ? null : b.time,
    distance_km: b.distanceKm, estimated_fare: fare, status: "pending"
  }).select().single();
  if (error) throw error;
  if (isParcel) {
    const { error: pe } = await supabaseAdmin.from("parcel_details").insert({
      booking_id: booking.id, sender_name: b.senderName.trim(), sender_phone: b.senderPhone.trim(),
      receiver_name: b.receiverName.trim(), receiver_phone: b.receiverPhone.trim(),
      parcel_description: b.description.trim(), weight_kg: b.weightKg
    });
    if (pe) { await supabaseAdmin.from("bookings").delete().eq("id", booking.id); throw pe; }
  }
  res.status(201).json({ booking });
});
exports.listBookings = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin.from("bookings").select("*").eq("user_id", req.user.id).order("created_at", { ascending: false });
  if (error) throw error;
  res.json({ bookings: data });
});
exports.getBooking = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin.from("bookings").select("*, parcel_details(*), booking_history(*)")
    .eq("id", req.params.id).eq("user_id", req.user.id).maybeSingle();
  if (error) throw error;
  if (!data) return res.status(404).json({ message: "Booking not found" });
  res.json({ booking: data });
});
exports.cancelBooking = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin.from("bookings").update({ status: "cancelled" })
    .eq("id", req.params.id).eq("user_id", req.user.id).in("status", ["pending", "confirmed"]).select().maybeSingle();
  if (error) throw error;
  if (!data) return res.status(409).json({ message: "Booking not found or cannot be cancelled" });
  res.json({ booking: data });
});
