import { RAW_COMPANIES } from "./mockdata";
import type { DirectoryEntry } from "./types";

// Entreprises proposées par l'autocomplétion du formulaire « Nouveau contact ».
// Elles viennent du tableau « Entreprises » de l'Excel (voir mockData.ts).
// À remplacer par la liste venant du backend.
export const KNOWN_COMPANIES: DirectoryEntry[] = RAW_COMPANIES.map((c) => ({
  name: c.name,
  keyword: c.keyword || undefined,
  address: [c.address, c.city].filter(Boolean).join(", "),
  phone: c.phone || undefined,
  email: c.email || undefined,
}));