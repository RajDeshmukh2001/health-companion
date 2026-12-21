export const PROCESSING_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-700",
  },
  processing: {
    label: "Processing",
    className: "bg-blue-100 text-blue-700",
  },
  processed: {
    label: "Processed",
    className: "bg-green-100 text-green-700",
  },
  failed: {
    label: "Failed",
    className: "bg-red-100 text-red-700",
  },
  unsupported: {
    label: "Unsupported",
    className: "bg-slate-100 text-slate-700",
  },
} as const;
