import { useState } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField,
} from "@mui/material";

interface Props {
  open: boolean;
  companyName: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export default function RefusalDialog({ open, companyName, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState("");

  const close = () => {
    setReason("");
    onClose();
  };

  const submit = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
    close();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>Motif du refus{companyName ? ` : ${companyName}` : ""}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          margin="dense"
          label="Pourquoi l'entreprise a-t-elle refusé ?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Annuler</Button>
        <Button
          variant="contained"
          color="error"
          disabled={!reason.trim()}
          onClick={submit}
        >
          Confirmer le refus
        </Button>
      </DialogActions>
    </Dialog>
  );
}