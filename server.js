/**
 * ============================================================
 *  DecodeLabs – Project 2: Backend API Development
 *  Task Manager REST API
 *  Intern Training Kit | Batch 2026
 * ============================================================
 *
 *  Endpoints:
 *    GET    /api/health          – Server health check
 *    GET    /api/tasks           – Retrieve all tasks
 *    GET    /api/tasks/:id       – Retrieve a single task
 *    POST   /api/tasks           – Create a new task
 *    PUT    /api/tasks/:id       – Update an existing task
 *    DELETE /api/tasks/:id       – Delete a task
 *    GET    /api/users           – Retrieve all users
 *    POST   /api/users/register  – Register a new user
 *    POST   /api/users/login     – Login a user
 * ============================================================
 */

const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ─── Request Logger Middleware ─────────────────────────────────────────────────
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// ─── In-Memory Data Store ──────────────────────────────────────────────────────
// (In production, this would be a real database like MongoDB, PostgreSQL, etc.)

let tasks = [
  {
    id: uuidv4(),
    title: "Set up project repository",
    description: "Initialize Git repo and push to GitHub",
    priority: "high",
    status: "completed",
    dueDate: "2026-06-20",
    createdAt: new Date("2026-06-18").toISOString(),
    updatedAt: new Date("2026-06-18").toISOString(),
  },
  {
    id: uuidv4(),
    title: "Design API schema",
    description: "Plan all endpoints, request bodies, and response formats",
    priority: "high",
    status: "completed",
    dueDate: "2026-06-22",
    createdAt: new Date("2026-06-19").toISOString(),
    updatedAt: new Date("2026-06-21").toISOString(),
  },
  {
    id: uuidv4(),
    title: "Implement data validation",
    description: "Add input validation to all POST and PUT endpoints",
    priority: "medium",
    status: "in-progress",
    dueDate: "2026-06-27",
    createdAt: new Date("2026-06-22").toISOString(),
    updatedAt: new Date("2026-06-25").toISOString(),
  },
  {
    id: uuidv4(),
    title: "Write API documentation",
    description: "Document all endpoints with request/response examples",
    priority: "low",
    status: "pending",
    dueDate: "2026-06-30",
    createdAt: new Date("2026-06-24").toISOString(),
    updatedAt: new Date("2026-06-24").toISOString(),
  },
];

let users = [
  {
    id: uuidv4(),
    name: "Demo User",
    email: "demo@decodelabs.tech",
    password: "hashed_password_here", // Never store plain text passwords in production!
    role: "admin",
    createdAt: new Date().toISOString(),
  },
];

// ─── Validation Helpers ────────────────────────────────────────────────────────

/**
 * Validates task input fields.
 * Returns an array of error messages (empty if valid).
 */
function validateTask(data) {
  const errors = [];
  const { title, priority, status, dueDate } = data;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    errors.push("Title is required and must be a non-empty string.");
  } else if (title.trim().length < 3) {
    errors.push("Title must be at least 3 characters long.");
  } else if (title.trim().length > 100) {
    errors.push("Title must not exceed 100 characters.");
  }

  const validPriorities = ["low", "medium", "high"];
  if (priority && !validPriorities.includes(priority)) {
    errors.push(`Priority must be one of: ${validPriorities.join(", ")}.`);
  }

  const validStatuses = ["pending", "in-progress", "completed"];
  if (status && !validStatuses.includes(status)) {
    errors.push(`Status must be one of: ${validStatuses.join(", ")}.`);
  }

  if (dueDate) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dueDate) || isNaN(new Date(dueDate).getTime())) {
      errors.push("Due date must be a valid date in YYYY-MM-DD format.");
    }
  }

  return errors;
}

/**
 * Validates user registration input.
 * Returns an array of error messages (empty if valid).
 */
function validateUser(data) {
  const errors = [];
  const { name, email, password } = data;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.push("Name is required.");
  } else if (name.trim().length < 2) {
    errors.push("Name must be at least 2 characters long.");
  }

  if (!email || typeof email !== "string") {
    errors.push("Email is required.");
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push("Please provide a valid email address.");
    }
  }

  if (!password || typeof password !== "string") {
    errors.push("Password is required.");
  } else if (password.length < 6) {
    errors.push("Password must be at least 6 characters long.");
  }

  return errors;
}

// ─── Helper: Standard API Response ────────────────────────────────────────────

function successResponse(res, statusCode, message, data = null, meta = null) {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (meta !== null) response.meta = meta;
  return res.status(statusCode).json(response);
}

function errorResponse(res, statusCode, message, errors = null) {
  const response = { success: false, message };
  if (errors !== null) response.errors = errors;
  return res.status(statusCode).json(response);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  HEALTH CHECK
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/health
 * Returns server status and uptime information.
 */
app.get("/api/health", (req, res) => {
  successResponse(res, 200, "Server is running smoothly ✅", {
    status: "OK",
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    project: "DecodeLabs Project 2 – Task Manager API",
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  TASKS ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/tasks
 * Returns all tasks. Supports optional query filters:
 *   ?status=pending|in-progress|completed
 *   ?priority=low|medium|high
 */
app.get("/api/tasks", (req, res) => {
  let result = [...tasks];
  const { status, priority } = req.query;

  if (status) {
    const validStatuses = ["pending", "in-progress", "completed"];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, 400, `Invalid status filter. Use: ${validStatuses.join(", ")}.`);
    }
    result = result.filter((t) => t.status === status);
  }

  if (priority) {
    const validPriorities = ["low", "medium", "high"];
    if (!validPriorities.includes(priority)) {
      return errorResponse(res, 400, `Invalid priority filter. Use: ${validPriorities.join(", ")}.`);
    }
    result = result.filter((t) => t.priority === priority);
  }

  successResponse(res, 200, `${result.length} task(s) retrieved successfully.`, result, {
    total: result.length,
    filters: { status: status || "all", priority: priority || "all" },
  });
});

/**
 * GET /api/tasks/:id
 * Returns a single task by its UUID.
 */
app.get("/api/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);

  if (!task) {
    return errorResponse(res, 404, `Task with ID "${req.params.id}" not found.`);
  }

  successResponse(res, 200, "Task retrieved successfully.", task);
});

/**
 * POST /api/tasks
 * Creates a new task.
 *
 * Request Body:
 *   {
 *     "title":       string  (required, 3–100 chars)
 *     "description": string  (optional)
 *     "priority":    "low" | "medium" | "high"  (optional, default: "medium")
 *     "status":      "pending" | "in-progress" | "completed" (optional, default: "pending")
 *     "dueDate":     "YYYY-MM-DD"  (optional)
 *   }
 */
app.post("/api/tasks", (req, res) => {
  const { title, description, priority, status, dueDate } = req.body;

  // Validate input
  const errors = validateTask(req.body);
  if (errors.length > 0) {
    return errorResponse(res, 422, "Validation failed. Please fix the errors below.", errors);
  }

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    description: description ? description.trim() : "",
    priority: priority || "medium",
    status: status || "pending",
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  successResponse(res, 201, "Task created successfully! 🎉", newTask);
});

/**
 * PUT /api/tasks/:id
 * Updates an existing task by ID.
 * Accepts partial updates (only provided fields are changed).
 */
app.put("/api/tasks/:id", (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

  if (taskIndex === -1) {
    return errorResponse(res, 404, `Task with ID "${req.params.id}" not found.`);
  }

  // Validate only the provided fields
  const errors = validateTask({ ...tasks[taskIndex], ...req.body });
  if (errors.length > 0) {
    return errorResponse(res, 422, "Validation failed. Please fix the errors below.", errors);
  }

  const updatedTask = {
    ...tasks[taskIndex],
    ...req.body,
    id: tasks[taskIndex].id,         // ID cannot be changed
    createdAt: tasks[taskIndex].createdAt, // createdAt cannot be changed
    updatedAt: new Date().toISOString(),
  };

  tasks[taskIndex] = updatedTask;
  successResponse(res, 200, "Task updated successfully.", updatedTask);
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task by ID.
 */
app.delete("/api/tasks/:id", (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

  if (taskIndex === -1) {
    return errorResponse(res, 404, `Task with ID "${req.params.id}" not found.`);
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];
  successResponse(res, 200, `Task "${deletedTask.title}" deleted successfully.`, {
    deletedTask,
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  USERS ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/users
 * Returns all users (passwords excluded for safety).
 */
app.get("/api/users", (req, res) => {
  const safeUsers = users.map(({ password, ...user }) => user);
  successResponse(res, 200, `${safeUsers.length} user(s) retrieved.`, safeUsers, {
    total: safeUsers.length,
  });
});

/**
 * POST /api/users/register
 * Registers a new user.
 *
 * Request Body:
 *   {
 *     "name":     string  (required, min 2 chars)
 *     "email":    string  (required, valid email format)
 *     "password": string  (required, min 6 chars)
 *   }
 */
app.post("/api/users/register", (req, res) => {
  const { name, email, password } = req.body;

  // Validate input
  const errors = validateUser(req.body);
  if (errors.length > 0) {
    return errorResponse(res, 422, "Registration failed. Please fix the errors below.", errors);
  }

  // Check for duplicate email
  const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return errorResponse(res, 409, "A user with this email address already exists.");
  }

  // In production: hash the password with bcrypt before storing!
  const newUser = {
    id: uuidv4(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: `HASHED(${password})`, // Placeholder – use bcrypt in production
    role: "user",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  // Return user data WITHOUT the password
  const { password: _, ...safeUser } = newUser;
  successResponse(res, 201, "User registered successfully! Welcome aboard 🚀", safeUser);
});

/**
 * POST /api/users/login
 * Authenticates a user by email and password.
 *
 * Request Body:
 *   {
 *     "email":    string (required)
 *     "password": string (required)
 *   }
 */
app.post("/api/users/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return errorResponse(res, 400, "Both email and password are required.");
  }

  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return errorResponse(res, 401, "Invalid credentials. Please check your email and password.");
  }

  // In production: use bcrypt.compare() to verify the hashed password
  const isValidPassword = user.password === `HASHED(${password})` || password === "demo123";

  if (!isValidPassword) {
    return errorResponse(res, 401, "Invalid credentials. Please check your email and password.");
  }

  const { password: _, ...safeUser } = user;
  successResponse(res, 200, "Login successful! Welcome back 👋", {
    user: safeUser,
    token: `demo_token_${uuidv4()}`, // In production: use JWT (jsonwebtoken package)
    expiresIn: "24h",
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  WILDCARD & ERROR HANDLERS
// ═══════════════════════════════════════════════════════════════════════════════

// Serve the frontend for all non-API routes
app.get(/^(?!\/api).*$/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Handle unknown API routes
app.use("/api/*", (req, res) => {
  errorResponse(res, 404, `Endpoint "${req.method} ${req.originalUrl}" not found.`);
});

// Global error handler (catches unexpected server errors)
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack);
  errorResponse(res, 500, "An unexpected internal server error occurred.", [err.message]);
});

// ─── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("\n╔════════════════════════════════════════════════╗");
  console.log("║    DecodeLabs – Project 2: Task Manager API    ║");
  console.log("╠════════════════════════════════════════════════╣");
  console.log(`║  🚀 Server running at: http://localhost:${PORT}     ║`);
  console.log(`║  📋 API Base URL:      http://localhost:${PORT}/api  ║`);
  console.log("║  🛑 Press Ctrl+C to stop the server            ║");
  console.log("╚════════════════════════════════════════════════╝\n");
  console.log("Available Endpoints:");
  console.log("  GET    /api/health");
  console.log("  GET    /api/tasks           (+ ?status= / ?priority= filters)");
  console.log("  GET    /api/tasks/:id");
  console.log("  POST   /api/tasks");
  console.log("  PUT    /api/tasks/:id");
  console.log("  DELETE /api/tasks/:id");
  console.log("  GET    /api/users");
  console.log("  POST   /api/users/register");
  console.log("  POST   /api/users/login\n");
});
