"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputClasses } from "@/components/ui/FormField";

export type AdminProject = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  developer: string | null;
  description: string;
  helperText: string;
  status: string;
  locationText: string;
  latitude: string;
  longitude: string;
  heroImageUrl: string;
  heroImageAlt: string;
  gallery: string;
  seoTitle: string | null;
  seoDescription: string | null;
  displayOrder: number;
  isPublished: boolean;
};

const emptyProject: AdminProject = {
  id: "",
  slug: "",
  name: "",
  tagline: "",
  developer: "",
  description: "",
  helperText: "",
  status: "ONGOING",
  locationText: "Dhaka, Bangladesh",
  latitude: "",
  longitude: "",
  heroImageUrl: "/images/projects/example.jpg",
  heroImageAlt: "",
  gallery: "[]",
  seoTitle: "",
  seoDescription: "",
  displayOrder: 1,
  isPublished: true,
};

export function ProjectEditor({ projects }: { projects: AdminProject[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [form, setForm] = useState<AdminProject>(emptyProject);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof AdminProject>(key: K, value: AdminProject[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(project: AdminProject) {
    setEditing(project);
    setForm(project);
    setMessage(null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const response = await fetch("/api/admin/projects", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, id: editing?.id }),
    });
    const result = (await response.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    if (!response.ok) {
      setMessage(result.error ?? "Could not save project.");
      return;
    }
    setMessage("Saved. Public pages revalidated.");
    setEditing(null);
    setForm(emptyProject);
    router.refresh();
  }

  const fields: { key: keyof AdminProject; label: string; type?: string; wide?: boolean }[] = [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "tagline", label: "Tagline", wide: true },
    { key: "developer", label: "Developer" },
    { key: "locationText", label: "Location" },
    { key: "description", label: "Description", wide: true },
    { key: "helperText", label: "Helper text", wide: true },
    { key: "heroImageUrl", label: "Hero image URL", wide: true },
    { key: "heroImageAlt", label: "Hero image alt", wide: true },
    { key: "gallery", label: "Gallery JSON", wide: true },
    { key: "seoTitle", label: "SEO title", wide: true },
    { key: "seoDescription", label: "SEO description", wide: true },
    { key: "latitude", label: "Latitude", type: "number" },
    { key: "longitude", label: "Longitude", type: "number" },
    { key: "displayOrder", label: "Display order", type: "number" },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div className="rounded-card border border-divider bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-navy">Projects</h2>
          <button
            type="button"
            onClick={() => { setEditing(null); setForm(emptyProject); }}
            className="min-h-11 text-sm font-medium text-navy underline"
          >
            New project
          </button>
        </div>
        <ul className="mt-4 divide-y divide-divider">
          {projects.map((project) => (
            <li key={project.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-navy">{project.name}</p>
                <p className="text-xs text-body-gray">/{project.slug}</p>
              </div>
              <button
                type="button"
                onClick={() => startEdit(project)}
                className="min-h-11 text-sm text-navy underline"
              >
                Edit
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={(event) => void submit(event)} className="rounded-card border border-divider bg-white p-5">
        <h2 className="font-serif text-xl text-navy">{editing ? `Edit ${editing.name}` : "Add a project"}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key} className={field.wide ? "sm:col-span-2" : ""}>
              <label htmlFor={`field-${field.key}`} className="text-xs font-medium text-navy">
                {field.label}
              </label>
              {field.key === "description" || field.key === "seoDescription" ? (
                <textarea
                  id={`field-${field.key}`}
                  value={String(form[field.key] ?? "")}
                  onChange={(event) => set(field.key, event.target.value as never)}
                  rows={3}
                  className={`${inputClasses} mt-1 h-auto py-2`}
                />
              ) : (
                <input
                  id={`field-${field.key}`}
                  type={field.type ?? "text"}
                  value={String(form[field.key] ?? "")}
                  onChange={(event) =>
                    set(
                      field.key,
                      field.type === "number" ? (Number(event.target.value) as never) : (event.target.value as never),
                    )
                  }
                  className={`${inputClasses} mt-1 h-10 text-sm`}
                />
              )}
            </div>
          ))}
          <div>
            <label htmlFor="field-status" className="text-xs font-medium text-navy">Status</label>
            <select id="field-status" value={form.status} onChange={(event) => set("status", event.target.value)} className={`${inputClasses} mt-1 h-10 text-sm`}>
              {["ONGOING", "UPCOMING", "COMPLETED"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          <label className="flex items-end gap-2 pb-2 text-sm text-navy">
            <input type="checkbox" checked={form.isPublished} onChange={(event) => set("isPublished", event.target.checked)} className="h-5 w-5 accent-navy" />
            Published
          </label>
        </div>
        {message && <p role="status" className="mt-4 text-sm text-navy">{message}</p>}
        <button type="submit" disabled={saving} className="mt-6 min-h-11 rounded-button bg-navy px-5 text-sm font-medium text-white disabled:opacity-50">
          {saving ? "Saving…" : "Save project"}
        </button>
      </form>
    </div>
  );
}
