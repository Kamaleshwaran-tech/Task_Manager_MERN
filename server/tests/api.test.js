import mongoose from "mongoose";
import { jest } from "@jest/globals";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import Task from "../src/models/Task.js";
import User from "../src/models/User.js";

let mongoServer;

jest.setTimeout(180000);

const password = "correct-horse-battery";

function registerUser(overrides = {}) {
  return request(app).post("/api/auth/register").send({
    name: "Alex Morgan",
    email: "alex@example.com",
    password,
    ...overrides,
  });
}

function createTask(cookie, overrides = {}) {
  return request(app)
    .post("/api/tasks")
    .set("Cookie", cookie)
    .send({
      title: "Prepare project report",
      description: "Summarize progress",
      priority: "High",
      status: "Pending",
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      ...overrides,
    });
}

function authCookie(response) {
  return response.headers["set-cookie"][0].split(";")[0];
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Promise.all([User.init(), Task.init()]);
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("authentication API", () => {
  test("registers users, hashes passwords, sets an HTTP-only cookie and rejects duplicate email", async () => {
    const response = await registerUser();

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      data: { user: { name: "Alex Morgan", email: "alex@example.com" } },
    });
    expect(response.body.data.user.password).toBeUndefined();
    expect(response.headers["set-cookie"][0]).toMatch(/HttpOnly/i);

    const savedUser = await User.findOne({ email: "alex@example.com" }).select(
      "+password",
    );
    expect(savedUser.password).not.toBe(password);

    const duplicate = await registerUser();
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("CONFLICT");
  });

  test("validates registration and rejects invalid login credentials", async () => {
    const invalidRegistration = await registerUser({ password: "short" });
    expect(invalidRegistration.status).toBe(400);

    await registerUser();
    const invalidLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "alex@example.com", password: "incorrect-password" });

    expect(invalidLogin.status).toBe(401);
    expect(invalidLogin.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  test("logs in, returns the current user, rejects unauthenticated access and logs out", async () => {
    await registerUser();
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "alex@example.com", password });

    expect(login.status).toBe(200);
    const cookie = authCookie(login);

    const currentUser = await request(app)
      .get("/api/auth/me")
      .set("Cookie", cookie);
    expect(currentUser.status).toBe(200);
    expect(currentUser.body.data.user.email).toBe("alex@example.com");

    const unauthorized = await request(app).get("/api/auth/me");
    expect(unauthorized.status).toBe(401);

    const logout = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(200);
    expect(logout.headers["set-cookie"][0]).toMatch(/taskflow_token=;/);
  });
});

describe("task API", () => {
  test("creates, reads, edits, changes status, lists and deletes a task", async () => {
    const user = await registerUser();
    const cookie = authCookie(user);
    const created = await createTask(cookie);

    expect(created.status).toBe(201);
    expect(created.body.data.task.title).toBe("Prepare project report");
    const taskId = created.body.data.task._id;

    const detail = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Cookie", cookie);
    expect(detail.status).toBe(200);

    const updated = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set("Cookie", cookie)
      .send({ title: "Updated project report" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.task.title).toBe("Updated project report");

    const status = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set("Cookie", cookie)
      .send({ status: "Completed" });
    expect(status.status).toBe(200);
    expect(status.body.data.task.status).toBe("Completed");

    const list = await request(app).get("/api/tasks").set("Cookie", cookie);
    expect(list.status).toBe(200);
    expect(list.body.data).toMatchObject({ total: 1 });
    expect(list.body.data.tasks[0]._id).toBe(taskId);

    const deleted = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Cookie", cookie);
    expect(deleted.status).toBe(200);

    const missing = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Cookie", cookie);
    expect(missing.status).toBe(404);
  });

  test("filters by title/status/priority and sorts by due date", async () => {
    const user = await registerUser();
    const cookie = authCookie(user);
    await createTask(cookie, {
      title: "Report renewal",
      priority: "High",
      status: "Pending",
      dueDate: "2030-05-01T00:00:00.000Z",
    });
    await createTask(cookie, {
      title: "Review prototype",
      priority: "Low",
      status: "In Progress",
      dueDate: "2030-04-01T00:00:00.000Z",
    });

    const filtered = await request(app)
      .get("/api/tasks?search=REPORT&status=Pending&priority=High&sort=dueDate")
      .set("Cookie", cookie);

    expect(filtered.status).toBe(200);
    expect(filtered.body.data.total).toBe(1);
    expect(filtered.body.data.tasks[0].title).toBe("Report renewal");

    const sorted = await request(app)
      .get("/api/tasks?sort=dueDate")
      .set("Cookie", cookie);
    expect(sorted.body.data.tasks[0].title).toBe("Review prototype");
  });

  test("rejects malformed IDs and invalid task input", async () => {
    const user = await registerUser();
    const cookie = authCookie(user);

    const invalidId = await request(app)
      .get("/api/tasks/not-an-id")
      .set("Cookie", cookie);
    expect(invalidId.status).toBe(400);

    const invalidTask = await createTask(cookie, {
      title: "",
      priority: "Urgent",
      userId: new mongoose.Types.ObjectId().toString(),
    });
    expect(invalidTask.status).toBe(400);
    expect(invalidTask.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("requires authentication for every task operation", async () => {
    const taskId = new mongoose.Types.ObjectId().toString();
    const responses = await Promise.all([
      request(app).get("/api/tasks"),
      request(app).post("/api/tasks").send({}),
      request(app).get(`/api/tasks/${taskId}`),
      request(app).put(`/api/tasks/${taskId}`).send({ title: "No access" }),
      request(app).patch(`/api/tasks/${taskId}/status`).send({ status: "Completed" }),
      request(app).delete(`/api/tasks/${taskId}`),
    ]);

    expect(responses.map(({ status }) => status)).toEqual([
      401, 401, 401, 401, 401, 401,
    ]);
    expect(responses.every(({ body }) => body.error.code === "UNAUTHENTICATED")).toBe(
      true,
    );
  });

  test("prevents another user from accessing, editing, changing or deleting a task", async () => {
    const firstUser = await registerUser();
    const firstCookie = authCookie(firstUser);
    const created = await createTask(firstCookie);
    const taskId = created.body.data.task._id;

    const secondUser = await registerUser({ email: "sam@example.com" });
    const secondCookie = authCookie(secondUser);

    const detail = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Cookie", secondCookie);
    const update = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set("Cookie", secondCookie)
      .send({ title: "Take over task" });
    const status = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set("Cookie", secondCookie)
      .send({ status: "Completed" });
    const deletion = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Cookie", secondCookie);
    const list = await request(app).get("/api/tasks").set("Cookie", secondCookie);

    expect([detail.status, update.status, status.status, deletion.status]).toEqual([
      404, 404, 404, 404,
    ]);
    expect(list.body.data.total).toBe(0);
    expect(
      await Task.countDocuments({ _id: taskId, userId: firstUser.body.data.user._id }),
    ).toBe(1);
  });

  test("hides database failure details behind a consistent internal error response", async () => {
    const user = await registerUser();
    const cookie = authCookie(user);
    const databaseError = new Error("atlas-private-host.mongodb.net unavailable");
    databaseError.name = "MongoNetworkError";
    const findSpy = jest.spyOn(Task, "find").mockImplementation(() => ({
      sort: () => Promise.reject(databaseError),
    }));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
      const response = await request(app).get("/api/tasks").set("Cookie", cookie);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred.",
        },
      });
      expect(JSON.stringify(response.body)).not.toContain("atlas-private-host");
    } finally {
      findSpy.mockRestore();
      consoleSpy.mockRestore();
    }
  });
});

describe("dashboard API", () => {
  test("returns only the current user's task statistics and requires authentication", async () => {
    const firstUser = await registerUser();
    const firstCookie = authCookie(firstUser);
    await createTask(firstCookie, {
      title: "Overdue pending",
      dueDate: "2020-01-01T00:00:00.000Z",
    });
    await createTask(firstCookie, {
      title: "In progress",
      status: "In Progress",
    });
    await createTask(firstCookie, {
      title: "Completed",
      status: "Completed",
    });
    const secondUser = await registerUser({ email: "sam@example.com" });
    await createTask(authCookie(secondUser), { title: "Other user's task" });

    const unauthorized = await request(app).get("/api/dashboard/stats");
    expect(unauthorized.status).toBe(401);

    const response = await request(app)
      .get("/api/dashboard/stats")
      .set("Cookie", firstCookie);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      total: 3,
      pending: 1,
      inProgress: 1,
      completed: 1,
      overdue: 1,
      completionPercentage: 33,
    });
  });
});
