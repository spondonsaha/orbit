import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getFallbackAppointments } from "@/lib/appointment-store";
import { appointmentWhere } from "@/lib/csv";
import { databaseAvailable, localFallbacksEnabled, markDatabaseDown } from "@/lib/projects";
import { prisma } from "@/lib/prisma";
import { SEED_PROJECTS } from "@/lib/site-data";
import { adminAppointmentQuerySchema } from "@/lib/validators";
import { AppointmentControls } from "@/components/admin/AppointmentControls";
import { inputClasses } from "@/components/ui/FormField";

export const dynamic = "force-dynamic";

const statuses = ["PENDING", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const first = (key: string): string | undefined => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const parsed = adminAppointmentQuerySchema.safeParse({
    status: first("status"),
    projectId: first("projectId"),
    from: first("from"),
    to: first("to"),
    search: first("search"),
    page: first("page") ?? 1,
  });
  const query = parsed.success ? parsed.data : adminAppointmentQuerySchema.parse({});
  const where = appointmentWhere(query);

  type AdminRow = {
    id: string;
    referenceCode: string;
    fullName: string;
    phone: string;
    email: string | null;
    preferredDate: Date;
    preferredTime: string;
    status: "PENDING" | "CONTACTED" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
    interest: string;
    adminNotes: string | null;
    project: { name: string };
  };
  let rows: AdminRow[] = [];
  let total = 0;
  let projects: { id: string; name: string }[] = [];

  const loadFallback = async () => {
    if (!localFallbacksEnabled()) return;
    const appointments = await getFallbackAppointments();
    const filtered = appointments.filter((appointment) => {
      if (query.status && appointment.status !== query.status) return false;
      if (query.projectId && appointment.projectId !== query.projectId) return false;
      if (query.from && appointment.preferredDate < query.from) return false;
      if (query.to && appointment.preferredDate > query.to) return false;
      if (query.search) {
        const haystack = [
          appointment.referenceCode,
          appointment.fullName,
          appointment.phone,
          appointment.email ?? "",
        ].join(" ").toLowerCase();
        if (!haystack.includes(query.search.toLowerCase())) return false;
      }
      return true;
    });
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    total = filtered.length;
    rows = filtered
      .slice((query.page - 1) * query.pageSize, query.page * query.pageSize)
      .map((appointment) => ({
        id: appointment.referenceCode,
        referenceCode: appointment.referenceCode,
        fullName: appointment.fullName,
        phone: appointment.phone,
        email: appointment.email,
        preferredDate: new Date(appointment.preferredDate),
        preferredTime: appointment.preferredTime,
        status: appointment.status,
        interest: appointment.interest,
        adminNotes: appointment.adminNotes ?? null,
        project: { name: appointment.projectName },
      }));
    projects = SEED_PROJECTS.filter((project) => project.isPublished).map((project) => ({
      id: `seed-${project.slug}`,
      name: project.name,
    }));
  };

  if (!databaseAvailable()) {
    await loadFallback();
  } else {
    try {
      [rows, total, projects] = await Promise.all([
        prisma.appointment.findMany({
          where,
          include: { project: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: query.pageSize,
          skip: (query.page - 1) * query.pageSize,
        }),
        prisma.appointment.count({ where }),
        prisma.project.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      ]);
    } catch {
      markDatabaseDown();
      await loadFallback();
    }
  }
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize));
  const csvParams = new URLSearchParams();
  if (query.status) csvParams.set("status", query.status);
  if (query.projectId) csvParams.set("projectId", query.projectId);
  if (query.from) csvParams.set("from", query.from);
  if (query.to) csvParams.set("to", query.to);
  if (query.search) csvParams.set("search", query.search);
  csvParams.set("format", "csv");

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-navy">Appointments</h1>
        <a
          href={`/api/admin/appointments?${csvParams.toString()}`}
          className="inline-flex min-h-11 items-center rounded-button bg-navy px-4 text-sm font-medium text-white"
        >
          Export CSV
        </a>
      </div>

      <form method="get" className="mt-8 grid gap-4 rounded-card border border-divider bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="status" className="text-xs font-medium text-navy">Status</label>
          <select id="status" name="status" defaultValue={query.status ?? ""} className={`${inputClasses} mt-1 h-10 text-sm`}>
            <option value="">All</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="projectId" className="text-xs font-medium text-navy">Project</label>
          <select id="projectId" name="projectId" defaultValue={query.projectId ?? ""} className={`${inputClasses} mt-1 h-10 text-sm`}>
            <option value="">All</option>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="text-xs font-medium text-navy">From</label>
          <input id="from" name="from" type="date" defaultValue={query.from ?? ""} className={`${inputClasses} mt-1 h-10 text-sm`} />
        </div>
        <div>
          <label htmlFor="to" className="text-xs font-medium text-navy">To</label>
          <input id="to" name="to" type="date" defaultValue={query.to ?? ""} className={`${inputClasses} mt-1 h-10 text-sm`} />
        </div>
        <div>
          <label htmlFor="search" className="text-xs font-medium text-navy">Search</label>
          <input id="search" name="search" defaultValue={query.search ?? ""} placeholder="Name, phone, reference" className={`${inputClasses} mt-1 h-10 text-sm`} />
        </div>
        <button type="submit" className="min-h-11 rounded-button bg-gold px-4 text-sm font-medium text-navy sm:col-span-2 lg:col-span-5">
          Apply filters
        </button>
      </form>

      <p className="mt-6 text-sm text-body-gray">{total} request{total === 1 ? "" : "s"}</p>
      <div className="mt-3 overflow-x-auto rounded-card border border-divider bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-divider text-xs uppercase tracking-wide text-body-gray">
            <tr>
              <th scope="col" className="p-4">Reference</th>
              <th scope="col" className="p-4">Name</th>
              <th scope="col" className="p-4">Contact</th>
              <th scope="col" className="p-4">Project</th>
              <th scope="col" className="p-4">Preferred</th>
              <th scope="col" className="p-4">Interest</th>
              <th scope="col" className="p-4">Status &amp; notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-divider">
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <td className="p-4 font-medium text-navy">{row.referenceCode}</td>
                <td className="p-4 text-navy">{row.fullName}</td>
                <td className="p-4">
                  <a href={`tel:${row.phone}`} className="hover:underline">{row.phone}</a>
                  {row.email && <span className="mt-1 block text-xs text-body-gray">{row.email}</span>}
                </td>
                <td className="p-4">{row.project.name}</td>
                <td className="p-4">{row.preferredDate.toISOString().slice(0, 10)} Â· {row.preferredTime}</td>
                <td className="p-4 capitalize">{row.interest.toLowerCase()}</td>
                <td className="p-4">
                  <AppointmentControls id={row.id} status={row.status} notes={row.adminNotes} />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-center text-body-gray">No appointments found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-4 text-sm">
        {query.page > 1 ? (
          <Link href={`/admin/appointments?page=${query.page - 1}`} className="min-h-11 text-navy underline">Previous</Link>
        ) : <span />}
        <span className="text-body-gray">Page {query.page} of {pageCount}</span>
        {query.page < pageCount ? (
          <Link href={`/admin/appointments?page=${query.page + 1}`} className="min-h-11 text-navy underline">Next</Link>
        ) : <span />}
      </nav>
    </div>
  );
}
