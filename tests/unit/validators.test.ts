import { describe, expect, it } from "vitest";
import {
  appointmentFormSchema,
  blockedDateInputSchema,
  isBookableDate,
  projectInputSchema,
} from "@/lib/validators";

const validAppointment = {
  fullName: "Rahim Ahmed",
  phone: "01712345678",
  email: "",
  projectId: "b7a83f30-1111-4111-8111-111111111111",
  interest: "SHARES" as const,
  preferredDate: "2099-01-15",
  preferredTime: "11:00",
  consent: true as const,
  website: "",
};

describe("appointmentFormSchema", () => {
  it("accepts valid Bangladesh phone formats", () => {
    expect(appointmentFormSchema.safeParse(validAppointment).success).toBe(true);
    expect(
      appointmentFormSchema.safeParse({ ...validAppointment, phone: "+8801712345678" }).success,
    ).toBe(true);
  });

  it("rejects invalid phone numbers", () => {
    expect(
      appointmentFormSchema.safeParse({ ...validAppointment, phone: "12345" }).success,
    ).toBe(false);
  });

  it("requires consent and rejects filled honeypots", () => {
    expect(appointmentFormSchema.safeParse({ ...validAppointment, consent: false }).success).toBe(
      false,
    );
    expect(
      appointmentFormSchema.safeParse({ ...validAppointment, website: "spam" }).success,
    ).toBe(false);
  });

  it("rejects past and malformed dates", () => {
    expect(isBookableDate("2020-01-01", new Date("2026-01-01T00:00:00Z"))).toBe(false);
    expect(isBookableDate("2099-02-30")).toBe(false);
    expect(appointmentFormSchema.safeParse({ ...validAppointment, preferredDate: "2020-01-01" }).success).toBe(false);
  });
});

describe("admin validators", () => {
  it("requires SEO-friendly project slugs", () => {
    const base = {
      name: "Rupkotha",
      tagline: "WHERE YOUR STORY FINDS ITS SPACE",
      developer: "",
      description: "Description",
      helperText: "Helper",
      status: "ONGOING" as const,
      locationText: "Dhaka, Bangladesh",
      heroImageUrl: "/images/x.jpg",
      heroImageAlt: "Alt text",
      gallery: "[]",
      seoTitle: "",
      seoDescription: "",
      displayOrder: 1,
      isPublished: true,
    };
    expect(projectInputSchema.safeParse({ ...base, slug: "green-park" }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...base, slug: "Green Park" }).success).toBe(false);
  });

  it("validates blocked dates", () => {
    expect(blockedDateInputSchema.safeParse({ date: "2099-01-01", reason: "Holiday" }).success).toBe(true);
    expect(blockedDateInputSchema.safeParse({ date: "01-01-2099" }).success).toBe(false);
  });
});
