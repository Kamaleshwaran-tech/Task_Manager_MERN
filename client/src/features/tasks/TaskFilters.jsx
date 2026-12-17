import { SearchRounded } from "@mui/icons-material";
import { InputAdornment, MenuItem, Stack, TextField } from "@mui/material";

export function TaskFilters({ search = "", status = "all", priority = "all", sort = "dueDate", onChange }) {
  function update(name, value) {
    onChange?.({ search, status, priority, sort, [name]: value });
  }

  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={1.25}>
      <TextField
        size="small"
        placeholder="Search tasks"
        value={search}
        onChange={(event) => update("search", event.target.value)}
        sx={{ flex: 1, minWidth: 180 }}
        inputProps={{ "aria-label": "Search tasks by title" }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }}
      />
      <TextField select size="small" label="Status" value={status} onChange={(event) => update("status", event.target.value)} sx={{ minWidth: 150 }}>
        <MenuItem value="all">All statuses</MenuItem>
        <MenuItem value="Pending">Pending</MenuItem>
        <MenuItem value="In Progress">In progress</MenuItem>
        <MenuItem value="Completed">Completed</MenuItem>
      </TextField>
      <TextField select size="small" label="Priority" value={priority} onChange={(event) => update("priority", event.target.value)} sx={{ minWidth: 145 }}>
        <MenuItem value="all">All priorities</MenuItem>
        <MenuItem value="Low">Low</MenuItem>
        <MenuItem value="Medium">Medium</MenuItem>
        <MenuItem value="High">High</MenuItem>
      </TextField>
      <TextField select size="small" label="Sort by" value={sort} onChange={(event) => update("sort", event.target.value)} sx={{ minWidth: 160 }}>
        <MenuItem value="dueDate">Due date</MenuItem>
        <MenuItem value="recentlyCreated">Recently created</MenuItem>
      </TextField>
    </Stack>
  );
}
