import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { closeEventThunk, createEventThunk, deleteEventThunk, fetchEvents, updateEventThunk } from "./eventsThunks";

export interface EventItem {
  closedAt?: string;
  id: string;
  title: string;
  description?: string;
  location?: string;
  status?: string;
  date: string;
}

export interface EventsState {
  items: EventItem[];
  loading: boolean;
  error: string | null;
}

const initialState: EventsState = {
  items: [],
  loading: false,
  error: null,
};

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    setEvents(state, action: PayloadAction<EventItem[]>) {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to load events";
      })
      .addCase(createEventThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEventThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(createEventThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to create event";
      })
      .addCase(closeEventThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(closeEventThunk.fulfilled, (state, action) => {
        state.loading = false;
        const eventIndex = state.items.findIndex((event) => event.id === action.payload.id);
        if (eventIndex >= 0) {
          state.items[eventIndex] = action.payload;
        }
      })
      .addCase(closeEventThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to close event";
      })
      .addCase(updateEventThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEventThunk.fulfilled, (state, action) => {
        state.loading = false;
        const eventIndex = state.items.findIndex((event) => event.id === action.payload.id);
        if (eventIndex >= 0) {
          state.items[eventIndex] = action.payload;
        }
      })
      .addCase(updateEventThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to update event";
      })
      .addCase(deleteEventThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEventThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((event) => event.id !== action.payload);
      })
      .addCase(deleteEventThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to delete event";
      });
  },
});

export const { setEvents } = eventsSlice.actions;
export default eventsSlice.reducer;
