import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, Card, CardContent, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { getApiErrorMessage } from "../../api/http";

export function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated, isLoading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to authenticate. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", gridTemplateColumns: { md: "1fr 1fr" }, bgcolor: "white" }}>
      <Box sx={{ display: { xs: "none", md: "flex" }, p: 7, bgcolor: "#172554", color: "white", flexDirection: "column", justifyContent: "space-between", backgroundImage: "radial-gradient(circle at 20% 20%, rgba(99,102,241,.55), transparent 38%), linear-gradient(145deg,#172554,#111827)" }}>
        <Typography variant="h5" fontWeight={800}>TaskFlow</Typography>
        <Box maxWidth={520}>
          <Typography variant="h3" fontWeight={750} lineHeight={1.1}>Make space for your best work.</Typography>
          <Typography sx={{ mt: 2, color: "rgba(255,255,255,.72)", fontSize: 18 }}>Bring priorities, deadlines, and daily progress into one calm workspace.</Typography>
        </Box>
        <Typography variant="body2" sx={{ color: "rgba(255,255,255,.55)" }}>A little progress each day adds up.</Typography>
      </Box>
      <Stack alignItems="center" justifyContent="center" sx={{ p: { xs: 2.5, sm: 5 } }}>
        <Card sx={{ width: "100%", maxWidth: 440, boxShadow: "none", border: { xs: "none", sm: "1px solid #e8ecf3" } }}>
          <CardContent sx={{ p: { xs: 1, sm: 4 } }}>
            <Typography variant="h5">{isRegister ? "Create your account" : "Welcome back"}</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>{isRegister ? "Start organizing your work today." : "Sign in to continue to your workspace."}</Typography>
            {error && <Alert severity="error" role="alert" sx={{ mb: 2 }}>{error}</Alert>}
            <Stack component="form" onSubmit={handleSubmit} spacing={2}>
              {isRegister && <TextField name="name" label="Full name" autoComplete="name" required inputProps={{ minLength: 2, maxLength: 60 }} value={form.name} onChange={updateField} />}
              <TextField name="email" label="Email address" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
              <TextField
                name="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                inputProps={{ minLength: 8 }}
                value={form.password}
                onChange={updateField}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button type="submit" variant="contained" size="large" sx={{ mt: 1 }} disabled={submitting || isLoading}>
                {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
              </Button>
            </Stack>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 3 }}>
              {isRegister ? "Already have an account? " : "New to TaskFlow? "}
              <Link to={isRegister ? "/login" : "/register"} style={{ color: "#4f46e5", fontWeight: 700, textDecoration: "none" }}>
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
