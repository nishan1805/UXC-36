import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const configured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Build a client without throwing during import.
 * Home and register must still render when Supabase is unconfigured or paused.
 * Admin requests fail on their own when the project cannot be reached.
 */
function createSupabaseClient(): SupabaseClient {
  const url = supabaseUrl || "https://example.invalid";
  const key = supabaseAnonKey || "public-anon-key";
  const options = {
    auth: {
      persistSession: configured,
      autoRefreshToken: configured,
      detectSessionInUrl: configured,
    },
  };

  try {
    return createClient(url, key, options);
  } catch (error) {
    console.error(error);
    return createClient("https://example.invalid", "public-anon-key", {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
}

export const supabase = createSupabaseClient();
