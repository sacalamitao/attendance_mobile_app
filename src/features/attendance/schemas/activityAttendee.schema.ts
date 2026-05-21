import { z } from "zod";

import { AttendeeSchema } from "./attendee.schema";

export const ActivityAttendeeSchema = z
  .object({
    id: z.string(),
    activity_id: z.string(),
    attendee_id: z.string(),
    checked_in: z.boolean().nullable().optional(),
    checked_in_at: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    created_at: z.string().optional(),
    attendee: AttendeeSchema.optional(),
    attendees: AttendeeSchema.optional(),
  })
  .transform((activityAttendee) => ({
    id: activityAttendee.id,
    activityId: activityAttendee.activity_id,
    attendeeId: activityAttendee.attendee_id,
    checkedIn: Boolean(activityAttendee.checked_in),
    ...(activityAttendee.checked_in_at ? { checkedInAt: activityAttendee.checked_in_at } : {}),
    ...(activityAttendee.created_at ? { createdAt: activityAttendee.created_at } : {}),
    ...(activityAttendee.attendee ?? activityAttendee.attendees
      ? { attendee: activityAttendee.attendee ?? activityAttendee.attendees }
      : {}),
  }));

export type ActivityAttendee = z.infer<typeof ActivityAttendeeSchema>;
