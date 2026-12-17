import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { theme } from "./app/theme";

const api = vi.hoisted(() => ({
  auth: {
    getCurrentUser: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
  tasks: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    remove: vi.fn(),
  },
  dashboard: { getStats: vi.fn() },
}));

vi.mock("./api/authApi", () => ({ authApi: api.auth }));
vi.mock("./api/tasksApi", () => ({ tasksApi: api.tasks }));
vi.mock("./api/dashboardApi", () => ({ dashboardApi: api.dashboard }));
vi.mock("./api/http", () => ({
  setUnauthorizedHandler: vi.fn(),
  getApiErrorMessage: (error, fallback) => error?.message || fallback,
}));

const currentUser = { _id: "user-1", name: "Alex Morgan", email: "alex@example.com" };
let records;

function stats() {
  const total = records.length;
  const completed = records.filter((task) => task.status === "Completed").length;
  return {
    total,
    pending: records.filter((task) => task.status === "Pending").length,
    inProgress: records.filter((task) => task.status === "In Progress").length,
    completed,
    overdue: 0,
    completionPercentage: total ? Math.round((completed / total) * 100) : 0,
  };
}

function renderApp() {
  return render(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={["/dashboard"]}>
        <App />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe("TaskFlow API-backed user journey", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    records = [];
    api.auth.getCurrentUser.mockRejectedValue({
      response: { status: 401, data: { error: { message: "Please sign in." } } },
    });
    api.auth.register.mockImplementation(async (details) => ({ ...currentUser, name: details.name, email: details.email }));
    api.auth.login.mockResolvedValue(currentUser);
    api.auth.logout.mockResolvedValue({});
    api.tasks.list.mockImplementation(async (params = {}) => {
      let found = [...records];
      if (params.search) found = found.filter((task) => task.title.toLowerCase().includes(params.search.toLowerCase()));
      if (params.status) found = found.filter((task) => task.status === params.status);
      if (params.priority) found = found.filter((task) => task.priority === params.priority);
      return { tasks: found, total: found.length };
    });
    api.tasks.create.mockImplementation(async (payload) => {
      const task = { ...payload, _id: "task-1", status: payload.status || "Pending", createdAt: new Date().toISOString() };
      records.push(task);
      return task;
    });
    api.tasks.update.mockImplementation(async (id, payload) => {
      records = records.map((task) => (task._id === id ? { ...task, ...payload } : task));
      return records.find((task) => task._id === id);
    });
    api.tasks.updateStatus.mockImplementation(async (id, status) => {
      records = records.map((task) => (task._id === id ? { ...task, status } : task));
      return records.find((task) => task._id === id);
    });
    api.tasks.remove.mockImplementation(async (id) => {
      records = records.filter((task) => task._id !== id);
    });
    api.dashboard.getStats.mockImplementation(async () => stats());
  });

  it("registers, creates, edits, filters, and deletes API-backed tasks", async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole("heading", { name: "Welcome back" });
    await user.click(screen.getByRole("link", { name: "Create an account" }));
    await user.type(screen.getByLabelText("Full name"), "Alex Morgan");
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await screen.findByRole("heading", { name: "Your overview" });
    expect(api.auth.register).toHaveBeenCalledWith({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "password123",
    });
    expect(api.dashboard.getStats).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Create a task" }));
    await user.type(screen.getByLabelText("Task title"), "Prepare release notes");
    await user.type(screen.getByLabelText("Description"), "Summarize this release");
    fireEvent.change(screen.getByLabelText("Due date"), { target: { value: "2030-07-12" } });
    await user.click(screen.getByRole("button", { name: "Add task" }));

    await screen.findByText("Prepare release notes");
    expect(api.tasks.create).toHaveBeenCalledWith(expect.objectContaining({
      title: "Prepare release notes",
      description: "Summarize this release",
    }));

    await user.click(screen.getByRole("link", { name: "My tasks" }));
    await screen.findByText("Prepare release notes");
    const search = screen.getByRole("textbox", { name: "Search tasks by title" });
    await user.type(search, "release");
    await waitFor(() => expect(api.tasks.list).toHaveBeenLastCalledWith(expect.objectContaining({ search: "release" })));
    expect(screen.getByText("Prepare release notes")).toBeInTheDocument();

    await user.clear(search);
    await user.click(screen.getByRole("button", { name: "Edit Prepare release notes" }));
    const titleInput = screen.getByLabelText("Task title");
    await user.clear(titleInput);
    await user.type(titleInput, "Updated release notes");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Updated release notes");
    expect(api.tasks.update).toHaveBeenCalledWith("task-1", expect.objectContaining({ title: "Updated release notes" }));

    await user.click(screen.getByRole("button", { name: "Delete Updated release notes" }));
    const confirmation = screen.getByRole("dialog", { name: "Delete this task?" });
    await user.click(within(confirmation).getByRole("button", { name: "Delete task" }));
    await waitFor(() => expect(api.tasks.remove).toHaveBeenCalledWith("task-1"));
    await screen.findByText("No tasks match these filters");
    expect(records).toHaveLength(0);
  });

  it("shows login API errors and redirects after a successful login", async () => {
    const user = userEvent.setup();
    api.auth.login
      .mockRejectedValueOnce(new Error("Email or password is incorrect."))
      .mockResolvedValueOnce(currentUser);
    renderApp();

    await screen.findByRole("heading", { name: "Welcome back" });
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "incorrect");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email or password is incorrect.",
    );

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("heading", { name: "Your overview" });
    expect(api.auth.login).toHaveBeenLastCalledWith({
      email: "alex@example.com",
      password: "correct-password",
    });
  });

  it("shows empty and API error states on the task list", async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole("heading", { name: "Welcome back" });
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("heading", { name: "Your overview" });
    await user.click(screen.getByRole("link", { name: "My tasks" }));

    expect(await screen.findByText("No tasks match these filters")).toBeInTheDocument();

    api.tasks.list.mockRejectedValueOnce(new Error("Task service is unavailable."));
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Task service is unavailable.",
    );
  });

  it("sends selected status, priority, and sort filters to the task API", async () => {
    const user = userEvent.setup();
    records = [{
      _id: "task-1",
      title: "Filtered task",
      description: "",
      priority: "High",
      status: "Pending",
      dueDate: "2030-07-12T00:00:00.000Z",
    }];
    renderApp();

    await screen.findByRole("heading", { name: "Welcome back" });
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("heading", { name: "Your overview" });
    await user.click(screen.getByRole("link", { name: "My tasks" }));
    await screen.findByText("Filtered task");

    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "Pending" }));
    await waitFor(() => {
      expect(api.tasks.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "Pending" }),
      );
    });

    await user.click(screen.getByRole("combobox", { name: "Priority" }));
    await user.click(await screen.findByRole("option", { name: "High" }));
    await waitFor(() => {
      expect(api.tasks.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "Pending", priority: "High" }),
      );
    });

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(await screen.findByRole("option", { name: "Recently created" }));
    await waitFor(() => {
      expect(api.tasks.list).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status: "Pending",
          priority: "High",
          sort: "recentlyCreated",
        }),
      );
    });
  });
});
