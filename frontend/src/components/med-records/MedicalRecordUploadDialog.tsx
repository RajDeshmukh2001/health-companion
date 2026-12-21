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
import { categories } from "@/services/medical-record-service";
import { formatFileSize } from "@/utils/format-file-size";

interface MedicalRecordUploadDialogProps {
  file: File;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (category: string) => void;
}

const MedicalRecordUploadDialog = ({
  file,
  isPending,
  onClose,
  onSubmit,
}: MedicalRecordUploadDialogProps) => {
  const [category, setCategory] = useState("");
  return (
    <Dialog
      open={!!file}
      onOpenChange={(open) => {
        if (!open && !isPending) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!isPending} className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="min-w-0">
          <DialogTitle>Upload medical record</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {file?.name} · {formatFileSize(file?.size ?? 0)}
          </DialogDescription>
        </DialogHeader>

        <form
          className="min-w-0 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!category || isPending) return;

            onSubmit(category);
          }}
        >
          <label className="grid gap-2 text-label-lg">
            Category *
            <select
              className="w-full rounded-md border bg-background p-2"
              required
              disabled={isPending}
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
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              Cancel
            </Button>

            <Button type="submit" disabled={!category || isPending}>
              {isPending ? "Uploading…" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MedicalRecordUploadDialog;
