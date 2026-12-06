import { DEMO_STUDENT_MATRICULE, MOCK_STUDENTS, STAFF_USERS } from "./mockdata";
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
  admin: ["accueil", "utilisateurs", "responsables", "profil"],
};

export const canViewPage = (user: User | null, page: PageId): boolean => {
  if (page === "accueil") return true;
  if (page === "connexion") return user === null;
  return user !== null && ROLE_PAGES[user.role].includes(page);
};

// Peut modifier l'extrait de la fiche UE, l'agenda et les infos des étudiants
export const canEditContent = (user: User | null): boolean =>
  user?.role === "teacher" || user?.role === "admin";

// Utilisateurs utilisés par la page de choix de connexion, pris dans l'Excel
// (voir mockData.ts). À supprimer quand l'authentification réelle sera branchée.
export const MOCK_USERS: Record<Role, User> = {
  student: MOCK_STUDENTS.find((s) => s.user.matricule === DEMO_STUDENT_MATRICULE)!.user,
  teacher: STAFF_USERS.find((u) => u.role === "teacher")!,
  admin: STAFF_USERS.find((u) => u.role === "admin")!,
};