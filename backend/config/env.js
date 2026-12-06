require("dotenv").config();
const required = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
const missing = required.filter(k => !process.env[k] || process.env[k].startsWith("YOUR"));
if (missing.length) {
  console.error("Missing/placeholder values in backend/.env: " + missing.join(", "));
  console.error("Copy .env.example to .env and fill in your Supabase credentials.");
  process.exit(1);
}
module.exports = {
  PORT: process.env.PORT || 5000,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean)
};
