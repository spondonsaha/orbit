import Link from "next/link";
import { getFallbackAppointments } from "@/lib/appointment-store";
import { requireAdmin } from "@/lib/auth";
import { databaseAvailable, localFallbacksEnabled, markDatabaseDown } from "@/lib/projects";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  await requireAdmin();
  let total = 0;
  let pending = 0;
  let projects = 0;
  const loadFallback = async () => {
    if (!localFallbacksEnabled()) return;
    const appointments = await getFallbackAppointments();
    total = appointments.length;
    pending = appointments.filter((appointment) => appointment.status === "PENDING").length;
    projects = new Set(appointments.map((appointment) => appointment.projectId)).size;
  };
  if (!databaseAvailable()) {
    await loadFallback();
  } else {
    try {
      [total, pending, projects] = await Promise.all([
        prisma.appointment.count(),
        prisma.appointment.count({ where: { status: "PENDING" } }),
        prisma.project.count(),
      ]);
    } catch {
      markDatabaseDown();
      await loadFallback();
    }
  }

  const stats = [
    { label: "Appointments", value: total, href: "/admin/appointments" },
    { label: "Awaiting contact", value: pending, href: "/admin/appointments?status=PENDING" },
    { label: "Projects", value: projects, href: "/admin/projects" },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl text-navy">Overview</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-card border border-divider bg-white p-6 transition-colors hover:border-navy"
          >
            <p className="text-sm text-body-gray">{stat.label}</p>
            <p className="mt-2 font-serif text-4xl text-navy">{stat.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 rounded-card border border-divider bg-white p-6">
        <h2 className="font-serif text-xl text-navy">Getting started</h2>
        <p className="mt-2 text-sm text-body-gray">
          Review new appointment requests, keep project details and SEO fields current, and manage
          available slots and blocked dates.
        </p>
      </div>
    </div>
  );
}
