import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { medicalHistoryEventTypes } from "@/constants/medical-history";
import { toast } from "@/lib/toast";
import { today } from "@/schemas/health-profile-schema";
import {
  medicalHistoryFormSchema,
  type MedicalHistoryFormValues,
} from "@/schemas/medical-history-schema";

type Props = {
  onSubmit: (values: MedicalHistoryFormValues) => Promise<unknown>;
  isPending: boolean;
};

export default function MedicalHistoryForm({ onSubmit, isPending }: Props) {
  const locked = useRef(false);
  const form = useForm<MedicalHistoryFormValues>({
    resolver: zodResolver(medicalHistoryFormSchema),
    defaultValues: { title: "", event_date: "", description: "" },
    shouldUnregister: true,
  });
  const eventType = useWatch({ control: form.control, name: "event_type" });
  const { errors, isSubmitting } = form.formState;
  const disabled = isPending || isSubmitting;

  async function submit(values: MedicalHistoryFormValues) {
    if (locked.current) return;
    locked.current = true;
    try {
      await onSubmit(values);
      form.reset();
    } catch (error) {
      toast.add({
        type: "error",
        title:
          axios.isAxiosError(error) && error.response?.status === 422
            ? "Some values were not accepted. Check your entries and try again."
            : "Unable to add the medical history entry. Please try again.",
      });
      // Keep the entered values available while showing the mutation error.
      locked.current = false;
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void form.handleSubmit(submit)(event);
      }}
      noValidate
      className="min-w-0 space-y-5"
    >
      <fieldset disabled={disabled} className="min-w-0">
        <legend className="sr-only">Medical history details</legend>
        <FieldGroup>
          <Field data-invalid={!!errors.title}>
            <FieldLabel htmlFor="history-title">Title *</FieldLabel>
            <Input
              {...form.register("title")}
              id="history-title"
              required
              maxLength={150}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "history-title-error" : undefined}
            />
            <FieldError id="history-title-error" errors={[errors.title]} />
          </Field>

          <Field data-invalid={!!errors.event_type}>
            <FieldLabel htmlFor="history-type">Event type *</FieldLabel>
            <select
              {...form.register("event_type")}
              id="history-type"
              required
              defaultValue=""
              aria-invalid={!!errors.event_type}
              aria-describedby={errors.event_type ? "history-type-error" : undefined}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            >
              <option value="" disabled>
                Select an event type
              </option>
              {medicalHistoryEventTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
            <FieldError id="history-type-error" errors={[errors.event_type]} />
          </Field>

          {eventType === "other" && (
            <Field data-invalid={!!errors.customEventType}>
              <FieldLabel htmlFor="history-custom-type">Custom event type *</FieldLabel>
              <Input
                {...form.register("customEventType")}
                id="history-custom-type"
                required
                maxLength={100}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                aria-invalid={!!errors.customEventType}
                aria-describedby={errors.customEventType ? "history-custom-error" : undefined}
              />
              <FieldError id="history-custom-error" errors={[errors.customEventType]} />
            </Field>
          )}

          <Field data-invalid={!!errors.event_date}>
            <FieldLabel htmlFor="history-date">Event date</FieldLabel>
            <Input
              {...form.register("event_date")}
              id="history-date"
              type="date"
              max={today()}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.event_date}
              aria-describedby={errors.event_date ? "history-date-error" : undefined}
            />
            <FieldError id="history-date-error" errors={[errors.event_date]} />
          </Field>

          <Field data-invalid={!!errors.description}>
            <FieldLabel htmlFor="history-description">Description (optional)</FieldLabel>
            <textarea
              {...form.register("description")}
              id="history-description"
              rows={3}
              maxLength={2000}
              aria-invalid={!!errors.description}
              aria-describedby="history-description-help history-description-error"
              className="w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            />
            <p id="history-description-help" className="text-xs text-muted-foreground">
              Up to 2000 characters.
            </p>
            <FieldError id="history-description-error" errors={[errors.description]} />
          </Field>
        </FieldGroup>
      </fieldset>

      <Button type="submit" disabled={disabled} className="h-9 w-full">
        {disabled && <LoaderCircle className="animate-spin" aria-hidden="true" />}
        {disabled ? "Adding..." : "Add Entry"}
      </Button>
    </form>
  );
}
