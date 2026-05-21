import type { EventItem } from "../store/eventsSlice";

export type EventFilter = "Upcoming" | "Ongoing" | "Closed";

export const EVENT_FILTERS: EventFilter[] = ["Upcoming", "Ongoing", "Closed"];

export function getEventTimestamp(event: EventItem) {
  const timestamp = new Date(event.date).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function getEventFilter(event: EventItem): EventFilter {
  if (event.status === "closed" || event.closedAt) {
    return "Closed";
  }

  const eventDate = new Date(event.date);

  if (Number.isNaN(eventDate.getTime())) {
    return "Upcoming";
  }

  const today = new Date();
  const isSameDay = eventDate.toDateString() === today.toDateString();

  if (isSameDay) return "Ongoing";
  return eventDate.getTime() > today.getTime() ? "Upcoming" : "Closed";
}
