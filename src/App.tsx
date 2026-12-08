import { useState } from "react";
import { Box, createTheme, CssBaseline, ThemeProvider, Typography } from "@mui/material";
import ResponsiveAppBar from "./toolbar";
import AccueilPage from "./AccueilPage";
import LoginPage from "./loginPage";
import ProfilePage from "./ProfilePage";
import StagePage from "./stagePage";
import DashboardPage from "./DashBoardPage";
import UsersPage, { type UserRow } from "./UsersPage";
import SupervisorsPage from "./SupervisorsPage";
import StudentDetailDialog from "./StudentDetailDialog";
import CompanyTable from "./CompanyTable";
import CompanyFormDialog from "./CompanyFormDialog";
import RefusalDialog from "./RefusalDialog";
import MeetingPlaceDialog from "./meetingPlaceDialog";
import { KNOWN_COMPANIES } from "./companyDirectory";
import { canEditContent, canViewPage, MOCK_USERS } from "./auth";
import { createCompany } from "./company";
import {
  DEFAULT_DEADLINES, DEFAULT_UE_EXTRACT, MOCK_STUDENTS, STAFF_USERS,
} from "./mockdata";
import type {
  AppNotification, Company, CompanyInput, Deadline, DirectoryEntry, MeetingMode,
  PageId, Role, StudentRecord, User,
} from "./types";

const theme = createTheme({
  palette: {
    primary: { main: "#0fabc7" },     // bleu Vinci
    secondary: { main: "#ffffffe1" }, // blanc cassé
  },
});

type Field = "contacted" | "refused" | "accepted";

const App = () => {
  const [page, setPage] = useState<PageId>("accueil");
  const [user, setUser] = useState<User | null>(null);

  // Toutes les données (à remplacer par le backend)
  const [students, setStudents] = useState<StudentRecord[]>(MOCK_STUDENTS);
  const [ueExtract, setUeExtract] = useState(DEFAULT_UE_EXTRACT);
  const [deadlines, setDeadlines] = useState<Deadline[]>(DEFAULT_DEADLINES);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [viewingMatricule, setViewingMatricule] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [refusingId, setRefusingId] = useState<number | null>(null);
  const [placeDialog, setPlaceDialog] = useState<{ id: number; accepting: boolean } | null>(null);

  // Connexion réelle gérée ailleurs : ici, simple point d'entrée par rôle.
  // TODO : remplacer MOCK_USERS par la réponse du service d'authentification.
  const login = (role: Role) => {
    setUser(MOCK_USERS[role]);
    setPage("accueil");
  };

  const logout = () => {
    setUser(null);
    setViewingMatricule(null);
    setPage("accueil");
  };

  // Garde d'accès : une page interdite retombe sur l'accueil
  const current: PageId = canViewPage(user, page) ? page : "accueil";
  const isStaff = user?.role === "teacher" || user?.role === "admin";

  // --- Données de l'étudiant connecté ---
  const myMatricule = user?.role === "student" ? user.matricule : null;
  const companies = students.find((s) => s.user.matricule === myMatricule)?.companies ?? [];

  const updateStudentCompanies = (matricule: string, fn: (list: Company[]) => Company[]) =>
    setStudents((list) =>
      list.map((s) => (s.user.matricule === matricule ? { ...s, companies: fn(s.companies) } : s))
    );

  const updateCompany = (id: number, fn: (c: Company) => Company) => {
    if (!myMatricule) return;
    updateStudentCompanies(myMatricule, (l) => l.map((c) => (c.id === id ? fn(c) : c)));
  };

  const addCompany = (data: CompanyInput) => {
    if (!myMatricule) return;
    updateStudentCompanies(myMatricule, (l) => [...l, createCompany(data)]);
  };

  const toggle = (id: number, field: Field) => {
    const c = companies.find((x) => x.id === id);
    if (!c) return;
    if (c.dropped) return; // contact qu'on ne suit plus : rien ne bouge

    // Passer à "refusé" : on demande d'abord le motif
    if (field === "refused" && !c.refused) {
      setRefusingId(id);
      return;
    }
    // Passer à "accepté" : on demande d'abord le lieu de rencontre
    if (field === "accepted" && !c.accepted) {
      setPlaceDialog({ id, accepting: true });
      return;
    }

    updateCompany(id, (x) => {
      const next = { ...x, [field]: !x[field] };
      if (!next.refused) next.refusalReason = "";
      return next;
    });
  };

  // Ne plus suivre un contact (grisé), ou reprendre son suivi
  const toggleFollow = (id: number) =>
    updateCompany(id, (c) => ({ ...c, dropped: !c.dropped }));

  const confirmRefusal = (reason: string) => {
    if (refusingId === null) return;
    updateCompany(refusingId, (c) => ({ ...c, refused: true, accepted: false, refusalReason: reason }));
  };

  const confirmPlace = (mode: Exclude<MeetingMode, "">) => {
    if (!placeDialog) return;
    updateCompany(placeDialog.id, (c) =>
      placeDialog.accepting
        ? { ...c, accepted: true, refused: false, refusalReason: "", meetingMode: mode }
        : { ...c, meetingMode: mode }
    );
    setPlaceDialog(null);
  };

  // --- Enregistrement du formulaire de stage (étudiant ou personnel) ---
  const saveStage = (matricule: string, updated: Company) => {
    const record = students.find((s) => s.user.matricule === matricule);
    const previous = record?.companies.find((c) => c.id === updated.id);

    updateStudentCompanies(matricule, (l) => l.map((c) => (c.id === updated.id ? updated : c)));

    // Stage hors horaires de travail indiqué par l'étudiant : notification au professeur
    if (
      user?.role === "student" &&
      record &&
      previous?.duringWorkHours !== "no" &&
      updated.duringWorkHours === "no"
    ) {
      setNotifications((n) => [
        {
          id: Date.now(),
          matricule,
          studentName: `${record.user.firstName} ${record.user.lastName}`,
          companyName: updated.name,
          date: new Date().toISOString().slice(0, 10),
          read: false,
        },
        ...n,
      ]);
    }
  };

  const openNotification = (n: AppNotification) => {
    setNotifications((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setViewingMatricule(n.matricule);
    setPage("utilisateurs");
  };

  const readAllNotifications = () =>
    setNotifications((list) => list.map((x) => ({ ...x, read: true })));

  const acceptedCompany = companies.find((c) => c.accepted);
  const refusingCompany = companies.find((c) => c.id === refusingId);
  const placeCompany = companies.find((c) => c.id === placeDialog?.id);
  const viewingRecord = students.find((s) => s.user.matricule === viewingMatricule);

  // Suggestions : entreprises connues + celles déjà saisies, sans doublon nom + mot clé
  const suggestionKey = (e: DirectoryEntry) => `${e.name}|${e.keyword ?? ""}`.toLowerCase();

  const suggestions: DirectoryEntry[] = [
    ...KNOWN_COMPANIES,
    ...companies.map((c) => ({ name: c.name, keyword: c.keyword, address: c.address })),
  ].filter((e, i, all) => all.findIndex((x) => suggestionKey(x) === suggestionKey(e)) === i);

  // Liste des utilisateurs de l'application
  const userRows: UserRow[] = [
    ...STAFF_USERS.map((u) => ({ user: u })),
    ...students.map((s) => ({ user: s.user, academicYear: s.academicYear })),
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* Fenêtre : fond gris, le cadre 16/9 est centré dedans */}
      <Box
        sx={{
          width: "100vw",
          height: "100vh",
          bgcolor: "grey.300",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Cadre 16/9 : le plus grand possible dans la fenêtre */}
        <Box
          sx={{
            aspectRatio: "16 / 9",
            width: "min(100vw, calc(100vh * 16 / 9))",
            bgcolor: "background.default",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <ResponsiveAppBar
            activePage={current}
            user={user}
            notifications={notifications}
            onNavigate={setPage}
            onLogin={() => setPage("connexion")}
            onLogout={logout}
            onOpenNotification={openNotification}
            onReadAllNotifications={readAllNotifications}
          />

          {current === "accueil" && (
            <AccueilPage
              ueExtract={ueExtract}
              deadlines={deadlines}
              canEdit={canEditContent(user)}
              isLoggedIn={user !== null}
              onLogin={() => setPage("connexion")}
              onChangeExtract={setUeExtract}
              onChangeDeadlines={setDeadlines}
            />
          )}

          {current === "connexion" && <LoginPage onSelect={login} />}

          {current === "profil" && user && <ProfilePage user={user} onLogout={logout} />}

          {/* --- Étudiant --- */}
          {current === "contacts" && (
            <>
              <Box sx={{ px: 2, py: 1, borderBottom: 1, borderColor: "divider" }}>
                <Typography variant="h6" color="primary">
                  Contacts
                </Typography>
              </Box>
              <CompanyTable
                companies={companies}
                onAddCompany={() => setShowForm(true)}
                onToggle={toggle}
                onToggleFollow={toggleFollow}
                onEditPlace={(id) => setPlaceDialog({ id, accepting: false })}
              />
            </>
          )}

          {current === "stage" && user && (
            <StagePage
              company={acceptedCompany}
              onSave={(c) => saveStage(user.matricule, c)}
              onGoContacts={() => setPage("contacts")}
            />
          )}

          {/* --- Professeur / administratif --- */}
          {current === "dashboard" && (
            <DashboardPage students={students} onOpenStudent={setViewingMatricule} />
          )}

          {current === "utilisateurs" && (
            <UsersPage rows={userRows} onOpenStudent={setViewingMatricule} />
          )}

          {current === "responsables" && <SupervisorsPage students={students} />}
        </Box>
      </Box>

      {/* Fiche étudiant (personnel uniquement) */}
      {isStaff && viewingRecord && (
        <StudentDetailDialog
          key={viewingRecord.user.matricule}
          record={viewingRecord}
          onSave={(c) => saveStage(viewingRecord.user.matricule, c)}
          onClose={() => setViewingMatricule(null)}
        />
      )}

      <CompanyFormDialog
        open={showForm}
        suggestions={suggestions}
        onClose={() => setShowForm(false)}
        onConfirm={addCompany}
      />
      <RefusalDialog
        open={refusingId !== null}
        companyName={refusingCompany?.name ?? ""}
        onClose={() => setRefusingId(null)}
        onConfirm={confirmRefusal}
      />
      {placeDialog && placeCompany && (
        <MeetingPlaceDialog
          key={`${placeDialog.id}-${placeDialog.accepting}`}
          companyName={placeCompany.name}
          initialValue={placeCompany.meetingMode}
          accepting={placeDialog.accepting}
          onClose={() => setPlaceDialog(null)}
          onConfirm={confirmPlace}
        />
      )}
    </ThemeProvider>
  );
};

export default App;