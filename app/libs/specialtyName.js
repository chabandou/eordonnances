// Diseases store their specialty as a string or an array of strings
export function getSpecialtyName(disease) {
  if (typeof disease?.specialty === "string") return disease.specialty;
  if (Array.isArray(disease?.specialty)) return disease.specialty[0];
  return "Médecine générale";
}
