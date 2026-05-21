import { z } from "zod";

export const EventSchema = z
  .object({
    id: z.string(),
    title: z.string().min(1),
    description: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    location: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    date: z.string().optional(),
    activity_date: z.string().optional(),
    closed_at: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
    status: z
      .string()
      .nullable()
      .transform((value) => value ?? undefined)
      .optional(),
  })
  .transform((activity) => ({
    id: activity.id,
    title: activity.title,
    ...(activity.description ? { description: activity.description } : {}),
    ...(activity.location ? { location: activity.location } : {}),
    ...(activity.closed_at ? { closedAt: activity.closed_at } : {}),
    ...(activity.status ? { status: activity.status } : {}),
    date: activity.date ?? activity.activity_date ?? "",
  }));

export type Event = z.infer<typeof EventSchema>;
