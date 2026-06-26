# 🚀 DecodeLabs – Project 2: Backend API Development

> **Industrial Training Kit | Batch 2026**  
> Full Stack Development Track — Task Manager REST API

---

## 📋 Overview

A fully-functional REST API built with **Node.js + Express**, demonstrating core backend development concepts including endpoint creation, request/response handling, input validation, and structured error management.

This project meets all requirements for the DecodeLabs Project 2 milestone:
- ✅ GET & POST endpoints
- ✅ User input handling & validation
- ✅ Structured JSON responses
- ✅ Proper HTTP status codes
- ✅ Interactive test dashboard

---

## 🔧 Tech Stack

| Layer       | Technology               |
|-------------|--------------------------|
| Runtime     | Node.js                  |
| Framework   | Express.js v4            |
| ID Gen      | UUID v9                  |
| CORS        | cors middleware          |
| Data Store  | In-Memory (Array)        |
| Frontend    | Vanilla HTML/CSS/JS      |

---

## 📂 Project Structure

```
Project02/
├── server.js           ← Main Express application (API logic)
├── package.json        ← Project metadata and dependencies
├── .gitignore
└── public/
    ├── index.html      ← Interactive API Test Dashboard
    ├── style.css       ← Dashboard styles
    └── app.js          ← Dashboard API client
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
node server.js
```

Or with auto-reload (requires nodemon, already in devDependencies):

```bash
npm run dev
```

### 3. Open the Dashboard

Visit **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 📡 API Endpoints

### 🏥 Health

| Method | Endpoint     | Description        |
|--------|--------------|--------------------|
| GET    | `/api/health` | Server health check |

### 📋 Tasks

| Method | Endpoint           | Description           |
|--------|--------------------|-----------------------|
| GET    | `/api/tasks`       | Get all tasks         |
| GET    | `/api/tasks/:id`   | Get task by ID        |
| POST   | `/api/tasks`       | Create a new task     |
| PUT    | `/api/tasks/:id`   | Update a task         |
| DELETE | `/api/tasks/:id`   | Delete a task         |

**Query Parameters for GET /api/tasks:**
- `?status=pending|in-progress|completed`
- `?priority=low|medium|high`

**POST /api/tasks – Request Body:**
```json
{
  "title":       "string (required, 3–100 chars)",
  "description": "string (optional)",
  "priority":    "low | medium | high (default: medium)",
  "status":      "pending | in-progress | completed (default: pending)",
  "dueDate":     "YYYY-MM-DD (optional)"
}
```

### 👤 Users

| Method | Endpoint                | Description       |
|--------|-------------------------|-------------------|
| GET    | `/api/users`            | Get all users     |
| POST   | `/api/users/register`   | Register new user |
| POST   | `/api/users/login`      | Login user        |

**Demo Credentials:**
- Email: `demo@decodelabs.tech`
- Password: `demo123`

---

## 📦 Response Format

All endpoints return a consistent JSON structure:

**Success:**
```json
{
  "success": true,
  "message": "Human-readable success message",
  "data": { ... },
  "meta": { "total": 4 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": ["Specific error 1", "Specific error 2"]
}
```

---

## 🔴 HTTP Status Codes Used

| Code | Meaning                     | When Used                         |
|------|-----------------------------|-----------------------------------|
| 200  | OK                          | Successful GET / PUT / DELETE     |
| 201  | Created                     | Successful POST                   |
| 400  | Bad Request                 | Missing required fields           |
| 401  | Unauthorized                | Invalid credentials               |
| 404  | Not Found                   | Resource ID doesn't exist         |
| 409  | Conflict                    | Duplicate email registration      |
| 422  | Unprocessable Entity        | Validation errors                 |
| 500  | Internal Server Error       | Unexpected server crash           |

---

## ✅ Validation Rules

### Tasks
- `title`: Required, 3–100 characters
- `priority`: Must be `low`, `medium`, or `high`
- `status`: Must be `pending`, `in-progress`, or `completed`
- `dueDate`: Must be valid `YYYY-MM-DD` format

### Users
- `name`: Required, minimum 2 characters
- `email`: Required, must be valid email format
- `password`: Required, minimum 6 characters

---

## 🎓 Key Concepts Demonstrated

1. **REST API Design** – Resource-based URL structure
2. **HTTP Methods** – GET, POST, PUT, DELETE semantics
3. **Middleware** – CORS, JSON parser, request logger
4. **Input Validation** – Server-side field validation with error messages
5. **Error Handling** – Global error handler, 404 fallback
6. **Consistent Responses** – Standardized success/error response format
7. **HTTP Status Codes** – Correct codes for each scenario
8. **In-Memory Data Store** – Simulating a database with arrays

---

## 🚀 Production Considerations

> These are NOT implemented here (kept simple for the internship project), but worth knowing:

- 🔐 **Authentication**: Use JWT (`jsonwebtoken` package) instead of demo tokens
- 🔒 **Password Hashing**: Use `bcrypt` to hash passwords before storing
- 🗄️ **Database**: Replace in-memory arrays with MongoDB or PostgreSQL
- 🌍 **Environment Variables**: Use `.env` file with `dotenv` for secrets
- 📊 **Rate Limiting**: Add `express-rate-limit` to prevent abuse
- 📝 **Logging**: Use `morgan` or `winston` for production logging

---

## 👩‍💻 Author

**DecodeLabs Intern – Batch 2026**  
📧 decodelabs.tech@gmail.com  
🌐 www.decodelabs.tech
