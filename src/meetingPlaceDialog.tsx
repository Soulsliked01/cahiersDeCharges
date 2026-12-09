import { useState } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl,
  FormControlLabel, FormLabel, Radio, RadioGroup,
} from "@mui/material";
import { MEETING_LABELS, type MeetingMode } from "./types";

interface Props {
  companyName: string;
  initialValue: MeetingMode;
  accepting: boolean; // true : on est en train d'accepter l'entreprise
  onClose: () => void;
  onConfirm: (mode: Exclude<MeetingMode, "">) => void;
}

export default function MeetingPlaceDialog({
  companyName, initialValue, accepting, onClose, onConfirm,
}: Props) {
  const [mode, setMode] = useState<MeetingMode>(initialValue);

  const submit = () => {
    if (mode === "") return;
    onConfirm(mode);
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{companyName}</DialogTitle>
      <DialogContent>
        <FormControl sx={{ mt: 1 }}>
          <FormLabel>Lieu de rencontre avec l'entreprise</FormLabel>
          <RadioGroup value={mode} onChange={(e) => setMode(e.target.value as MeetingMode)}>
            <FormControlLabel value="onsite" control={<Radio />} label={MEETING_LABELS.onsite} />
            <FormControlLabel value="remote" control={<Radio />} label={MEETING_LABELS.remote} />
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" color="success" disabled={mode === ""} onClick={submit}>
          {accepting ? "Confirmer le lieu de rencontre" : "Enregistrer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}