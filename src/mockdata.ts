/**
 * DONNÉES FICTIVES DE DÉVELOPPEMENT
 * ---------------------------------------------------------------------------
 * Source : "APPELOffres-2026-2027-StageObs-Données - MooVin.xlsx"
 *          (feuilles "Données" et "Stat-Année-Aca"), dernière modification
 *          le 05/12/2026 par B. Lehmann. Les modifications du 05/12 portent
 *          sur les responsables de stage chez Infrabel et Infrabel I-ICT Ring
 *          station.
 *
 * Ce fichier est organisé comme l'Excel :
 *   1. RAW_COMPANIES          entreprises (nom, mot clé, tél, mail, adresse)
 *   2. RAW_SUPERVISORS        responsables de stage et leurs coordonnées
 *   3. RAW_STAFF / RAW_STUDENTS  utilisateurs (professeurs, administratifs, étudiants)
 *   4. RAW_CONTACTS           contacts pris par les étudiants + stages
 *   5. HISTORICAL_YEAR_STATS  statistiques officielles par année académique
 *   6. Construction des objets de l'application (MOCK_STUDENTS, STAFF_USERS…)
 *
 * Les blocs RAW_* reprennent l'Excel tel quel (champs vides = cellule vide).
 * Seul le bloc 6 dépend du modèle de l'application : c'est le seul à adapter
 * quand le backend remplacera ces données.
 *
 * Éléments absents de l'Excel et donc inventés ici :
 *   - les matricules (étudiants : année + n°, ex. 2026004 ; personnel : P001, A001) ;
 *   - le texte de l'extrait de la fiche UE et les échéances (bloc 6).
 */
import { createCompany } from "./company";
import type { Company, Deadline, MeetingMode, StudentRecord, User } from "./types";

export const MOCK_DATA_META = {
  source: "APPELOffres-2026-2027-StageObs-Données - MooVin.xlsx",
  lastModified: "2026-12-05",
  author: "B. Lehmann",
};

// ============================================================================
// 1. ENTREPRISES (feuille "Données", tableau "Entreprises")
//    Une même entreprise peut apparaître plusieurs fois avec un mot clé
//    différent (ex. Infrabel / Infrabel - I-ICT Ring station). Le couple
//    (name, keyword) identifie une entreprise. keyword "" = pas de mot clé.
// ============================================================================
export interface RawCompany {
  name: string;
  keyword: string;
  phone: string;
  email: string;
  address: string; // rue et numéro
  city: string;    // code postal + ville
}

export const RAW_COMPANIES: RawCompany[] = [
  { name: "Assyst Europe", keyword: "", phone: "02.609.25.00", email: "", address: "Avenue du Japon, 1/B9", city: "1420 Braine-l'Alleud" },
  { name: "AXIS SRL", keyword: "", phone: "02 752 17 60", email: "", address: "Avenue de l'Hélianthe, 63", city: "1180 Uccle" },
  { name: "Infrabel", keyword: "", phone: "02 525 22 11", email: "", address: "Rue Bara, 135", city: "1070 Bruxelles" },
  { name: "La route du papier", keyword: "", phone: "02 586 16 65", email: "hr@laroutedupapier.com", address: "Avenue des Mimosas, 83", city: "1150 Woluwe-Saint-Pierre" },
  { name: "LetsBuild", keyword: "", phone: "", email: "hr@letsbuild.be", address: "Chaussée de Bruxelles, 135A", city: "1310 La Hulpe" },
  { name: "Niboo", keyword: "", phone: "0487 02 79 13", email: "", address: "Boulevard du Souverain, 24", city: "1170 Watermael-Boisfort" },
  { name: "Sopra Steria", keyword: "", phone: "02 566 66 66", email: "", address: "Avenue Arnaud Fraiteur, 15/23", city: "1050 Bruxelles" },
  { name: "The Bayard Partnership", keyword: "", phone: "02 309 52 45", email: "", address: "Grauwmeer, 1/57 bte 55", city: "3001 Leuven" },
  { name: "Infrabel", keyword: "I-ICT Ring station", phone: "02.212.88.88", email: "", address: "Rue des deux gares, 82", city: "1070 Bruxelles" },
  { name: "Idealis Consulting", keyword: "", phone: "", email: "hr@idealisconsulting.com", address: "Fond Jean Pâques, 4", city: "1348 Louvain-la-Neuve" },
];

// ============================================================================
// 2. RESPONSABLES DE STAGE (feuille "Données", tableau "Responsable")
//    Un responsable est rattaché à une entreprise (nom + mot clé).
// ============================================================================
export interface RawSupervisor {
  lastName: string;
  firstName: string;
  phone: string;
  email: string;
  companyName: string;
  companyKeyword: string;
}

export const RAW_SUPERVISORS: RawSupervisor[] = [
  { lastName: "Dossche", firstName: "Stéphanie", phone: "014.54.67.54", email: "stephanie.dossche@letsbuild.com", companyName: "LetsBuild", companyKeyword: "" },
  { lastName: "Alvarez Corchete", firstName: "Roberto", phone: "02.566.60.14", email: "roberto.alvarez@soprasteria.com", companyName: "Sopra Steria", companyKeyword: "" },
  { lastName: "Assal", firstName: "Farid", phone: "0474 39 69 09", email: "f.assal@assyst-europe.com", companyName: "Assyst Europe", companyKeyword: "" },
  { lastName: "Ile", firstName: "Emile", phone: "0489 32 16 54", email: "emile.ile@laroutedupapier.com", companyName: "La route du papier", companyKeyword: "" },
  { lastName: "Cordier", firstName: "Jean-Claude", phone: "0456 678 567", email: "jeanclaude.cordier@INFRABEL.BE", companyName: "Infrabel", companyKeyword: "I-ICT Ring station" },
  { lastName: "Barn", firstName: "Henri", phone: "02 752 17 60", email: "h.barn@axis.be", companyName: "AXIS SRL", companyKeyword: "" },
  { lastName: "Lefever", firstName: "Sam", phone: "0487 02 79 13", email: "sam@niboo.com", companyName: "Niboo", companyKeyword: "" },
  { lastName: "Bokiau", firstName: "Louis", phone: "0456687765", email: "louis.bokiau@infrabel.be", companyName: "Infrabel", companyKeyword: "" },
];

// ============================================================================
// 3. UTILISATEURS (feuille "Données", tableau "Utilisateurs")
//    role : "teacher" = Professeur, "admin" = Administratif, "student" = Étudiant
//    firstLoginDate : date de première connexion (AAAA-MM-JJ)
//    Pour un étudiant, academicYear = "année académique dans laquelle le stage
//    aurait dû avoir lieu" (colonne de l'Excel). Un étudiant qui n'a pas trouvé
//    de stage peut continuer à contacter des entreprises les années suivantes :
//    ses contacts (RAW_CONTACTS) portent alors une année plus récente.
// ============================================================================
export interface RawUser {
  matricule: string; // généré, absent de l'Excel
  lastName: string;
  firstName: string;
  role: "teacher" | "admin" | "student";
  academicYear?: string; // étudiants uniquement
  email: string;
  firstLoginDate: string;
}

export const RAW_STAFF: RawUser[] = [
  { matricule: "P001", lastName: "Lehmann", firstName: "Brigitte", role: "teacher", email: "Brigitte.Lehmann@vinci.be", firstLoginDate: "2024-08-18" },
  { matricule: "P002", lastName: "Ledent", firstName: "Emile", role: "teacher", email: "Emile.Ledent@vinci.be", firstLoginDate: "2024-08-18" },
  { matricule: "A001", lastName: "Lancaster", firstName: "Annouck", role: "admin", email: "Annouck.Lancaster@vinci.be", firstLoginDate: "2024-10-10" },
];

export const RAW_STUDENTS: RawUser[] = [
  { matricule: "2024001", lastName: "Skile", firstName: "Elle", role: "student", academicYear: "2024-2025", email: "Elle.Skile@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024002", lastName: "Ilotie", firstName: "Basile", role: "student", academicYear: "2024-2025", email: "Basile.Ilotie@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024003", lastName: "Frilot", firstName: "Basile", role: "student", academicYear: "2024-2025", email: "Basile.Frilot@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024004", lastName: "Ilot", firstName: "Basile", role: "student", academicYear: "2024-2025", email: "Basile.Ilot@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024005", lastName: "Dito", firstName: "Arnaud", role: "student", academicYear: "2024-2025", email: "Arnaud.Dito@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024006", lastName: "Dilo", firstName: "Arnaud", role: "student", academicYear: "2024-2025", email: "Arnaud.Dilo@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024007", lastName: "Dilot", firstName: "Cedric", role: "student", academicYear: "2024-2025", email: "Cedric.Dilot@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2024008", lastName: "Linot", firstName: "Auristelle", role: "student", academicYear: "2024-2025", email: "Auristelle.Linot@student.vinci.be", firstLoginDate: "2024-09-25" },
  { matricule: "2025001", lastName: "Demoulin", firstName: "Basile", role: "student", academicYear: "2025-2026", email: "Basile.Demoulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025002", lastName: "Moulin", firstName: "Arthur", role: "student", academicYear: "2025-2026", email: "Arthur.Moulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025003", lastName: "Moulin", firstName: "Hugo", role: "student", academicYear: "2025-2026", email: "Hugo.Moulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025004", lastName: "Demoulin", firstName: "Jeremy", role: "student", academicYear: "2025-2026", email: "Jeremy.Demoulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025005", lastName: "Mile", firstName: "Aurèle", role: "student", academicYear: "2025-2026", email: "Aurèle.Mile@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025006", lastName: "Mile", firstName: "Frank", role: "student", academicYear: "2025-2026", email: "Frank.Mile@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025007", lastName: "Dumoulin", firstName: "Basile", role: "student", academicYear: "2025-2026", email: "Basile.Dumoulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2025008", lastName: "Dumoulin", firstName: "Axel", role: "student", academicYear: "2025-2026", email: "Axel.Dumoulin@student.vinci.be", firstLoginDate: "2025-09-26" },
  { matricule: "2026001", lastName: "Line", firstName: "Caroline", role: "student", academicYear: "2026-2027", email: "Caroline.Line@student.vinci.be", firstLoginDate: "2026-09-25" },
  { matricule: "2026002", lastName: "Ile", firstName: "Achille", role: "student", academicYear: "2026-2027", email: "Achille.Ile@student.vinci.be", firstLoginDate: "2026-09-25" },
  { matricule: "2026003", lastName: "Ile", firstName: "Basile", role: "student", academicYear: "2026-2027", email: "Basile.Ile@student.vinci.be", firstLoginDate: "2026-09-25" },
  { matricule: "2026004", lastName: "Skile", firstName: "Achille", role: "student", academicYear: "2026-2027", email: "Achille.Skile@student.vinci.be", firstLoginDate: "2026-09-25" },
  { matricule: "2026005", lastName: "Skile", firstName: "Carole", role: "student", academicYear: "2026-2027", email: "Carole.Skile@student.vinci.be", firstLoginDate: "2026-09-25" },
  { matricule: "2026006", lastName: "Ile", firstName: "Théophile", role: "student", academicYear: "2026-2027", email: "Théophile.Ile@student.vinci.be", firstLoginDate: "2026-09-25" },
];

// ============================================================================
// 4. CONTACTS ET STAGES (feuille "Données", tableau "Contacts & stage")
//    Une ligne = un contact pris par un étudiant avec une entreprise.
//
//    state (colonne "Etat contact") :
//      "initié"    contact initié, pas encore pris
//      "pris"      contact pris
//      "accepté"   stage accepté (les champs de stage ci-dessous sont remplis)
//      "refusé"    refusé, avec la raison dans refusalReason
//      "suspendu"  suspendu automatiquement parce qu'un autre contact a été accepté
//      "non suivi" l'étudiant ne suit plus ce contact
//      absent      aucun contact n'existe encore (voir "scenario")
//    meeting  : type de contact, "A distance" ou "Dans l'entreprise"
//    subject  : sujet du stage ; convention : date de signature de la convention
//    supervisor : nom de famille du responsable (voir RAW_SUPERVISORS)
//    start    : date du 1er jour de stage
//    officeHours : "oui" si le stage a lieu en semaine aux heures de bureau
//               (question ajoutée en 2026-2027 ; "non" déclenche la notification)
//    scenario : les dernières lignes de 2026-2027 (Basile Frilot et Basile
//               Dumoulin) ne sont pas des données mais des SCÉNARIOS DE TEST :
//               l'état de départ est dans state/meeting et la suite à effectuer
//               dans l'application est décrite dans scenario.
// ============================================================================
export type RawContactState =
  | "initié" | "pris" | "accepté" | "refusé" | "suspendu" | "non suivi";

export interface RawContact {
  academicYear: string;     // année académique du contact
  studentMatricule: string; // lien vers RAW_STUDENTS
  companyName: string;      // lien vers RAW_COMPANIES (avec companyKeyword)
  companyKeyword?: string;  // absent = entreprise sans mot clé
  state?: RawContactState;
  refusalReason?: string;
  meeting?: "A distance" | "Dans l'entreprise";
  subject?: string;
  convention?: string;      // AAAA-MM-JJ
  supervisor?: string;
  start?: string;           // AAAA-MM-JJ
  officeHours?: "oui" | "non";
  scenario?: string;
}

// Note : une ligne de l'Excel porte l'année "2025-2027" (Basile Ilot / Sopra
// Steria, dans le bloc 2025-2026). C'est une faute de frappe, corrigée ici en
// "2025-2026".
export const RAW_CONTACTS: RawContact[] = [
  // --- 2024-2025 ---
  { academicYear: "2024-2025", studentMatricule: "2024001", companyName: "La route du papier", state: "accepté", meeting: "A distance", subject: "Conservation et restauration d’œuvres d’art", convention: "2024-11-25", supervisor: "Ile", start: "2025-02-05" }, // Elle Skile
  { academicYear: "2024-2025", studentMatricule: "2024004", companyName: "Sopra Steria", state: "non suivi" }, // Basile Ilot
  { academicYear: "2024-2025", studentMatricule: "2024003", companyName: "The Bayard Partnership", state: "refusé", refusalReason: "ne prennent pas de stage", meeting: "A distance" }, // Basile Frilot
  { academicYear: "2024-2025", studentMatricule: "2024005", companyName: "Sopra Steria", state: "accepté", meeting: "Dans l'entreprise", subject: "L'analyste au centre du développement", convention: "2024-11-17", supervisor: "Alvarez Corchete", start: "2025-02-05" }, // Arnaud Dito
  { academicYear: "2024-2025", studentMatricule: "2024006", companyName: "Sopra Steria", state: "accepté", meeting: "Dans l'entreprise", subject: "L'analyste au centre du développement", convention: "2024-11-17", supervisor: "Alvarez Corchete", start: "2025-02-05" }, // Arnaud Dilo
  { academicYear: "2024-2025", studentMatricule: "2024007", companyName: "Assyst Europe", state: "accepté", meeting: "Dans l'entreprise", subject: "ERP : Microsoft Dynamics 366", convention: "2024-11-23", supervisor: "Assal", start: "2025-02-05" }, // Cedric Dilot
  { academicYear: "2024-2025", studentMatricule: "2024007", companyName: "Sopra Steria", state: "refusé", refusalReason: "Choix autre étudiant", meeting: "Dans l'entreprise" }, // Cedric Dilot
  { academicYear: "2024-2025", studentMatricule: "2024008", companyName: "Infrabel", state: "accepté", meeting: "A distance", subject: "Entretien des rails", convention: "2024-11-22", supervisor: "Bokiau", start: "2025-02-06" }, // Auristelle Linot
  { academicYear: "2024-2025", studentMatricule: "2024008", companyName: "Sopra Steria", state: "suspendu" }, // Auristelle Linot
  { academicYear: "2024-2025", studentMatricule: "2024008", companyName: "Niboo", state: "refusé", refusalReason: "Choix autre étudiant", meeting: "A distance" }, // Auristelle Linot
  // --- 2025-2026 ---
  { academicYear: "2025-2026", studentMatricule: "2025004", companyName: "Assyst Europe", state: "accepté", meeting: "A distance", subject: "CRM : Microsoft Dynamics 365 For Sales", convention: "2025-11-23", supervisor: "Assal", start: "2026-02-04" }, // Jeremy Demoulin
  { academicYear: "2025-2026", studentMatricule: "2025002", companyName: "AXIS SRL", state: "accepté", meeting: "Dans l'entreprise", subject: "Un métier : chef de projet", convention: "2025-10-19", supervisor: "Barn", start: "2026-01-29" }, // Arthur Moulin
  { academicYear: "2025-2026", studentMatricule: "2025003", companyName: "AXIS SRL", state: "accepté", meeting: "Dans l'entreprise", subject: "Un métier : chef de projet", convention: "2025-10-19", supervisor: "Barn", start: "2026-01-29" }, // Hugo Moulin
  { academicYear: "2025-2026", studentMatricule: "2025005", companyName: "AXIS SRL", state: "accepté", meeting: "A distance", subject: "Un métier : chef de projet", convention: "2025-10-19", supervisor: "Barn", start: "2026-01-29" }, // Aurèle Mile
  { academicYear: "2025-2026", studentMatricule: "2025006", companyName: "AXIS SRL", state: "accepté", meeting: "A distance", subject: "Un métier : chef de projet", convention: "2025-10-19", supervisor: "Barn", start: "2026-01-29" }, // Frank Mile
  { academicYear: "2025-2026", studentMatricule: "2025007", companyName: "AXIS SRL", state: "refusé", refusalReason: "Entretien n'a pas eu lieu", meeting: "Dans l'entreprise" }, // Basile Dumoulin
  { academicYear: "2025-2026", studentMatricule: "2025007", companyName: "Niboo", state: "refusé", refusalReason: "Entretien n'a pas eu lieu", meeting: "Dans l'entreprise" }, // Basile Dumoulin
  { academicYear: "2025-2026", studentMatricule: "2025007", companyName: "Sopra Steria", state: "refusé", refusalReason: "Entretien n'a pas eu lieu", meeting: "A distance" }, // Basile Dumoulin
  { academicYear: "2025-2026", studentMatricule: "2025008", companyName: "Sopra Steria", state: "accepté", meeting: "A distance", subject: "sBMS project - Java Development", convention: "2025-10-17", supervisor: "Alvarez Corchete", start: "2026-02-04" }, // Axel Dumoulin
  { academicYear: "2025-2026", studentMatricule: "2024003", companyName: "Sopra Steria", state: "refusé", refusalReason: "Choix autre étudiant", meeting: "A distance" }, // Basile Frilot
  { academicYear: "2025-2026", studentMatricule: "2024004", companyName: "Sopra Steria", state: "refusé", refusalReason: "Choix autre étudiant", meeting: "A distance" }, // Basile Ilot
  // --- 2026-2027 ---
  { academicYear: "2026-2027", studentMatricule: "2026005", companyName: "LetsBuild", state: "accepté", meeting: "A distance", subject: "Un ERP : Odoo", convention: "2026-10-09", supervisor: "Dossche", start: "2027-02-03", officeHours: "oui" }, // Carole Skile
  { academicYear: "2026-2027", studentMatricule: "2026002", companyName: "Sopra Steria", state: "accepté", meeting: "Dans l'entreprise", subject: "sBMS project - a complex environment", convention: "2026-10-08", supervisor: "Alvarez Corchete", start: "2027-02-03", officeHours: "oui" }, // Achille Ile
  { academicYear: "2026-2027", studentMatricule: "2026002", companyName: "Niboo", state: "refusé", refusalReason: "N'ont pas accepté d'avoir un entretien", meeting: "A distance" }, // Achille Ile
  { academicYear: "2026-2027", studentMatricule: "2026003", companyName: "Assyst Europe", state: "accepté", meeting: "Dans l'entreprise", subject: "CRM : Microsoft Dynamics 365 For Sales", convention: "2026-10-12", supervisor: "Assal", start: "2027-02-03", officeHours: "oui" }, // Basile Ile
  { academicYear: "2026-2027", studentMatricule: "2026003", companyName: "LetsBuild", state: "suspendu", meeting: "A distance" }, // Basile Ile
  { academicYear: "2026-2027", studentMatricule: "2026003", companyName: "Sopra Steria", state: "suspendu" }, // Basile Ile
  { academicYear: "2026-2027", studentMatricule: "2026003", companyName: "Niboo", state: "refusé", refusalReason: "ne prennent qu'un seul étudiant", meeting: "Dans l'entreprise" }, // Basile Ile
  { academicYear: "2026-2027", studentMatricule: "2026001", companyName: "Niboo", state: "refusé", refusalReason: "Pas d’affinité avec le l’ERP Odoo", meeting: "A distance" }, // Caroline Line
  { academicYear: "2026-2027", studentMatricule: "2026001", companyName: "Sopra Steria", state: "non suivi" }, // Caroline Line
  { academicYear: "2026-2027", studentMatricule: "2026001", companyName: "LetsBuild", state: "pris", meeting: "A distance" }, // Caroline Line
  { academicYear: "2026-2027", studentMatricule: "2026006", companyName: "Sopra Steria", state: "suspendu" }, // Théophile Ile
  { academicYear: "2026-2027", studentMatricule: "2026006", companyName: "Niboo", state: "suspendu" }, // Théophile Ile
  { academicYear: "2026-2027", studentMatricule: "2026006", companyName: "LetsBuild", state: "suspendu" }, // Théophile Ile
  { academicYear: "2026-2027", studentMatricule: "2026006", companyName: "Infrabel", companyKeyword: "I-ICT Ring station", state: "accepté", meeting: "A distance", convention: "2026-10-09", supervisor: "Cordier", start: "2027-02-03", officeHours: "oui" }, // Théophile Ile
  { academicYear: "2026-2027", studentMatricule: "2026004", companyName: "Sopra Steria", state: "initié" }, // Achille Skile
  { academicYear: "2026-2027", studentMatricule: "2024002", companyName: "Infrabel", companyKeyword: "I-ICT Ring station", state: "accepté", meeting: "A distance", convention: "2026-10-09", supervisor: "Cordier", start: "2027-02-03", officeHours: "oui" }, // Basile Ilotie
  { academicYear: "2026-2027", studentMatricule: "2024004", companyName: "Infrabel", companyKeyword: "I-ICT Ring station", state: "accepté", meeting: "A distance", convention: "2026-10-09", supervisor: "Cordier", start: "2027-02-03", officeHours: "oui" }, // Basile Ilot
  { academicYear: "2026-2027", studentMatricule: "2024003", companyName: "La route du papier", state: "pris", meeting: "A distance", scenario: "pris (A distance) --> accepté sujet stage : premier jour de stage : 03/02/2027 date signature convention :  24/11/2026 responsable de stage : Ile Emile En-dehors  des heures de bureau" }, // Basile Frilot
  { academicYear: "2026-2027", studentMatricule: "2024003", companyName: "Infrabel", scenario: "D'abord indiquer qu'un contact est initié --> initié Ensuite, ne plus suivre ce contact" }, // Basile Frilot
  { academicYear: "2026-2027", studentMatricule: "2024003", companyName: "Niboo", state: "initié", scenario: "--> pris (type : à distance) --> refusé (raison : ne prennent qu'un seul étudiant)" }, // Basile Frilot
  { academicYear: "2026-2027", studentMatricule: "2024003", companyName: "La route du papier", state: "pris", scenario: "ne plus suivre ce contact --> non suivi" }, // Basile Frilot
  { academicYear: "2026-2027", studentMatricule: "2025007", companyName: "Infrabel", state: "pris", meeting: "A distance", scenario: "pris (A distance) --> accepté sujet stage : Sécurité & Bien-être des équipes premier jour de stage : 03/02/2027 date signature convention :  24/11/2026 responsable de stage : Bokiau Louis Pendant les heures de bureau" }, // Basile Dumoulin
  { academicYear: "2026-2027", studentMatricule: "2025007", companyName: "LetsBuild", state: "pris", meeting: "A distance" }, // Basile Dumoulin
  { academicYear: "2026-2027", studentMatricule: "2025007", companyName: "Sopra Steria", state: "pris", meeting: "Dans l'entreprise" }, // Basile Dumoulin
];

/** Lignes de test de l'Excel : état de départ + actions à effectuer à la main. */
export const TEST_SCENARIOS = RAW_CONTACTS.filter((c) => c.scenario || !c.state);

// ============================================================================
// 5. STATISTIQUES PAR ANNÉE ACADÉMIQUE (feuille "Stat-Année-Aca")
//    Chiffres officiels de toute la promotion, bien supérieurs aux quelques
//    étudiants ci-dessus. Ils ne sont pas utilisés pour l'instant : le tableau
//    de bord calcule ses statistiques à partir des étudiants. Ils serviront à
//    afficher les années passées en entier une fois branchés au backend.
//    isCurrent : année "actuellement" en cours (marquée ** dans l'Excel).
// ============================================================================
export interface YearStat {
  academicYear: string;
  withInternship: number;    // étudiants ayant trouvé un stage
  withoutInternship: number; // étudiants n'ayant pas trouvé de stage
  total: number;
  isCurrent: boolean;
}

export const HISTORICAL_YEAR_STATS: YearStat[] = [
  { academicYear: "2023-2024", withInternship: 105, withoutInternship: 10, total: 115, isCurrent: false },
  { academicYear: "2024-2025", withInternship: 125, withoutInternship: 3, total: 128, isCurrent: false },
  { academicYear: "2025-2026", withInternship: 100, withoutInternship: 2, total: 102, isCurrent: false },
  { academicYear: "2026-2027", withInternship: 6, withoutInternship: 101, total: 107, isCurrent: true },
];

// ============================================================================
// 6. CONSTRUCTION DES OBJETS DE L'APPLICATION
// ============================================================================

/** Étudiant utilisé quand on clique sur "Étudiant" sur la page de connexion.
 *  Achille Skile n'a qu'un contact "initié" : idéal pour tester l'acceptation.
 *  Pour jouer les scénarios de test, mets 2024003 (Basile Frilot) ou 2025007
 *  (Basile Dumoulin). */
export const DEMO_STUDENT_MATRICULE = "2026004";

const toUser = (u: RawUser): User => ({
  matricule: u.matricule,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  role: u.role,
  firstLoginDate: u.firstLoginDate,
});

const findCompany = (name: string, keyword: string) => {
  const c = RAW_COMPANIES.find((x) => x.name === name && x.keyword === keyword);
  if (!c) throw new Error(`Entreprise inconnue : ${name} ${keyword}`);
  return c;
};

const findSupervisor = (lastName: string, name: string, keyword: string) =>
  RAW_SUPERVISORS.find(
    (s) => s.lastName === lastName && s.companyName === name && s.companyKeyword === keyword
  );

const MEETING: Record<NonNullable<RawContact["meeting"]>, MeetingMode> = {
  "A distance": "remote",
  "Dans l'entreprise": "onsite",
};

/** Transforme une ligne de l'Excel en entreprise de l'application. */
function buildCompany(raw: RawContact, id: number): Company {
  const keyword = raw.companyKeyword ?? "";
  const base = findCompany(raw.companyName, keyword);
  const sup = raw.supervisor
    ? findSupervisor(raw.supervisor, raw.companyName, keyword)
    : undefined;

  const company: Company = {
    ...createCompany(
      {
        name: base.name,
        keyword: base.keyword,
        phone: base.phone,
        address: [base.address, base.city].filter(Boolean).join(", "),
        email: base.email,
      },
      id
    ),
    meetingMode: raw.meeting ? MEETING[raw.meeting] : "",
    // "pris", "accepté" et "refusé" supposent un contact établi ; pour
    // "suspendu" et "non suivi", un type de contact indique qu'il a eu lieu.
    contacted:
      ["pris", "accepté", "refusé"].includes(raw.state ?? "") ||
      (["suspendu", "non suivi"].includes(raw.state ?? "") && !!raw.meeting),
    accepted: raw.state === "accepté",
    refused: raw.state === "refusé",
    refusalReason: raw.refusalReason ?? "",
    dropped: raw.state === "non suivi",
    subject: raw.subject ?? "",
    conventionDate: raw.convention ?? "",
    startDate: raw.start ?? "",
    duringWorkHours: raw.officeHours === "oui" ? "yes" : raw.officeHours === "non" ? "no" : "",
  };

  if (sup) {
    company.supervisorFirstName = sup.firstName;
    company.supervisorLastName = sup.lastName;
    company.supervisorEmail = sup.email;
    company.supervisorPhone = sup.phone;
  }
  return company;
}

let nextId = 1;

/** Étudiants avec leurs contacts. Les lignes sans état (scénarios de test où
 *  le contact reste à créer) sont ignorées. */
export const MOCK_STUDENTS: StudentRecord[] = RAW_STUDENTS.map((s) => ({
  user: toUser(s),
  academicYear: s.academicYear ?? "",
  companies: RAW_CONTACTS.filter((c) => c.studentMatricule === s.matricule && c.state).map((c) =>
    buildCompany(c, nextId++)
  ),
}));

/** Professeurs et administratifs. */
export const STAFF_USERS: User[] = RAW_STAFF.map(toUser);

// --- Données qui ne viennent pas de l'Excel -------------------------------

export const DEFAULT_UE_EXTRACT =
  "Les étudiants doivent rechercher un stage au premier quadrimestre, l'effectuer ensuite, puis le présenter au deuxième quadrimestre. Afin de les préparer à leur recherche d'un stage, des séances seront organisées au premier quadrimestre pour écrire un CV et une lettre de motivation.";

export const DEFAULT_DEADLINES: Deadline[] = [
  { date: "2026-10-15", label: "Séance : rédiger son CV" },
  { date: "2026-11-19", label: "Séance : rédiger sa lettre de motivation" },
  { date: "2027-01-29", label: "Date limite : avoir trouvé un stage" },
  { date: "2027-05-14", label: "Présentation du stage" },
];