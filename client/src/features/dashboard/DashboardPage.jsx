import {
  AssignmentOutlined,
  CheckCircleOutline,
  HourglassEmpty,
  TrendingUp,
  WarningAmber,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardApi } from "../../api/dashboardApi";
import { getApiErrorMessage } from "../../api/http";
import { tasksApi } from "../../api/tasksApi";
import { ErrorState, LoadingState } from "../../components/feedback/PageState";
import { TaskFormDialog } from "../../components/tasks/TaskFormDialog";
import { TaskList } from "../../components/tasks/TaskList";
import { StatCard } from "./StatCard";

const cards = [
  { key: "total", label: "Total tasks", detail: "In your workspace", icon: <AssignmentOutlined />, tone: "indigo" },
  { key: "pending", label: "Pending", detail: "Ready when you are", icon: <HourglassEmpty />, tone: "amber" },
  { key: "inProgress", label: "In progress", detail: "Moving forward", icon: <TrendingUp />, tone: "teal" },
  { key: "completed", label: "Completed", detail: "Nice progress", icon: <CheckCircleOutline />, tone: "green" },
  { key: "overdue", label: "Overdue", detail: "Needs attention", icon: <WarningAmber />, tone: "rose" },
];

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextStats, taskData] = await Promise.all([
        dashboardApi.getStats(),
        tasksApi.list({ sort: "recentlyCreated" }),
      ]);
      setStats(nextStats);
      setRecentTasks(taskData.tasks.slice(0, 5));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Could not load your dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshKey]);

  async function saveTask(payload) {
    setSubmitting(true);
    setMutationError("");
    try {
      if (editingTask) {
        await tasksApi.update(editingTask._id, payload);
      } else {
        await tasksApi.create(payload);
      }
      setFormOpen(false);
      setEditingTask(null);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setMutationError(getApiErrorMessage(requestError, "Could not save this task."));
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(task, status) {
    try {
      await tasksApi.updateStatus(task._id, status);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setMutationError(getApiErrorMessage(requestError, "Could not update task status."));
    }
  }

  const statValues = stats
    ? {
        total: stats.total,
        pending: stats.pending,
        inProgress: stats.inProgress,
        completed: stats.completed,
        overdue: stats.overdue,
      }
    : {};

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2}>
        <Box>
          <Typography variant="h4">Your overview</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>A clear view of what matters today.</Typography>
        </Box>
        <Button
          variant="contained"
          onClick={() => {
            setEditingTask(null);
            setMutationError("");
            setFormOpen(true);
          }}
        >
          Create a task
        </Button>
      </Stack>

      {mutationError && <Alert severity="error" onClose={() => setMutationError("")}>{mutationError}</Alert>}
      {error && <ErrorState message={error} onRetry={() => setRefreshKey((key) => key + 1)} />}

      <Grid container spacing={2}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.key}>
            <StatCard {...card} value={loading ? "…" : statValues[card.key] ?? 0} detail={card.detail} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Box>
                  <Typography variant="h6">Recent tasks</Typography>
                  <Typography variant="body2" color="text.secondary">Your latest work, from the task list.</Typography>
                </Box>
                <Button component={Link} to="/tasks" size="small">View all</Button>
              </Stack>
              {loading ? (
                <LoadingState label="Loading recent tasks..." />
              ) : (
                <TaskList
                  tasks={recentTasks}
                  onEdit={(task) => {
                    setEditingTask(task);
                    setMutationError("");
                    setFormOpen(true);
                  }}
                  onStatusChange={updateStatus}
                />
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6">Completion rate</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Completed tasks across your workspace</Typography>
              <Box sx={{ display: "grid", placeItems: "center", minHeight: 190 }}>
                {loading ? (
                  <LoadingState label="Loading progress..." />
                ) : (
                  <Stack width="100%" alignItems="center" spacing={1.5}>
                    <Typography variant="h3" color="primary.main">{stats?.completionPercentage ?? 0}%</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={stats?.completionPercentage ?? 0}
                      sx={{ height: 8, borderRadius: 99, width: "100%", bgcolor: "#e8eaff" }}
                    />
                    <Typography variant="body2" color="text.secondary">{stats?.completed ?? 0} of {stats?.total ?? 0} tasks complete</Typography>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TaskFormDialog
        open={formOpen}
        task={editingTask}
        submitting={submitting}
        error={mutationError}
        onClose={() => {
          if (!submitting) {
            setFormOpen(false);
            setEditingTask(null);
            setMutationError("");
          }
        }}
        onSubmit={saveTask}
      />
    </Stack>
  );
}
