"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputClasses } from "@/components/ui/FormField";

type Slot = { id: string; slotTime: string; isActive: boolean; maxBookings: number };
type BlockedDate = { id: string; date: string; reason: string | null };

export function ScheduleManager({
  slots,
  blockedDates,
}: {
  slots: Slot[];
  blockedDates: BlockedDate[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  async function send(body: object, method: "POST" | "PATCH" | "DELETE") {
    const response = await fetch("/api/admin/schedule", {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "DELETE" ? undefined : JSON.stringify(body),
    });
    if (response.ok) {
      setMessage("Saved.");
      router.refresh();
    } else {
      setMessage("Could not save. Check the values and try again.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-card border border-divider bg-white p-5">
        <h2 className="font-serif text-xl text-navy">Time slots</h2>
        <ul className="mt-4 divide-y divide-divider">
          {slots.map((slot) => (
            <li key={slot.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="w-16 font-medium text-navy">{slot.slotTime}</span>
              <label className="flex items-center gap-2 text-sm text-body-gray">
                <input
                  type="checkbox"
                  checked={slot.isActive}
                  onChange={(event) =>
                    void send(
                      { ...slot, id: slot.id, isActive: event.target.checked, kind: "slot" },
                      "PATCH",
                    )
                  }
                  className="h-5 w-5 accent-navy"
                />
                Active
              </label>
              <label className="text-xs text-body-gray">
                Max
                <input
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={slot.maxBookings}
                  onBlur={(event) => {
                    const value = Number(event.target.value);
                    if (value > 0 && value !== slot.maxBookings) {
                      void send({ ...slot, maxBookings: value, kind: "slot" }, "PATCH");
                    }
                  }}
                  className={`${inputClasses} ml-2 h-9 w-20 text-sm`}
                />
              </label>
            </li>
          ))}
        </ul>
        <form
          className="mt-5 flex flex-wrap items-end gap-3 border-t border-divider pt-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void send(
              {
                kind: "slot",
                slotTime: data.get("slotTime"),
                isActive: true,
                maxBookings: Number(data.get("maxBookings") ?? 3),
              },
              "POST",
            );
            event.currentTarget.reset();
          }}
        >
          <div>
            <label htmlFor="new-slot" className="text-xs font-medium text-navy">New time</label>
            <input id="new-slot" name="slotTime" type="time" required className={`${inputClasses} mt-1 h-10 text-sm`} />
          </div>
          <div>
            <label htmlFor="new-max" className="text-xs font-medium text-navy">Max bookings</label>
            <input id="new-max" name="maxBookings" type="number" min={1} defaultValue={3} className={`${inputClasses} mt-1 h-10 w-24 text-sm`} />
          </div>
          <button type="submit" className="min-h-11 rounded-button bg-navy px-4 text-sm font-medium text-white">Add slot</button>
        </form>
      </section>

      <section className="rounded-card border border-divider bg-white p-5">
        <h2 className="font-serif text-xl text-navy">Blocked dates</h2>
        <ul className="mt-4 divide-y divide-divider">
          {blockedDates.map((blocked) => (
            <li key={blocked.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-navy">{blocked.date}</p>
                <p className="text-xs text-body-gray">{blocked.reason ?? "No reason provided"}</p>
              </div>
              <button
                type="button"
                onClick={() => void send({ id: blocked.id, kind: "blocked-date" }, "PATCH")}
                className="min-h-11 text-sm text-navy underline"
              >
                Remove
              </button>
            </li>
          ))}
          {blockedDates.length === 0 && <li className="py-3 text-sm text-body-gray">No blocked dates.</li>}
        </ul>
        <form
          className="mt-5 flex flex-wrap items-end gap-3 border-t border-divider pt-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void send(
              {
                kind: "blocked-date",
                date: data.get("date"),
                reason: data.get("reason"),
              },
              "POST",
            );
            event.currentTarget.reset();
          }}
        >
          <div>
            <label htmlFor="blocked-date" className="text-xs font-medium text-navy">Date</label>
            <input id="blocked-date" name="date" type="date" required className={`${inputClasses} mt-1 h-10 text-sm`} />
          </div>
          <div className="flex-1">
            <label htmlFor="blocked-reason" className="text-xs font-medium text-navy">Reason</label>
            <input id="blocked-reason" name="reason" className={`${inputClasses} mt-1 h-10 text-sm`} />
          </div>
          <button type="submit" className="min-h-11 rounded-button bg-navy px-4 text-sm font-medium text-white">Block date</button>
        </form>
      </section>
      {message && <p role="status" className="text-sm text-navy">{message}</p>}
    </div>
  );
}
