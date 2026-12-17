import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Stack } from "@mui/material";
import { LoadingState } from "./feedback/PageState";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Stack minHeight="100vh" alignItems="center" justifyContent="center">
        <LoadingState label="Checking your session..." />
      </Stack>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
