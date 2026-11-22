import { useState } from "react";
import {
  Box, Button, IconButton, List, ListItemButton, ListItemText, Paper, Typography, useTheme,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { academicYear } from "./academics";
import type { StudentRecord } from "./types";

interface Props {
  students: StudentRecord[];
  onOpenStudent: (matricule: string) => void;
}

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

export default function DashboardPage({ students, onOpenStudent }: Props) {
  const theme = useTheme();
  const current = academicYear();
  const years = [...new Set([...students.map((s) => s.academicYear), current])].sort().reverse();
  const [year, setYear] = useState(current);

  const idx = years.indexOf(year);
  const older = years[idx + 1];
  const newer = years[idx - 1];

  const ofYear = students.filter((s) => s.academicYear === year);
  const withInternship = ofYear.filter((s) => s.companies.some((c) => c.accepted));
  const without = ofYear.filter((s) => !s.companies.some((c) => c.accepted));
  const pct = (n: number) => (ofYear.length ? Math.round((n / ofYear.length) * 100) : 0);

  const foundColor = theme.palette.success.main;
  const otherColor = theme.palette.warning.main;

  const studentList = (list: StudentRecord[], withCompany: boolean) =>
    list.length === 0 ? (
      <Typography color="text.secondary">Aucun étudiant.</Typography>
    ) : (
      <List dense disablePadding>
        {list.map((s) => (
          <ListItemButton key={s.user.matricule} onClick={() => onOpenStudent(s.user.matricule)}>
            <ListItemText
              primary={`${s.user.lastName} ${s.user.firstName}`}
              secondary={withCompany ? s.companies.find((c) => c.accepted)?.name : s.user.matricule}
            />
          </ListItemButton>
        ))}
      </List>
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

      <Paper sx={{ p: 3, width: "100%", maxWidth: 900 }}>
        <Typography variant="h6" gutterBottom>Recherche de stage</Typography>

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
                  A trouvé un stage : {withInternship.length} ({pct(withInternship.length)} %)
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 16, height: 16, borderRadius: "50%", bgcolor: otherColor }} />
                <Typography>
                  Pas encore de stage : {without.length} ({pct(without.length)} %)
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {ofYear.length} étudiant{ofYear.length > 1 ? "s" : ""} au total
              </Typography>
            </Box>
          </Box>
        )}
      </Paper>

      {ofYear.length > 0 && (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, width: "100%", maxWidth: 900 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }} gutterBottom>
              Ont trouvé un stage ({withInternship.length})
            </Typography>
            {studentList(withInternship, true)}
          </Paper>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }} gutterBottom>
              Sans stage ({without.length})
            </Typography>
            {studentList(without, false)}
          </Paper>
        </Box>
      )}
    </Box>
  );
}