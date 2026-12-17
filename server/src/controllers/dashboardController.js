import Task from "../models/Task.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getDashboardStats(request, response) {
  const [stats] = await Task.aggregate([
    { $match: { userId: request.user._id } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $lt: ["$dueDate", new Date()] },
                  { $ne: ["$status", "Completed"] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const counts = stats || {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  };

  return sendSuccess(response, 200, {
    ...counts,
    completionPercentage: counts.total
      ? Math.round((counts.completed / counts.total) * 100)
      : 0,
  });
}
