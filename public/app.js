/**
 * ============================================================
 *  DecodeLabs – Project 2: Task Manager API Dashboard
 *  app.js – Frontend API Client
 * ============================================================
 */

const BASE_URL = "";  // Empty = same host (proxy through Express static)

// ── Tab Navigation ───────────────────────────────────────────
function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.add("active");
  document.getElementById(`panel-${tabName}`).classList.add("active");
}

// ── Server Health Check on Page Load ─────────────────────────
async function checkServerStatus() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    const pill = document.getElementById("status-indicator");
    const txt  = document.getElementById("status-text");
    if (res.ok) {
      pill.className = "status-pill online";
      txt.textContent = "API Online";
    } else {
      pill.className = "status-pill offline";
      txt.textContent = "API Error";
    }
  } catch {
    const pill = document.getElementById("status-indicator");
    const txt  = document.getElementById("status-text");
    pill.className = "status-pill offline";
    txt.textContent = "Offline";
  }
}

// ── Core API Request Helper ───────────────────────────────────
async function apiRequest(method, path, body, resultId, buttonId) {
  const btn = document.getElementById(buttonId);
  const box = document.getElementById(resultId);

  // Set loading state
  btn.disabled = true;
  btn.classList.add("loading");
  box.classList.add("hidden");

  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);

  try {
    const res  = await fetch(`${BASE_URL}${path}`, options);
    const data = await res.json();

    box.classList.remove("hidden");
    const isSuccess = data.success || res.ok;
    box.innerHTML = `
      <div class="response-status ${isSuccess ? "success" : "error"}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          ${isSuccess
            ? '<polyline points="20 6 9 17 4 12"/>'
            : '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'}
        </svg>
        HTTP ${res.status} · ${isSuccess ? "Success" : "Error"}
      </div>
      <pre class="response-pre">${syntaxHighlight(JSON.stringify(data, null, 2))}</pre>
    `;
  } catch (err) {
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="response-status error">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
        Network Error
      </div>
      <pre class="response-pre">Could not connect to the server.\n\nMake sure the server is running:\n  node server.js\n\nError: ${err.message}</pre>
    `;
  } finally {
    btn.disabled = false;
    btn.classList.remove("loading");
  }
}

// ── JSON Syntax Highlighter ───────────────────────────────────
function syntaxHighlight(json) {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = "color:#a78bfa"; // number
      if (/^"/.test(match)) {
        if (/:$/.test(match)) cls = "color:#6382ff"; // key
        else cls = "color:#22d3a0"; // string
      } else if (/true|false/.test(match)) cls = "color:#fb923c";
      else if (/null/.test(match)) cls = "color:#f87171";
      return `<span style="${cls}">${match}</span>`;
    }
  );
}

// ═══════════════════════════════════════════════════════════════
//  TASKS
// ═══════════════════════════════════════════════════════════════

function getAllTasks() {
  const status   = document.getElementById("filter-status").value;
  const priority = document.getElementById("filter-priority").value;
  const params   = new URLSearchParams();
  if (status)   params.append("status", status);
  if (priority) params.append("priority", priority);
  const query = params.toString() ? `?${params}` : "";
  apiRequest("GET", `/api/tasks${query}`, null, "res-get-tasks", "btn-get-tasks");
}

function getTaskById() {
  const id = document.getElementById("get-task-id").value.trim();
  if (!id) {
    alert("Please enter a Task ID.");
    return;
  }
  apiRequest("GET", `/api/tasks/${id}`, null, "res-get-task", "btn-get-task");
}

function createTask() {
  const title       = document.getElementById("new-title").value.trim();
  const description = document.getElementById("new-desc").value.trim();
  const priority    = document.getElementById("new-priority").value;
  const status      = document.getElementById("new-status").value;
  const dueDate     = document.getElementById("new-due").value;

  const body = { title, priority, status };
  if (description) body.description = description;
  if (dueDate)     body.dueDate     = dueDate;

  apiRequest("POST", "/api/tasks", body, "res-create-task", "btn-create-task");
}

function updateTask() {
  const id       = document.getElementById("upd-id").value.trim();
  const title    = document.getElementById("upd-title").value.trim();
  const status   = document.getElementById("upd-status").value;
  const priority = document.getElementById("upd-priority").value;

  if (!id) { alert("Please enter a Task ID."); return; }

  const body = {};
  if (title)    body.title    = title;
  if (status)   body.status   = status;
  if (priority) body.priority = priority;

  if (Object.keys(body).length === 0) {
    alert("Please provide at least one field to update.");
    return;
  }

  apiRequest("PUT", `/api/tasks/${id}`, body, "res-update-task", "btn-update-task");
}

function deleteTask() {
  const id = document.getElementById("del-id").value.trim();
  if (!id) { alert("Please enter a Task ID."); return; }
  if (!confirm(`Are you sure you want to delete task "${id}"?`)) return;
  apiRequest("DELETE", `/api/tasks/${id}`, null, "res-delete-task", "btn-delete-task");
}

// ═══════════════════════════════════════════════════════════════
//  USERS
// ═══════════════════════════════════════════════════════════════

function getAllUsers() {
  apiRequest("GET", "/api/users", null, "res-get-users", "btn-get-users");
}

function registerUser() {
  const name     = document.getElementById("reg-name").value.trim();
  const email    = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-pass").value;
  apiRequest("POST", "/api/users/register", { name, email, password }, "res-register", "btn-register");
}

function loginUser() {
  const email    = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-pass").value;
  apiRequest("POST", "/api/users/login", { email, password }, "res-login", "btn-login");
}

// ═══════════════════════════════════════════════════════════════
//  HEALTH
// ═══════════════════════════════════════════════════════════════

function checkHealth() {
  apiRequest("GET", "/api/health", null, "res-health", "btn-health");
}

// ─── Init ─────────────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  checkServerStatus();
  // Re-check health every 30 seconds
  setInterval(checkServerStatus, 30000);
});
