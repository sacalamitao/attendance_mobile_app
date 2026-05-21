import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  addActivityAttendee,
  checkInActivityAttendeeByQrCode,
  getActivityAttendees,
  removeActivityAttendee,
  updateActivityAttendeeCheckIn,
} from "./api/activityAttendees";
import { createAttendee } from "./api/createAttendee";
import { deleteAttendee as deleteMasterAttendee } from "./api/deleteAttendee";
import { getAttendees } from "./api/getAttendees";
import { updateAttendee } from "./api/updateAttendee";
import type { CreateAttendeePayload } from "./types";

export const syncAttendanceQueue = createAsyncThunk(
  "attendance/syncQueue",
  async () => {
    return true;
  }
);

export const fetchAttendees = createAsyncThunk("attendance/fetchAttendees", async () => {
  return await getAttendees();
});

export const fetchActivityAttendees = createAsyncThunk("attendance/fetchActivityAttendees", async () => {
  return await getActivityAttendees();
});

export const createAttendeeThunk = createAsyncThunk(
  "attendance/createAttendee",
  async (payload: CreateAttendeePayload) => {
    return await createAttendee(payload);
  }
);

export const deleteAttendeeThunk = createAsyncThunk(
  "attendance/deleteAttendee",
  async (attendeeId: string) => {
    await deleteMasterAttendee(attendeeId);
    return attendeeId;
  }
);

export const updateAttendeeThunk = createAsyncThunk(
  "attendance/updateAttendee",
  async (payload: { attendeeId: string; attendee: CreateAttendeePayload }) => {
    return await updateAttendee(payload.attendeeId, payload.attendee);
  }
);

export const addActivityAttendeeThunk = createAsyncThunk(
  "attendance/addActivityAttendee",
  async (payload: { activityId: string; attendeeId: string; checkedIn?: boolean }) => {
    return await addActivityAttendee(payload.activityId, payload.attendeeId, payload.checkedIn ?? true);
  }
);

export const updateActivityAttendeeCheckInThunk = createAsyncThunk(
  "attendance/updateActivityAttendeeCheckIn",
  async (payload: { activityAttendeeId: string; checkedIn: boolean }) => {
    return await updateActivityAttendeeCheckIn(payload.activityAttendeeId, payload.checkedIn);
  }
);

export const removeActivityAttendeeThunk = createAsyncThunk(
  "attendance/removeActivityAttendee",
  async (activityAttendeeId: string) => {
    return await removeActivityAttendee(activityAttendeeId);
  }
);

export const checkInActivityAttendeeByQrCodeThunk = createAsyncThunk(
  "attendance/checkInActivityAttendeeByQrCode",
  async (payload: { activityId: string; qrcode: string }) => {
    return await checkInActivityAttendeeByQrCode(payload.activityId, payload.qrcode);
  }
);
