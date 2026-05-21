import { supabase } from "../../../core/config/supabase";
import type { ProfileRecord } from "../types";

export async function getProfile() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("You must be signed in to view your profile.");

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapProfile(data);
}

function mapProfile(profile: {
  id: string;
  email?: string | null;
  full_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}): ProfileRecord {
  return {
    id: profile.id,
    ...(profile.email ? { email: profile.email } : {}),
    ...(profile.full_name ? { fullName: profile.full_name } : {}),
    ...(profile.created_at ? { createdAt: profile.created_at } : {}),
    ...(profile.updated_at ? { updatedAt: profile.updated_at } : {}),
  };
}
