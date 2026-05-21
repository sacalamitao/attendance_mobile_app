import { supabase } from "../../../core/config/supabase";
import { EventSchema } from "../schemas/event.schema";

export async function closeEvent(eventId: string) {
  const closedAt = new Date().toISOString();

  const { data, error } = await supabase
    .from("activities")
    .update({ status: "closed", closed_at: closedAt, updated_at: closedAt } as never)
    .eq("id", eventId)
    .select("*")
    .single();

  if (error) throw error;
  return EventSchema.parse(data);
}
