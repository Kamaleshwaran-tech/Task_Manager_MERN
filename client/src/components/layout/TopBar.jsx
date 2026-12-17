import { MenuRounded, NotificationsNoneRounded, SearchRounded } from "@mui/icons-material";
import { Avatar, Box, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";

export function TopBar({ onMenuClick, user }) {
  return (
    <Stack
      component="header"
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        minHeight: 76,
        px: { xs: 2, sm: 3, lg: 4 },
        bgcolor: "rgba(255,255,255,0.92)",
        borderBottom: "1px solid #e8ecf3",
        position: "sticky",
        top: 0,
        zIndex: 5,
        backdropFilter: "blur(10px)",
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <IconButton onClick={onMenuClick} aria-label="Open navigation" sx={{ display: { md: "none" } }}>
          <MenuRounded />
        </IconButton>
        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Typography variant="body2" color="text.secondary">Welcome back</Typography>
          <Typography variant="subtitle2" fontWeight={700}>Make today count, {user?.name?.split(" ")[0] || "there"}</Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1.25} alignItems="center">
        <TextField
          size="small"
          placeholder="Search"
          aria-label="Search workspace"
          sx={{ width: { xs: 140, sm: 220 }, display: { xs: "none", sm: "block" }, "& .MuiOutlinedInput-root": { bgcolor: "#f8fafc" } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }}
        />
        <IconButton aria-label="Notifications"><NotificationsNoneRounded /></IconButton>
        <Avatar sx={{ width: 36, height: 36, bgcolor: "#dbeafe", color: "#1d4ed8", fontSize: 14, fontWeight: 700 }}>
          {user?.name?.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "TF"}
        </Avatar>
      </Stack>
    </Stack>
  );
}
