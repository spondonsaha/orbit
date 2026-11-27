import { type Appointment, type AppointmentStatus, type Prisma } from "@prisma/client";

export type AdminAppointmentRow = Appointment & { project: { name: string; slug: string } };

function escapeCsv(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function appointmentsToCsv(rows: AdminAppointmentRow[]): string {
  const headers = [
    "Reference",
    "Name",
    "Phone",
    "Email",
    "Project",
    "Interest",
    "Preferred date",
    "Preferred time",
    "Status",
    "Notes",
    "Created at",
  ];
  const lines = rows.map((row) =>
    [
      row.referenceCode,
      row.fullName,
      row.phone,
      row.email,
      row.project.name,
      row.interest,
      row.preferredDate.toISOString().slice(0, 10),
      row.preferredTime,
      row.status,
      row.adminNotes,
      row.createdAt.toISOString(),
    ]
      .map(escapeCsv)
      .join(","),
  );
  return [headers.map(escapeCsv).join(","), ...lines].join("\r\n");
}

export function appointmentWhere(input: {
  status?: AppointmentStatus;
  projectId?: string;
  from?: string;
  to?: string;
  search?: string;
}): Prisma.AppointmentWhereInput {
  const where: Prisma.AppointmentWhereInput = {};
  if (input.status) where.status = input.status;
  if (input.projectId) where.projectId = input.projectId;
  if (input.from || input.to) {
    where.preferredDate = {
      ...(input.from ? { gte: new Date(`${input.from}T00:00:00.000Z`) } : {}),
      ...(input.to ? { lte: new Date(`${input.to}T23:59:59.999Z`) } : {}),
    };
  }
  if (input.search) {
    const search = input.search.trim();
    where.OR = [
      { referenceCode: { contains: search, mode: "insensitive" } },
      { fullName: { contains: search, mode: "insensitive" } },
      { phone: { contains: search } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  return where;
}
