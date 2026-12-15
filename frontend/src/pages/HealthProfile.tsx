import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { LoaderCircle, Save } from "lucide-react";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  biologicalSexes,
  bloodGroups,
  healthProfileFormSchema,
  type HealthProfileFormValues,
  today,
} from "@/schemas/health-profile-schema";
import { createHealthProfile } from "@/services/health-profile-service";

const fields = [
  { name: "date_of_birth", label: "Date of birth", type: "date" },
  { name: "biological_sex", label: "Biological sex", options: biologicalSexes },
  { name: "blood_group", label: "Blood group", options: bloodGroups },
  { name: "height_cm", label: "Height (cm)", type: "number", max: 300 },
  { name: "weight_kg", label: "Weight (kg)", type: "number", max: 700 },
] as const;

export default function HealthProfile() {
  const locked = useRef(false);
  const mutation = useMutation({ mutationFn: createHealthProfile, retry: false, gcTime: 0 });

  const form = useForm<HealthProfileFormValues>({
    resolver: zodResolver(healthProfileFormSchema),
    defaultValues: {
      date_of_birth: "",
      biological_sex: "",
      blood_group: "",
      height_cm: "",
      weight_kg: "",
    },
  });

  const conflict = axios.isAxiosError(mutation.error) && mutation.error.response?.status === 409;
  const disabled =
    form.formState.isSubmitting || mutation.isPending || mutation.isSuccess || conflict;

  async function onSubmit(values: HealthProfileFormValues) {
    if (locked.current) return;
    locked.current = true;
    try {
      await mutation.mutateAsync(values);
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 409) locked.current = false;
    }
  }

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <form
        onSubmit={(event) => {
          void form.handleSubmit(onSubmit)(event);
        }}
        noValidate
        className="space-y-6 sm:space-y-8"
      >
        <div className="page-header">
          <div className="space-y-1">
            <h1 className="section-title">Personal health summary</h1>
            <p className="page-description">Structured baseline used by the AI Health Assistant.</p>
          </div>

          <Button type="submit" disabled={disabled} className="self-start py-4 sm:self-auto">
            {mutation.isPending ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {mutation.isPending ? "Saving..." : "Save Profile"}
          </Button>
        </div>

        {mutation.isSuccess && (
          <Alert role="status">
            <AlertDescription>Health profile created successfully.</AlertDescription>
          </Alert>
        )}

        {mutation.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {conflict
                ? "A health profile already exists."
                : axios.isAxiosError(mutation.error) && mutation.error.response?.status === 422
                  ? "Some values were not accepted. Check your entries and try again."
                  : "Unable to save your profile. Please try again."}
            </AlertDescription>
          </Alert>
        )}

        <Card className="gap-6 border-border bg-card py-6 shadow-sm">
          <CardHeader className="mx-4 border-b border-border px-0 pb-4">
            <CardTitle className="sm:text-lg">Personal health information</CardTitle>
            <CardDescription className="text-sm">
              Core demographics and measurements
            </CardDescription>
          </CardHeader>

          <CardContent>
            <fieldset disabled={disabled} className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-3">
              <legend className="sr-only">Personal health information</legend>
              {fields.map((field) => {
                const error = form.formState.errors[field.name];
                const props = {
                  ...form.register(field.name),
                  id: field.name,
                  "aria-invalid": !!error,
                  "aria-describedby": error ? `${field.name}-error` : undefined,
                };
                return (
                  <Field key={field.name} data-invalid={!!error} className="min-w-0">
                    <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                    {"options" in field ? (
                      <select
                        {...props}
                        className="h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                      >
                        <option value="">Not provided</option>
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        {...props}
                        type={field.type}
                        className="h-9 min-w-0 rounded-md"
                        max={field.type === "date" ? today() : field.max}
                        min={field.type === "number" ? "0.01" : undefined}
                        step={field.type === "number" ? "0.01" : undefined}
                      />
                    )}

                    {error && <FieldError id={`${field.name}-error`} errors={[error]} />}
                  </Field>
                );
              })}
            </fieldset>
          </CardContent>
        </Card>
      </form>
    </main>
  );
}
