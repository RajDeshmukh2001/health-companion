export const biologicalSexes = ["male", "female", "intersex", "unknown"] as const;

export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const personalHealthFields = [
  { name: "date_of_birth", label: "Date of birth", type: "date" },
  { name: "biological_sex", label: "Biological sex", options: biologicalSexes },
  { name: "blood_group", label: "Blood group", options: bloodGroups },
  { name: "height_cm", label: "Height (cm)", type: "number", max: 300 },
  { name: "weight_kg", label: "Weight (kg)", type: "number", max: 700 },
] as const;
