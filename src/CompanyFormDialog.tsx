import { useState } from "react";
import {
  Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField,
} from "@mui/material";
import type { CompanyInput, DirectoryEntry } from "./types";

interface Props {
  open: boolean;
  suggestions: DirectoryEntry[];
  onClose: () => void;
  onConfirm: (data: CompanyInput) => void;
}

const empty: CompanyInput = { name: "", keyword: "", phone: "", address: "", email: "" };

export default function CompanyFormDialog({ open, suggestions, onClose, onConfirm }: Props) {
  const [form, setForm] = useState<CompanyInput>(empty);
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof CompanyInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const emailInvalid = form.email.trim() !== "" && !/^\S+@\S+\.\S+$/.test(form.email.trim());
  const nameError = submitted && !form.name.trim();
  const addressError = submitted && !form.address.trim();
  const emailError = submitted && emailInvalid;

  const close = () => {
    setForm(empty);
    setSubmitted(false);
    onClose();
  };

  const submit = () => {
    setSubmitted(true);
    if (!form.name.trim() || !form.address.trim() || emailInvalid) return;

    onConfirm({
      name: form.name.trim(),
      keyword: form.keyword.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      email: form.email.trim(),
    });
    close();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>Nouvelle entreprise</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {/* Autocomplétion non forcée : on peut taper un nom absent de la liste */}
          <Autocomplete
            freeSolo
            options={suggestions.map((s) => s.name)}
            inputValue={form.name}
            onInputChange={(_, value) => setForm((f) => ({ ...f, name: value }))}
            onChange={(_, value) => {
              if (typeof value !== "string") return;
              const entry = suggestions.find((s) => s.name === value);
              // Pré-remplit l'adresse si elle est connue et que le champ est vide
              if (entry?.address) {
                setForm((f) => ({ ...f, address: f.address || entry.address! }));
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                required
                label="Nom commercial"
                error={nameError}
                helperText={nameError ? "Le nom commercial est obligatoire" : ""}
              />
            )}
          />
          <TextField
            required
            label="Adresse"
            value={form.address}
            onChange={set("address")}
            error={addressError}
            helperText={addressError ? "L'adresse est obligatoire" : ""}
          />
          <TextField
            label="Mots clés (optionnel)"
            helperText="Sépare-les par des virgules : ils serviront de tags pour la recherche"
            value={form.keyword}
            onChange={set("keyword")}
          />
          <TextField
            label="Téléphone (optionnel)"
            type="tel"
            value={form.phone}
            onChange={set("phone")}
          />
          <TextField
            label="Mail (optionnel)"
            type="email"
            value={form.email}
            onChange={set("email")}
            error={emailError}
            helperText={emailError ? "Adresse mail invalide" : ""}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Annuler</Button>
        <Button variant="contained" onClick={submit}>Ajouter</Button>
      </DialogActions>
    </Dialog>
  );
}