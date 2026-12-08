"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown, Info, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { appointmentSchema, type AppointmentInput } from "@/lib/validations";

export type ServiceOptionGroup = { label: string; options: { value: string; label: string }[] };

type Props = {
  groups: ServiceOptionGroup[];
  heading: string;
  intro: string;
  buttonLabel: string;
  notice: string;
  privacy: string;
  successMessage: string;
};

const empty: AppointmentInput = { service: "", fullName: "", email: "", phone: "", details: "", company: "" };

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 text-sm text-[#b42318]"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function AppointmentForm(props: Props) {
  return <AppointmentFormInner {...props} />;
}

/** Reads ?service= to preselect a valid service. Must render inside <Suspense>. */
export function AppointmentFormWithParams(props: Props) {
  const params = useSearchParams();
  const requested = params.get("service") ?? "";
  const valid = props.groups.some((g) => g.options.some((o) => o.value === requested));
  return <AppointmentFormInner {...props} preselect={valid ? requested : ""} />;
}

function AppointmentFormInner({ groups, heading, intro, buttonLabel, notice, privacy, successMessage, preselect = "" }: Props & { preselect?: string }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentInput>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { ...empty, service: preselect },
    mode: "onTouched",
  });

  useEffect(() => {
    if (preselect) setValue("service", preselect);
  }, [preselect, setValue]);

  const onSubmit = async (values: AppointmentInput) => {
    setServerError("");
    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string; errors?: Record<string, string[]> };
      if (!res.ok || !data.success) {
        if (data.errors) {
          for (const [k, v] of Object.entries(data.errors)) setError(k as keyof AppointmentInput, { message: v?.[0] });
        }
        const msg = data.message || "We could not send your request. Please try again.";
        setServerError(msg);
        toast.error(msg);
        return; // values are preserved
      }
      reset(empty);
      setSent(true);
      toast.success("Your appointment request was sent.");
    } catch {
      const msg = "Network error. Please check your connection and try again.";
      setServerError(msg);
      toast.error(msg);
    }
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center" role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-hunter" aria-hidden="true" />
        <h2 className="mt-5 text-[1.7rem]">Request Received</h2>
        <p className="mx-auto mt-4 max-w-md text-ink/80">{successMessage}</p>
        <button type="button" onClick={() => setSent(false)} className="btn btn-outline mt-8">
          Submit another request
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-describedby="form-notice" className="space-y-5">
      <div>
        <h2 className="text-[1.6rem] md:text-[1.85rem]">{heading}</h2>
        <p className="mt-2 text-[0.95rem] text-muted">{intro}</p>
      </div>

      <div>
        <label htmlFor="service" className="label">
          Select a Service <span aria-hidden="true">*</span>
        </label>
        <div className="relative">
          <select
            id="service"
            className="field appearance-none pr-10"
            aria-invalid={!!errors.service}
            aria-describedby={errors.service ? "service-error" : undefined}
            aria-required="true"
            {...register("service")}
          >
            <option value="">Choose a service</option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 text-hunter" aria-hidden="true" />
        </div>
        <FieldError id="service-error" message={errors.service?.message} />
      </div>

      <div>
        <label htmlFor="fullName" className="label">
          Full Name <span aria-hidden="true">*</span>
        </label>
        <input id="fullName" autoComplete="name" className="field" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "name-error" : undefined} aria-required="true" {...register("fullName")} />
        <FieldError id="name-error" message={errors.fullName?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="label">
            Email Address <span aria-hidden="true">*</span>
          </label>
          <input id="email" type="email" inputMode="email" autoComplete="email" className="field" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} aria-required="true" {...register("email")} />
          <FieldError id="email-error" message={errors.email?.message} />
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Phone Number <span aria-hidden="true">*</span>
          </label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} aria-required="true" {...register("phone")} />
          <FieldError id="phone-error" message={errors.phone?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="details" className="label">
          Additional Details <span className="font-normal text-muted">(Optional)</span>
        </label>
        <textarea
          id="details"
          rows={4}
          className="field resize-y"
          placeholder="Preferred dates, location, or anything we should know."
          aria-invalid={!!errors.details}
          aria-describedby={errors.details ? "details-error" : undefined}
          {...register("details")}
        />
        <FieldError id="details-error" message={errors.details?.message} />
      </div>

      {/* Honeypot: hidden from people and assistive technology */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>

      <div id="form-notice" className="flex gap-3 rounded-xl border border-petal bg-petal-light/70 p-4 text-sm text-ink/80">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
        <div className="space-y-2">
          <p>{notice}</p>
          <p className="text-muted">{privacy}</p>
        </div>
      </div>

      {serverError && (
        <p role="alert" className="rounded-lg border border-[#b42318]/30 bg-[#fef3f2] p-3 text-sm text-[#b42318]">
          {serverError}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70" aria-busy={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-[18px] w-[18px]" aria-hidden="true" />}
        {isSubmitting ? "Sending…" : buttonLabel}
      </button>
    </form>
  );
}
