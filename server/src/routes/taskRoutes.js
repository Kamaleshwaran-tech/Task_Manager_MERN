import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
  updateTaskStatus,
} from "../controllers/taskController.js";
import { requireAuthentication } from "../middleware/authMiddleware.js";
import {
  createTaskValidator,
  listTasksValidator,
  taskIdValidator,
  updateTaskStatusValidator,
  updateTaskValidator,
  validateTaskCreateFields,
  validateTaskStatusFields,
  validateTaskUpdateFields,
} from "../validators/taskValidators.js";
import { handleValidation } from "../validators/validationMiddleware.js";

const router = Router();

router.use(requireAuthentication);
router.get("/", listTasksValidator, handleValidation, listTasks);
router.post(
  "/",
  validateTaskCreateFields,
  createTaskValidator,
  handleValidation,
  createTask,
);
router.get("/:id", taskIdValidator, handleValidation, getTask);
router.put(
  "/:id",
  taskIdValidator,
  validateTaskUpdateFields,
  updateTaskValidator,
  handleValidation,
  updateTask,
);
router.patch(
  "/:id/status",
  taskIdValidator,
  validateTaskStatusFields,
  updateTaskStatusValidator,
  handleValidation,
  updateTaskStatus,
);
router.delete("/:id", taskIdValidator, handleValidation, deleteTask);

export default router;
