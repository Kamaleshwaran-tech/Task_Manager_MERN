import { useEffect, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from "@mui/material";

const emptyForm = {
  title: "",
  description: "",
  priority: "Medium",
  dueDate: "",
};

export function TaskFormDialog({ open, task, onClose, onSubmit, submitting = false, error = "" }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setForm(
      task
        ? {
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "Medium",
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
          }
        : emptyForm,
    );
  }, [task, open]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submitForm(event) {
    event.preventDefault();
    onSubmit?.({ ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : "" });
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={submitForm}>
        <DialogTitle>{task ? "Edit task" : "Create a task"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error" role="alert">{error}</Alert>}
            <TextField name="title" label="Task title" value={form.title} onChange={updateField} required inputProps={{ maxLength: 120 }} />
            <TextField name="description" label="Description" value={form.description} onChange={updateField} multiline minRows={3} inputProps={{ maxLength: 2000 }} />
            <TextField name="priority" label="Priority" select value={form.priority} onChange={updateField}>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </TextField>
            <TextField name="dueDate" label="Due date" type="date" value={form.dueDate} onChange={updateField} required InputLabelProps={{ shrink: true }} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Saving..." : task ? "Save changes" : "Add task"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
