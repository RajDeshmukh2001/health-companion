import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";

import MedicalHistoryForm from "@/components/health-profile/MedicalHistoryForm";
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
import { useAuth } from "@/hooks/useAuth";
import { createMedicalHistoryEntry, getMedicalHistory } from "@/services/medical-history-service";

const eventDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export default function MedicalHistory() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const history = useQuery({
    queryKey: ["medical-history", user?.id, page],
    queryFn: ({ signal }) => getMedicalHistory(page, signal),
    enabled: !!user,
  });

  const mutation = useMutation({
    mutationFn: createMedicalHistoryEntry,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      setOpen(false);
      setPage(1);
      void queryClient.invalidateQueries({
        queryKey: ["medical-history", user?.id],
        refetchType: page === 1 ? "active" : "none",
      });
    },
  });

  return (
    <section aria-labelledby="medical-history-heading">
      <Card className="gap-4 border-border bg-card py-6 shadow-sm">
        <CardHeader className="mx-4 flex flex-wrap items-center justify-between gap-3 border-b px-0">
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
        <CardContent className="space-y-4" aria-busy={history.isFetching}>
          {mutation.isSuccess && (
            <Alert role="status">
              <AlertDescription>Medical history entry added successfully.</AlertDescription>
            </Alert>
          )}

          {history.isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Loading medical history entries...
            </p>
          )}

          {history.isError && (
            <Alert variant="destructive">
              <AlertDescription className="flex flex-wrap items-center gap-3">
                <span>Unable to load medical history entries.</span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={history.isFetching}
                  onClick={() => void history.refetch()}
                >
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {history.isSuccess && history.data.items.length === 0 && (
            <p role="status" className="text-sm text-muted-foreground">
              No medical history entries to display.
            </p>
          )}

          {history.isSuccess && history.data.items.length > 0 && (
            <ol className="divide-y divide-border">
              {history.data.items.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1 wrap-anywhere">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-title-md font-semibold">{entry.title}</h3>
                      <Badge
                        variant="secondary"
                        className="max-w-full whitespace-normal capitalize"
                      >
                        {entry.event_type}
                      </Badge>
                    </div>

                    {entry.description && (
                      <p className="text-body-sm text-muted-foreground">{entry.description}</p>
                    )}
                  </div>

                  <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {entry.event_date ? (
                      <time dateTime={entry.event_date}>
                        {eventDateFormat.format(new Date(entry.event_date))}
                      </time>
                    ) : (
                      "Date not specified"
                    )}
                  </span>
                </li>
              ))}
            </ol>
          )}

          {history.data && history.data.total_pages > 1 && (
            <Pagination
              aria-label="Medical history pagination"
              className="mt-auto justify-end pt-2"
            >
              <PaginationContent>
                <PaginationItem>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous medical history page"
                    disabled={page <= 1 || history.isFetching || mutation.isPending}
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
                    aria-label="Next medical history page"
                    disabled={
                      page >= history.data.total_pages || history.isFetching || mutation.isPending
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
