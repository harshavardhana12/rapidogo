const PRICING = {
  bike: { base: 20, perKm: 7, min: 30 },
  auto: { base: 30, perKm: 12, min: 40 },
  cab: { base: 50, perKm: 16, min: 80 },
  parcel: { base: 30, perKm: 8, perKg: 5, min: 50 }
};
function estimateFare(type, km, kg = 0) {
  const p = PRICING[type];
  const raw = p.base + p.perKm * km + (type === "parcel" ? p.perKg * kg : 0);
  return Math.max(p.min, Math.round(raw));
}
module.exports = { PRICING, estimateFare };
