import { useState } from "react";
import {
  Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  Paper, Stack, Tab, Tabs, Typography,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import { ROLE_LABELS } from "./auth";
import { StageForm } from "./stagePage";
import { MEETING_LABELS, type Company, type StudentRecord } from "./types";

interface Props {
  record: StudentRecord;
  onSave: (company: Company) => void;
  onClose: () => void;
}

function StatusChip({ c }: { c: Company }) {
  if (c.dropped) return <Chip size="small" variant="outlined" label="Suivi arrêté" />;
  if (c.accepted) return <Chip size="small" color="success" label="Accepté" />;
  if (c.refused) return <Chip size="small" color="error" label="Refusé" />;
  if (c.contacted) return <Chip size="small" color="primary" variant="outlined" label="Contact pris" />;
  return <Chip size="small" variant="outlined" label="Pas de contact" />;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 500, textAlign: "right" }}>{value || "—"}</Typography>
    </Box>
  );
}

export default function StudentDetailDialog({ record, onSave, onClose }: Props) {
  const { user, academicYear, companies } = record;
  const accepted = companies.find((c) => c.accepted);
  const [tab, setTab] = useState<"profil" | "contacts" | "stage">("profil");

  const profile = [
    { label: "Rôle", value: ROLE_LABELS[user.role] },
    { label: "Matricule", value: user.matricule },
    { label: "Nom", value: user.lastName },
    { label: "Prénom", value: user.firstName },
    { label: "Email", value: user.email },
    { label: "Année académique", value: academicYear },
    {
      label: "Première connexion",
      value: new Date(user.firstLoginDate).toLocaleDateString("fr-BE", {
        day: "numeric", month: "long", year: "numeric",
      }),
    },
  ];

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" scroll="paper">
      <DialogTitle>
        {user.firstName} {user.lastName}
      </DialogTitle>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="profil" label="Profil" />
        <Tab value="contacts" label={`Contacts (${companies.length})`} />
        <Tab value="stage" label="Stage" />
      </Tabs>

      <DialogContent sx={{ minHeight: 360 }}>
        {/* --- Profil --- */}
        {tab === "profil" && (
          <Box sx={{ maxWidth: 560, mx: "auto" }}>
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <Avatar src={user.photoUrl} sx={{ width: 96, height: 96, bgcolor: "primary.main" }}>
                <PersonIcon sx={{ fontSize: 56 }} />
              </Avatar>
            </Box>
            <Stack divider={<Divider />} spacing={1.5}>
              {profile.map((f) => (
                <Row key={f.label} label={f.label} value={f.value} />
              ))}
            </Stack>
          </Box>
        )}

        {/* --- Liste de ses contacts --- */}
        {tab === "contacts" &&
          (companies.length === 0 ? (
            <Typography color="text.secondary">
              Aucune entreprise encodée pour le moment.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {companies.map((c) => (
                <Paper key={c.id} variant="outlined" sx={{ p: 2, opacity: c.dropped ? 0.6 : 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {c.name}
                      {c.keyword ? ` - ${c.keyword}` : ""}
                    </Typography>
                    <StatusChip c={c} />
                  </Box>
                  <Stack spacing={0.5}>
                    <Row label="Adresse" value={c.address} />
                    <Row label="Téléphone" value={c.phone} />
                    <Row label="Mail" value={c.email} />
                    {c.accepted && (
                      <Row
                        label="Lieu de rencontre"
                        value={c.meetingMode ? MEETING_LABELS[c.meetingMode] : ""}
                      />
                    )}
                    {c.refused && <Row label="Motif du refus" value={c.refusalReason} />}
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ))}

        {/* --- Stage (formulaire à compléter) --- */}
        {tab === "stage" &&
          (accepted ? (
            <>
              <Typography variant="body2" color="text.secondary">
                Tu peux compléter ou corriger les informations de stage de cet étudiant.
              </Typography>
              <StageForm key={accepted.id} company={accepted} onSave={onSave} />
            </>
          ) : (
            <Typography color="text.secondary">
              Cet étudiant n'a pas encore de stage accepté : il n'y a rien à compléter.
            </Typography>
          ))}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}