export const allergyTypes = ["medication", "food", "environmental", "other", "unknown"] as const;

export const allergySeverities = ["mild", "moderate", "severe", "unknown"] as const;

export const selectionFields = [
  { name: "allergy_type", label: "Allergy type", options: allergyTypes },
  { name: "severity", label: "Severity (user-reported, optional)", options: allergySeverities },
] as const;

export const textFields = [
  { name: "reaction", label: "Reaction (optional)", max: 500 },
  { name: "notes", label: "Notes (optional)", max: 1000 },
] as const;
