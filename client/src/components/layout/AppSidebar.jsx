import {
  AssignmentOutlined,
  DashboardOutlined,
  LogoutOutlined,
  TrackChanges,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { NavLink } from "react-router-dom";

export const SIDEBAR_WIDTH = 256;

const navigation = [
  { label: "Overview", to: "/dashboard", icon: <DashboardOutlined /> },
  { label: "My tasks", to: "/tasks", icon: <AssignmentOutlined /> },
];

export function AppSidebar({ open, mobile, onClose, onLogout }) {
  const content = (
    <Stack sx={{ height: "100%", p: 2.25 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 1, py: 1.5, mb: 3 }}>
        <Box sx={{ bgcolor: "primary.main", color: "white", width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: 2 }}>
          <TrackChanges fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} lineHeight={1.2}>
            TaskFlow
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Personal workspace
          </Typography>
        </Box>
      </Stack>

      <Typography variant="overline" color="text.secondary" sx={{ px: 1.5, mb: 0.75, fontWeight: 700 }}>
        Workspace
      </Typography>
      <List disablePadding>
        {navigation.map((item) => (
          <ListItemButton
            component={NavLink}
            to={item.to}
            key={item.to}
            onClick={onClose}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: "text.secondary",
              "&.active": { color: "primary.main", bgcolor: "#eef2ff", "& .MuiListItemIcon-root": { color: "primary.main" } },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 650 }} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flex: 1 }} />
      <Divider sx={{ mb: 1.5 }} />
      <Button color="inherit" startIcon={<LogoutOutlined />} onClick={onLogout} sx={{ justifyContent: "flex-start", color: "text.secondary", px: 1.5 }}>
        Sign out
      </Button>
      <Typography variant="caption" color="text.disabled" sx={{ px: 1.5, mt: 1 }}>
        TaskFlow • Your day, in focus
      </Typography>
    </Stack>
  );

  return (
    <Drawer
      variant={mobile ? "temporary" : "permanent"}
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: { md: SIDEBAR_WIDTH },
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: SIDEBAR_WIDTH,
          boxSizing: "border-box",
          borderRight: "1px solid #e8ecf3",
          bgcolor: "#fff",
        },
      }}
    >
      {content}
    </Drawer>
  );
}
