import type { RootState } from "../../app/store";

export const selectAttendanceQueue = (state: RootState) => state.attendance.queue;
export const selectRegisteredAttendees = (state: RootState) => state.attendance.attendees;
export const selectActivityAttendees = (state: RootState) => state.attendance.activityAttendees;
export const selectAttendanceLoading = (state: RootState) => state.attendance.loading;
