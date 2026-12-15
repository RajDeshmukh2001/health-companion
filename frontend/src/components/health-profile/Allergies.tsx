import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import AllergyForm from "@/components/health-profile/AllergyForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createAllergy } from "@/services/allergy-service";

export default function Allergies() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const mutation = useMutation({ mutationFn: createAllergy, retry: false, gcTime: 0 });

  return (
    <section aria-labelledby="allergies-heading">
      <Card className="h-full gap-4 border-border bg-card py-6 shadow-sm">
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle id="allergies-heading" className="sm:text-lg">
              Allergies
            </CardTitle>
            <CardDescription>Drug, food and environmental sensitivities</CardDescription>
          </div>

          <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
              if (mutation.isPending) return;
              if (nextOpen) {
                mutation.reset();
                setSaved(false);
              }
              setOpen(nextOpen);
            }}
          >
            <DialogTrigger asChild>
              <Button type="button" variant="outline">
                <Plus aria-hidden="true" />
                Add Allergy
              </Button>
            </DialogTrigger>

            <DialogContent
              className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg"
              showCloseButton={!mutation.isPending}
              onEscapeKeyDown={(event) => {
                if (mutation.isPending) event.preventDefault();
              }}
              onInteractOutside={(event) => {
                if (mutation.isPending) event.preventDefault();
              }}
            >
              <DialogHeader>
                <DialogTitle>Add allergy</DialogTitle>
                <DialogDescription>
                  Record your allergy information. Severity is user-reported, not assessed by the
                  application.
                </DialogDescription>
              </DialogHeader>

              <AllergyForm
                onSubmit={mutation.mutateAsync}
                isPending={mutation.isPending}
                error={mutation.error}
                onSuccess={() => {
                  setOpen(false);
                  setSaved(true);
                }}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {saved ? (
            <Alert role="status">
              <AlertDescription>Allergy added successfully.</AlertDescription>
            </Alert>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add an allergy to your health information.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
