import { useState } from "react";
import { Box, Button, IconButton, Paper, TextField, Tooltip, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LoginIcon from "@mui/icons-material/Login";
import { academicYear } from "./academics";
import type { Deadline } from "./types";

interface Props {
  ueExtract: string;
  deadlines: Deadline[];
  canEdit: boolean;
  isLoggedIn: boolean;
  onLogin: () => void;
  onChangeExtract: (text: string) => void;
  onChangeDeadlines: (deadlines: Deadline[]) => void;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-BE", { day: "numeric", month: "short", year: "numeric" });

export default function AccueilPage({
  ueExtract, deadlines, canEdit, isLoggedIn, onLogin, onChangeExtract, onChangeDeadlines,
}: Props) {
  const today = new Date();
  const sorted = [...deadlines].sort((a, b) => a.date.localeCompare(b.date));

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(ueExtract);
  const [newDate, setNewDate] = useState("");
  const [newLabel, setNewLabel] = useState("");

  const saveExtract = () => {
    onChangeExtract(draft.trim());
    setEditing(false);
  };

  const addDeadline = () => {
    if (!newDate || !newLabel.trim()) return;
    onChangeDeadlines([...deadlines, { date: newDate, label: newLabel.trim() }]);
    setNewDate("");
    setNewLabel("");
  };

  return (
    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          flexGrow: 1,
          p: 3,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: "flex-start",
          gap: 3,
          overflow: "auto",
        }}
      >
        {/* Gauche : infos (extrait de la fiche UE) */}
        <Paper sx={{ flex: 1, p: 3, width: { xs: "100%", md: "auto" } }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Typography variant="h5" color="primary" sx={{ flexGrow: 1 }}>
              Infos
            </Typography>
            {canEdit && !editing && (
              <Tooltip title="Modifier l'extrait de la fiche UE">
                <IconButton
                  onClick={() => {
                    setDraft(ueExtract);
                    setEditing(true);
                  }}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {editing ? (
            <>
              <TextField
                fullWidth
                multiline
                minRows={5}
                label="Extrait de la fiche UE"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <Button variant="contained" onClick={saveExtract}>Enregistrer</Button>
                <Button onClick={() => setEditing(false)}>Annuler</Button>
              </Box>
            </>
          ) : (
            <Typography sx={{ whiteSpace: "pre-line" }}>{ueExtract}</Typography>
          )}

          {/* Bouton de connexion, visible seulement si personne n'est connecté */}
          {!isLoggedIn && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<LoginIcon />}
                onClick={onLogin}
                sx={{ borderRadius: 8, px: 5, py: 1.2, fontWeight: 700, textTransform: "none", boxShadow: 3 }}
              >
                Se connecter
              </Button>
            </Box>
          )}
        </Paper>

        {/* Droite : planning */}
        <Paper sx={{ width: { xs: "100%", md: 380 }, flexShrink: 0, p: 3 }}>
          <Typography variant="h5" color="primary" gutterBottom>
            Planning
          </Typography>

          {sorted.length === 0 ? (
            <Typography color="text.secondary">Aucune échéance pour le moment.</Typography>
          ) : (
            sorted.map((d) => {
              const past = new Date(d.date) < today;
              return (
                <Box
                  key={d.date + d.label}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    py: 1,
                    borderBottom: 1,
                    borderColor: "divider",
                    opacity: past ? 0.5 : 1,
                  }}
                >
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ textDecoration: past ? "line-through" : "none" }}>
                      {d.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(d.date)}
                    </Typography>
                  </Box>
                  {canEdit && (
                    <Tooltip title="Supprimer l'échéance">
                      <IconButton
                        size="small"
                        onClick={() => onChangeDeadlines(deadlines.filter((x) => x !== d))}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              );
            })
          )}

          {/* Ajout d'une échéance : professeur et administratif */}
          {canEdit && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 2 }}>
              <TextField
                size="small"
                type="date"
                label="Date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                size="small"
                label="Intitulé de l'échéance"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addDeadline()}
              />
              <Button
                variant="outlined"
                disabled={!newDate || !newLabel.trim()}
                onClick={addDeadline}
              >
                Ajouter à l'agenda
              </Button>
            </Box>
          )}
        </Paper>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: "center", py: 2, borderTop: 1, borderColor: "divider" }}
      >
        Année académique {academicYear()}
      </Typography>
    </Box>
  );
}