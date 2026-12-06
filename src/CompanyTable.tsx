import { useMemo, useState } from "react";
import {
  Box, Button, IconButton, InputAdornment, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import PlaceIcon from "@mui/icons-material/Place";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { MEETING_LABELS, type Company } from "./types";

interface Props {
  companies: Company[];
  onAddCompany: () => void;
  onToggle: (id: number, field: "contacted" | "refused" | "accepted") => void;
  onToggleFollow: (companyId: number) => void;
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
  companies, onAddCompany, onToggle, onToggleFollow, onEditPlace,
}: Props) {
  const [query, setQuery] = useState("");

  // Une entreprise est acceptée : les autres ne peuvent plus l'être
  const hasAccepted = companies.some((c) => c.accepted);

  // La recherche porte sur le nom et sur le mot clé
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.keyword.toLowerCase().includes(q)
    );
  }, [companies, query]);

  return (
    <Paper sx={{ m: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Box sx={{ p: 2, display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center" }}>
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

        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={onAddCompany}
          sx={{ borderRadius: 8, px: 3, fontWeight: 700, textTransform: "none", boxShadow: 3 }}
        >
          Initier contact
        </Button>
      </Box>

      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headCell, width: "40%" }}>Nom Entreprise</TableCell>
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
                    ? "Aucune entreprise pour le moment. Clique sur « Initier contact »."
                    : "Aucun résultat pour cette recherche."}
                </TableCell>
              </TableRow>
            )}

            {filtered.map((c) => {
              // grisée si refusée, si on ne la suit plus, ou si une autre entreprise a été acceptée
              const dimmed = c.refused || c.dropped || (hasAccepted && !c.accepted);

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

                        {c.dropped && (
                          <Typography variant="body2" color="text.secondary">
                            Suivi arrêté
                          </Typography>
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

                      <Tooltip
                        title={
                          c.dropped
                            ? "Reprendre le suivi"
                            : c.accepted
                            ? "Retire d'abord l'acceptation"
                            : "Ne plus suivre ce contact"
                        }
                      >
                        <span>
                          <IconButton
                            size="small"
                            disabled={c.accepted}
                            onClick={() => onToggleFollow(c.id)}
                          >
                            {c.dropped ? (
                              <VisibilityIcon fontSize="small" />
                            ) : (
                              <VisibilityOffIcon fontSize="small" />
                            )}
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                  </TableCell>

                  <TableCell align="center">
                    <Tooltip title={c.contacted ? "Contact pris" : "Pas encore de contact"}>
                      <span>
                        <IconButton disabled={c.dropped} onClick={() => onToggle(c.id, "contacted")}>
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
                      </span>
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
                          disabled={c.accepted || c.dropped}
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
                      disabled={c.refused || c.dropped || (hasAccepted && !c.accepted)}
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
  );
}