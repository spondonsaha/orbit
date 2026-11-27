"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import type { AppointmentState } from "@/lib/appointment-state";
import { initialAppointmentState } from "@/lib/appointment-state";
import type { PublicProject } from "@/lib/projects";
import type { AvailabilityResult } from "@/lib/slots";
import {
  appointmentFormSchema,
  type AppointmentFormValues,
  type AppointmentInterest,
} from "@/lib/validators";
import { createAppointment } from "@/app/actions/appointment";
import { Button } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { Toast } from "@/components/ui/Toast";
import { CheckIcon } from "@/components/ui/icons";
import { NoindexOnSuccess } from "@/components/seo/NoindexOnSuccess";

type ProjectOption = Pick<PublicProject, "id" | "slug" | "name">;

type Props = {
  projects: ProjectOption[];
  defaultProject?: string;
  defaultInterest?: AppointmentInterest;
  minDate: string;
  initialAvailability: AvailabilityResult;
};

const interests: { value: AppointmentInterest; label: string }[] = [
  { value: "SHARES", label: "Shares" },
  { value: "FLATS", label: "Flats" },
  { value: "PLOTS", label: "Plots" },
];

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-gold px-6 py-3 text-sm font-medium text-navy transition-colors hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>{pending ? "Sending request…" : "Request appointment"}</span>
      {!pending && (
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
      )}
    </button>
  );
}

export function AppointmentForm({
  projects,
  defaultProject,
  defaultInterest,
  minDate,
  initialAvailability,
}: Props) {
  const [state, formAction, isPending] = useActionState<AppointmentState, FormData>(
    createAppointment,
    initialAppointmentState,
  );
  const [availability, setAvailability] = useState(initialAvailability);
  const [dismissed, setDismissed] = useState(false);
  const [toastDismissed, setToastDismissed] = useState(false);
  const lastFormData = useRef<FormData | null>(null);

  const selectedProject =
    projects.find((project) => project.slug === defaultProject)?.id ?? projects[0]?.id ?? "";

  const {
    register,
    handleSubmit,
    watch,
    setError,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      projectId: selectedProject,
      interest: defaultInterest ?? "SHARES",
      preferredDate: minDate,
      preferredTime: "",
      consent: true as unknown as true,
      website: "",
    },
  });

  const chosenDate = watch("preferredDate");
  const chosenInterest = watch("interest");
  const serverErrors = state.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    if (!serverErrors) return;
    for (const [field, messages] of Object.entries(serverErrors)) {
      if (messages?.[0]) {
        setError(field as keyof AppointmentFormValues, { message: messages[0] });
      }
    }
  }, [serverErrors, setError]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const projectSlug = params.get("project");
    if (projectSlug && /^[a-z0-9-]+$/.test(projectSlug)) {
      const projectId = projects.find((project) => project.slug === projectSlug)?.id;
      if (projectId) setValue("projectId", projectId);
    }
    const interestParam = params.get("interest");
    if (interestParam) {
      const upper = interestParam.toUpperCase() as AppointmentInterest;
      if (interests.some((interest) => interest.value === upper)) {
        setValue("interest", upper);
      }
    }
  }, [projects, setValue]);

  useEffect(() => {
    if (!chosenDate) return;
    const controller = new AbortController();
    void fetch(`/api/availability?date=${encodeURIComponent(chosenDate)}`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? (response.json() as Promise<AvailabilityResult>) : null))
      .then((data) => {
        if (data) setAvailability(data);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [chosenDate]);

  const errorFor = (field: keyof AppointmentFormValues): string | undefined =>
    errors[field]?.message ?? serverErrors?.[field]?.[0];

  const onSubmit = handleSubmit((_values, event) => {
    const form = (event?.target ?? null) as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    lastFormData.current = data;
    startTransition(() => formAction(data));
  });

  if (state.status === "success" && !dismissed) {
    return (
      <div className="rounded-card bg-white p-6 shadow-[0_20px_60px_rgba(8,40,72,0.08)] sm:p-8">
        <NoindexOnSuccess active />
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-white">
          <CheckIcon className="h-6 w-6" />
        </div>
        <p className="eyebrow mt-6">Request received</p>
        <h3 className="mt-3 font-serif text-h3-fluid font-normal text-navy">
          Thank you, {state.summary.name}.
        </h3>
        <p className="mt-3 text-sm text-body-gray">
          Our team will contact you to confirm your visit.
        </p>
        <dl className="mt-6 space-y-3 border-t border-divider pt-6 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-body-gray">Project</dt>
            <dd className="text-right font-medium text-navy">{state.summary.project}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-body-gray">Interest</dt>
            <dd className="font-medium text-navy">{state.summary.interest}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-body-gray">Preferred time</dt>
            <dd className="font-medium text-navy">
              {state.summary.date} · {state.summary.time}
            </dd>
          </div>
        </dl>
        <Button
          variant="outline"
          className="mt-8 w-full"
          onClick={() => {
            setDismissed(true);
            setToastDismissed(false);
            reset({
              fullName: "",
              phone: "",
              email: "",
              projectId: selectedProject,
              interest: "SHARES",
              preferredDate: minDate,
              preferredTime: "",
              consent: true as unknown as true,
              website: "",
            });
          }}
        >
          Book another
        </Button>
      </div>
    );
  }

  return (
    <>
      <form
        action={formAction}
        onSubmit={onSubmit}
        noValidate
        className="rounded-card bg-white p-6 shadow-[0_20px_60px_rgba(8,40,72,0.08)] sm:p-8"
      >
        <h3 className="font-serif text-h3-fluid font-normal text-navy">Book an appointment</h3>
        <p className="mt-2 text-xs text-body-gray">Fields marked * are required.</p>

        <div className="mt-7 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Your name" htmlFor="fullName" required error={errorFor("fullName")}>
              {({ describedBy }) => (
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  {...register("fullName")}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errorFor("fullName"))}
                  className={inputClasses}
                  placeholder="Your full name"
                />
              )}
            </FormField>
            <FormField label="Phone number" htmlFor="phone" required error={errorFor("phone")}>
              {({ describedBy }) => (
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  {...register("phone")}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errorFor("phone"))}
                  className={inputClasses}
                  placeholder="01XXXXXXXXX"
                />
              )}
            </FormField>
          </div>

          <FormField label="Email address" htmlFor="email" error={errorFor("email")}>
            {({ describedBy }) => (
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                aria-describedby={describedBy}
                aria-invalid={Boolean(errorFor("email"))}
                className={inputClasses}
                placeholder="you@example.com (optional)"
              />
            )}
          </FormField>

          <FormField label="Select a project" htmlFor="projectId" required error={errorFor("projectId")}>
            {({ describedBy }) => (
              <select
                id="projectId"
                {...register("projectId")}
                aria-describedby={describedBy}
                aria-invalid={Boolean(errorFor("projectId"))}
                className={inputClasses}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <fieldset>
            <legend className="text-sm font-medium text-navy">
              I&apos;m interested in <span className="text-gold">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-button border border-divider p-1">
              {interests.map((interest) => {
                const active = chosenInterest === interest.value;
                return (
                  <label
                    key={interest.value}
                    className={clsx(
                      "flex min-h-11 cursor-pointer items-center justify-center rounded-[2px] text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-navy",
                      active ? "bg-navy text-white" : "text-navy hover:bg-cream",
                    )}
                  >
                    <input
                      type="radio"
                      value={interest.value}
                      {...register("interest")}
                      className="sr-only"
                    />
                    {interest.label}
                  </label>
                );
              })}
            </div>
            {errorFor("interest") && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                {errorFor("interest")}
              </p>
            )}
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Preferred date"
              htmlFor="preferredDate"
              required
              error={errorFor("preferredDate")}
            >
              {({ describedBy }) => (
                <input
                  id="preferredDate"
                  type="date"
                  min={minDate}
                  {...register("preferredDate")}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errorFor("preferredDate"))}
                  className={inputClasses}
                />
              )}
            </FormField>
            <FormField
              label="Preferred time"
              htmlFor="preferredTime"
              required
              error={errorFor("preferredTime")}
              hint={availability.blocked ? availability.reason ?? "Unavailable on this date." : undefined}
            >
              {({ describedBy }) => (
                <select
                  id="preferredTime"
                  {...register("preferredTime")}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errorFor("preferredTime"))}
                  className={inputClasses}
                  disabled={availability.blocked}
                >
                  <option value="">Choose a time</option>
                  {availability.slots.map((slot) => (
                    <option key={slot.time} value={slot.time} disabled={!slot.available}>
                      {slot.time}
                      {slot.available ? "" : " — full"}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          </div>

          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Leave this field empty</label>
            <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
          </div>

          <div>
            <label className="flex items-start gap-3 text-xs leading-relaxed text-body-gray">
              <input
                type="checkbox"
                {...register("consent")}
                className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
              />
              <span>
                By requesting an appointment, you agree to be contacted about your enquiry.
              </span>
            </label>
            {errorFor("consent") && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                {errorFor("consent")}
              </p>
            )}
          </div>

          <SubmitButton pending={isPending} />
          <p className="text-center text-xs text-body-gray">
            Your appointment is confirmed only after our team contacts you.
          </p>
        </div>
      </form>

      <Toast
        message={
          state.status === "error" && !toastDismissed ? state.message : null
        }
        onRetry={() => {
          setToastDismissed(true);
          if (lastFormData.current) formAction(lastFormData.current);
        }}
        onDismiss={() => setToastDismissed(true)}
      />
    </>
  );
}
