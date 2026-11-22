import { useState } from "react";
import {
  Box, Button, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { MEETING_LABELS, type Company } from "./types";

interface Props {
  company: Company | undefined; // l'entreprise acceptée (une seule)
  onSave: (company: Company) => void;
  onGoContacts: () => void;
}

type TextKey =
  | "name" | "address" | "phone" | "emergencyPhone" | "email"
  | "subject" | "conventionDate" | "startDate"
  | "supervisorFirstName" | "supervisorLastName" | "supervisorEmail" | "supervisorPhone";

const isEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());
const PHONE_RULE = "Au moins un téléphone (entreprise ou responsable) est obligatoire";
const dateProps = { inputLabel: { shrink: true } };

export function StageForm({ company, onSave }: { company: Company; onSave: (c: Company) => void }) {
  const [draft, setDraft] = useState<Company>(company);
  const [showErrors, setShowErrors] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Company>(key: K, value: Company[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };
  const text = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(key, e.target.value);

  const errors = {
    name: !draft.name.trim(),
    address: !draft.address.trim(),
    email: draft.email.trim() !== "" && !isEmail(draft.email),
    supFirst: !draft.supervisorFirstName.trim(),
    supLast: !draft.supervisorLastName.trim(),
    supEmail: !isEmail(draft.supervisorEmail),
    phones: !draft.phone.trim() && !draft.supervisorPhone.trim(),
  };
  const hasError = Object.values(errors).some(Boolean);
  const dirty = JSON.stringify(draft) !== JSON.stringify(company);
  const show = (flag: boolean) => showErrors && flag;

  const save = () => {
    setShowErrors(true);
    if (hasError) return;
    const clean = Object.fromEntries(
      Object.entries(draft).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
    ) as unknown as Company;
    setDraft(clean);
    onSave(clean);
    setSaved(true);
  };

  const twoCols = { display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 };

  return (
    <Box sx={{ flex: 1, overflow: "auto", p: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      {/* Entreprise */}
      <Paper sx={{ p: 3, maxWidth: 700, width: "100%" }}>
        <Typography variant="h5" color="primary" gutterBottom>Mon stage : entreprise</Typography>
        <Stack spacing={2}>
          <TextField
            required
            label="Nom commercial"
            value={draft.name}
            onChange={text("name")}
            error={show(errors.name)}
            helperText={show(errors.name) ? "Le nom commercial est obligatoire" : ""}
          />
          <TextField
            required
            label="Adresse"
            value={draft.address}
            onChange={text("address")}
            error={show(errors.address)}
            helperText={show(errors.address) ? "L'adresse est obligatoire" : ""}
          />
          <Box sx={twoCols}>
            <TextField
              label="Téléphone de l'entreprise"
              type="tel"
              value={draft.phone}
              onChange={text("phone")}
              error={show(errors.phones)}
              helperText={show(errors.phones) ? PHONE_RULE : ""}
            />
            <TextField
              label="Téléphone d'urgence (optionnel)"
              type="tel"
              value={draft.emergencyPhone}
              onChange={text("emergencyPhone")}
            />
          </Box>
          <TextField
            label="Mail de l'entreprise (optionnel)"
            type="email"
            value={draft.email}
            onChange={text("email")}
            error={show(errors.email)}
            helperText={show(errors.email) ? "Adresse mail invalide" : ""}
          />

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Lieu de rencontre avec l'entreprise
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              color="primary"
              value={draft.meetingMode || null}
              onChange={(_, v) => set("meetingMode", v ?? "")}
            >
              <ToggleButton value="onsite">{MEETING_LABELS.onsite}</ToggleButton>
              <ToggleButton value="remote">{MEETING_LABELS.remote}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Stack>
      </Paper>

      {/* Stage */}
      <Paper sx={{ p: 3, maxWidth: 700, width: "100%" }}>
        <Typography variant="h6" gutterBottom>Informations du stage</Typography>
        <Stack spacing={2}>
          <TextField
            multiline
            minRows={2}
            label="Sujet du stage"
            value={draft.subject}
            onChange={text("subject")}
          />
          <Box sx={twoCols}>
            <TextField
              type="date"
              label="Signature de la convention"
              value={draft.conventionDate}
              onChange={text("conventionDate")}
              slotProps={dateProps}
            />
            <TextField
              type="date"
              label="Début du stage"
              value={draft.startDate}
              onChange={text("startDate")}
              slotProps={dateProps}
            />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Le stage a lieu pendant les horaires de travail ?
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              color="primary"
              value={draft.duringWorkHours || null}
              onChange={(_, v) => set("duringWorkHours", v ?? "")}
            >
              <ToggleButton value="yes">Oui</ToggleButton>
              <ToggleButton value="no">Non</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Stack>
      </Paper>

      {/* Responsable */}
      <Paper sx={{ p: 3, maxWidth: 700, width: "100%" }}>
        <Typography variant="h6" gutterBottom>Responsable de stage</Typography>
        <Stack spacing={2}>
          <Box sx={twoCols}>
            <TextField
              required
              label="Nom"
              value={draft.supervisorLastName}
              onChange={text("supervisorLastName")}
              error={show(errors.supLast)}
              helperText={show(errors.supLast) ? "Le nom est obligatoire" : ""}
            />
            <TextField
              required
              label="Prénom"
              value={draft.supervisorFirstName}
              onChange={text("supervisorFirstName")}
              error={show(errors.supFirst)}
              helperText={show(errors.supFirst) ? "Le prénom est obligatoire" : ""}
            />
          </Box>
          <TextField
            required
            label="Mail"
            type="email"
            value={draft.supervisorEmail}
            onChange={text("supervisorEmail")}
            error={show(errors.supEmail)}
            helperText={show(errors.supEmail) ? "Un mail valide est obligatoire" : ""}
          />
          <TextField
            label="Téléphone (optionnel si l'entreprise en a un)"
            type="tel"
            value={draft.supervisorPhone}
            onChange={text("supervisorPhone")}
            error={show(errors.phones)}
            helperText={show(errors.phones) ? PHONE_RULE : ""}
          />
        </Stack>
      </Paper>

      <Box sx={{ maxWidth: 700, width: "100%", display: "flex", alignItems: "center", gap: 2, pb: 2 }}>
        <Button variant="contained" startIcon={<SaveIcon />} disabled={!dirty} onClick={save}>
          Enregistrer
        </Button>
        {saved && !dirty && (
          <Typography color="success.main">Modifications enregistrées</Typography>
        )}
        {showErrors && hasError && (
          <Typography color="error">Corrige les champs en rouge pour enregistrer.</Typography>
        )}
      </Box>
    </Box>
  );
}

export default function StagePage({ company, onSave, onGoContacts }: Props) {
  if (!company) {
    return (
      <Paper sx={{ m: 3, p: 3, maxWidth: 560, alignSelf: "center", textAlign: "center" }}>
        <Typography variant="h6" gutterBottom>Mon stage</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Aucune entreprise n'a encore accepté ton stage. Marque une entreprise comme
          « Accepté » dans l'onglet Contacts.
        </Typography>
        <Button variant="contained" onClick={onGoContacts}>Aller aux contacts</Button>
      </Paper>
    );
  }

  // key : le formulaire repart de zéro si l'entreprise acceptée change
  return <StageForm key={company.id} company={company} onSave={onSave} />;
}