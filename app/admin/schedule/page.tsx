import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ScheduleManager } from "@/components/admin/ScheduleManager";

export const dynamic = "force-dynamic";

export default async function AdminSchedulePage() {
  await requireAdmin();
  let slots: { id: string; slotTime: string; isActive: boolean; maxBookings: number }[] = [];
  let blockedDates: { id: string; date: string; reason: string | null }[] = [];
  try {
    const [dbSlots, dbBlocked] = await Promise.all([
      prisma.timeSlot.findMany({ orderBy: { slotTime: "asc" } }),
      prisma.blockedDate.findMany({ orderBy: { date: "desc" } }),
    ]);
    slots = dbSlots;
    blockedDates = dbBlocked.map((entry) => ({
      id: entry.id,
      date: entry.date.toISOString().slice(0, 10),
      reason: entry.reason,
    }));
  } catch {
    // Empty state when the database is unavailable.
  }

  return (
    <div>
      <h1 className="font-serif text-3xl text-navy">Slots &amp; blocked dates</h1>
      <p className="mt-2 text-sm text-body-gray">
        Availability shown in the booking form updates as soon as you make a change.
      </p>
      <div className="mt-8">
        <ScheduleManager slots={slots} blockedDates={blockedDates} />
      </div>
    </div>
  );
}
