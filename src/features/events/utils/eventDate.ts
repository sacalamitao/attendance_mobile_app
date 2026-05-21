import type { EventItem } from "../store/eventsSlice";
import { getEventFilter } from "./eventFilters";

export function formatDateForEventInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatTimeForEventInput(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function getEventDateFromInput(date: string, time: string) {
  return new Date(`${date}T${time}:00`);
}

export function formatEventDate(date: string) {
  const eventDate = new Date(date);

  if (Number.isNaN(eventDate.getTime())) {
    return "Date pending";
  }

  return eventDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatEventTime(date: string) {
  const eventDate = new Date(date);

  if (Number.isNaN(eventDate.getTime())) {
    return "Time pending";
  }

  return eventDate.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getEventSuggestionLabel(event: EventItem) {
  const status = getEventFilter(event);
  return `${status} • ${formatEventDate(event.date)}`;
}
