import { z } from "zod";

export const PHONE_PATTERN = /^(?:\+8801[3-9]\d{8}|01[3-9]\d{8})$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isBookableDate(value: string, now: Date = new Date()): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  if (parsed.toISOString().slice(0, 10) !== value) return false;
  return value >= todayIso(now);
}

export const appointmentFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Name must be 80 characters or fewer."),
  phone: z.string().trim().regex(PHONE_PATTERN, "Use 01XXXXXXXXX or +8801XXXXXXXXX."),
  email: z
    .string()
    .trim()
    .refine((value) => value === "" || z.string().email().safeParse(value).success, {
      message: "Enter a valid email address or leave this blank.",
    }),
  projectId: z.string().min(1, "Please select a project."),
  interest: z.enum(["SHARES", "FLATS", "PLOTS"]),
  preferredDate: z
    .string()
    .regex(DATE_PATTERN, "Choose a valid date.")
    .refine((value) => isBookableDate(value), "Choose today or a future date."),
  preferredTime: z.string().regex(TIME_PATTERN, "Choose an available time."),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Please agree to be contacted about your enquiry." }),
  }),
  website: z.string().max(0, "Bot submission detected.").optional().default(""),
});

export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;
export type AppointmentInterest = AppointmentFormValues["interest"];

export const availabilityQuerySchema = z.object({
  date: z.string().regex(DATE_PATTERN, "Use YYYY-MM-DD."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const appointmentStatusSchema = z.enum([
  "PENDING",
  "CONTACTED",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
]);

export const adminAppointmentQuerySchema = z.object({
  status: appointmentStatusSchema.optional(),
  projectId: z.string().optional(),
  from: z.string().regex(DATE_PATTERN).optional(),
  to: z.string().regex(DATE_PATTERN).optional(),
  search: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(20),
  format: z.enum(["json", "csv"]).default("json"),
});

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(1).max(160),
  developer: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().min(1).max(2000),
  helperText: z.string().trim().min(1).max(240),
  status: z.enum(["ONGOING", "UPCOMING", "COMPLETED"]),
  locationText: z.string().trim().min(1).max(160),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  heroImageUrl: z.string().trim().min(1).max(500),
  heroImageAlt: z.string().trim().min(1).max(240),
  gallery: z.string().optional(),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(300).optional().or(z.literal("")),
  displayOrder: z.coerce.number().int().min(0).max(9999),
  isPublished: z.coerce.boolean(),
});

export const timeSlotInputSchema = z.object({
  slotTime: z.string().regex(TIME_PATTERN, "Use HH:mm."),
  isActive: z.coerce.boolean(),
  maxBookings: z.coerce.number().int().min(1).max(100),
});

export const blockedDateInputSchema = z.object({
  date: z.string().regex(DATE_PATTERN, "Use YYYY-MM-DD."),
  reason: z.string().trim().max(240).optional().or(z.literal("")),
});
