import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FileUp, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/lib/toast";
import { categories, uploadMedicalRecord } from "@/services/medical-record-service";

function selectionError(files: FileList) {
  if (files.length !== 1) return "Select one file at a time.";
  const file = files[0];
  if (!file.size) return "The file is empty.";
  if (file.size > 5 * 1024 * 1024) return "Select a file no larger than 5 MB.";
  if (file.name.length > 255) return "Shorten the file name to 255 characters or fewer.";
  const extension = file.name.split(".").pop()?.toLowerCase();
  const mime =
    extension === "pdf" ? "application/pdf" : extension === "png" ? "image/png" : "image/jpeg";
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name) || (file.type && file.type !== mime)) {
    return "Select a PDF, JPEG or PNG file.";
  }
}

export default function MedicalRecords() {
  const input = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("");
  const [dragging, setDragging] = useState(false);

  function clearSelection() {
    setFile(null);
    setCategory("");
  }

  const upload = useMutation({
    mutationFn: uploadMedicalRecord,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      clearSelection();
      toast.add({ type: "success", title: "Medical record uploaded." });
    },
    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      toast.add({
        type: "error",
        title: status === 415 ? "Invalid or damaged document." : "Could not confirm the upload.",
      });
    },
    onSettled: () => {
      submitting.current = false;
    },
  });

  function selectFile(files: FileList) {
    if (file || submitting.current) return;
    const error = selectionError(files);
    if (error) {
      toast.add({ type: "error", title: error });
      return;
    }
    upload.reset();
    setFile(files[0]);
  }

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 lg:p-8">
      <section
        className={`flex flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed p-6 text-center transition-colors hover:border-primary sm:p-8 ${dragging ? "border-primary bg-accent" : "border-border bg-card"}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files);
        }}
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
          <FileUp aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h2 className="text-title-lg">Upload medical records</h2>
          <p className="text-body-md text-muted-foreground">
            Drag and drop one PDF, JPEG or PNG up to 5 MB.
          </p>
        </div>
        <input
          hidden
          ref={input}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(event) => {
            const files = event.target.files;
            if (files?.length) selectFile(files);
            event.target.value = "";
          }}
        />
        <Button className="mt-2" onClick={() => input.current?.click()}>
          <Upload aria-hidden="true" /> Select file
        </Button>
      </section>
      <Dialog
        open={!!file}
        onOpenChange={(open) => {
          if (!open && !upload.isPending) clearSelection();
        }}
      >
        <DialogContent
          showCloseButton={!upload.isPending}
          className="max-h-[90dvh] overflow-y-auto"
        >
          <DialogHeader className="min-w-0">
            <DialogTitle>Upload medical record</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {file?.name} · {Math.ceil((file?.size ?? 0) / 1024)} KB
            </DialogDescription>
          </DialogHeader>
          <form
            className="min-w-0 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!file || !category || submitting.current) return;
              submitting.current = true;
              upload.mutate({ file, category });
            }}
          >
            <label className="grid gap-2 text-label-lg">
              Category (required)
              <select
                className="w-full rounded-md border bg-background p-2"
                required
                disabled={upload.isPending}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="" disabled>
                  Select a category
                </option>
                {Object.entries(categories).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={upload.isPending}
                onClick={clearSelection}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!category || upload.isPending}>
                {upload.isPending ? "Uploading…" : "Upload"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
