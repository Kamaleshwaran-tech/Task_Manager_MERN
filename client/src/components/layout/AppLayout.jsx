import { useState } from "react";
import { Alert, Box, useMediaQuery, useTheme } from "@mui/material";
import { Outlet } from "react-router-dom";
import { AppSidebar, SIDEBAR_WIDTH } from "./AppSidebar";
import { TopBar } from "./TopBar";
import { useAuth } from "../../context/AuthContext";

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const { user, logout } = useAuth();

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
    } catch {
      setLogoutError("Signed out locally, but the server could not confirm logout.");
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppSidebar
        open={isDesktop || mobileOpen}
        mobile={!isDesktop}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
      <Box
        sx={{
          minHeight: "100vh",
          ml: { md: `${SIDEBAR_WIDTH}px` },
          display: "flex",
          flexDirection: "column",
        }}
      >
        <TopBar onMenuClick={() => setMobileOpen(true)} user={user} />
        {logoutError && <Alert severity="warning" onClose={() => setLogoutError("")}>{logoutError}</Alert>}
        <Box component="main" sx={{ width: "100%", maxWidth: 1440, mx: "auto", p: { xs: 2, sm: 3, lg: 4 }, flex: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
