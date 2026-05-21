import { supabase } from "../../../core/config/supabase";

export async function deleteAttendee(attendeeId: string) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("You must be signed in to delete an attendee.");
  }

  const { error: activityAttendeesError } = await supabase
    .from("activity_attendees")
    .delete()
    .eq("attendee_id", attendeeId);

  if (activityAttendeesError) throw activityAttendeesError;

  const { error } = await supabase
    .from("attendees")
    .delete()
    .eq("id", attendeeId)
    .eq("user_id", user.id);

  if (error) throw error;

  return {
    success: true,
  };
}
