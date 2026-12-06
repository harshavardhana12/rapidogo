const { supabaseAdmin } = require("../config/supabase");
const { asyncHandler } = require("../middleware/errorHandler");

async function ensureProfile(user) {
  const { data } = await supabaseAdmin.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (data) return data;
  const m = user.user_metadata || {};
  const { data: created, error } = await supabaseAdmin.from("profiles")
    .insert({ id: user.id, email: user.email, full_name: m.full_name || "", phone: m.phone || null }).select().single();
  if (error) throw error;
  return created;
}
exports.getProfile = asyncHandler(async (req, res) => res.json({ profile: await ensureProfile(req.user) }));
exports.updateProfile = asyncHandler(async (req, res) => {
  await ensureProfile(req.user);
  const u = {};
  if (req.body.fullName !== undefined) u.full_name = req.body.fullName.trim();
  if (req.body.phone !== undefined) u.phone = req.body.phone.trim();
  if (req.body.avatarUrl !== undefined) u.avatar_url = req.body.avatarUrl;
  const { data, error } = await supabaseAdmin.from("profiles").update(u).eq("id", req.user.id).select().single();
  if (error) throw error;
  res.json({ profile: data });
});
