import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const authApiMock = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("../api/authApi", () => ({ authApi: authApiMock }));
vi.mock("../api/http", () => ({ setUnauthorizedHandler: vi.fn() }));

function SessionProbe() {
  const { user, isLoading, login, logout } = useAuth();
  const location = useLocation();

  return (
    <div>
      <span data-testid="route">{location.pathname}</span>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="user">{user?.email || "none"}</span>
      <button onClick={() => login({ email: "person@example.com", password: "password" })}>
        Sign in
      </button>
      <button onClick={() => logout().catch(() => {})}>Sign out</button>
    </div>
  );
}

function renderSession() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <AuthProvider>
        <Routes>
          <Route path="*" element={<SessionProbe />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    authApiMock.getCurrentUser.mockResolvedValue({ email: "person@example.com" });
    authApiMock.login.mockResolvedValue({ email: "person@example.com" });
    authApiMock.logout.mockResolvedValue({});
  });

  it("restores the cookie-backed session on mount", async () => {
    renderSession();

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("person@example.com");
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(authApiMock.getCurrentUser).toHaveBeenCalledOnce();
  });

  it("sets the user after login and clears session on logout", async () => {
    renderSession();

    await screen.findByText("person@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(authApiMock.login).toHaveBeenCalledOnce());

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent("none"));
    expect(authApiMock.logout).toHaveBeenCalledOnce();
    expect(screen.getByTestId("route")).toHaveTextContent("/login");
  });

  it("clears local auth state and redirects if logout request fails", async () => {
    authApiMock.logout.mockRejectedValueOnce(new Error("network error"));
    renderSession();

    await screen.findByText("person@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("none");
      expect(screen.getByTestId("route")).toHaveTextContent("/login");
    });
  });
});
