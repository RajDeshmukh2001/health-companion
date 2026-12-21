import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FileUp, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import { uploadMedicalRecord } from "@/services/medical-record-service";

import MedicalRecordUploadDialog from "./MedicalRecordUploadDialog";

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
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);

  const upload = useMutation({
    mutationFn: uploadMedicalRecord,
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      setFile(null);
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

  function handleSubmit(category: string) {
    if (!file || !category || submitting.current) return;

    submitting.current = true;

    upload.mutate({ file, category });
  }

  return (
    <>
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
            Drag and drop one lab reports, visit summaries, or imaging notes (PDF, JPEG or PNG) up
            to 5 MB.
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

        <Button className="mt-2 h-9" onClick={() => input.current?.click()}>
          <Upload aria-hidden="true" /> Select File
        </Button>
      </section>

      {file && (
        <MedicalRecordUploadDialog
          file={file}
          isPending={upload.isPending}
          onClose={() => setFile(null)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
};

export default MedicalRecordUpload;
