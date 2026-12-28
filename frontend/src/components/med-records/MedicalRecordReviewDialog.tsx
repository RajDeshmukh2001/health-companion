import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ExtractedPage } from "@/schemas/medical-record-schema";

interface MedicalRecordReviewDialogProps {
  file: File;
  fileUrl: string;
  pages: ExtractedPage[];
  isPending: boolean;
  onClose: () => void;
  onAccept: (pages: ExtractedPage[]) => void;
}

const MedicalRecordReviewDialog = ({
  file,
  fileUrl,
  pages,
  isPending,
  onClose,
  onAccept,
}: MedicalRecordReviewDialogProps) => {
  const [editedPages, setEditedPages] = useState(pages);
  const [pageIndex, setPageIndex] = useState(0);

  const currentPage = editedPages[pageIndex];
  const isPdf = /\.pdf$/i.test(file.name);

  function updateContent(content: string) {
    setEditedPages((previous) =>
      previous.map((page, index) => (index === pageIndex ? { ...page, content } : page)),
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!isPending}
        className="max-h-[95dvh] overflow-y-auto sm:max-w-6xl"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Review document content</DialogTitle>

          <DialogDescription className="wrap-anywhere">
            {file.name} — Verify and correct the extracted content before saving.
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          <section className="min-w-0 space-y-2">
            <h3 className="text-title-md">Original document</h3>

            <div className="flex h-[55vh] items-center justify-center overflow-auto rounded-md border bg-muted">
              {fileUrl &&
                (isPdf ? (
                  <iframe
                    title="Original medical document"
                    src={`${fileUrl}#page=${currentPage.page_number}`}
                    className="size-full"
                  />
                ) : (
                  <img
                    src={fileUrl}
                    alt="Original medical document"
                    className="max-h-full max-w-full object-contain"
                  />
                ))}
            </div>
          </section>

          <section className="min-w-0 space-y-2">
            <h3 className="text-title-md">Extracted content</h3>

            <textarea
              aria-label="Extracted document content"
              className="h-[55vh] w-full resize-none rounded-md border bg-background p-3 text-body-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={currentPage.content}
              disabled={isPending}
              onChange={(event) => updateContent(event.target.value)}
            />
          </section>
        </div>

        {editedPages.length > 1 && (
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={pageIndex === 0 || isPending}
              onClick={() => setPageIndex((previous) => previous - 1)}
            >
              <ChevronLeft />
            </Button>

            <span className="text-body-sm text-muted-foreground">
              Page {currentPage.page_number} of {editedPages.length}
            </span>

            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={pageIndex === editedPages.length - 1 || isPending}
              onClick={() => setPageIndex((previous) => previous + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}

        <p className="rounded-md bg-warning-muted p-3 text-body-sm text-warning-muted-foreground">
          AI-extracted content may contain errors. Verify medication names, dosages and medical
          values carefully. Do not guess unreadable information.
        </p>

        <DialogFooter>
          <Button variant="outline" disabled={isPending} onClick={onClose}>
            Close
          </Button>

          <Button
            disabled={isPending || editedPages.some((page) => !page.content.trim())}
            onClick={() => onAccept(editedPages)}
          >
            {isPending ? (
              <>
                <LoaderCircle className="animate-spin" />
                Saving…
              </>
            ) : (
              "Accept"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MedicalRecordReviewDialog;
