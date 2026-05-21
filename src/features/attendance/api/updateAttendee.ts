import { supabase } from "../../../core/config/supabase";
import { AttendeeSchema } from "../schemas/attendee.schema";
import type { CreateAttendeePayload } from "../types";

export async function updateAttendee(attendeeId: string, payload: CreateAttendeePayload) {
  const { data, error } = await supabase
    .from("attendees")
    .update({
      full_name: payload.fullName,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      type: payload.type,
      birthdate: payload.birthdate,
      address: payload.address ?? null,
      updated_at: new Date().toISOString(),
    } as never)
    .eq("id", attendeeId)
    .select("*")
    .single();

  if (error) throw error;
  return AttendeeSchema.parse(data);
}
