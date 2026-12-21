import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, Eye, FileImage, FileText } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PROCESSING_STATUS_CONFIG } from "@/constants/medical-records-status";
import { toast } from "@/lib/toast";
import type { getMedicalRecords } from "@/services/medical-record-service";
import { categories, getMedicalRecordFile } from "@/services/medical-record-service";
import { formatDate } from "@/utils/format-date";
import { formatFileSize } from "@/utils/format-file-size";

type MedicalRecordsResponse = Awaited<ReturnType<typeof getMedicalRecords>>;

interface MedicalRecordsTableProps {
  records: UseQueryResult<MedicalRecordsResponse, Error>;
  page: number;
  onPageChange: Dispatch<SetStateAction<number>>;
}

const MedicalRecordsTable = ({ records, page, onPageChange }: MedicalRecordsTableProps) => {
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function openFile(id: string, download: boolean) {
    if (pendingId) return;
    const tab = download ? null : window.open("about:blank", "_blank");
    if (!download && !tab) {
      toast.add({ type: "error", title: "Allow pop-ups to preview this document." });
      return;
    }
    if (tab) tab.opener = null;
    setPendingId(id);
    try {
      const url = await getMedicalRecordFile(id, download);
      if (tab) {
        tab.location.replace(url);
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch {
      tab?.close();
      toast.add({ type: "error", title: "Unable to open the document. Please try again." });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <h2 className="text-title-md sm:text-title-lg">
        Uploaded documents{records.data ? ` (${records.data.total_items})` : ""}
      </h2>
      {records.isPending && (
        <p role="status" className="mt-4">
          Loading documents...
        </p>
      )}

      {records.isError && (
        <div role="alert" className="mt-4">
          Unable to load documents.{" "}
          <Button variant="outline" onClick={() => void records.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {records.isSuccess &&
        (records.data.items.length === 0 ? (
          <p role="status" className="mt-4">
            No documents to display.
          </p>
        ) : (
          <div className="overflow-hidden rounded-md border bg-card shadow-sm">
            <Table className="min-w-180">
              <TableHeader className="bg-surface-low">
                <TableRow>
                  {[
                    "Document name",
                    "Category",
                    "Uploaded",
                    "Size",
                    "Processing status",
                    "Actions",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      className="px-4 py-3 text-label-md text-muted-foreground"
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {records.data.items.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="max-w-72 px-4 py-3.5 text-title-md break-all whitespace-normal">
                      <span className="flex items-center gap-2">
                        {record.mime_type === "application/pdf" ? (
                          <FileText
                            className="size-4 shrink-0 text-primary text-red-500"
                            aria-hidden="true"
                          />
                        ) : (
                          <FileImage className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                        {record.file_name}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5 text-body-md text-muted-foreground">
                      {categories[record.category]}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 font-mono text-muted-foreground tabular-nums">
                      {formatDate.format(new Date(record.created_at))}
                    </TableCell>

                    <TableCell className="px-4 py-3.5 font-mono text-muted-foreground tabular-nums">
                      {formatFileSize(record.file_size)}
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <Badge
                        variant="secondary"
                        className={PROCESSING_STATUS_CONFIG[record.processing_status].className}
                      >
                        <span
                          className="mr-1.5 size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {PROCESSING_STATUS_CONFIG[record.processing_status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Preview document"
                          aria-label={`Preview ${record.file_name}`}
                          disabled={pendingId !== null}
                          onClick={() => void openFile(record.id, false)}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Download document"
                          aria-label={`Download ${record.file_name}`}
                          disabled={pendingId !== null}
                          onClick={() => void openFile(record.id, true)}
                        >
                          <Download aria-hidden="true" />
                        </Button>
                        {pendingId === record.id && (
                          <span role="status" className="sr-only">
                            Preparing document...
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))}

      {records.data && records.data.total_pages > 1 && (
        <Pagination aria-label="Medical records pagination" className="mt-4 justify-end">
          <PaginationContent>
            <PaginationItem>
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous medical records page"
                disabled={page <= 1 || records.isFetching}
                onClick={() => onPageChange((current) => current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next medical records page"
                disabled={page >= records.data.total_pages || records.isFetching}
                onClick={() => onPageChange((current) => current + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </section>
  );
};

export default MedicalRecordsTable;
