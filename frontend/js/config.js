/* ===== PUT YOUR OWN PUBLIC SUPABASE VALUES HERE =====
   Supabase Dashboard > Project Settings > API
   Only the anon/publishable key goes here. NEVER put the service-role key in frontend files. */
window.RAPIDOGO_CONFIG = {
  SUPABASE_URL: "YOUR_SUPABASE_URL",
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_KEY",
  API_BASE_URL: "",   // "" = same server (backend serves the frontend). Use "http://localhost:5000" if hosting the frontend separately.
  AVATAR_BUCKET: "avatars",
  PRICING: { // estimate only; the backend recalculates the official estimate
    bike:{base:20,perKm:7,min:30}, auto:{base:30,perKm:12,min:40}, cab:{base:50,perKm:16,min:80},
    parcel:{base:30,perKm:8,perKg:5,min:50}
  }
};
