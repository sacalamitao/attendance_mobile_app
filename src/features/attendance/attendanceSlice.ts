import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import {
  addActivityAttendeeThunk,
  checkInActivityAttendeeByQrCodeThunk,
  createAttendeeThunk,
  deleteAttendeeThunk,
  fetchActivityAttendees,
  fetchAttendees,
  removeActivityAttendeeThunk,
  updateAttendeeThunk,
  updateActivityAttendeeCheckInThunk,
} from "./attendanceThunks";
import type { ActivityAttendee, RegisteredAttendee } from "./types";

export interface AttendanceRecord {
  attendeeId: string;
  eventId: string;
  timestamp: string;
  synced: boolean;
}

export interface AttendanceState {
  activityAttendees: ActivityAttendee[];
  attendees: RegisteredAttendee[];
  error: string | null;
  loading: boolean;
  queue: AttendanceRecord[];
}

const initialState: AttendanceState = {
  activityAttendees: [],
  attendees: [],
  error: null,
  loading: false,
  queue: [],
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    enqueueAttendance(state, action: PayloadAction<AttendanceRecord>) {
      state.queue.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendees.fulfilled, (state, action) => {
        state.loading = false;
        state.attendees = action.payload;
      })
      .addCase(fetchAttendees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to load attendees";
      })
      .addCase(fetchActivityAttendees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivityAttendees.fulfilled, (state, action) => {
        state.loading = false;
        state.activityAttendees = action.payload;
      })
      .addCase(fetchActivityAttendees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to load event attendees";
      })
      .addCase(createAttendeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAttendeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        const existingIndex = state.attendees.findIndex((attendee) => attendee.id === action.payload.id);
        if (existingIndex >= 0) {
          state.attendees[existingIndex] = action.payload;
        } else {
          state.attendees.unshift(action.payload);
        }
      })
      .addCase(createAttendeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to create attendee";
      })
      .addCase(deleteAttendeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAttendeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.attendees = state.attendees.filter((attendee) => attendee.id !== action.payload);
        state.activityAttendees = state.activityAttendees.filter((activityAttendee) => activityAttendee.attendeeId !== action.payload);
      })
      .addCase(deleteAttendeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to delete attendee";
      })
      .addCase(updateAttendeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAttendeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        const existingIndex = state.attendees.findIndex((attendee) => attendee.id === action.payload.id);
        if (existingIndex >= 0) {
          state.attendees[existingIndex] = action.payload;
        }
      })
      .addCase(updateAttendeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to update attendee";
      })
      .addCase(addActivityAttendeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addActivityAttendeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        upsertActivityAttendee(state.activityAttendees, action.payload);
      })
      .addCase(addActivityAttendeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to add attendee to event";
      })
      .addCase(updateActivityAttendeeCheckInThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateActivityAttendeeCheckInThunk.fulfilled, (state, action) => {
        state.loading = false;
        upsertActivityAttendee(state.activityAttendees, action.payload);
      })
      .addCase(updateActivityAttendeeCheckInThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to update attendance";
      })
      .addCase(removeActivityAttendeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeActivityAttendeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.activityAttendees = state.activityAttendees.filter((activityAttendee) => activityAttendee.id !== action.payload);
      })
      .addCase(removeActivityAttendeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to remove attendee from event";
      })
      .addCase(checkInActivityAttendeeByQrCodeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkInActivityAttendeeByQrCodeThunk.fulfilled, (state, action) => {
        state.loading = false;
        upsertActivityAttendee(state.activityAttendees, action.payload);
      })
      .addCase(checkInActivityAttendeeByQrCodeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to scan attendee";
      });
  },
});

function upsertActivityAttendee(activityAttendees: ActivityAttendee[], activityAttendee: ActivityAttendee) {
  const existingIndex = activityAttendees.findIndex((item) => item.id === activityAttendee.id);

  if (existingIndex >= 0) {
    activityAttendees[existingIndex] = activityAttendee;
  } else {
    activityAttendees.unshift(activityAttendee);
  }
}

export const { enqueueAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;
