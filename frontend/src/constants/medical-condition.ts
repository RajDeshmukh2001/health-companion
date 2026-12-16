export const medicalConditionStatuses = [
  "active",
  "controlled",
  "improving",
  "resolved",
  "unknown",
] as const;

export const medicalConditionStatusClasses = {
  active: "bg-red-100 text-red-700",
  controlled: "bg-blue-100 text-blue-700",
  improving: "bg-amber-100 text-amber-700",
  resolved: "bg-green-100 text-green-700",
  unknown: "bg-slate-200 text-slate-700",
} satisfies Record<(typeof medicalConditionStatuses)[number], string>;
