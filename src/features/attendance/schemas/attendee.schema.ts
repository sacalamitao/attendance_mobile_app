import { z } from "zod";

export const AttendeeSchema = z
  .object({
    id: z.string(),
    user_id: z.string(),
    full_name: z.string().min(1),
    email: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    phone: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    checked_in: z.boolean().nullable().optional(),
    checked_in_at: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    type: z
      .string()
      .nullable()
      .transform((value) => value?.trim() || "Unspecified")
      .optional(),
    qrcode: z.string().min(1),
    birthdate: z.string().min(1),
    address: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .transform((attendee) => ({
    id: attendee.id,
    userId: attendee.user_id,
    fullName: attendee.full_name,
    ...(attendee.email ? { email: attendee.email } : {}),
    ...(attendee.phone ? { phone: attendee.phone } : {}),
    type: attendee.type ?? "Unspecified",
    qrcode: attendee.qrcode,
    birthdate: attendee.birthdate,
    ...(attendee.address ? { address: attendee.address } : {}),
    ...(attendee.created_at ? { createdAt: attendee.created_at } : {}),
    ...(attendee.updated_at ? { updatedAt: attendee.updated_at } : {}),
  }));

export type Attendee = z.infer<typeof AttendeeSchema>;
