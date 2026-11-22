import {
  Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  Paper, Stack, Typography,
} from "@mui/material";
import { ROLE_LABELS } from "./auth";
import { StageForm } from "./stagePage";
import type { Company, StudentRecord } from "./types";

interface Props {
  record: StudentRecord;
  onSave: (company: Company) => void;
  onClose: () => void;
}

function StatusChip({ c }: { c: Company }) {
  if (c.accepted) return <Chip size="small" color="success" label="Accepté" />;
  if (c.refused) return <Chip size="small" color="error" label={`Refusé : ${c.refusalReason}`} />;
  if (c.contacted) return <Chip size="small" color="primary" variant="outlined" label="Contact pris" />;
  return <Chip size="small" variant="outlined" label="Pas de contact" />;
}

export default function StudentDetailDialog({ record, onSave, onClose }: Props) {
  const { user, academicYear, companies } = record;
  const accepted = companies.find((c) => c.accepted);

  const fields = [
    { label: "Rôle", value: ROLE_LABELS[user.role] },
    { label: "Matricule", value: user.matricule },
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
      <DialogContent dividers>
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Stack divider={<Divider />} spacing={1}>
            {fields.map((f) => (
              <Box key={f.label} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                <Typography color="text.secondary">{f.label}</Typography>
                <Typography sx={{ fontWeight: 500, textAlign: "right" }}>{f.value}</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>

        <Typography variant="h6" gutterBottom>Entreprises contactées</Typography>
        {companies.length === 0 ? (
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Aucune entreprise encodée pour le moment.
          </Typography>
        ) : (
          <Stack spacing={1} sx={{ mb: 2 }}>
            {companies.map((c) => (
              <Box key={c.id} sx={{ display: "flex", justifyContent: "space-between", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
                <Typography sx={{ fontWeight: 500 }}>{c.name}</Typography>
                <StatusChip c={c} />
              </Box>
            ))}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />

        {accepted ? (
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
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}