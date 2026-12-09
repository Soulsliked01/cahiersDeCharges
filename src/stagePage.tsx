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

// Champs compacts pour tenir sur un seul écran
const field = { size: "small", fullWidth: true } as const;
const dateField = { ...field, type: "date", slotProps: { inputLabel: { shrink: true } } } as const;
const twoCols = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 } as const;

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

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: "auto", // filet de sécurité sur un très petit écran
        p: 2,
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {/* En-tête : titre + enregistrement */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h5" color="primary" sx={{ flexGrow: 1 }}>
          Mon stage
        </Typography>
        {saved && !dirty && <Typography color="success.main">Modifications enregistrées</Typography>}
        {showErrors && hasError && (
          <Typography color="error">Corrige les champs en rouge pour enregistrer.</Typography>
        )}
        <Button variant="contained" startIcon={<SaveIcon />} disabled={!dirty} onClick={save}>
          Enregistrer
        </Button>
      </Box>

      {/* Deux colonnes : entreprise à gauche, stage et responsable à droite */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        {/* --- Gauche : entreprise --- */}
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>Entreprise</Typography>
          <Stack spacing={1.5}>
            <TextField
              {...field}
              required
              label="Donnez le nom de la société tel qu'il figure sur votre convention ou sur votre contrat"
              value={draft.name}
              onChange={text("name")}
              error={show(errors.name)}
              helperText={show(errors.name) ? "Le nom commercial est obligatoire" : ""}
            />
            <TextField
              {...field}
              required
              label="Adresse"
              value={draft.address}
              onChange={text("address")}
              error={show(errors.address)}
              helperText={show(errors.address) ? "L'adresse est obligatoire" : ""}
            />
            <Box sx={twoCols}>
              <TextField
                {...field}
                label="Téléphone"
                type="tel"
                value={draft.phone}
                onChange={text("phone")}
                error={show(errors.phones)}
                helperText={show(errors.phones) ? PHONE_RULE : ""}
              />
              <TextField
                {...field}
                label="Introduisez le numéro de téléphone auquel on peut joindre la société en cas de problème"
                type="tel"
                value={draft.emergencyPhone}
                onChange={text("emergencyPhone")}
              />
            </Box>
            <TextField
              {...field}
              label="Mail (optionnel)"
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

        {/* --- Droite : stage puis responsable --- */}
        <Stack spacing={2}>
          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" gutterBottom>Sujet et dates</Typography>
            <Stack spacing={1.5}>
              <TextField
                {...field}
                multiline
                minRows={2}
                label="Introduisez le sujet de stage. Si non connu, vous viendrez l'ajouter après votre stage."
                value={draft.subject}
                onChange={text("subject")}
              />
              <Box sx={twoCols}>
                <TextField
                  {...dateField}
                  label="Signature convention"
                  value={draft.conventionDate}
                  onChange={text("conventionDate")}
                />
                <TextField
                  {...dateField}
                  label="Début du stage"
                  value={draft.startDate}
                  onChange={text("startDate")}
                />
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                  S'il s'agit d'un stage d'observation, confirmez que votre stage a lieu en semaine, aux heures de 
bureau.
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
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                  A votre avis, êtes-vous le seul étudiant en stage d'observation dans cette société ?
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  color="primary"
                  onChange={(_, v) => set("duringWorkHours", v ?? "")}
                >
                  <ToggleButton value="yes">Oui</ToggleButton>
                  <ToggleButton value="no">Non</ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Stack>
          </Paper>

          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" gutterBottom>Responsable de stage</Typography>
            <Stack spacing={1.5}>
              <Box >
                <TextField
                  {...field}
                  required
                  label="Introduisez nom de la personne responsable pour le stage/ travail étudiant/ ancien stage"
                  value={draft.supervisorLastName}
                  onChange={text("supervisorLastName")}
                  error={show(errors.supLast)}
                  helperText={show(errors.supLast) ? "Obligatoire" : ""}
                />
                <TextField
                  {...field}
                  required
                  label="Introduisez prénom de la personne responsable pour le stage/ travail étudiant/ ancien stage"
                  value={draft.supervisorFirstName}
                  onChange={text("supervisorFirstName")}
                  error={show(errors.supFirst)}
                  helperText={show(errors.supFirst) ? "Obligatoire" : ""}
                />
              </Box>
              <Box sx={twoCols}>
                <TextField
                  {...field}
                  required
                  label="Introduisez l'email de la personne responsable"
                  type="email"
                  value={draft.supervisorEmail}
                  onChange={text("supervisorEmail")}
                  error={show(errors.supEmail)}
                  helperText={show(errors.supEmail) ? "Mail valide obligatoire" : ""}
                />
                <TextField
                  {...field}
                  label="Introduisez le téléphone de la personne responsable"
                  type="tel"
                  value={draft.supervisorPhone}
                  onChange={text("supervisorPhone")}
                  error={show(errors.phones)}
                  helperText={show(errors.phones) ? PHONE_RULE : ""}
                />
              </Box>
            </Stack>
          </Paper>
        </Stack>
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