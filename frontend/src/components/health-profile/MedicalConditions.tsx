import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";

import MedicalConditionForm from "@/components/health-profile/MedicalConditionForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { medicalConditionStatusClasses } from "@/constants/medical-condition";
import { useAuth } from "@/hooks/useAuth";
import { createMedicalCondition, getMedicalConditions } from "@/services/medical-condition-service";

export default function MedicalConditions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const conditions = useQuery({
    queryKey: ["medical-conditions", user?.id, page],
    queryFn: ({ signal }) => getMedicalConditions(page, signal),
    enabled: !!user,
  });

  const mutation = useMutation({
    mutationFn: createMedicalCondition,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      setPage(1);
      return queryClient.invalidateQueries({ queryKey: ["medical-conditions", user?.id] });
    },
  });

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

        <CardContent className="flex flex-1 flex-col gap-4" aria-busy={conditions.isFetching}>
          {saved && (
            <Alert role="status">
              <AlertDescription>Medical condition added successfully.</AlertDescription>
            </Alert>
          )}

          {conditions.isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Loading medical conditions...
            </p>
          )}

          {conditions.isError && (
            <Alert variant="destructive">
              <AlertDescription className="flex flex-wrap items-center gap-3">
                <span>Unable to load medical conditions.</span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={conditions.isFetching}
                  onClick={() => void conditions.refetch()}
                >
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {conditions.isSuccess && conditions.data.items.length === 0 && (
            <p role="status" className="text-sm text-muted-foreground">
              No medical conditions to display.
            </p>
          )}

          {conditions.isSuccess && (
            <div className="space-y-3">
              {conditions.data.items.map((condition) => (
                <article
                  key={condition.id}
                  className="flex min-w-0 flex-wrap items-start justify-between gap-2 rounded-md border bg-background p-4"
                >
                  <div className="min-w-0 flex-1 space-y-1 wrap-anywhere">
                    <h3 className="text-title-md font-semibold">{condition.name}</h3>
                    <p className="text-body-sm text-muted-foreground">
                      Diagnosis date: {condition.diagnosis_date ?? "—"}
                    </p>
                    {condition.notes ? (
                      <p className="text-body-sm text-muted-foreground">{condition.notes}</p>
                    ) : null}
                  </div>

                  <Badge
                    variant="secondary"
                    className={medicalConditionStatusClasses[condition.status]}
                  >
                    {condition.status.charAt(0).toUpperCase() + condition.status.slice(1)}
                  </Badge>
                </article>
              ))}
            </div>
          )}

          {conditions.data && conditions.data.total_pages > 1 && (
            <Pagination
              aria-label="Medical conditions pagination"
              className="mt-auto justify-end pt-2"
            >
              <PaginationContent>
                <PaginationItem>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous conditions page"
                    disabled={page <= 1 || conditions.isFetching || mutation.isPending}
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
                    aria-label="Next conditions page"
                    disabled={
                      page >= conditions.data.total_pages ||
                      conditions.isFetching ||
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
        </CardContent>
      </Card>
    </section>
  );
}
