import { Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <Stack minHeight="100vh" alignItems="center" justifyContent="center" spacing={2} textAlign="center" px={2}>
      <Typography variant="h2" color="primary.main" fontWeight={800}>404</Typography>
      <Typography variant="h5">This page isn’t here</Typography>
      <Typography color="text.secondary">The link may be incorrect or the page may have moved.</Typography>
      <Button component={Link} to="/dashboard" variant="contained">Back to TaskFlow</Button>
    </Stack>
  );
}
