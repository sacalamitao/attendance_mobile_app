import * as XLSX from "xlsx";

import type { ActivityAttendee } from "../../attendance/types";
import type { EventItem } from "../store/eventsSlice";
import { formatEventDate } from "./eventDate";

export function buildEventAttendanceRows(event: EventItem, activityAttendees: ActivityAttendee[]) {
  const checkedInAttendees = activityAttendees.filter(
    (activityAttendee) => activityAttendee.activityId === event.id && activityAttendee.checkedIn
  );
  const groupedAttendees = checkedInAttendees.reduce<Record<string, ActivityAttendee[]>>((groups, activityAttendee) => {
    const type = activityAttendee.attendee?.type || "Unspecified";
    groups[type] = groups[type] ?? [];
    groups[type].push(activityAttendee);
    return groups;
  }, {});

  const rows: string[][] = [
    ["Event", event.title],
    ["Event Date", formatEventDate(event.date)],
    ["Location", event.location ?? ""],
    ["Total Attendees", String(checkedInAttendees.length)],
    [],
    ["Type", "Full Name", "Email", "Phone", "Attendance Time"],
  ];

  Object.entries(groupedAttendees).forEach(([type, group]) => {
    rows.push([`${type} Total`, String(group.length)]);
    group.forEach((activityAttendee) => {
      const attendee = activityAttendee.attendee;
      if (!attendee) return;

      rows.push([
        type,
        attendee.fullName,
        attendee.email ?? "",
        attendee.phone ?? "",
        activityAttendee.checkedInAt ? new Date(activityAttendee.checkedInAt).toLocaleString() : "",
      ]);
    });
    rows.push([]);
  });

  return rows;
}

export function buildEventAttendanceCsv(event: EventItem, activityAttendees: ActivityAttendee[]) {
  const rows = buildEventAttendanceRows(event, activityAttendees);
  return rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
}

export function buildEventAttendanceWorkbookBase64(event: EventItem, activityAttendees: ActivityAttendee[]) {
  const rows = buildEventAttendanceRows(event, activityAttendees);
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();

  worksheet["!cols"] = [{ wch: 20 }, { wch: 28 }, { wch: 28 }, { wch: 18 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

  return XLSX.write(workbook, { bookType: "xlsx", type: "base64" }) as string;
}

function escapeCsvValue(value: string) {
  if (!/[",\n]/.test(value)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}
