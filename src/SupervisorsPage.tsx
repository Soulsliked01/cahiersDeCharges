import { useState } from "react";
import {
  InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Box,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import type { StudentRecord } from "./types";

interface Props {
  students: StudentRecord[];
}

const headCell = {
  bgcolor: "primary.main",
  color: "secondary.main",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
} as const;

export default function SupervisorsPage({ students }: Props) {
  const [query, setQuery] = useState("");

  // Un responsable par entreprise acceptée dont le responsable est renseigné
  const rows = students.flatMap((s) =>
    s.companies
      .filter((c) => c.accepted && (c.supervisorLastName || c.supervisorEmail))
      .map((c) => ({
        key: `${s.user.matricule}-${c.id}`,
        supervisor: `${c.supervisorLastName} ${c.supervisorFirstName}`.trim(),
        email: c.supervisorEmail,
        phone: c.supervisorPhone,
        company: c.name,
        companyPhone: c.phone,
        emergencyPhone: c.emergencyPhone,
        student: `${s.user.lastName} ${s.user.firstName}`,
        year: s.academicYear,
      }))
  );

  const q = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => !q || Object.values(r).join(" ").toLowerCase().includes(q))
    .sort((a, b) => a.supervisor.localeCompare(b.supervisor));

  return (
    <Paper sx={{ m: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Box sx={{ p: 2 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Rechercher un responsable, une entreprise, un étudiant…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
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
      </Box>

      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={headCell}>Responsable</TableCell>
              <TableCell sx={headCell}>Mail</TableCell>
              <TableCell sx={headCell}>Téléphone</TableCell>
              <TableCell sx={headCell}>Entreprise</TableCell>
              <TableCell sx={headCell}>Tél. entreprise</TableCell>
              <TableCell sx={headCell}>Tél. urgence</TableCell>
              <TableCell sx={headCell}>Étudiant</TableCell>
              <TableCell sx={headCell}>Année</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ color: "text.secondary", py: 4 }}>
                  Aucun responsable de stage renseigné.
                </TableCell>
              </TableRow>
            )}
            {shown.map((r) => (
              <TableRow key={r.key} hover>
                <TableCell>{r.supervisor}</TableCell>
                <TableCell>{r.email || "—"}</TableCell>
                <TableCell>{r.phone || "—"}</TableCell>
                <TableCell>{r.company}</TableCell>
                <TableCell>{r.companyPhone || "—"}</TableCell>
                <TableCell>{r.emergencyPhone || "—"}</TableCell>
                <TableCell>{r.student}</TableCell>
                <TableCell>{r.year}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}