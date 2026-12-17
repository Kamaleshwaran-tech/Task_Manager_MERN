import { Card, CardContent, Stack, Typography } from "@mui/material";

export function StatCard({ label, value = "--", detail, icon, tone = "indigo" }) {
  const colors = {
    indigo: { fg: "#4f46e5", bg: "#eef2ff" },
    teal: { fg: "#0f766e", bg: "#ccfbf1" },
    amber: { fg: "#c2410c", bg: "#ffedd5" },
    green: { fg: "#15803d", bg: "#dcfce7" },
    rose: { fg: "#be123c", bg: "#ffe4e6" },
  };
  const color = colors[tone] || colors.indigo;

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>{label}</Typography>
            <Typography variant="h4" component="p">{value}</Typography>
            <Typography variant="caption" color="text.secondary">{detail}</Typography>
          </Stack>
          <Stack sx={{ width: 42, height: 42, borderRadius: 2, bgcolor: color.bg, color: color.fg, display: "grid", placeItems: "center" }}>
            {icon}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
