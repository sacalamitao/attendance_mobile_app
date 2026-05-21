import { supabase } from "../../../core/config/supabase";
import { AttendeeSchema } from "../schemas/attendee.schema";
import { ActivityAttendeeSchema } from "../schemas/activityAttendee.schema";

export async function getActivityAttendees() {
  const { data, error } = await supabase
    .from("activity_attendees")
    .select("*, attendee:attendees(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return ActivityAttendeeSchema.array().parse(data ?? []);
}

export async function addActivityAttendee(activityId: string, attendeeId: string, checkedIn = true) {
  const existingActivityAttendee = await findActivityAttendee(activityId, attendeeId);

  if (existingActivityAttendee) {
    if (!checkedIn || existingActivityAttendee.checkedIn) {
      return existingActivityAttendee;
    }

    return await updateActivityAttendeeCheckIn(existingActivityAttendee.id, true);
  }

  const timestamp = new Date().toISOString();
  const { data, error } = await supabase
    .from("activity_attendees")
    .insert({
      activity_id: activityId,
      attendee_id: attendeeId,
      checked_in: checkedIn,
      checked_in_at: checkedIn ? timestamp : null,
    } as never)
    .select("*, attendee:attendees(*)")
    .single();

  if (error) throw error;
  return ActivityAttendeeSchema.parse(data);
}

export async function updateActivityAttendeeCheckIn(activityAttendeeId: string, checkedIn: boolean) {
  const timestamp = new Date().toISOString();
  const { data, error } = await supabase
    .from("activity_attendees")
    .update({ checked_in: checkedIn, checked_in_at: checkedIn ? timestamp : null } as never)
    .eq("id", activityAttendeeId)
    .select("*, attendee:attendees(*)")
    .single();

  if (error) throw error;
  return ActivityAttendeeSchema.parse(data);
}

export async function removeActivityAttendee(activityAttendeeId: string) {
  const { error } = await supabase.from("activity_attendees").delete().eq("id", activityAttendeeId);

  if (error) throw error;
  return activityAttendeeId;
}

export async function checkInActivityAttendeeByQrCode(activityId: string, qrcode: string) {
  const { data: attendee, error: attendeeError } = await supabase
    .from("attendees")
    .select("*")
    .eq("qrcode", qrcode)
    .limit(1)
    .maybeSingle();

  if (attendeeError) throw attendeeError;
  if (!attendee) throw new Error("No registered attendee found for this QR code.");

  const registeredAttendee = AttendeeSchema.parse(attendee);
  return await addActivityAttendee(activityId, registeredAttendee.id, true);
}

async function findActivityAttendee(activityId: string, attendeeId: string) {
  const { data, error } = await supabase
    .from("activity_attendees")
    .select("*, attendee:attendees(*)")
    .eq("activity_id", activityId)
    .eq("attendee_id", attendeeId)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return ActivityAttendeeSchema.parse(data);
}
