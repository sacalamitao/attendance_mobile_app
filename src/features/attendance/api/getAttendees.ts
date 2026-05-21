import { supabase } from "../../../core/config/supabase";
import { AttendeeSchema } from "../schemas/attendee.schema";

export async function getAttendees() {
  const { data, error } = await supabase.from("attendees").select("*").order("created_at", { ascending: false });

  if (error) throw error;
  return AttendeeSchema.array().parse(data ?? []);
}
