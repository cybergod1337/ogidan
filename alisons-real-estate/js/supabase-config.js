/* ============================================================
   ALI & SONS LTD — Supabase connection config
   The publishable key below is safe to expose in front-end code
   (that's what it's designed for) as long as Row Level Security
   policies are set on every table — which the provided SQL
   schema already does.
   ============================================================ */

const SUPABASE_URL = "https://fjztnxmmczezpqzwckno.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__FEzMtdI3BlDCnRz8NuUVA_C3W5EdZm";

/* If the Supabase CDN script fails to load (blocked network, offline, a bad
   day for jsDelivr), `window.supabase` is undefined. Creating the client
   would throw here and take every later script on the page down with it —
   including the navigation and the rendering code. Instead we fall back to a
   stub whose every call rejects: getProperties()/getProjects() already catch
   that and serve the bundled sample data, so the public site still renders,
   and the admin dashboard reports a clear error rather than a blank page. */
const supabaseClient = (function(){
  if(window.supabase && typeof window.supabase.createClient === "function"){
    return window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }

  console.error("Supabase client library did not load — falling back to offline mode.");
  const offline = () => Promise.reject(new Error("Database connection unavailable."));
  const table = {
    select(){ return this; },
    order: offline,
    eq: offline,
    insert: offline,
    upsert: offline,
    delete(){ return this; }
  };
  return {
    __offline: true,
    from: () => table,
    auth: {
      getSession: () => Promise.resolve({ data:{ session:null } }),
      signInWithPassword: () => Promise.resolve({ error:{ message:"Database connection unavailable. Check your internet connection and reload." } }),
      signOut: () => Promise.resolve({})
    },
    storage: { from: () => ({ upload: offline, getPublicUrl: () => ({ data:{ publicUrl:"" } }), remove: offline }) }
  };
})();
