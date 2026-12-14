import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";

import Logo from "@/components/Logo";
import PasswordInput from "@/components/PasswordInput.tsx";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type RegisterFormValues, registerSchema } from "@/schemas/auth-schema";
import { register } from "@/services/auth-service";

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: RegisterFormValues) {
    setError("");

    try {
      const data = await register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });

      if (!data.session) {
        setError("No session was created. Email confirmation may be required.");
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
      );
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Logo />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>Get started with Health Companion.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Controller
                name="fullName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="full-name">Full name</FieldLabel>

                    <Input
                      {...field}
                      id="full-name"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={fieldState.invalid ? "full-name-error" : undefined}
                      disabled={isSubmitting}
                      required
                    />

                    {fieldState.invalid && (
                      <div id="full-name-error">
                        <FieldError errors={[fieldState.error]} />
                      </div>
                    )}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>

                    <Input
                      {...field}
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={fieldState.invalid ? "email-error" : undefined}
                      disabled={isSubmitting}
                      required
                    />

                    {fieldState.invalid && (
                      <div id="email-error">
                        <FieldError errors={[fieldState.error]} />
                      </div>
                    )}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>

                    <PasswordInput
                      {...field}
                      id="password"
                      autoComplete="new-password"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.invalid
                          ? "password-description password-error"
                          : "password-description"
                      }
                      disabled={isSubmitting}
                      required
                    />

                    {fieldState.invalid && (
                      <div id="password-error">
                        <FieldError errors={[fieldState.error]} />
                      </div>
                    )}
                  </Field>
                )}
              />

              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="confirm-password">Confirm password</FieldLabel>

                    <PasswordInput
                      {...field}
                      id="confirm-password"
                      autoComplete="new-password"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={fieldState.invalid ? "confirm-password-error" : undefined}
                      disabled={isSubmitting}
                      required
                    />

                    {fieldState.invalid && (
                      <div id="confirm-password-error">
                        <FieldError errors={[fieldState.error]} />
                      </div>
                    )}
                  </Field>
                )}
              />

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Create account"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-primary">
                  Login
                </Link>
              </p>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default Register;
