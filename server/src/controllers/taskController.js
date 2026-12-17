import Task from "../models/Task.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function listTasks(request, response) {
  const filter = { userId: request.user._id };
  const { search, status, priority, sort } = request.query;

  if (search) filter.title = { $regex: escapeRegExp(search), $options: "i" };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const sortBy =
    sort === "recentlyCreated" ? { createdAt: -1 } : { dueDate: 1, createdAt: -1 };
  const tasks = await Task.find(filter).sort(sortBy);

  return sendSuccess(response, 200, { tasks, total: tasks.length });
}

export async function createTask(request, response) {
  const task = await Task.create({
    ...request.body,
    userId: request.user._id,
  });

  return sendSuccess(response, 201, { task });
}

export async function getTask(request, response, next) {
  const task = await Task.findOne({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!task) {
    return next(new AppError(404, "TASK_NOT_FOUND", "Task was not found."));
  }

  return sendSuccess(response, 200, { task });
}

export async function updateTask(request, response, next) {
  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, userId: request.user._id },
    { $set: request.body },
    { new: true, runValidators: true },
  );

  if (!task) {
    return next(new AppError(404, "TASK_NOT_FOUND", "Task was not found."));
  }

  return sendSuccess(response, 200, { task });
}

export async function updateTaskStatus(request, response, next) {
  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, userId: request.user._id },
    { $set: { status: request.body.status } },
    { new: true, runValidators: true },
  );

  if (!task) {
    return next(new AppError(404, "TASK_NOT_FOUND", "Task was not found."));
  }

  return sendSuccess(response, 200, { task });
}

export async function deleteTask(request, response, next) {
  const task = await Task.findOneAndDelete({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!task) {
    return next(new AppError(404, "TASK_NOT_FOUND", "Task was not found."));
  }

  return sendSuccess(response, 200, { message: "Task deleted successfully." });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
