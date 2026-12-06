import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import NotificationsIcon from "@mui/icons-material/Notifications";
import logo from "./assets/logo_VINCI.png";
import { canViewPage } from "./auth";
import type { AppNotification, PageId, User } from "./types";

const pages: { id: PageId; label: string }[] = [
  { id: "accueil", label: "Accueil" },
  { id: "contacts", label: "Contacts" },
  { id: "stage", label: "Stage" },
  { id: "dashboard", label: "Tableau de bord" },
  { id: "utilisateurs", label: "Utilisateurs" },
  { id: "responsables", label: "Responsables" },
];

interface Props {
  activePage: PageId;
  user: User | null;
  notifications: AppNotification[];
  onNavigate: (page: PageId) => void;
  onLogin: () => void;
  onLogout: () => void;
  onOpenNotification: (n: AppNotification) => void;
  onReadAllNotifications: () => void;
}

export default function ResponsiveAppBar({
  activePage, user, notifications, onNavigate, onLogin, onLogout,
  onOpenNotification, onReadAllNotifications,
}: Props) {
  const [anchorNav, setAnchorNav] = React.useState<HTMLElement | null>(null);
  const [anchorUser, setAnchorUser] = React.useState<HTMLElement | null>(null);
  const [anchorNotif, setAnchorNotif] = React.useState<HTMLElement | null>(null);

  const visiblePages = pages.filter((p) => canViewPage(user, p.id));
  const unread = notifications.filter((n) => !n.read).length;

  // Les notifications non lues apparaissent en haut de la liste
  const sortedNotifs = [...notifications].sort(
    (a, b) => Number(a.read) - Number(b.read) || b.id - a.id
  );

  const go = (id: PageId) => {
    onNavigate(id);
    setAnchorNav(null);
  };

  const closeUserMenu = () => setAnchorUser(null);

  return (
    <AppBar position="static">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Box
            component="img"
            src={logo}
            alt="Logo"
            onClick={() => go("accueil")}
            sx={{ height: 40, mr: 3, cursor: "pointer" }}
          />

          {/* Navigation mobile : burger */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              color="inherit"
              aria-label="navigation"
              onClick={(e) => setAnchorNav(e.currentTarget)}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-nav"
              anchorEl={anchorNav}
              open={Boolean(anchorNav)}
              onClose={() => setAnchorNav(null)}
            >
              {visiblePages.map((p) => (
                <MenuItem key={p.id} selected={p.id === activePage} onClick={() => go(p.id)}>
                  {p.label}
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* Navigation desktop */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {visiblePages.map((p) => (
              <Button
                key={p.id}
                onClick={() => go(p.id)}
                sx={{
                  my: 2,
                  mx: 0.5,
                  color: "secondary.main",
                  borderRadius: 0,
                  borderBottom: 2,
                  borderColor: p.id === activePage ? "secondary.main" : "transparent",
                }}
              >
                {p.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ flexGrow: 1, display: { xs: "block", md: "none" } }} />

          {/* Notifications : professeur uniquement */}
          {user?.role === "teacher" && (
            <>
              <Tooltip title="Notifications">
                <IconButton
                  color="inherit"
                  sx={{ mr: 1 }}
                  onClick={(e) => setAnchorNotif(e.currentTarget)}
                >
                  <Badge badgeContent={unread} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={anchorNotif}
                open={Boolean(anchorNotif)}
                onClose={() => setAnchorNotif(null)}
              >
                {sortedNotifs.length === 0
                  ? [
                      <MenuItem key="none" disabled>
                        Aucune notification
                      </MenuItem>,
                    ]
                  : [
                      ...sortedNotifs.map((n) => (
                        <MenuItem
                          key={n.id}
                          sx={{ whiteSpace: "normal", maxWidth: 340 }}
                          onClick={() => {
                            setAnchorNotif(null);
                            onOpenNotification(n);
                          }}
                        >
                          <ListItemText
                            primary={`${n.studentName} : stage chez ${n.companyName} en dehors des horaires de travail`}
                            secondary={n.date}
                            slotProps={{ primary: { sx: { fontWeight: n.read ? 400 : 700 } } }}
                          />
                        </MenuItem>
                      )),
                      <MenuItem
                        key="all"
                        onClick={() => {
                          setAnchorNotif(null);
                          onReadAllNotifications();
                        }}
                      >
                        Tout marquer comme lu
                      </MenuItem>,
                    ]}
              </Menu>
            </>
          )}

          {/* Profil : gris si déconnecté */}
          <Box>
            <Tooltip title={user ? `${user.firstName} ${user.lastName}` : "Non connecté"}>
              <IconButton onClick={(e) => setAnchorUser(e.currentTarget)} sx={{ p: 0 }}>
                <Avatar
                  src={user?.photoUrl}
                  sx={{
                    bgcolor: user ? "secondary.main" : "grey.500",
                    color: user ? "primary.main" : "common.white",
                  }}
                >
                  <PersonIcon />
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              id="menu-user"
              sx={{ mt: "45px" }}
              anchorEl={anchorUser}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              open={Boolean(anchorUser)}
              onClose={closeUserMenu}
            >
              {user
                ? [
                    <MenuItem
                      key="profil"
                      onClick={() => {
                        closeUserMenu();
                        onNavigate("profil");
                      }}
                    >
                      Mon profil
                    </MenuItem>,
                    <MenuItem
                      key="logout"
                      onClick={() => {
                        closeUserMenu();
                        onLogout();
                      }}
                    >
                      Déconnexion
                    </MenuItem>,
                  ]
                : [
                    <MenuItem
                      key="login"
                      onClick={() => {
                        closeUserMenu();
                        onLogin();
                      }}
                    >
                      Se connecter
                    </MenuItem>,
                  ]}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}