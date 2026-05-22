import type { RegisteredAttendee } from "../../attendance/types";
import type { EventItem } from "../../events/store/eventsSlice";
import { getEventFilter } from "../../events/utils/eventFilters";

const EVENT_ACCENTS = ["#ABCAAF", "#7EAA84", "#5B8C62", "#507F57", "#3B5A40", "#324936"];

export function getTimestamp(value?: string) {
  const timestamp = value ? new Date(value).getTime() : Number.NaN;
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }

  return value.trim().slice(0, 2).toUpperCase() || "AT";
}

export function getDisplayName(email?: string) {
  if (!email) return "Explorer";

  const localPart = email.split("@")[0] ?? "";
  const words = localPart
    .replace(/[._-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "Explorer";

  return words
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

export function getAccent(name: string, fallbackIndex = 0) {
  const safeName = name.trim().toLowerCase();
  if (!safeName) return EVENT_ACCENTS[fallbackIndex % EVENT_ACCENTS.length];

  let hash = 0;
  for (let index = 0; index < safeName.length; index += 1) {
    hash = (hash * 31 + safeName.charCodeAt(index)) >>> 0;
  }

  return EVENT_ACCENTS[hash % EVENT_ACCENTS.length];
}

export function formatChartLabel(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "--";
  }

  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function sortEventsMostRecent(events: EventItem[]) {
  return events
    .filter((event) => !Number.isNaN(new Date(event.date).getTime()))
    .slice()
    .sort((first, second) => getTimestamp(second.closedAt ?? second.date) - getTimestamp(first.closedAt ?? first.date));
}

export function getFeaturedEvent(events: EventItem[]) {
  const validEvents = events.filter((event) => !Number.isNaN(new Date(event.date).getTime()));

  const ongoing = validEvents
    .filter((event) => getEventFilter(event) === "Ongoing")
    .sort((first, second) => getTimestamp(first.date) - getTimestamp(second.date));
  if (ongoing[0]) return ongoing[0];

  const upcoming = validEvents
    .filter((event) => getEventFilter(event) === "Upcoming")
    .sort((first, second) => getTimestamp(first.date) - getTimestamp(second.date));
  if (upcoming[0]) return upcoming[0];

  const closed = validEvents
    .filter((event) => getEventFilter(event) === "Closed")
    .sort((first, second) => getTimestamp(second.closedAt ?? second.date) - getTimestamp(first.closedAt ?? first.date));
  if (closed[0]) return closed[0];

  return null;
}

export function getEventAttendeeCount(eventId: string, activityAttendees: { activityId: string }[]) {
  return activityAttendees.filter((item) => item.activityId === eventId).length;
}

export function getRecentAttendees(attendees: RegisteredAttendee[]) {
  return attendees
    .slice()
    .sort((first, second) => getTimestamp(second.createdAt ?? second.updatedAt) - getTimestamp(first.createdAt ?? first.updatedAt))
    .filter((attendee) => attendee.fullName.trim().length > 0);
}
