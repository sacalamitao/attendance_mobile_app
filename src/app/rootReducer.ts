import { combineReducers } from "@reduxjs/toolkit";

import authReducer from "../features/auth/store/authSlice";
import eventsReducer from "../features/events/store/eventsSlice";
import attendanceReducer from "../features/attendance/attendanceSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  events: eventsReducer,
  attendance: attendanceReducer,
});
