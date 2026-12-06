
import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function createAuthenticatedSupabase(
  request: NextRequest
) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return {
      supabase: null,
      user: null,
      error: "Authentication required.",
    };
  }

  const accessToken = authorization.slice(7).trim();

  if (!accessToken) {
    return {
      supabase: null,
      user: null,
      error: "Authentication required.",
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Supabase environment variables are missing.");

    return {
      supabase: null,
      user: null,
      error: "Server configuration error.",
    };
  }

  const supabase = createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return {
      supabase: null,
      user: null,
      error: "Invalid or expired session.",
    };
  }

  return {
    supabase,
    user,
    error: null,
  };
}