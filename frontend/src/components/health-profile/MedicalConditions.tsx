import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import MedicalConditionForm from "@/components/health-profile/MedicalConditionForm";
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
import { createMedicalCondition } from "@/services/medical-condition-service";

export default function MedicalConditions() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const mutation = useMutation({ mutationFn: createMedicalCondition, retry: false, gcTime: 0 });

  return (
    <section aria-labelledby="medical-conditions-heading">
      <Card className="h-full gap-4 border-border bg-card py-6 shadow-sm">
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle id="medical-conditions-heading" className="sm:text-lg">
              Medical conditions
            </CardTitle>
            <CardDescription>Active and monitored diagnoses</CardDescription>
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
                Add Condition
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
                <DialogTitle>Add medical condition</DialogTitle>
                <DialogDescription>
                  Record a condition diagnosed by your healthcare professional.
                </DialogDescription>
              </DialogHeader>

              <MedicalConditionForm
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
              <AlertDescription>Medical condition added successfully.</AlertDescription>
            </Alert>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add a medical condition to your personal health information.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
