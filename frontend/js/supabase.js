const CFG = window.RAPIDOGO_CONFIG;
const CONFIGURED = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.startsWith("YOUR_") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.startsWith("YOUR_");
const sb = CONFIGURED && window.supabase
  ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;
