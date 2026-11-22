import { useState } from "react";
import {
  Box, Button, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { ROLE_LABELS } from "./auth";
import type { User } from "./types";

export interface UserRow {
  user: User;
  academicYear?: string; // seulement pour les étudiants
}

interface Props {
  rows: UserRow[];
  onOpenStudent: (matricule: string) => void;
}

const headCell = {
  bgcolor: "primary.main",
  color: "secondary.main",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
} as const;

export default function UsersPage({ rows, onOpenStudent }: Props) {
  const [filter, setFilter] = useState<"all" | "student">("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => filter === "all" || r.user.role === "student")
    .filter(
      (r) =>
        !q ||
        `${r.user.firstName} ${r.user.lastName} ${r.user.matricule} ${r.user.email}`
          .toLowerCase()
          .includes(q)
    )
    .sort((a, b) => a.user.lastName.localeCompare(b.user.lastName));

  return (
    <Paper sx={{ m: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Box sx={{ p: 2, display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center" }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          color="primary"
          value={filter}
          onChange={(_, v) => v && setFilter(v)}
        >
          <ToggleButton value="all">Tous</ToggleButton>
          <ToggleButton value="student">Étudiants</ToggleButton>
        </ToggleButtonGroup>

        <TextField
          size="small"
          placeholder="Rechercher (nom, matricule, mail)…"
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
      </Box>

      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={headCell}>Nom</TableCell>
              <TableCell sx={headCell}>Prénom</TableCell>
              <TableCell sx={headCell}>Matricule</TableCell>
              <TableCell sx={headCell}>Rôle</TableCell>
              <TableCell sx={headCell}>Année</TableCell>
              <TableCell sx={headCell}>Email</TableCell>
              <TableCell sx={headCell} align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ color: "text.secondary", py: 4 }}>
                  Aucun utilisateur trouvé.
                </TableCell>
              </TableRow>
            )}
            {shown.map(({ user, academicYear }) => (
              <TableRow key={user.matricule} hover>
                <TableCell>{user.lastName}</TableCell>
                <TableCell>{user.firstName}</TableCell>
                <TableCell>{user.matricule}</TableCell>
                <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                <TableCell>{academicYear ?? "—"}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell align="right">
                  {user.role === "student" && (
                    <Button size="small" onClick={() => onOpenStudent(user.matricule)}>
                      Consulter
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}