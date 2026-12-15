import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { selectionFields, textFields } from "@/constants/allergy";
import { allergyFormSchema, type AllergyFormValues } from "@/schemas/allergy-schema";

type Props = {
  onSubmit: (values: AllergyFormValues) => Promise<unknown>;
  isPending: boolean;
  error: unknown;
  onSuccess: () => void;
};

export default function AllergyForm({ onSubmit, isPending, error, onSuccess }: Props) {
  const locked = useRef(false);
  const form = useForm<AllergyFormValues>({
    resolver: zodResolver(allergyFormSchema),
    defaultValues: {
      allergen_name: "",
      allergy_type: "unknown",
      reaction: "",
      severity: "",
      notes: "",
    },
  });
  const disabled = isPending || form.formState.isSubmitting;
  const errors = form.formState.errors;

  async function submit(values: AllergyFormValues) {
    if (locked.current) return;
    locked.current = true;
    try {
      await onSubmit(values);
      form.reset();
      onSuccess();
    } catch {
      // Render the mutation error below and preserve values for retry.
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
              : "Unable to add the allergy. Please try again."}
          </AlertDescription>
        </Alert>
      )}

      <fieldset disabled={disabled} className="min-w-0">
        <legend className="sr-only">Allergy details</legend>
        <FieldGroup>
          <Field data-invalid={!!errors.allergen_name}>
            <FieldLabel htmlFor="allergen-name">Allergen name *</FieldLabel>
            <Input
              {...form.register("allergen_name")}
              id="allergen-name"
              maxLength={150}
              required
              aria-invalid={!!errors.allergen_name}
              aria-describedby={errors.allergen_name ? "allergen-name-error" : undefined}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            />
            <FieldError id="allergen-name-error" errors={[errors.allergen_name]} />
          </Field>

          {selectionFields.map(({ name, label, options }) => (
            <Field key={name} data-invalid={!!errors[name]}>
              <FieldLabel htmlFor={`allergy-${name}`}>{label}</FieldLabel>
              <select
                {...form.register(name)}
                id={`allergy-${name}`}
                required={name === "allergy_type"}
                aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? `allergy-${name}-error` : undefined}
                className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              >
                {name === "severity" && <option value="">Not provided</option>}
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </option>
                ))}
              </select>
              <FieldError id={`allergy-${name}-error`} errors={[errors[name]]} />
            </Field>
          ))}

          {textFields.map(({ name, label, max }) => (
            <Field key={name} data-invalid={!!errors[name]}>
              <FieldLabel htmlFor={`allergy-${name}`}>{label}</FieldLabel>
              <textarea
                {...form.register(name)}
                id={`allergy-${name}`}
                rows={3}
                maxLength={max}
                aria-invalid={!!errors[name]}
                aria-describedby={`allergy-${name}-help${errors[name] ? ` allergy-${name}-error` : ""}`}
                className="w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              />
              <p id={`allergy-${name}-help`} className="text-xs text-muted-foreground">
                Up to {max} characters.
              </p>
              <FieldError id={`allergy-${name}-error`} errors={[errors[name]]} />
            </Field>
          ))}
        </FieldGroup>
      </fieldset>

      <Button type="submit" disabled={disabled} className="h-9 w-full">
        {disabled && <LoaderCircle className="animate-spin" aria-hidden="true" />}
        {disabled ? "Adding..." : "Add Allergy"}
      </Button>
    </form>
  );
}
