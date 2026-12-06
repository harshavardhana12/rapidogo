const { createClient } = require("@supabase/supabase-js");
const env = require("./env");
// Admin client (service role): bypasses RLS, so every query MUST filter by the verified user id.
const supabaseAdmin = createClient(env.SUPABASE_URL, env.SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
module.exports = { supabaseAdmin };
