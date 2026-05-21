import React from "react";

import type { RegisteredAttendee } from "../types";
import { getMasterAttendees } from "../utils/masterAttendees";

export function useRegisteredAttendees(attendees: RegisteredAttendee[], query: string) {
  return React.useMemo(() => {
    const masterAttendees = getMasterAttendees(attendees);
    const searchQuery = query.trim().toLowerCase();

    if (!searchQuery) return masterAttendees;

    return masterAttendees.filter((attendee) => {
      return `${attendee.fullName} ${attendee.email ?? ""} ${attendee.phone ?? ""} ${attendee.type ?? ""}`
        .toLowerCase()
        .includes(searchQuery);
    });
  }, [attendees, query]);
}
