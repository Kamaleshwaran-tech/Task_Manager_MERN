import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { InboxOutlined } from "@mui/icons-material";

export function LoadingState({ label = "Loading..." }) {
  return (
    <Stack role="status" alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
      <CircularProgress size={30} />
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Stack>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <Alert severity="error" action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : undefined}>
      {message}
    </Alert>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <Stack alignItems="center" textAlign="center" spacing={1.25} sx={{ py: { xs: 6, sm: 9 }, px: 2 }}>
      <Box sx={{ width: 52, height: 52, display: "grid", placeItems: "center", borderRadius: "50%", bgcolor: "#eef2ff", color: "primary.main" }}>
        <InboxOutlined />
      </Box>
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={360}>{description}</Typography>
      {action}
    </Stack>
  );
}
