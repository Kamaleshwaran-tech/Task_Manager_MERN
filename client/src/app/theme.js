import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#4f46e5", dark: "#3730a3" },
    secondary: { main: "#0f766e" },
    background: { default: "#f5f7fb", paper: "#ffffff" },
    text: { primary: "#172033", secondary: "#64748b" },
    success: { main: "#15803d" },
    warning: { main: "#c2410c" },
    error: { main: "#b91c1c" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 750, letterSpacing: "-0.04em" },
    h5: { fontWeight: 700, letterSpacing: "-0.03em" },
    h6: { fontWeight: 700, letterSpacing: "-0.02em" },
    button: { textTransform: "none", fontWeight: 650 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #e8ecf3",
          boxShadow: "0 8px 24px rgba(24, 39, 75, 0.045)",
        },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});
