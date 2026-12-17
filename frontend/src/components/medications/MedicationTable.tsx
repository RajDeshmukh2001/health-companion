import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Medication } from "@/schemas/medication-schema";
import { formatDate } from "@/utils/format-date";

export default function MedicationTable({ items }: { items: Medication[] }) {
  const [selected, setSelected] = useState<Medication | null>(null);
  return (
    <>
      <Table className="min-w-160 table-fixed">
        <caption className="sr-only">Medications. Select a row to view medication details.</caption>
        <TableHeader>
          <TableRow>
            {["Medication", "Dosage", "Frequency", "Prescriber", "Status"].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((item) => (
            <TableRow
              key={item.id}
              tabIndex={0}
              aria-label={`View details for ${item.name}`}
              aria-haspopup="dialog"
              className="cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => setSelected(item)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelected(item);
                }
              }}
            >
              <TableCell className="wrap-anywhere">
                <span className="font-bold">{item.name}</span>
                {item.purpose && <p className="text-xs text-muted-foreground">{item.purpose}</p>}
              </TableCell>

              <TableCell className="font-mono wrap-anywhere">{item.dosage}</TableCell>

              <TableCell className="wrap-anywhere">{item.frequency}</TableCell>

              <TableCell className="wrap-anywhere">{item.prescriber ?? "—"}</TableCell>

              <TableCell>
                <Badge
                  variant="secondary"
                  className={
                    item.status === "active"
                      ? "bg-success-muted text-success-muted-foreground"
                      : "bg-muted text-muted-foreground"
                  }
                >
                  {item.status === "active" ? "Active" : "Paused"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Medication details</DialogTitle>
          </DialogHeader>

          {selected && (
            <dl className="space-y-3 text-sm wrap-anywhere">
              {Object.entries(selected)
                .filter(([key]) => key !== "id")
                .map(([key, value]) => (
                  <div key={key}>
                    <dt className="font-medium">
                      {key.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())}
                    </dt>

                    <dd className="whitespace-pre-wrap text-muted-foreground">
                      {(key === "created_at" || key === "updated_at") &&
                      typeof value === "string" ? (
                        formatDate.format(new Date(value))
                      ) : key === "status" ? (
                        <Badge
                          variant="secondary"
                          className={
                            value === "active"
                              ? "bg-success-muted text-success-muted-foreground"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {value === "active" ? "Active" : "Paused"}
                        </Badge>
                      ) : (
                        (value ?? "—")
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
