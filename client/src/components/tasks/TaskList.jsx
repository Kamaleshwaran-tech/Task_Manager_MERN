import {
  AccessTimeRounded,
  CheckCircleOutlineRounded,
  DeleteOutlineRounded,
  MoreHorizRounded,
} from "@mui/icons-material";
import {
  Avatar,
  Card,
  CardContent,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { EmptyState } from "../feedback/PageState";

const statusColor = {
  Pending: "default",
  "In Progress": "warning",
  Completed: "success",
};

function TaskRow({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <Card variant="outlined" sx={{ mb: 1.25, boxShadow: "none" }}>
      <CardContent sx={{ "&:last-child": { pb: 2 }, display: "flex", alignItems: { sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
        <Avatar sx={{ width: 40, height: 40, bgcolor: task.status === "Completed" ? "#dcfce7" : "#eef2ff", color: task.status === "Completed" ? "#15803d" : "#4f46e5" }}>
          {task.status === "Completed" ? <CheckCircleOutlineRounded fontSize="small" /> : <AccessTimeRounded fontSize="small" />}
        </Avatar>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight={700} noWrap>{task.title}</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>{task.description || "No description"}</Typography>
          <Typography variant="caption" color="text.secondary">
            Due {new Date(task.dueDate).toLocaleDateString()}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Chip label={task.priority} size="small" variant="outlined" />
          <Select
            size="small"
            value={task.status}
            onChange={(event) => onStatusChange?.(task, event.target.value)}
            aria-label={`Status for ${task.title}`}
            sx={{ minWidth: 138, fontSize: 13 }}
          >
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
          </Select>
          <IconButton size="small" aria-label={`Edit ${task.title}`} onClick={() => onEdit?.(task)}><MoreHorizRounded /></IconButton>
          {onDelete && <IconButton size="small" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)} color="error"><DeleteOutlineRounded fontSize="small" /></IconButton>}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function TaskList({ tasks = [], onEdit, onDelete, onStatusChange }) {
  if (!tasks.length) {
    return (
      <EmptyState
        title="Your task list is clear"
        description="Tasks from your workspace will appear here when available."
      />
    );
  }

  return (
    <Stack aria-label="Tasks">
      {tasks.map((task) => (
        <TaskRow
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </Stack>
  );
}
