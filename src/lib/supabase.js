import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_MOUNTAIN_MAIL_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_MOUNTAIN_MAIL_SUPABASE_PUBLISHABLE_KEY;

export const isMountainMailSignupEnabled = import.meta.env.VITE_MOUNTAIN_MAIL_SIGNUP_ENABLED === "true";
export const isMountainMailAuthConfigured = Boolean(supabaseUrl && supabasePublishableKey);

// The public publishable key is safe for browser use; all mail data remains protected by RLS.
export const mountainMailSupabase = isMountainMailAuthConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
