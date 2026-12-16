export const allergyTypes = ["medication", "food", "environmental", "other", "unknown"] as const;

export const allergySeverities = ["mild", "moderate", "severe", "unknown"] as const;

export const allergySeverityClasses = {
  mild: "bg-info-muted text-info-muted-foreground",
  moderate: "bg-amber-100 text-amber-700",
  severe: "bg-red-100 text-red-700",
  unknown: "bg-muted text-muted-foreground",
} satisfies Record<(typeof allergySeverities)[number], string>;

export const selectionFields = [
  { name: "allergy_type", label: "Allergy type", options: allergyTypes },
  { name: "severity", label: "Severity (user-reported, optional)", options: allergySeverities },
] as const;

export const textFields = [
  { name: "reaction", label: "Reaction (optional)", max: 500 },
  { name: "notes", label: "Notes (optional)", max: 1000 },
] as const;
