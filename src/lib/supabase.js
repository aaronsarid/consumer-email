import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_MOUNTAIN_MAIL_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_MOUNTAIN_MAIL_SUPABASE_PUBLISHABLE_KEY;

const signupEnabled = import.meta.env.VITE_MOUNTAIN_MAIL_SIGNUP_ENABLED === "true";
export const isMountainMailAuthConfigured = Boolean(supabaseUrl && supabasePublishableKey && signupEnabled);

// Fail closed until a dedicated Mountain Mail project is configured.
// Never put a service-role or secret key in this client-side app.
export const mountainMailSupabase = isMountainMailAuthConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;

