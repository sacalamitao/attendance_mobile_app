import type { RegisteredAttendee } from "../types";

export function getMasterAttendees(attendees: RegisteredAttendee[]) {
  const deduped = new Map<string, RegisteredAttendee>();

  attendees.forEach((attendee) => {
    const key = getAttendeeIdentityKey(attendee);
    const existingAttendee = deduped.get(key);

    if (!existingAttendee || isNewerAttendee(attendee, existingAttendee)) {
      deduped.set(key, attendee);
    }
  });

  return Array.from(deduped.values()).sort((firstAttendee, secondAttendee) =>
    firstAttendee.fullName.localeCompare(secondAttendee.fullName)
  );
}

export function getAttendeeIdentityKey(attendee: Pick<RegisteredAttendee, "email" | "fullName" | "phone" | "qrcode">) {
  if (attendee.qrcode) return `qr:${attendee.qrcode}`;
  if (attendee.email) return `email:${attendee.email.toLowerCase()}`;
  if (attendee.phone) return `phone:${attendee.phone}`;
  return `name:${attendee.fullName.trim().toLowerCase()}`;
}

function isNewerAttendee(attendee: RegisteredAttendee, existingAttendee: RegisteredAttendee) {
  const attendeeTimestamp = new Date(attendee.updatedAt ?? attendee.createdAt ?? "").getTime();
  const existingTimestamp = new Date(existingAttendee.updatedAt ?? existingAttendee.createdAt ?? "").getTime();

  return (Number.isNaN(attendeeTimestamp) ? 0 : attendeeTimestamp) > (Number.isNaN(existingTimestamp) ? 0 : existingTimestamp);
}
