import type { PageId, Role, User } from "./types";

export const ROLE_LABELS: Record<Role, string> = {
  student: "Étudiant",
  teacher: "Professeur",
  admin: "Administratif",
};

// Pages accessibles par rôle (l'accueil est public)
const ROLE_PAGES: Record<Role, PageId[]> = {
  student: ["accueil", "contacts", "stage", "profil"],
  teacher: ["accueil", "dashboard", "utilisateurs", "responsables", "profil"],
  admin: ["accueil", "utilisateurs", "profil"],
};

export const canViewPage = (user: User | null, page: PageId): boolean => {
  if (page === "accueil") return true;
  if (page === "connexion") return user === null;
  return user !== null && ROLE_PAGES[user.role].includes(page);
};

// Peut modifier l'extrait de la fiche UE, l'agenda et les infos des étudiants
export const canEditContent = (user: User | null): boolean =>
  user?.role === "teacher" || user?.role === "admin";

// Utilisateurs factices pour développer sans backend.
// À supprimer quand l'authentification réelle sera branchée.
export const MOCK_USERS: Record<Role, User> = {
  student: {
    matricule: "20260001",
    firstName: "Camille",
    lastName: "Dupont",
    email: "camille.dupont@exemple.be",
    role: "student",
    firstLoginDate: "2026-09-21",
  },
  teacher: {
    matricule: "P0042",
    firstName: "Marc",
    lastName: "Lambert",
    email: "marc.lambert@exemple.be",
    role: "teacher",
    firstLoginDate: "2025-09-01",
  },
  admin: {
    matricule: "A0007",
    firstName: "Sophie",
    lastName: "Martin",
    email: "sophie.martin@exemple.be",
    role: "admin",
    firstLoginDate: "2024-02-12",
  },
};