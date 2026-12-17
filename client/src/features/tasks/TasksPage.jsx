import { AddRounded, DeleteOutlineRounded } from "@mui/icons-material";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { tasksApi } from "../../api/tasksApi";
import { getApiErrorMessage } from "../../api/http";
import { EmptyState, ErrorState, LoadingState } from "../../components/feedback/PageState";
import { TaskFormDialog } from "../../components/tasks/TaskFormDialog";
import { TaskList } from "../../components/tasks/TaskList";
import { TaskFilters } from "./TaskFilters";

const initialFilters = {
  search: "",
  status: "all",
  priority: "all",
  sort: "dueDate",
};

function toQuery(filters) {
  const params = { sort: filters.sort };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.status !== "all") params.status = filters.status;
  if (filters.priority !== "all") params.priority = filters.priority;
  return params;
}

export function TasksPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await tasksApi.list(toQuery(filters));
      setTasks(result.tasks);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Could not load your tasks."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks, refreshKey]);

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
    setMutationError("");
    try {
      await tasksApi.updateStatus(task._id, status);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setMutationError(getApiErrorMessage(requestError, "Could not update task status."));
    }
  }

  async function deleteTask() {
    if (!taskToDelete) return;
    setDeleting(true);
    setMutationError("");
    try {
      await tasksApi.remove(taskToDelete._id);
      setTaskToDelete(null);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setMutationError(getApiErrorMessage(requestError, "Could not delete this task."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2}>
        <Stack spacing={0.5}>
          <Typography variant="h4">My tasks</Typography>
          <Typography color="text.secondary">Organize your work and make steady progress.</Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => {
            setEditingTask(null);
            setMutationError("");
            setFormOpen(true);
          }}
        >
          Add task
        </Button>
      </Stack>

      {mutationError && <Alert severity="error" onClose={() => setMutationError("")}>{mutationError}</Alert>}
      {error && <ErrorState message={error} onRetry={() => setRefreshKey((key) => key + 1)} />}

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <TaskFilters {...filters} onChange={setFilters} />
            {loading ? (
              <LoadingState label="Loading your tasks..." />
            ) : error ? null : tasks.length ? (
              <TaskList
                tasks={tasks}
                onEdit={(task) => {
                  setEditingTask(task);
                  setMutationError("");
                  setFormOpen(true);
                }}
                onDelete={(task) => setTaskToDelete(task)}
                onStatusChange={updateStatus}
              />
            ) : (
              <EmptyState
                title="No tasks match these filters"
                description="Try adjusting your search or filters, or add a new task."
                action={<Button variant="outlined" onClick={() => setFilters(initialFilters)}>Clear filters</Button>}
              />
            )}
          </Stack>
        </CardContent>
      </Card>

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
      <Dialog open={Boolean(taskToDelete)} onClose={() => !deleting && setTaskToDelete(null)}>
        <DialogTitle>Delete this task?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            “{taskToDelete?.title}” will be permanently removed from your tasks.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setTaskToDelete(null)} color="inherit" disabled={deleting}>Cancel</Button>
          <Button onClick={deleteTask} color="error" variant="contained" startIcon={<DeleteOutlineRounded />} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete task"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
