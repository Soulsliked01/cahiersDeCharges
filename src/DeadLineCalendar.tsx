import { useState } from "react";
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import type { Deadline } from "./types";

interface Props {
  deadlines: Deadline[];
}

const WEEKDAYS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function DeadlineCalendar({ deadlines }: Props) {
  const now = new Date();
  const todayKey = toKey(now.getFullYear(), now.getMonth(), now.getDate());

  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState<string | null>(null);

  const shiftMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(todayKey);
  };

  // Échéances regroupées par jour
  const byDay = new Map<string, Deadline[]>();
  deadlines.forEach((d) => byDay.set(d.date, [...(byDay.get(d.date) ?? []), d]));

  // Cases du mois : des vides pour décaler au bon jour (semaine commençant le lundi)
  const first = new Date(view.year, view.month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const title = first.toLocaleDateString("fr-BE", { month: "long", year: "numeric" });
  const selectedItems = selected ? byDay.get(selected) ?? [] : [];

  return (
    <Box>
      {/* En-tête : mois précédent / suivant */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <IconButton size="small" onClick={() => shiftMonth(-1)} aria-label="Mois précédent">
          <ChevronLeftIcon />
        </IconButton>
        <Typography
          sx={{ flexGrow: 1, textAlign: "center", fontWeight: 600, textTransform: "capitalize" }}
        >
          {title}
        </Typography>
        <IconButton size="small" onClick={() => shiftMonth(1)} aria-label="Mois suivant">
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {/* Grille */}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5 }}>
        {WEEKDAYS.map((w) => (
          <Typography
            key={w}
            variant="caption"
            color="text.secondary"
            sx={{ textAlign: "center", textTransform: "uppercase" }}
          >
            {w}
          </Typography>
        ))}

        {cells.map((day, i) => {
          if (day === null) return <Box key={`empty-${i}`} />;

          const key = toKey(view.year, view.month, day);
          const items = byDay.get(key) ?? [];
          const isToday = key === todayKey;
          const isSelected = key === selected;
          const isPast = key < todayKey;

          const cell = (
            <Box
              component="button"
              type="button"
              onClick={() => setSelected(isSelected ? null : key)}
              sx={{
                position: "relative",
                aspectRatio: "1",
                border: 1,
                borderColor: isToday ? "primary.main" : "transparent",
                borderRadius: 1,
                bgcolor: isSelected ? "primary.main" : "transparent",
                color: isSelected ? "common.white" : "text.primary",
                font: "inherit",
                fontWeight: items.length ? 700 : 400,
                cursor: "pointer",
                "&:hover": { bgcolor: isSelected ? "primary.dark" : "action.hover" },
              }}
            >
              {day}
              {items.length > 0 && (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 4,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: isSelected
                      ? "common.white"
                      : isPast
                      ? "text.disabled"
                      : "error.main",
                  }}
                />
              )}
            </Box>
          );

          return items.length ? (
            <Tooltip key={key} title={items.map((d) => d.label).join(" • ")}>
              {cell}
            </Tooltip>
          ) : (
            <Box key={key} sx={{ display: "contents" }}>
              {cell}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
        <Button size="small" onClick={goToday}>
          Aujourd'hui
        </Button>
      </Box>

      {/* Détail du jour sélectionné */}
      {selected && (
        <Box sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: "divider" }}>
          {selectedItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Aucune échéance ce jour-là.
            </Typography>
          ) : (
            selectedItems.map((d) => (
              <Typography key={d.label} variant="body2">
                • {d.label}
              </Typography>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}