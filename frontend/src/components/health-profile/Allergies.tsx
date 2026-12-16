import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";

import AllergyForm from "@/components/health-profile/AllergyForm";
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
import { allergySeverityClasses } from "@/constants/allergy";
import { useAuth } from "@/hooks/useAuth";
import { createAllergy, getAllergies } from "@/services/allergy-service";

export default function Allergies() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const allergies = useQuery({
    queryKey: ["allergies", user?.id, page],
    queryFn: ({ signal }) => getAllergies(page, signal),
    enabled: !!user,
  });

  const mutation = useMutation({
    mutationFn: createAllergy,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      setPage(1);
      return queryClient.invalidateQueries({ queryKey: ["allergies", user?.id] });
    },
  });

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

        <CardContent className="flex flex-1 flex-col gap-4" aria-busy={allergies.isFetching}>
          {saved && (
            <Alert role="status">
              <AlertDescription>Allergy added successfully.</AlertDescription>
            </Alert>
          )}

          {allergies.isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Loading allergies...
            </p>
          )}

          {allergies.isError && (
            <Alert variant="destructive">
              <AlertDescription className="flex flex-wrap items-center gap-3">
                <span>Unable to load allergies.</span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={allergies.isFetching}
                  onClick={() => void allergies.refetch()}
                >
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {allergies.isSuccess && allergies.data.items.length === 0 && (
            <p role="status" className="text-sm text-muted-foreground">
              No allergies to display.
            </p>
          )}

          {allergies.isSuccess && (
            <div className="space-y-3">
              {allergies.data.items.map((allergy) => (
                <article
                  key={allergy.id}
                  className="flex min-w-0 flex-wrap items-start justify-between gap-2 rounded-md border bg-background p-4"
                >
                  <div className="min-w-0 flex-1 space-y-1 wrap-anywhere">
                    <h3 className="text-title-md font-semibold">
                      {allergy.allergen_name}
                      {allergy.allergy_type !== "unknown" && (
                        <span className="pl-2 text-body-sm font-normal text-muted-foreground capitalize">
                          ({allergy.allergy_type})
                        </span>
                      )}
                    </h3>
                    <p className="text-body-sm text-muted-foreground">
                      Reaction: {allergy.reaction || "—"}
                    </p>
                    {allergy.notes ? (
                      <p className="text-body-sm text-muted-foreground">Notes: {allergy.notes}</p>
                    ) : null}
                  </div>

                  <Badge
                    variant="secondary"
                    className={allergySeverityClasses[allergy.severity ?? "unknown"]}
                    aria-label={`User-reported severity: ${allergy.severity ?? "not provided"}`}
                  >
                    {allergy.severity
                      ? allergy.severity.charAt(0).toUpperCase() + allergy.severity.slice(1)
                      : "Not provided"}
                  </Badge>
                </article>
              ))}
            </div>
          )}

          {allergies.data && allergies.data.total_pages > 1 && (
            <Pagination aria-label="Allergies pagination" className="mt-auto justify-end pt-2">
              <PaginationContent>
                <PaginationItem>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous allergies page"
                    disabled={page <= 1 || allergies.isFetching || mutation.isPending}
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
                    aria-label="Next allergies page"
                    disabled={
                      page >= allergies.data.total_pages ||
                      allergies.isFetching ||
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
