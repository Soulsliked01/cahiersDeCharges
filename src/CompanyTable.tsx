import { useMemo, useState } from "react";
import {
  Box, Button, Chip, IconButton, InputAdornment, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PlaceIcon from "@mui/icons-material/Place";
import { MEETING_LABELS, type Company } from "./types";
import { getTags } from "./tags";

interface Props {
  companies: Company[];
  onAddCompany: () => void;
  onToggle: (id: number, field: "contacted" | "refused" | "accepted") => void;
  onDelete: (companyId: number) => void;
  onEditPlace: (companyId: number) => void;
}

const headCell = {
  bgcolor: "primary.main",
  color: "secondary.main",
  fontWeight: 700,
  fontSize: "0.9rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  borderBottom: 3,
  borderColor: "primary.dark",
} as const;

export default function CompanyTable({
  companies, onAddCompany, onToggle, onDelete, onEditPlace,
}: Props) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Une entreprise est acceptée : toutes les autres sont grisées et ne peuvent plus l'être
  const hasAccepted = companies.some((c) => c.accepted);

  // Tous les tags existants (sans doublon, triés)
  const allTags = useMemo(
    () =>
      [...new Set(companies.flatMap((c) => getTags(c.keyword)))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [companies]
  );

  // Ignore les tags sélectionnés qui n'existent plus
  const activeTags = selectedTags.filter((t) => allTags.includes(t));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((c) => {
      const tags = getTags(c.keyword);
      const matchesText =
        !q ||
        c.name.toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q));
      const matchesTags = activeTags.every((t) => tags.includes(t));
      return matchesText && matchesTags;
    });
  }, [companies, query, activeTags]);

  const toggleTagFilter = (tag: string) =>
    setSelectedTags((s) => (s.includes(tag) ? s.filter((t) => t !== tag) : [...s, tag]));

  return (
    <Paper sx={{ m: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Rechercher une entreprise ou un tag…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: query && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setQuery("")}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        {allTags.length > 0 && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
            {allTags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                color="primary"
                variant={activeTags.includes(tag) ? "filled" : "outlined"}
                onClick={() => toggleTagFilter(tag)}
              />
            ))}
            {activeTags.length > 0 && (
              <Button size="small" onClick={() => setSelectedTags([])}>
                Effacer les filtres
              </Button>
            )}
          </Box>
        )}
      </Box>

      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headCell, width: "40%" }}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  Nom Entreprise
                  <Tooltip title="Ajouter une entreprise">
                    <IconButton size="small" color="inherit" onClick={onAddCompany} sx={{ ml: 1 }}>
                      <AddIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
              <TableCell align="center" sx={headCell}>Contact pris</TableCell>
              <TableCell align="center" sx={headCell}>Refusé</TableCell>
              <TableCell align="center" sx={headCell}>Accepté</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: "text.secondary", py: 4 }}>
                  {companies.length === 0
                    ? "Aucune entreprise pour le moment."
                    : "Aucun résultat pour cette recherche."}
                </TableCell>
              </TableRow>
            )}

            {filtered.map((c) => {
              // grisée si refusée, ou si une autre entreprise a été acceptée
              const dimmed = c.refused || (hasAccepted && !c.accepted);
              const tags = getTags(c.keyword);

              return (
                <TableRow
                  key={c.id}
                  hover
                  sx={{
                    opacity: dimmed ? 0.45 : 1,
                    bgcolor: c.accepted
                      ? (t) => alpha(t.palette.success.main, 0.12)
                      : dimmed
                      ? "action.disabledBackground"
                      : undefined,
                    transition: "opacity 0.2s",
                    "&:hover": { opacity: dimmed ? 0.8 : 1 },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <Box>
                        <Box
                          sx={{
                            fontWeight: 500,
                            textDecoration: c.refused ? "line-through" : "none",
                          }}
                        >
                          {c.name}
                        </Box>

                        {/* Tags issus du mot clé : cliquer filtre la liste */}
                        {tags.length > 0 && (
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                            {tags.map((tag) => (
                              <Chip
                                key={tag}
                                label={tag}
                                size="small"
                                variant={activeTags.includes(tag) ? "filled" : "outlined"}
                                color={activeTags.includes(tag) ? "primary" : "default"}
                                onClick={() => toggleTagFilter(tag)}
                              />
                            ))}
                          </Box>
                        )}

                        {/* Lieu de rencontre, modifiable, uniquement pour l'entreprise acceptée */}
                        {c.accepted && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5, color: "text.secondary" }}>
                            <PlaceIcon fontSize="small" />
                            <Typography variant="body2">
                              {c.meetingMode ? MEETING_LABELS[c.meetingMode] : "Lieu non indiqué"}
                            </Typography>
                            <Tooltip title="Modifier le lieu de rencontre">
                              <IconButton size="small" onClick={() => onEditPlace(c.id)}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </Box>

                      <Tooltip title="Supprimer">
                        <IconButton size="small" onClick={() => onDelete(c.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>

                  <TableCell align="center">
                    <Tooltip title={c.contacted ? "Contact pris" : "Pas encore de contact"}>
                      <IconButton onClick={() => onToggle(c.id, "contacted")}>
                        <Box
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            bgcolor: c.contacted ? "success.main" : "grey.400",
                            transition: "background-color 0.2s",
                          }}
                        />
                      </IconButton>
                    </Tooltip>
                  </TableCell>

                  <TableCell align="center">
                    <Tooltip title={c.refused ? `Motif : ${c.refusalReason}` : ""}>
                      <span>
                        <Button
                          size="small"
                          color="error"
                          variant={c.refused ? "contained" : "outlined"}
                          startIcon={<CloseIcon />}
                          disabled={c.accepted}
                          onClick={() => onToggle(c.id, "refused")}
                        >
                          Refusé
                        </Button>
                      </span>
                    </Tooltip>
                  </TableCell>

                  <TableCell align="center">
                    <Button
                      size="small"
                      color="success"
                      variant={c.accepted ? "contained" : "outlined"}
                      startIcon={<CheckIcon />}
                      disabled={c.refused || (hasAccepted && !c.accepted)}
                      onClick={() => onToggle(c.id, "accepted")}
                    >
                      Accepté
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}