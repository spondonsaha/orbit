"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputClasses } from "@/components/ui/FormField";

const statuses = ["PENDING", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;

export function AppointmentControls({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string | null;
}) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(status);
  const [currentNotes, setCurrentNotes] = useState(notes ?? "");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(nextStatus = currentStatus) {
    setSaving(true);
    const response = await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus, adminNotes: currentNotes }),
    });
    setSaving(false);
    if (response.ok) {
      setSaved(true);
      router.refresh();
      window.setTimeout(() => setSaved(false), 2000);
    }
  }

  return (
    <div className="min-w-[190px] space-y-2">
      <select
        aria-label={`Status for appointment ${id}`}
        value={currentStatus}
        onChange={(event) => {
          const value = event.target.value;
          setCurrentStatus(value);
          void save(value);
        }}
        className={`${inputClasses} h-10 text-sm`}
      >
        {statuses.map((option) => (
          <option key={option} value={option}>
            {option.charAt(0) + option.slice(1).toLowerCase()}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <input
          aria-label={`Admin notes for appointment ${id}`}
          value={currentNotes}
          onChange={(event) => setCurrentNotes(event.target.value)}
          placeholder="Notes"
          className={`${inputClasses} h-10 text-sm`}
        />
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="min-h-10 shrink-0 border border-navy px-3 text-xs font-medium text-navy disabled:opacity-50"
        >
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}
