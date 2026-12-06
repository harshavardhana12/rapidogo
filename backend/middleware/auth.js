const { supabaseAdmin } = require("../config/supabase");
// Verifies the Supabase access token sent by the frontend and attaches req.user.
module.exports = async function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) return res.status(401).json({ message: "Invalid or expired session" });
  req.user = data.user;
  next();
};
