import { createAsyncThunk } from "@reduxjs/toolkit";
import { closeEvent } from "../api/closeEvent";
import { createEvent } from "../api/createEvent";
import { deleteEvent } from "../api/deleteEvent";
import { getEvents } from "../api/getEvents";
import { updateEvent } from "../api/updateEvent";
import type { Event } from "../schemas/event.schema";

export const fetchEvents = createAsyncThunk("events/fetchEvents", async () => {
  return await getEvents();
});

export const createEventThunk = createAsyncThunk("events/createEvent", async (payload: Omit<Event, "id">) => {
  return await createEvent(payload);
});

export const closeEventThunk = createAsyncThunk("events/closeEvent", async (eventId: string) => {
  return await closeEvent(eventId);
});

export const updateEventThunk = createAsyncThunk(
  "events/updateEvent",
  async (payload: { eventId: string; event: Omit<Event, "id"> }) => {
    return await updateEvent(payload.eventId, payload.event);
  }
);

export const deleteEventThunk = createAsyncThunk("events/deleteEvent", async (eventId: string) => {
  return await deleteEvent(eventId);
});
