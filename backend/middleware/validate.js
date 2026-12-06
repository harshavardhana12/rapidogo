const PHONE = /^[0-9+\-\s]{10,15}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v, min, max) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
const num = (v, min, max) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

function validateId(req, res, next) {
  if (!UUID.test(req.params.id)) return res.status(400).json({ message: "Invalid booking id" });
  next();
}
function validateBooking(req, res, next) {
  const b = req.body || {}, e = [];
  if (!["bike", "auto", "cab", "parcel"].includes(b.type)) e.push("Invalid booking type");
  if (!str(b.pickup, 3, 300)) e.push("Pickup must be 3-300 characters");
  if (!str(b.drop, 3, 300)) e.push("Drop must be 3-300 characters");
  if (!num(b.distanceKm, 0.1, 500)) e.push("Distance must be between 0.1 and 500 km");
  if (b.type === "parcel") {
    if (!str(b.senderName, 2, 100)) e.push("Sender name required");
    if (!PHONE.test(b.senderPhone || "")) e.push("Valid sender phone required");
    if (!str(b.receiverName, 2, 100)) e.push("Receiver name required");
    if (!PHONE.test(b.receiverPhone || "")) e.push("Valid receiver phone required");
    if (!str(b.description, 3, 500)) e.push("Parcel description required");
    if (!num(b.weightKg, 0.1, 25)) e.push("Weight must be 0.1-25 kg");
  } else if (["bike", "auto", "cab"].includes(b.type)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || "") || isNaN(Date.parse(b.date))) e.push("Valid date required");
    else if (Date.parse(b.date) < Date.now() - 2 * 86400000) e.push("Date cannot be in the past");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time || "")) e.push("Valid time required (HH:MM)");
  }
  if (e.length) return res.status(400).json({ message: e.join(". "), errors: e });
  next();
}
function validateProfile(req, res, next) {
  const b = req.body || {}, e = [];
  if (b.fullName !== undefined && !str(b.fullName, 2, 100)) e.push("Full name must be 2-100 characters");
  if (b.phone !== undefined && !PHONE.test(b.phone)) e.push("Invalid phone number");
  if (b.avatarUrl !== undefined) {
    const base = (process.env.SUPABASE_URL || "") + "/storage/v1/object/public/avatars/" + req.user.id + "/";
    if (typeof b.avatarUrl !== "string" || !b.avatarUrl.startsWith(base)) e.push("Invalid avatar URL");
  }
  if (b.fullName === undefined && b.phone === undefined && b.avatarUrl === undefined) e.push("Nothing to update");
  if (e.length) return res.status(400).json({ message: e.join(". "), errors: e });
  next();
}
module.exports = { validateBooking, validateProfile, validateId };
