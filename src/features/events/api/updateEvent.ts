import { supabase } from "../../../core/config/supabase";
import { EventSchema, type Event } from "../schemas/event.schema";

export async function updateEvent(eventId: string, payload: Omit<Event, "id">) {
  const { data, error } = await supabase
    .from("activities")
    .update({
      title: payload.title,
      description: payload.description ?? null,
      location: payload.location ?? null,
      activity_date: payload.date,
      updated_at: new Date().toISOString(),
    } as never)
    .eq("id", eventId)
    .select("*")
    .single();

  if (error) throw error;
  return EventSchema.parse(data);
}
