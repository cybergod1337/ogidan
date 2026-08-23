/* ============================================================
   ALI & SONS LTD — Supabase connection config
   The publishable key below is safe to expose in front-end code
   (that's what it's designed for) as long as Row Level Security
   policies are set on every table — which the provided SQL
   schema already does.
   ============================================================ */

const SUPABASE_URL = "https://fjztnxmmczezpqzwckno.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__FEzMtdI3BlDCnRz8NuUVA_C3W5EdZm";

/* If the Supabase library can't be reached (offline, blocked CDN, ad-blocker),
   we still want the public pages to render from the sample data in data.js
   rather than throwing before main.js ever runs. */
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;

if(!supabaseClient){
  console.warn("Supabase client unavailable — the site will render from local sample data.");
}
