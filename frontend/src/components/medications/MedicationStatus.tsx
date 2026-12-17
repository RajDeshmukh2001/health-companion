import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { useRef } from "react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { type Medication, medicationResponseSchema } from "@/schemas/medication-schema";
import { updateMedicationStatus } from "@/services/medication-service";

export default function MedicationStatus({ medication }: { medication: Medication }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const locked = useRef(false);
  const mutation = useMutation({
    mutationFn: (status: "active" | "paused") => updateMedicationStatus(medication.id, status),
    onSuccess: (updated) => {
      client.setQueriesData<{ items: Medication[] }>(
        { queryKey: ["medications", user?.id] },
        (old) =>
          old
            ? { ...old, items: old.items.map((item) => (item.id === updated.id ? updated : item)) }
            : old,
      );
      void client.invalidateQueries({ queryKey: ["medications", user?.id] });
    },
    onSettled: () => {
      locked.current = false;
    },
    retry: false,
  });

  const status = mutation.data?.status ?? medication.status;

  return (
    <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={mutation.isPending}
            aria-label={`Recorded status for ${medication.name}: ${status}`}
            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Badge
              variant="secondary"
              className={
                status === "active"
                  ? "gap-1 bg-success-muted text-success-muted-foreground"
                  : "gap-1 bg-muted text-muted-foreground"
              }
            >
              {status === "active" ? "Active" : "Paused"}
              <ChevronDown className="size-3" aria-hidden="true" />
            </Badge>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuPortal>
          <DropdownMenuContent
            sideOffset={4}
            className="z-50 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <DropdownMenuRadioGroup
              value={status}
              onValueChange={(value) => {
                const parsed = medicationResponseSchema.shape.status.parse(value);
                if (parsed === status || locked.current) return;
                locked.current = true;
                mutation.mutate(parsed);
              }}
            >
              {(["active", "paused"] as const).map((value) => (
                <DropdownMenuRadioItem
                  key={value}
                  value={value}
                  className="flex cursor-default items-center gap-2 rounded px-3 py-2 text-sm outline-none focus:bg-accent"
                >
                  <span className="size-4">
                    <DropdownMenuItemIndicator>
                      <Check className="size-4" />
                    </DropdownMenuItemIndicator>
                  </span>
                  {value === "active" ? "Active" : "Paused"}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>

      {mutation.isSuccess && (
        <span role="status" className="block text-xs text-muted-foreground">
          Recorded status updated.
        </span>
      )}

      {mutation.isError && (
        <span role="alert" className="block text-xs text-destructive">
          Unable to update status.
        </span>
      )}
    </div>
  );
}
