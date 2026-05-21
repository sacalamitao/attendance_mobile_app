import { supabase } from "../../../core/config/supabase";
import { AttendeeSchema } from "../schemas/attendee.schema";
import type { CreateAttendeePayload } from "../types";

export async function createAttendee(payload: CreateAttendeePayload) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("You must be signed in to create an attendee.");

  const existingAttendee = await findMasterAttendee({
    email: payload.email,
    fullName: payload.fullName,
    phone: payload.phone,
    qrcode: payload.qrcode,
    userId: user.id,
  });

  if (existingAttendee) {
    return existingAttendee;
  }

  const { data, error } = await supabase
    .from("attendees")
    .insert({
      user_id: user.id,
      full_name: payload.fullName,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      type: payload.type,
      qrcode: payload.qrcode,
      birthdate: payload.birthdate,
      address: payload.address ?? null,
    } as never)
    .select("*")
    .single();

  if (error) throw error;
  return AttendeeSchema.parse(data);
}

async function findMasterAttendee({
  email,
  fullName,
  phone,
  qrcode,
  userId,
}: {
  email?: string;
  fullName: string;
  phone?: string;
  qrcode?: string;
  userId: string;
}) {
  const lookups = [
    email ? { column: "email", value: email } : null,
    phone ? { column: "phone", value: phone } : null,
    { column: "full_name", value: fullName },
    qrcode ? { column: "qrcode", value: qrcode } : null,
  ].filter((lookup): lookup is { column: string; value: string } => Boolean(lookup?.value.trim()));

  for (const lookup of lookups) {
    const { data, error } = await supabase
      .from("attendees")
      .select("*")
      .eq("user_id", userId)
      .eq(lookup.column, lookup.value.trim())
      .limit(1);

    if (error) throw error;
    if (data?.[0]) {
      return AttendeeSchema.parse(data[0]);
    }
  }

  return null;
}
