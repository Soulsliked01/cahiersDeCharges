import { Fragment, useMemo, useState } from "react";
import {
  Box, Button, Chip, Collapse, IconButton, InputAdornment, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, ToggleButton,
  ToggleButtonGroup, Typography, useTheme,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import SearchIcon from "@mui/icons-material/Search";
import { academicYear } from "./academics";
import { MEETING_LABELS, type Company, type StudentRecord } from "./types";

interface Props {
  students: StudentRecord[];
  onOpenStudent: (matricule: string) => void;
}

type Tri = "all" | "yes" | "no";

interface Entry {
  student: StudentRecord;
  company: Company;
}

interface CompanyGroup {
  key: string;
  name: string;
  keyword: string;
  address: string;
  entries: Entry[];
  acceptedEver: boolean;
  acceptedCurrent: boolean;
}

const headCell = {
  bgcolor: "primary.main",
  color: "secondary.main",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
} as const;

const fmt = (iso: string) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" })
    : "—";

const hasInternship = (s: StudentRecord) => s.companies.some((c) => c.accepted);

function Pie({ found, total, foundColor, otherColor }: {
  found: number; total: number; foundColor: string; otherColor: string;
}) {
  // Un cercle épais (rayon 25, trait 50) = un camembert plein
  const R = 25;
  const C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 100 100" width={220} height={220} role="img"
         aria-label={`${found} étudiants sur ${total} ont trouvé un stage`}>
      <circle cx="50" cy="50" r={R} fill="none" stroke={otherColor} strokeWidth={2 * R} />
      {found > 0 && (
        <circle
          cx="50" cy="50" r={R} fill="none" stroke={foundColor} strokeWidth={2 * R}
          strokeDasharray={`${(C * found) / total} ${C}`}
          transform="rotate(-90 50 50)"
        />
      )}
    </svg>
  );
}

function StatusChip({ c }: { c: Company }) {
  if (c.accepted) return <Chip size="small" color="success" label="Accepté" />;
  if (c.dropped) return <Chip size="small" variant="outlined" label="Suivi arrêté" />;
  if (c.refused) return <Chip size="small" color="error" label="Refusé" />;
  if (c.contacted) return <Chip size="small" color="primary" variant="outlined" label="Contact pris" />;
  return <Chip size="small" variant="outlined" label="Pas de contact" />;
}

export default function DashboardPage({ students, onOpenStudent }: Props) {
  const theme = useTheme();
  const current = academicYear();

  // --- Année affichée (par défaut : l'année courante) ---
  const years = [...new Set([...students.map((s) => s.academicYear), current])].sort().reverse();
  const [year, setYear] = useState(current);
  const idx = years.indexOf(year);
  const older = years[idx + 1];
  const newer = years[idx - 1];

  const ofYear = students.filter((s) => s.academicYear === year);
  const withInternship = ofYear.filter(hasInternship);
  const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

  const foundColor = theme.palette.success.main;
  const otherColor = theme.palette.warning.main;

  // --- Liste des entreprises (toutes années) ---
  const [acceptedFilter, setAcceptedFilter] = useState<Tri>("all");
  const [currentYearFilter, setCurrentYearFilter] = useState<Tri>("all");
  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const groups = useMemo(() => {
    const map = new Map<string, CompanyGroup>();
    students.forEach((student) =>
      student.companies.forEach((company) => {
        const key = `${company.name}|${company.keyword}`.toLowerCase();
        const g =
          map.get(key) ??
          {
            key,
            name: company.name,
            keyword: company.keyword,
            address: company.address,
            entries: [],
            acceptedEver: false,
            acceptedCurrent: false,
          };
        g.entries.push({ student, company });
        if (company.accepted) {
          g.acceptedEver = true;
          if (student.academicYear === current) g.acceptedCurrent = true;
        }
        map.set(key, g);
      })
    );
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [students, current]);

  const q = query.trim().toLowerCase();
  const matches = (value: boolean, tri: Tri) =>
    tri === "all" || (tri === "yes" ? value : !value);

  const shownGroups = groups.filter(
    (g) =>
      matches(g.acceptedEver, acceptedFilter) &&
      matches(g.acceptedCurrent, currentYearFilter) &&
      (!q || `${g.name} ${g.keyword}`.toLowerCase().includes(q))
  );

  const triButtons = (value: Tri, onChange: (v: Tri) => void, labels: [string, string, string]) => (
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      value={value}
      onChange={(_, v: Tri | null) => v && onChange(v)}
    >
      <ToggleButton value="all">{labels[0]}</ToggleButton>
      <ToggleButton value="yes">{labels[1]}</ToggleButton>
      <ToggleButton value="no">{labels[2]}</ToggleButton>
    </ToggleButtonGroup>
  );

  return (
    <Box sx={{ flex: 1, overflow: "auto", p: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      {/* Navigation entre les années académiques */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton disabled={!older} onClick={() => older && setYear(older)} aria-label="Année précédente">
          <ChevronLeftIcon />
        </IconButton>
        <Typography variant="h5" color="primary" sx={{ minWidth: 220, textAlign: "center" }}>
          Année académique {year}
        </Typography>
        <IconButton disabled={!newer} onClick={() => newer && setYear(newer)} aria-label="Année suivante">
          <ChevronRightIcon />
        </IconButton>
        {year !== current && <Button onClick={() => setYear(current)}>Année en cours</Button>}
      </Box>

      {/* Camembert */}
      <Paper sx={{ p: 3, width: "100%", maxWidth: 1000 }}>
        <Typography variant="h6" gutterBottom>Étudiants ayant trouvé un stage</Typography>
        {ofYear.length === 0 ? (
          <Typography color="text.secondary">Aucun étudiant pour cette année.</Typography>
        ) : (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", justifyContent: "center" }}>
            <Pie found={withInternship.length} total={ofYear.length}
                 foundColor={foundColor} otherColor={otherColor} />
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <Box sx={{ width: 16, height: 16, borderRadius: "50%", bgcolor: foundColor }} />
                <Typography>
                  A trouvé un stage : {withInternship.length} ({pct(withInternship.length, ofYear.length)} %)
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 16, height: 16, borderRadius: "50%", bgcolor: otherColor }} />
                <Typography>
                  Pas encore de stage : {ofYear.length - withInternship.length} (
                  {pct(ofYear.length - withInternship.length, ofYear.length)} %)
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {ofYear.length} étudiant{ofYear.length > 1 ? "s" : ""} au total
              </Typography>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Statistiques par année académique */}
      <Paper sx={{ p: 3, width: "100%", maxWidth: 1000 }}>
        <Typography variant="h6" gutterBottom>Statistiques par année académique</Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={headCell}>Année</TableCell>
                <TableCell sx={headCell} align="right">Étudiants</TableCell>
                <TableCell sx={headCell} align="right">Avec stage</TableCell>
                <TableCell sx={headCell} align="right">Sans stage</TableCell>
                <TableCell sx={headCell} align="right">% avec stage</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {years.map((y) => {
                const list = students.filter((s) => s.academicYear === y);
                const withI = list.filter(hasInternship).length;
                return (
                  <TableRow
                    key={y}
                    hover
                    selected={y === year}
                    onClick={() => setYear(y)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell sx={{ fontWeight: y === current ? 700 : 400 }}>
                      {y}{y === current ? " (en cours)" : ""}
                    </TableCell>
                    <TableCell align="right">{list.length}</TableCell>
                    <TableCell align="right">{withI}</TableCell>
                    <TableCell align="right">{list.length - withI}</TableCell>
                    <TableCell align="right">{list.length ? `${pct(withI, list.length)} %` : "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Liste des entreprises */}
      <Paper sx={{ p: 3, width: "100%", maxWidth: 1000 }}>
        <Typography variant="h6" gutterBottom>Entreprises</Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center", mb: 2 }}>
          <TextField
            size="small"
            placeholder="Rechercher une entreprise ou un mot clé…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ flex: 1, minWidth: 220 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              A déjà accepté un stage
            </Typography>
            {triButtons(acceptedFilter, setAcceptedFilter, ["Toutes", "Oui", "Non"])}
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              Stage accepté en {current}
            </Typography>
            {triButtons(currentYearFilter, setCurrentYearFilter, ["Toutes", "Oui", "Non"])}
          </Box>
        </Box>

        <TableContainer sx={{ maxHeight: 520 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={headCell} />
                <TableCell sx={headCell}>Entreprise</TableCell>
                <TableCell sx={headCell}>Adresse</TableCell>
                <TableCell sx={headCell} align="right">Contacts</TableCell>
                <TableCell sx={headCell} align="right">Stages acceptés</TableCell>
                <TableCell sx={headCell}>En {current}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shownGroups.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ color: "text.secondary", py: 4 }}>
                    Aucune entreprise ne correspond.
                  </TableCell>
                </TableRow>
              )}

              {shownGroups.map((g) => {
                const open = openKey === g.key;
                const acceptedCount = g.entries.filter((e) => e.company.accepted).length;
                return (
                  <Fragment key={g.key}>
                    <TableRow hover sx={{ cursor: "pointer" }} onClick={() => setOpenKey(open ? null : g.key)}>
                      <TableCell width={40}>
                        <IconButton size="small" aria-label="Détails">
                          {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>
                        {g.name}{g.keyword ? ` - ${g.keyword}` : ""}
                      </TableCell>
                      <TableCell>{g.address || "—"}</TableCell>
                      <TableCell align="right">{g.entries.length}</TableCell>
                      <TableCell align="right">{acceptedCount}</TableCell>
                      <TableCell>
                        {g.acceptedCurrent
                          ? <Chip size="small" color="success" label="A accepté" />
                          : <Chip size="small" variant="outlined" label="Non" />}
                      </TableCell>
                    </TableRow>

                    {/* Détail : tous les contacts et stages avec cette entreprise */}
                    <TableRow>
                      <TableCell colSpan={6} sx={{ py: 0, borderBottom: open ? undefined : "none" }}>
                        <Collapse in={open} unmountOnExit>
                          <Box sx={{ py: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
                            {g.entries.map(({ student, company: c }) => (
                              <Paper key={`${student.user.matricule}-${c.id}`} variant="outlined" sx={{ p: 2 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 1 }}>
                                  <Button
                                    size="small"
                                    onClick={() => onOpenStudent(student.user.matricule)}
                                  >
                                    {student.user.lastName} {student.user.firstName}
                                  </Button>
                                  <Typography variant="body2" color="text.secondary">
                                    {student.academicYear}
                                  </Typography>
                                  <StatusChip c={c} />
                                </Box>

                                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 0.5 }}>
                                  <Typography variant="body2">Téléphone : {c.phone || "—"}</Typography>
                                  <Typography variant="body2">Mail : {c.email || "—"}</Typography>
                                  {c.refused && (
                                    <Typography variant="body2">Motif du refus : {c.refusalReason || "—"}</Typography>
                                  )}
                                  {c.accepted && (
                                    <>
                                      <Typography variant="body2">
                                        Rencontre : {c.meetingMode ? MEETING_LABELS[c.meetingMode] : "—"}
                                      </Typography>
                                      <Typography variant="body2">Sujet : {c.subject || "—"}</Typography>
                                      <Typography variant="body2">Convention signée : {fmt(c.conventionDate)}</Typography>
                                      <Typography variant="body2">Début du stage : {fmt(c.startDate)}</Typography>
                                      <Typography variant="body2">
                                        Horaires de travail :{" "}
                                        {c.duringWorkHours === "yes" ? "Oui" : c.duringWorkHours === "no" ? "Non" : "—"}
                                      </Typography>
                                      <Typography variant="body2">Tél. d'urgence : {c.emergencyPhone || "—"}</Typography>
                                      <Typography variant="body2">
                                        Responsable : {`${c.supervisorLastName} ${c.supervisorFirstName}`.trim() || "—"}
                                      </Typography>
                                      <Typography variant="body2">
                                        Contact : {[c.supervisorEmail, c.supervisorPhone].filter(Boolean).join(" · ") || "—"}
                                      </Typography>
                                    </>
                                  )}
                                </Box>
                              </Paper>
                            ))}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}