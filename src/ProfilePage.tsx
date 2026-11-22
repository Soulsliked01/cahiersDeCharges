import { Avatar, Box, Button, Divider, Paper, Stack, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import { ROLE_LABELS } from "./auth";
import type { User } from "./types";

interface Props {
  user: User;
  onLogout: () => void;
}

export default function ProfilePage({ user, onLogout }: Props) {
  const fields = [
    { label: "Rôle", value: ROLE_LABELS[user.role] },
    { label: "Matricule", value: user.matricule },
    { label: "Nom", value: user.lastName },
    { label: "Prénom", value: user.firstName },
    { label: "Email", value: user.email },
    {
      label: "Première connexion",
      value: new Date(user.firstLoginDate).toLocaleDateString("fr-BE", {
        day: "numeric", month: "long", year: "numeric",
      }),
    },
  ];

  return (
    <Paper sx={{ m: 3, p: 3, maxWidth: 560, width: "100%", alignSelf: "center" }}>
      <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
        <Avatar src={user.photoUrl} sx={{ width: 96, height: 96, bgcolor: "primary.main" }}>
          <PersonIcon sx={{ fontSize: 56 }} />
        </Avatar>
      </Box>

      <Typography variant="h5" align="center" gutterBottom>
        Mon profil
      </Typography>

      <Stack divider={<Divider />} spacing={1.5} sx={{ my: 2 }}>
        {fields.map((f) => (
          <Box key={f.label} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
            <Typography color="text.secondary">{f.label}</Typography>
            <Typography sx={{ fontWeight: 500, textAlign: "right" }}>{f.value}</Typography>
          </Box>
        ))}
      </Stack>

      <Button
        fullWidth
        variant="outlined"
        color="error"
        startIcon={<LogoutIcon />}
        onClick={onLogout}
      >
        Se déconnecter
      </Button>
    </Paper>
  );
}