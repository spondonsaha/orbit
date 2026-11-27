import { describe, expect, it } from "vitest";
import { buildAvailability, nextReferenceCode } from "@/lib/slots";

const slots = [
  { slotTime: "10:00", isActive: true, maxBookings: 3 },
  { slotTime: "11:00", isActive: true, maxBookings: 3 },
  { slotTime: "12:00", isActive: false, maxBookings: 3 },
];

describe("buildAvailability", () => {
  it("disables full and inactive slots", () => {
    const result = buildAvailability(
      "2099-01-15",
      slots,
      [],
      [{ preferredTime: "11:00", count: 3 }],
      new Date("2099-01-14T00:00:00Z"),
    );
    expect(result.slots.find((slot) => slot.time === "10:00")?.available).toBe(true);
    expect(result.slots.find((slot) => slot.time === "11:00")?.available).toBe(false);
    expect(result.slots.find((slot) => slot.time === "12:00")?.available).toBe(false);
  });

  it("disables every slot on a blocked day", () => {
    const result = buildAvailability(
      "2099-01-15",
      slots,
      [{ date: "2099-01-15", reason: "Office closed" }],
      [],
      new Date("2099-01-14T00:00:00Z"),
    );
    expect(result.blocked).toBe(true);
    expect(result.slots.every((slot) => !slot.available)).toBe(true);
    expect(result.reason).toBe("Office closed");
  });

  it("disables past dates and past times today", () => {
    const past = buildAvailability("2020-01-01", slots, [], [], new Date("2099-01-15T00:00:00Z"));
    expect(past.slots.every((slot) => !slot.available)).toBe(true);

    const today = buildAvailability(
      "2099-01-15",
      slots,
      [],
      [],
      new Date("2099-01-15T09:30:00Z"),
    );
    expect(today.slots.find((slot) => slot.time === "10:00")?.available).toBe(false);
  });

  it("formats reference codes", () => {
    expect(nextReferenceCode(2099, 123)).toBe("OC-2099-000123");
  });
});
