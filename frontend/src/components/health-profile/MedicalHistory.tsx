import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import MedicalHistoryForm from "@/components/health-profile/MedicalHistoryForm";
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
import { createMedicalHistoryEntry } from "@/services/medical-history-service";

export default function MedicalHistory() {
  const [open, setOpen] = useState(false);
  const mutation = useMutation({
    mutationFn: createMedicalHistoryEntry,
    retry: false,
    gcTime: 0,
    onSuccess: () => setOpen(false),
  });

  return (
    <section aria-labelledby="medical-history-heading">
      <Card className="gap-4 border-border bg-card py-6 shadow-sm">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle id="medical-history-heading" className="sm:text-lg">
              Medical history
            </CardTitle>
            <CardDescription>
              Key procedures, immunizations, and clinical milestones
            </CardDescription>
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
              <Button type="button" variant="outline">
                <Plus aria-hidden="true" />
                Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent
              className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg"
              showCloseButton={!mutation.isPending}
            >
              <DialogHeader>
                <DialogTitle>Add medical history entry</DialogTitle>
                <DialogDescription>Record a past health event or procedure.</DialogDescription>
              </DialogHeader>
              <MedicalHistoryForm
                onSubmit={mutation.mutateAsync}
                isPending={mutation.isPending}
                error={mutation.error}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
        {mutation.isSuccess && (
          <CardContent>
            <Alert role="status">
              <AlertDescription>Medical history entry added successfully.</AlertDescription>
            </Alert>
          </CardContent>
        )}
      </Card>
    </section>
  );
}
