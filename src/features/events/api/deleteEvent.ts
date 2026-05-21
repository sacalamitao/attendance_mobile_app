import { supabase } from "../../../core/config/supabase";

export async function deleteEvent(eventId: string) {
  const { error: joinError } = await supabase.from("activity_attendees").delete().eq("activity_id", eventId);
  if (joinError) throw joinError;

  const { error } = await supabase.from("activities").delete().eq("id", eventId);
  if (error) throw error;

  return eventId;
}
