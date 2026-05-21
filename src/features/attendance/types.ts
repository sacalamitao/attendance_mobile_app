export interface AttendanceItem {
  attendeeId: string;
  eventId: string;
  timestamp: string;
  synced: boolean;
}

export interface RegisteredAttendee {
  id: string;
  userId: string;
  fullName: string;
  email?: string;
  phone?: string;
  type: string;
  qrcode: string;
  birthdate: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityAttendee {
  id: string;
  activityId: string;
  attendeeId: string;
  attendee?: RegisteredAttendee;
  checkedIn: boolean;
  checkedInAt?: string;
  createdAt?: string;
}

export interface CreateAttendeePayload {
  address?: string;
  birthdate: string;
  email?: string;
  fullName: string;
  phone?: string;
  qrcode: string;
  type: string;
}
