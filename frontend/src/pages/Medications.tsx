import { useMutation } from "@tanstack/react-query";
import { Pill, Plus } from "lucide-react";
import { useState } from "react";

import MedicationForm from "@/components/medications/MedicationForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { createMedication } from "@/services/medication-service";

export default function Medications() {
  const { user } = useAuth();
  return user ? <MedicationPage key={user.id} /> : null;
}

function MedicationPage() {
  const [open, setOpen] = useState(false);
  const mutation = useMutation({
    mutationFn: createMedication,
    retry: false,
    gcTime: 0,
    onSuccess: () => setOpen(false),
  });

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <div className="page-header">
        <div className="space-y-1">
          <h1 className="section-title">My medications</h1>
          <p className="page-description">
            Record prescriptions, over-the-counter medicines and supplements.
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            if (mutation.isPending) return;
            if (nextOpen) mutation.reset();
            setOpen(nextOpen);
          }}
        >
          <DialogTrigger asChild>
            <Button className="self-start sm:self-auto" size="lg">
              <Plus aria-hidden="true" />
              Add Medication
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg"
            showCloseButton={!mutation.isPending}
          >
            <DialogHeader>
              <DialogTitle>Add medication</DialogTitle>
              <DialogDescription>
                Enter the medication details as directed on your prescription or label.
              </DialogDescription>
            </DialogHeader>
            <MedicationForm
              onSubmit={mutation.mutateAsync}
              isPending={mutation.isPending}
              error={mutation.error}
            />
          </DialogContent>
        </Dialog>
      </div>
      {mutation.isSuccess && (
        <Alert role="status">
          <AlertDescription>Medication added successfully.</AlertDescription>
        </Alert>
      )}
      <Card className="w-full border-border bg-card shadow-sm">
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 py-6 text-center">
          <Pill className="size-6 text-primary" aria-hidden="true" />
          <h2 className="text-title-md">Medication list</h2>
          <p className="text-body-md text-muted-foreground">
            Saved medications aren’t available to view yet.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
