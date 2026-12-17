import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";

import MedicationForm from "@/components/medications/MedicationForm";
import MedicationTable from "@/components/medications/MedicationTable";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { useAuth } from "@/hooks/useAuth";
import { createMedication, getMedications } from "@/services/medication-service";

export default function Medications() {
  const { user } = useAuth();
  return user ? <MedicationPage key={user.id} userId={user.id} /> : null;
}

function MedicationPage({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const medications = useQuery({
    queryKey: ["medications", userId, page],
    queryFn: ({ signal }) => getMedications(page, signal),
  });
  const [open, setOpen] = useState(false);
  const mutation = useMutation({
    mutationFn: createMedication,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      setOpen(false);
      setPage(1);
      void queryClient.invalidateQueries({ queryKey: ["medications", userId] });
    },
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
      {medications.isPending && <p role="status">Loading medications...</p>}
      {medications.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            Unable to load medications.{" "}
            <Button
              type="button"
              variant="outline"
              disabled={medications.isFetching}
              onClick={() => void medications.refetch()}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {medications.isSuccess &&
        (medications.data.items.length === 0 ? (
          <p role="status">No medications to display.</p>
        ) : (
          <Card className="w-full min-w-0 gap-0 border-border bg-card py-0 shadow-sm">
            <MedicationTable key={page} items={medications.data.items} />
          </Card>
        ))}
      {medications.data && medications.data.total_pages > 1 && (
        <Pagination aria-label="Medications pagination" className="justify-end">
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous medications page"
                disabled={page <= 1 || medications.isFetching || mutation.isPending}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            </PaginationItem>
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next medications page"
                disabled={
                  page >= medications.data.total_pages ||
                  medications.isFetching ||
                  mutation.isPending
                }
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </main>
  );
}
