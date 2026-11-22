import { academicYear } from "./academics";
import { MOCK_USERS } from "./auth";
import { createCompany } from "./company";
import type { Company, Deadline, StudentRecord, User } from "./types";

let nextId = 1;

const company = (name: string, extra: Partial<Company> = {}): Company => ({
  ...createCompany(
    {
      name,
      keyword: "",
      phone: "02 555 00 00",
      address: "Rue de l'Exemple 1, 1000 Bruxelles",
      email: "",
    },
    nextId++
  ),
  ...extra,
});

// Entreprise ayant accepté le stage, avec son responsable
const hosted = (name: string, first: string, last: string, extra: Partial<Company> = {}) =>
  company(name, {
    contacted: true,
    accepted: true,
    meetingMode: "onsite",
    subject: "Développement logiciel",
    supervisorFirstName: first,
    supervisorLastName: last,
    supervisorEmail: `${first.toLowerCase()}.${last.toLowerCase()}@${name.toLowerCase().replace(/\s/g, "")}.be`,
    supervisorPhone: "0470 00 00 00",
    ...extra,
  });

const refused = (name: string, reason: string) =>
  company(name, { contacted: true, refused: true, refusalReason: reason });

const student = (
  matricule: string,
  firstName: string,
  lastName: string,
  year: string,
  companies: Company[]
): StudentRecord => ({
  user: {
    matricule,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@exemple.be`,
    role: "student",
    firstLoginDate: `${year.slice(0, 4)}-09-20`,
  },
  academicYear: year,
  companies,
});

// Exemples : à remplacer par les données du backend
export const MOCK_STUDENTS: StudentRecord[] = [
  { user: MOCK_USERS.student, academicYear: academicYear(), companies: [] },
  student("20260002", "Lucas", "Moreau", "2026-2027", [hosted("Proximus", "Anne", "Dupuis")]),
  student("20260003", "Emma", "Peeters", "2026-2027", [refused("Delhaize", "Pas de poste disponible")]),
  student("20260004", "Noah", "Janssens", "2026-2027", [
    hosted("Sopra Steria", "Karim", "Benali", { duringWorkHours: "no" }),
  ]),
  student("20250001", "Lea", "Martin", "2025-2026", [hosted("Accenture", "Paul", "Renard")]),
  student("20250002", "Hugo", "Dubois", "2025-2026", []),
  student("20250003", "Zoe", "Claes", "2025-2026", [hosted("Colruyt Group", "Eva", "Vermeulen")]),
  student("20240001", "Nathan", "Leroy", "2024-2025", [hosted("Proximus", "Anne", "Dupuis")]),
  student("20240002", "Ines", "Maes", "2024-2025", []),
];

export const STAFF_USERS: User[] = [MOCK_USERS.teacher, MOCK_USERS.admin];

export const DEFAULT_UE_EXTRACT =
  "Les étudiants doivent rechercher un stage au premier quadrimestre, l'effectuer ensuite, puis le présenter au deuxième quadrimestre. Afin de les préparer à leur recherche d'un stage, des séances seront organisées au premier quadrimestre pour écrire un CV et une lettre de motivation.";

export const DEFAULT_DEADLINES: Deadline[] = [
  { date: "2026-10-15", label: "Séance : rédiger son CV" },
  { date: "2026-11-19", label: "Séance : rédiger sa lettre de motivation" },
  { date: "2027-01-29", label: "Date limite : avoir trouvé un stage" },
  { date: "2027-05-14", label: "Présentation du stage" },
];