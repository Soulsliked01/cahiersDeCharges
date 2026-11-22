export function academicYear(date = new Date()): string {
  const y = date.getFullYear();
  const start = date.getMonth() >= 8 ? y : y - 1; // septembre = mois 8
  return `${start}-${start + 1}`;
}