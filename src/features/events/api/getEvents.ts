import { supabase } from "../../../core/config/supabase";
import { EventSchema } from "../schemas/event.schema";

export async function getEvents() {
  const { data, error } = await supabase.from("activities").select("*").order("activity_date", { ascending: true });

  if (error) throw error;
  return EventSchema.array().parse(data ?? []);
}
