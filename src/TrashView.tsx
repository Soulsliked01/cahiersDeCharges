import {
  Button, IconButton, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, Typography,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/RestoreFromTrash";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import type { Company } from "./types";

interface Props {
  items: Company[];
  onRestore: (id: number) => void;
  onPurge: (id: number) => void;
  onBack: () => void;
}

export default function TrashView({ items, onRestore, onPurge, onBack }: Props) {
  return (
    <Paper sx={{ m: 2, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Typography variant="h6" sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
        Corbeille ({items.length})
        <Button size="small" onClick={onBack}>Retour au tableau</Button>
      </Typography>

      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Entreprise</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={2} align="center" sx={{ color: "text.secondary", py: 4 }}>
                  La corbeille est vide.
                </TableCell>
              </TableRow>
            )}
            {items.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell>{c.name}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Restaurer">
                    <IconButton color="primary" onClick={() => onRestore(c.id)}>
                      <RestoreIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Supprimer définitivement">
                    <IconButton color="error" onClick={() => onPurge(c.id)}>
                      <DeleteForeverIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}