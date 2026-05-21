import { supabase } from "../../../core/config/supabase";
import { EventSchema, type Event } from "../schemas/event.schema";

export async function createEvent(payload: Omit<Event, "id">) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("You must be signed in to create an event.");

  const activityPayload = {
    title: payload.title,
    description: payload.description ?? null,
    location: payload.location ?? null,
    activity_date: payload.date,
    status: "open",
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("activities")
    .insert(activityPayload as never)
    .select("*")
    .single();

  if (error) throw error;
  return EventSchema.parse(data);
}
