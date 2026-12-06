export type Role = "student" | "teacher" | "admin";

export interface DirectoryEntry {
  name: string;
  keyword?: string;
  address?: string;
}

export interface User {
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  photoUrl?: string;
  role: Role;
  firstLoginDate: string; // AAAA-MM-JJ
}

export type MeetingMode = "" | "onsite" | "remote";
export type WorkHours = "" | "yes" | "no";

export const MEETING_LABELS: Record<Exclude<MeetingMode, "">, string> = {
  onsite: "En présentiel",
  remote: "À distance",
};

export interface Company {
  id: number;
  name: string;
  keyword: string;
  phone: string;
  emergencyPhone: string;   // optionnel
  address: string;
  email: string;
  contacted: boolean;
  refused: boolean;
  refusalReason: string;
  accepted: boolean;
  meetingMode: MeetingMode; // lieu de rencontre avec l'entreprise
  dropped: boolean; // contact qu'on ne suit plus (grisé, réversible)

  // Informations de stage (utilisées quand l'entreprise est acceptée)
  subject: string;
  conventionDate: string;   // AAAA-MM-JJ ou ""
  startDate: string;        // AAAA-MM-JJ ou ""
  duringWorkHours: WorkHours;

  // Responsable de stage
  supervisorFirstName: string;
  supervisorLastName: string;
  supervisorEmail: string;
  supervisorPhone: string;  // optionnel si l'entreprise a un téléphone
}

// Données saisies dans le formulaire de création
export interface CompanyInput {
  name: string;     // obligatoire
  keyword: string;  // optionnel
  phone: string;    // optionnel
  address: string;  // obligatoire
  email: string;    // optionnel
}

// Entreprise proposée par l'autocomplétion
export interface DirectoryEntry {
  name: string;
  address?: string;
}

export interface Deadline {
  date: string; // AAAA-MM-JJ
  label: string;
}

export type PageId =
  | "accueil" | "contacts" | "stage"
  | "dashboard" | "utilisateurs" | "responsables"
  | "profil" | "connexion";

export interface StudentRecord {
  user: User;
  academicYear: string; // ex. "2026-2027"
  companies: Company[];
}

export interface AppNotification {
  id: number;
  matricule: string;
  studentName: string;
  companyName: string;
  date: string; // AAAA-MM-JJ
  read: boolean;
}

