import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import type { ReactNode } from "react";
import type { Role } from "./types";

interface Props {
  onSelect: (role: Role) => void;
}

const options: { role: Role; label: string; description: string; icon: ReactNode }[] = [
  { role: "student", label: "Étudiant", description: "Contacts, stage et profil", icon: <SchoolIcon sx={{ fontSize: 56 }} /> },
  { role: "teacher", label: "Professeur", description: "Suivi des étudiants", icon: <MenuBookIcon sx={{ fontSize: 56 }} /> },
  { role: "admin", label: "Administratif", description: "Gestion et administration", icon: <AdminPanelSettingsIcon sx={{ fontSize: 56 }} /> },
];

export default function LoginPage({ onSelect }: Props) {
  return (
    <Box sx={{ flex: 1, p: 3, display: "flex", flexDirection: "column", alignItems: "center", overflow: "auto" }}>
      <Typography variant="h5" color="primary" sx={{ mb: 3 }}>
        Se connecter en tant que…
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, justifyContent: "center" }}>
        {options.map((o) => (
          <Card key={o.role} sx={{ width: 220 }}>
            <CardActionArea onClick={() => onSelect(o.role)} sx={{ p: 2, textAlign: "center" }}>
              <CardContent>
                <Box sx={{ color: "primary.main", mb: 1 }}>{o.icon}</Box>
                <Typography variant="h6">{o.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {o.description}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
}