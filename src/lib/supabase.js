import { createClient } from "@supabase/supabase-js";

// Same Supabase project as revu-app. Anon key only — never the service role key.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);
