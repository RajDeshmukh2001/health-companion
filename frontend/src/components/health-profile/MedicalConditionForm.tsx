import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { medicalConditionStatuses } from "@/constants/medical-condition";
import { today } from "@/schemas/health-profile-schema";
import {
  medicalConditionFormSchema,
  type MedicalConditionFormValues,
} from "@/schemas/medical-condition-schema";

type Props = {
  onSubmit: (values: MedicalConditionFormValues) => Promise<unknown>;
  isPending: boolean;
  error: unknown;
  onSuccess: () => void;
};

export default function MedicalConditionForm({ onSubmit, isPending, error, onSuccess }: Props) {
  const locked = useRef(false);
  const form = useForm<MedicalConditionFormValues>({
    resolver: zodResolver(medicalConditionFormSchema),
    defaultValues: { name: "", diagnosis_date: "", status: "unknown", notes: "" },
  });
  const disabled = isPending || form.formState.isSubmitting;
  const errors = form.formState.errors;

  async function submit(values: MedicalConditionFormValues) {
    if (locked.current) return;
    locked.current = true;
    try {
      await onSubmit(values);
      form.reset();
      onSuccess();
    } catch {
      // The mutation error is rendered below; retain entered values for retry.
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
      {!!error && (
        <Alert variant="destructive">
          <AlertDescription>
            {axios.isAxiosError(error) && error.response?.status === 422
              ? "Some values were not accepted. Check your entries and try again."
              : "Unable to add the medical condition. Please try again."}
          </AlertDescription>
        </Alert>
      )}

      <fieldset disabled={disabled} className="min-w-0">
        <legend className="sr-only">Medical condition details</legend>

        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="condition-name">Condition name *</FieldLabel>
            <Input
              {...form.register("name")}
              id="condition-name"
              maxLength={150}
              required
              aria-invalid={!!errors.name}
              className="h-9 min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-describedby={errors.name ? "condition-name-error" : undefined}
            />
            <FieldError id="condition-name-error" errors={[errors.name]} />
          </Field>

          <Field data-invalid={!!errors.diagnosis_date}>
            <FieldLabel htmlFor="condition-diagnosis-date">Diagnosis date</FieldLabel>
            <Input
              {...form.register("diagnosis_date")}
              id="condition-diagnosis-date"
              type="date"
              max={today()}
              className="h-9 min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.diagnosis_date}
              aria-describedby={errors.diagnosis_date ? "condition-date-error" : undefined}
            />
            <FieldError id="condition-date-error" errors={[errors.diagnosis_date]} />
          </Field>

          <Field data-invalid={!!errors.status}>
            <FieldLabel htmlFor="condition-status">Status *</FieldLabel>
            <select
              {...form.register("status")}
              id="condition-status"
              required
              aria-invalid={!!errors.status}
              aria-describedby={errors.status ? "condition-status-error" : undefined}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            >
              {medicalConditionStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            <FieldError id="condition-status-error" errors={[errors.status]} />
          </Field>

          <Field data-invalid={!!errors.notes}>
            <FieldLabel htmlFor="condition-notes">Notes (optional)</FieldLabel>
            <textarea
              {...form.register("notes")}
              id="condition-notes"
              rows={3}
              maxLength={1000}
              aria-invalid={!!errors.notes}
              aria-describedby="condition-notes-help condition-notes-error"
              className="w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            />
            <p id="condition-notes-help" className="text-xs text-muted-foreground">
              Up to 1000 characters.
            </p>
            <FieldError id="condition-notes-error" errors={[errors.notes]} />
          </Field>
        </FieldGroup>
      </fieldset>

      <Button type="submit" disabled={disabled} className="h-9 w-full">
        {disabled && <LoaderCircle className="animate-spin" aria-hidden="true" />}
        {disabled ? "Adding..." : "Add Condition"}
      </Button>
    </form>
  );
}
