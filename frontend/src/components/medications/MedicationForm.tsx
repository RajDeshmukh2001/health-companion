import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { medicationFrequencies } from "@/constants/medication";
import { medicationFormSchema, type MedicationFormValues } from "@/schemas/medication-schema";

type Props = {
  onSubmit: (values: MedicationFormValues) => Promise<unknown>;
  isPending: boolean;
  error: unknown;
};

export default function MedicationForm({ onSubmit, isPending, error }: Props) {
  const locked = useRef(false);
  const form = useForm<MedicationFormValues>({
    resolver: zodResolver(medicationFormSchema),
    defaultValues: { name: "", purpose: "", dosage: "", prescriber: "", notes: "" },
    shouldUnregister: true,
  });
  const frequency = useWatch({ control: form.control, name: "frequency" });
  const { errors, isSubmitting } = form.formState;
  const disabled = isPending || isSubmitting;

  async function submit(values: MedicationFormValues) {
    if (locked.current) return;
    locked.current = true;
    try {
      await onSubmit(values);
      form.reset();
    } catch {
      // The mutation displays the error; keep the form values for retry.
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
              : "Unable to add the medication. Please try again."}
          </AlertDescription>
        </Alert>
      )}

      <fieldset disabled={disabled} className="min-w-0">
        <legend className="sr-only">Medication details</legend>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="medication-name">Medication name *</FieldLabel>
            <Input
              {...form.register("name")}
              id="medication-name"
              required
              maxLength={150}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "medication-name-error" : undefined}
              placeholder="e.g., Cetirizine"
            />
            <FieldError id="medication-name-error" errors={[errors.name]} />
          </Field>

          <Field data-invalid={!!errors.purpose}>
            <FieldLabel htmlFor="medication-purpose">Purpose *</FieldLabel>
            <Input
              {...form.register("purpose")}
              id="medication-purpose"
              required
              maxLength={100}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.purpose}
              aria-describedby={errors.purpose ? "medication-purpose-error" : undefined}
              placeholder="e.g., Allergic rhinitis"
            />
            <FieldError id="medication-purpose-error" errors={[errors.purpose]} />
          </Field>

          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.dosage}>
              <FieldLabel htmlFor="medication-dosage">Dosage *</FieldLabel>
              <Input
                {...form.register("dosage")}
                id="medication-dosage"
                required
                maxLength={100}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                aria-invalid={!!errors.dosage}
                aria-describedby={errors.dosage ? "medication-dosage-error" : undefined}
                placeholder="e.g., 500 mg"
              />
              <FieldError id="medication-dosage-error" errors={[errors.dosage]} />
            </Field>

            <Field data-invalid={!!errors.frequency}>
              <FieldLabel htmlFor="medication-frequency">Frequency *</FieldLabel>
              <select
                {...form.register("frequency")}
                id="medication-frequency"
                required
                defaultValue=""
                aria-invalid={!!errors.frequency}
                aria-describedby={errors.frequency ? "frequency-error" : undefined}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              >
                <option value="" disabled>
                  Select frequency
                </option>
                {medicationFrequencies.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <FieldError id="frequency-error" errors={[errors.frequency]} />
            </Field>
          </div>

          {frequency === "Other" && (
            <Field data-invalid={!!errors.customFrequency}>
              <FieldLabel htmlFor="medication-customFrequency">Custom frequency *</FieldLabel>
              <Input
                {...form.register("customFrequency")}
                id="medication-customFrequency"
                required
                maxLength={100}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                aria-invalid={!!errors.customFrequency}
                aria-describedby={
                  errors.customFrequency ? "medication-customFrequency-error" : undefined
                }
                placeholder="e.g., Once Sunday and Monday"
              />
              <FieldError id="medication-customFrequency-error" errors={[errors.customFrequency]} />
            </Field>
          )}

          <Field data-invalid={!!errors.prescriber}>
            <FieldLabel htmlFor="medication-prescriber">Prescriber</FieldLabel>
            <Input
              {...form.register("prescriber")}
              id="medication-prescriber"
              maxLength={150}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              aria-invalid={!!errors.prescriber}
              aria-describedby={errors.prescriber ? "medication-prescriber-error" : undefined}
              placeholder="e.g., Dr. MS Dhoni"
            />
            <FieldError id="medication-prescriber-error" errors={[errors.prescriber]} />
          </Field>

          <Field data-invalid={!!errors.notes}>
            <FieldLabel htmlFor="medication-notes">Notes (optional)</FieldLabel>
            <textarea
              rows={2}
              {...form.register("notes")}
              id="medication-notes"
              maxLength={1000}
              className="min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-invalid={!!errors.notes}
              aria-describedby={errors.notes ? "medication-notes-error" : undefined}
              placeholder="Take with evening meal..."
            />
            <FieldError id="medication-notes-error" errors={[errors.notes]} />
          </Field>
        </FieldGroup>
      </fieldset>

      <Button type="submit" disabled={disabled} className="h-9 w-full">
        {disabled && <LoaderCircle className="animate-spin" aria-hidden="true" />}
        {disabled ? "Adding..." : "Add Medication"}
      </Button>
    </form>
  );
}
