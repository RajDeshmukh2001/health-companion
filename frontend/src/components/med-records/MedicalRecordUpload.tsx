import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FileUp, LoaderCircle, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import type { ExtractedPage } from "@/schemas/medical-record-schema";
import {
  categories,
  extractMedicalRecord,
  uploadMedicalRecord,
} from "@/services/medical-record-service";

import MedicalRecordReviewDialog from "./MedicalRecordReviewDialog";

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

const MedicalRecordUpload = ({ onSuccess }: { onSuccess: () => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("");
  const [dragging, setDragging] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const fileUrlRef = useRef("");

  const input = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(fileUrlRef.current);
    };
  }, []);

  const extraction = useMutation({
    mutationFn: extractMedicalRecord,
    retry: false,
    gcTime: 0,

    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;

      setFile(null);

      URL.revokeObjectURL(fileUrlRef.current);
      fileUrlRef.current = "";
      setFileUrl("");

      toast.add({
        type: "error",
        title:
          status === 415 ? "Invalid or damaged document." : "Could not extract document content.",
      });
    },

    onSettled: () => {
      submitting.current = false;
    },
  });

  const upload = useMutation({
    mutationFn: uploadMedicalRecord,
    retry: false,
    gcTime: 0,

    onSuccess: () => {
      closeReview();

      toast.add({
        type: "success",
        title: "Medical record uploaded.",
      });

      onSuccess();
    },

    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;

      toast.add({
        type: "error",
        title:
          status === 422
            ? "Invalid document content. Please review the pages."
            : status === 413
              ? "Document content exceeds the allowed size."
              : "Could not confirm the upload.",
      });
    },

    onSettled: () => {
      submitting.current = false;
    },
  });

  function selectFile(files: FileList) {
    if (file || submitting.current) return;

    if (!category) {
      toast.add({
        type: "warning",
        title: "Select a document category first.",
      });
      return;
    }

    const error = selectionError(files);

    if (error) {
      toast.add({ type: "error", title: error });
      return;
    }

    submitting.current = true;

    extraction.reset();

    const selectedFile = files[0];
    const url = URL.createObjectURL(selectedFile);

    fileUrlRef.current = url;

    setFile(selectedFile);
    setFileUrl(url);

    extraction.mutate(selectedFile);
  }

  function handleAccept(pages: ExtractedPage[]) {
    if (!file || !category || submitting.current) return;

    submitting.current = true;

    upload.mutate({
      file,
      category,
      pages,
    });
  }

  function closeReview() {
    URL.revokeObjectURL(fileUrlRef.current);
    fileUrlRef.current = "";

    setFileUrl("");
    setFile(null);
    setCategory("");
    extraction.reset();
  }

  return (
    <>
      <section
        className={`flex flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed p-6 text-center transition-colors hover:border-primary sm:p-8 ${dragging ? "border-primary bg-accent" : "border-border bg-card"}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!file) setDragging(true);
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
            Drag and drop a medical document (PDF, JPEG or PNG) up to 5 MB.
          </p>
        </div>

        <label className="grid w-full max-w-xs gap-2 text-left text-label-lg">
          <span className="sr-only">Category</span>
          <select
            className="w-full rounded-md border bg-background p-2"
            value={category}
            disabled={!!file || extraction.isPending}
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

        <input
          hidden
          ref={input}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          disabled={!category || !!file}
          onChange={(event) => {
            const files = event.target.files;
            if (files?.length) selectFile(files);
            event.target.value = "";
          }}
        />

        <Button
          className="mt-2 h-9 w-full sm:w-fit"
          disabled={!category || !!file || extraction.isPending}
          onClick={() => input.current?.click()}
        >
          {extraction.isPending ? (
            <>
              <LoaderCircle className="animate-spin" />
              Extracting content…
            </>
          ) : (
            <>
              <Upload aria-hidden="true" />
              Select File
            </>
          )}
        </Button>

        {extraction.isPending && (
          <p role="status" className="text-body-sm text-muted-foreground">
            Extracting document content. Please wait…
          </p>
        )}
      </section>

      {file && fileUrl && extraction.data && (
        <MedicalRecordReviewDialog
          file={file}
          fileUrl={fileUrl}
          pages={extraction.data.pages}
          isPending={upload.isPending}
          onClose={closeReview}
          onAccept={handleAccept}
        />
      )}
    </>
  );
};

export default MedicalRecordUpload;
