
// EduManage frontend API integration.
// Existing backend routes are preserved.

const API_BASE = "http://localhost:4001/api";
const $ = (selector) => document.querySelector(selector);

let currentPage = "dashboard";
let currentConfig = null;
let editingId = null;
let activeRows = [];


// ========================================
// MODULE CONFIGURATION
// ========================================

const configs = {

  students: {
    title: "Students",
    endpoint: "/student",
    fields: [
      ["name", "Name", "text", true],
      ["roll", "Roll Number", "text", true],
      ["email", "Email", "email", false],
      ["phone", "Phone", "text", false],
      ["class_name", "Class", "text", true],
      ["gender", "Gender", "select", false, ["Male", "Female", "Other"]],
      ["address", "Address", "textarea", false],
      ["status", "Status", "select", false, ["Active", "Inactive"]]
    ],
    columns: ["id", "name", "roll", "email", "phone", "class_name", "gender", "status"]
  },

  teachers: {
    title: "Teachers",
    endpoint: "/teacher",
    fields: [
      ["name", "Name", "text", true],
      ["email", "Email", "email", false],
      ["phone", "Phone", "text", false],
      ["subject", "Subject", "text", false],
      ["qualification", "Qualification", "text", false]
    ],
    columns: ["id", "name", "email", "phone", "subject", "qualification"]
  },

  classes: {
    title: "Classes",
    endpoint: "/class",
    fields: [
      ["class_name", "Class Name", "text", true],
      ["section", "Section", "text", true],
      ["teacher_id", "Teacher ID", "number", true],
      ["room_no", "Room Number", "text", true]
    ],
    columns: ["id", "class_name", "section", "teacher_name", "room_no"]
  },

  exams: {
    title: "Examinations",
    endpoint: "/exam",
    fields: [
      ["exam_name", "Exam Name", "text", true],
      ["class_name", "Class", "text", true],
      ["subject", "Subject", "text", true],
      ["exam_date", "Exam Date", "date", false],
      ["total_marks", "Total Marks", "number", false]
    ],
    columns: ["id", "exam_name", "class_name", "subject", "exam_date", "total_marks"]
  },

  fees: {
    title: "Fees",
    endpoint: "/fees",
    fields: [
      ["student_id", "Student ID", "number", true],
      ["amount", "Amount", "number", true],
      ["status", "Payment Status", "select", true, ["Paid", "Pending"]],
      ["payment_date", "Payment Date", "date", false]
    ],
    columns: ["id", "student_id", "amount", "status", "payment_date"]
  }

};


// ========================================
// COMMON HELPERS
// ========================================

function escapeHtml(value) {

  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

}


function toast(message) {

  const element = $("#toast");

  if (!element) {
    window.alert(message);
    return;
  }

  element.textContent = message;
  element.classList.add("show");

  window.setTimeout(() => {
    element.classList.remove("show");
  }, 3000);

}


function getHeaders(hasBody = false) {

  const headers = {};

  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  const token = localStorage.getItem("edumanage_token");

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;

}


// ========================================
// API FUNCTION
// ========================================

async function api(path, options = {}) {

  let response;

  try {

    response = await fetch(`${API_BASE}${path}`, {

      ...options,

      headers: {
        ...getHeaders(options.body !== undefined),
        ...(options.headers || {})
      }

    });

  } catch (error) {

    throw new Error(
      "Cannot connect to backend. Check that Node server is running on port 4001."
    );

  }


  const responseText = await response.text();

  let data = {};

  try {

    data = responseText ? JSON.parse(responseText) : {};

  } catch {

    data = { message: responseText };

  }


  if (!response.ok) {

    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;

    throw new Error(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );

  }


  if (
    data &&
    !Array.isArray(data) &&
    data.code &&
    data.sqlMessage
  ) {

    throw new Error(data.sqlMessage);

  }


  if (
    data &&
    !Array.isArray(data) &&
    data.error &&
    !data.message
  ) {

    throw new Error(
      typeof data.error === "string"
        ? data.error
        : JSON.stringify(data.error)
    );

  }


  return data;

}


// ========================================
// API FALLBACK
// ========================================

async function apiWithFallback(paths, options = {}) {

  let lastError;

  for (const path of paths) {

    try {

      return await api(path, options);

    } catch (error) {

      lastError = error;

      if (
        !/404|Cannot (GET|POST|PUT|DELETE)|Not Found/i.test(error.message)
      ) {

        throw error;

      }

    }

  }

  throw lastError || new Error("API route not found");

}


// ========================================
// RESPONSE HANDLING
// ========================================

function getRows(data, key) {

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.data)) return data.data;

  if (Array.isArray(data?.result)) return data.result;

  if (key && Array.isArray(data?.[key])) return data[key];

  return [];

}


// ========================================
// DATE FUNCTIONS
// ========================================

function getLocalDate() {

  const now = new Date();

  const year = now.getFullYear();

  const month = String(now.getMonth() + 1).padStart(2, "0");

  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;

}


function formatDateOnly(value) {

  if (value === null || value === undefined || value === "") {
    return "";
  }

  if (value instanceof Date) {

    if (Number.isNaN(value.getTime())) return "";

    const year = value.getFullYear();

    const month = String(value.getMonth() + 1).padStart(2, "0");

    const day = String(value.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

  }

  const raw = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) return raw;

  const year = parsed.getFullYear();

  const month = String(parsed.getMonth() + 1).padStart(2, "0");

  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;

}


// ========================================
// SHOW APPLICATION
// ========================================

function showApp(admin = {}) {

  $("#loginView").classList.add("hidden");

  $("#appView").classList.remove("hidden");

  $("#adminName").textContent = admin.name || "Admin";

  navigate("dashboard");

}


// ========================================
// LOGIN
// ========================================

$("#loginForm").addEventListener("submit", async (event) => {

  event.preventDefault();

  $("#loginMessage").textContent = "";

  const body = Object.fromEntries(
    new FormData(event.currentTarget).entries()
  );


  try {

    const result = await api("/auth/login", {

      method: "POST",

      body: JSON.stringify(body)

    });


    if (!result?.token) {

      throw new Error(
        result?.message || "Login response did not contain a token."
      );

    }


    localStorage.setItem("edumanage_token", result.token);

    localStorage.setItem(
      "edumanage_admin",
      JSON.stringify(result.admin || {})
    );

    showApp(result.admin || {});


  } catch (error) {

    $("#loginMessage").textContent = error.message;

  }

});


// ========================================
// LOGOUT
// ========================================

$("#logoutBtn").addEventListener("click", () => {

  localStorage.removeItem("edumanage_token");

  localStorage.removeItem("edumanage_admin");

  $("#appView").classList.add("hidden");

  $("#loginView").classList.remove("hidden");

});


// ========================================
// NAVIGATION
// ========================================

$("#navigation").addEventListener("click", (event) => {

  const button = event.target.closest("[data-page]");

  if (button) navigate(button.dataset.page);

});


async function navigate(page) {

  currentPage = page;

  document.querySelectorAll(".nav-link").forEach((button) => {

    button.classList.toggle(
      "active",
      button.dataset.page === page
    );

  });


  const titles = {
    dashboard: "Dashboard",
    attendance: "Attendance",
    settings: "Settings"
  };


  $("#pageTitle").textContent =
    configs[page]?.title || titles[page] || page;


  $("#pageContent").innerHTML =
    '<div class="panel empty">Loading...</div>';


  try {

    if (page === "dashboard") {

      await renderDashboard();

    }

    else if (configs[page]) {

      await renderCrud(page);

    }

    else if (page === "attendance") {

      await renderAttendance();

    }

    else if (page === "settings") {

      await renderSettings();

    }

    else {

      throw new Error("Unknown page");

    }

  } catch (error) {

    $("#pageContent").innerHTML = `
      <div class="panel empty">
        <h3>Could not load ${escapeHtml(titles[page] || configs[page]?.title || page)}</h3>
        <p>${escapeHtml(error.message)}</p>
      </div>`;

  }

}


// ========================================
// DASHBOARD
// ========================================

async function renderDashboard() {

  const data = await apiWithFallback([
    "/deshboard",
    "/dashboard"
  ]);


  const dashboard = Array.isArray(data)
    ? (data[0] || {})
    : data;


  const attendance = dashboard.attendance || {};

  const fees = dashboard.fees || {};


  const cards = [

    ["Students", dashboard.students ?? dashboard.total_students ?? 0],

    ["Teachers", dashboard.teachers ?? dashboard.total_teachers ?? 0],

    ["Classes", dashboard.classes ?? dashboard.total_classes ?? 0],

    ["Present Today", attendance.present ?? dashboard.present ?? 0],

    ["Absent Today", attendance.absent ?? dashboard.absent ?? 0],

    ["Total Fees", fees.total_fees ?? dashboard.total_fees ?? 0],

    ["Collected Fees", fees.collected_fees ?? dashboard.collected_fees ?? 0],

    ["Pending Fees", fees.pending_fees ?? dashboard.pending_fees ?? 0]

  ];


  $("#pageContent").innerHTML = `
    <div class="page-head">
      <div>
        <h2>Overview</h2>
        <p>Live summary from your school database.</p>
      </div>
    </div>

    <div class="stats">
      ${cards.map(([label, value]) => `
        <div class="stat">
          <p>${escapeHtml(label)}</p>
          <strong>${escapeHtml(value)}</strong>
        </div>
      `).join("")}
    </div>

    <div class="panel">
      <h3>Welcome to EduManage</h3>
      <p class="muted">
        Manage students, teachers, classes, attendance,
        examinations, fees and settings.
      </p>
    </div>
  `;

}


// ========================================
// CRUD PAGES
// ========================================

async function renderCrud(page) {

  const config = configs[page];

  currentConfig = config;


  const data = await api(config.endpoint);

  activeRows = getRows(data, page);


  if (page === "classes") {

    try {

      const teacherData = await api(configs.teachers.endpoint);

      const teacherRows = getRows(teacherData, "teachers");

      activeRows = activeRows.map((row) => {

        const matchedTeacher = teacherRows.find(
          (teacher) =>
            String(teacher.name).trim() ===
            String(row.teacher_name).trim()
        );

        return {
          ...row,
          teacher_id: row.teacher_id ?? matchedTeacher?.id ?? ""
        };

      });

    } catch (error) {

      activeRows = activeRows.map((row) => ({
        ...row,
        teacher_id: row.teacher_id ?? ""
      }));

    }

  }


  $("#pageContent").innerHTML = `
    <div class="page-head">
      <div>
        <h2>${escapeHtml(config.title)}</h2>
        <p>Manage ${escapeHtml(config.title.toLowerCase())} records.</p>
      </div>

      <button
        class="btn primary"
        id="addRecord"
        type="button">
        + Add New Record
      </button>
    </div>

    <div class="toolbar">
      <input id="tableSearch" placeholder="Search records...">
      <span class="spacer"></span>
      <span class="muted small-text">
        ${activeRows.length} records
      </span>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            ${config.columns.map((column) => `
              <th>${escapeHtml(column.replaceAll("_", " "))}</th>
            `).join("")}
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          ${activeRows.length ? activeRows.map((row) => `
            <tr>
              ${config.columns.map((column) => {

                const value =
                  column.endsWith("_date") || column === "date"
                    ? formatDateOnly(row[column])
                    : row[column];

                return `<td>${escapeHtml(value)}</td>`;

              }).join("")}

              <td>
                <div class="actions">
                  <button
                    class="mini-btn"
                    data-edit="${escapeHtml(row.id)}"
                    type="button">
                    Edit
                  </button>

                  <button
                    class="mini-btn delete"
                    data-delete="${escapeHtml(row.id)}"
                    type="button">
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          `).join("") : `
            <tr>
              <td colspan="${config.columns.length + 1}" class="empty">
                No records found.
              </td>
            </tr>
          `}
        </tbody>
      </table>
    </div>
  `;


  $("#addRecord").onclick = () => openModal(page);


  $("#tableSearch").oninput = (event) => {

    const query = event.target.value.toLowerCase();

    document.querySelectorAll("#pageContent tbody tr")
      .forEach((row) => {

        row.style.display =
          row.textContent.toLowerCase().includes(query)
            ? ""
            : "none";

      });

  };


  $("#pageContent").onclick = async (event) => {

    const editButton = event.target.closest("[data-edit]");

    const deleteButton = event.target.closest("[data-delete]");


    if (editButton) {

      const row = activeRows.find(
        (item) => String(item.id) === editButton.dataset.edit
      );

      if (row) openModal(page, row);

    }


    if (
      deleteButton &&
      window.confirm("Are you sure you want to delete this record?")
    ) {

      try {

        await api(
          `${config.endpoint}/${encodeURIComponent(deleteButton.dataset.delete)}`,
          { method: "DELETE" }
        );

        toast("Record deleted successfully");

        await renderCrud(page);

      } catch (error) {

        toast(error.message);

      }

    }

  };

}


// ========================================
// ADD / EDIT MODAL
// ========================================

function openModal(page, row = null) {

  const config = configs[page];

  currentConfig = config;

  editingId = row?.id ?? null;

  $("#modalTitle").textContent =
    row ? `Edit ${config.title}` : `Add ${config.title}`;


  $("#formFields").innerHTML = config.fields.map(
    ([name, label, type, required, options]) => {

      let control;

      if (type === "select") {

        control = `
          <select name="${name}" ${required ? "required" : ""}>
            ${(options || []).map((option) => `
              <option value="${escapeHtml(option)}">
                ${escapeHtml(option)}
              </option>
            `).join("")}
          </select>
        `;

      }

      else if (type === "textarea") {

        control = `
          <textarea name="${name}" rows="3">${escapeHtml(row?.[name] ?? "")}</textarea>
        `;

      }

      else {

        const inputValue =
          type === "date"
            ? formatDateOnly(row?.[name])
            : (row?.[name] ?? "");

        control = `
          <input
            name="${name}"
            type="${type}"
            value="${escapeHtml(inputValue)}"
            ${required ? "required" : ""}>
        `;

      }

      return `
        <div class="field ${type === "textarea" ? "full-width" : ""}">
          <label>
            ${escapeHtml(label)}
            ${required ? " *" : ""}
          </label>
          ${control}
        </div>
      `;

    }
  ).join("");


  config.fields.forEach(([name, , type]) => {

    if (type === "select" && row?.[name] != null) {

      $(`#formFields [name="${name}"]`).value = row[name];

    }

  });


  $("#modal").classList.remove("hidden");

}


// ========================================
// CLOSE MODAL
// ========================================

function closeModal() {

  $("#modal").classList.add("hidden");

  $("#recordForm").reset();

  editingId = null;

}


$("#closeModal").onclick = closeModal;

$("#cancelModal").onclick = closeModal;


// ========================================
// SAVE RECORD
// ========================================

$("#recordForm").addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!currentConfig) return;


  const body = Object.fromEntries(
    new FormData(event.currentTarget).entries()
  );


  currentConfig.fields.forEach(([name, , type]) => {

    if (type === "number" && body[name] !== "") {
      body[name] = Number(body[name]);
    }

    if (body[name] === "") {
      delete body[name];
    }

  });


  // Existing Classes Controller uses camelCase fields.

  if (currentPage === "classes") {

    body.className = body.class_name;

    body.teacherId = Number(body.teacher_id);

    body.roomNo = body.room_no;

    delete body.class_name;

    delete body.teacher_id;

    delete body.room_no;

  }


  // Original exam controller expects exams_name.

  if (currentPage === "exams" && body.exam_name) {

    body.exams_name = body.exam_name;

  }


  const isEditing = editingId !== null;


  try {

    await api(

      isEditing
        ? `${currentConfig.endpoint}/${encodeURIComponent(editingId)}`
        : currentConfig.endpoint,

      {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(body)
      }

    );


    closeModal();

    toast(
      isEditing
        ? "Record updated successfully"
        : "Record added successfully"
    );

    await renderCrud(currentPage);


  } catch (error) {

    toast(error.message);

  }

});


// ========================================
// ATTENDANCE
// ========================================

async function renderAttendance() {

  const today = getLocalDate();


  $("#pageContent").innerHTML = `
    <div class="page-head">
      <div>
        <h2>Attendance</h2>
        <p>View attendance for a selected date and class.</p>
      </div>
    </div>

    <div class="panel">
      <div class="toolbar">

        <input
          id="attendanceDate"
          type="date"
          value="${today}">

        <input
          id="attendanceClass"
          placeholder="Class name">

        <button
          id="loadAttendance"
          class="btn primary"
          type="button">
          Load
        </button>

      </div>

      <div id="attendanceResults" class="muted">
        Choose a date and class, then select Load.
      </div>
    </div>

    <div class="panel">
      <h3>Mark Attendance</h3>

      <form id="attendanceForm" class="form-grid">

        <div class="field">
          <label>Date</label>
          <input name="date" type="date" value="${today}" required>
        </div>

        <div class="field">
          <label>Class Name</label>
          <input name="class_name" placeholder="e.g. 8th" required>
        </div>

        <div class="field">
          <label>Student ID</label>
          <input name="student_id" type="number" min="1" required>
        </div>

        <div class="field">
          <label>Status</label>
          <select name="status">
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
          </select>
        </div>

        <div class="field full-width">
          <button class="btn primary" type="submit">
            Save Attendance
          </button>
        </div>

      </form>
    </div>
  `;


  $("#loadAttendance").onclick = loadAttendance;


  $("#attendanceForm").addEventListener("submit", async (event) => {

    event.preventDefault();

    const body = Object.fromEntries(
      new FormData(event.currentTarget).entries()
    );

    body.student_id = Number(body.student_id);


    try {

      await api("/attendance", {
        method: "POST",
        body: JSON.stringify(body)
      });

      $("#attendanceDate").value = body.date;

      $("#attendanceClass").value = body.class_name;

      toast("Attendance saved successfully");

      await loadAttendance();

    } catch (error) {

      toast(error.message);

    }

  });

}


// ========================================
// LOAD ATTENDANCE
// ========================================

async function loadAttendance() {

  const date = $("#attendanceDate").value;

  const className = $("#attendanceClass").value.trim();

  const resultElement = $("#attendanceResults");


  if (!date || !className) {

    resultElement.textContent =
      "Please select a date and class.";

    return;

  }


  resultElement.textContent = "Loading attendance...";


  try {

    const data = await api(
      `/attendance?date=${encodeURIComponent(date)}&class_name=${encodeURIComponent(className)}&class=${encodeURIComponent(className)}`
    );


    const rows = getRows(data);


    if (!rows.length) {

      resultElement.textContent =
        "No attendance records found.";

      return;

    }


    resultElement.innerHTML = `
      <div class="table-wrap">
        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>Class</th>
              <th>Student ID</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            ${rows.map((row) => `
              <tr>
                <td>${escapeHtml(row.id)}</td>
                <td>${escapeHtml(formatDateOnly(row.date))}</td>
                <td>${escapeHtml(row.class_name)}</td>
                <td>${escapeHtml(row.student_id)}</td>
                <td>${escapeHtml(row.status)}</td>
              </tr>
            `).join("")}
          </tbody>

        </table>
      </div>
    `;


  } catch (error) {

    resultElement.textContent =
      `Could not load attendance: ${error.message}`;

  }

}


// ========================================
// SETTINGS
// Only this section has been updated.
// ========================================

async function renderSettings() {

  let row = {};

  let getError = null;


  // Load cached settings first.

  try {

    const cached = JSON.parse(
      localStorage.getItem("edumanage_settings_cache") || "{}"
    );

    row = cached && typeof cached === "object"
      ? cached
      : {};

  } catch {

    row = {};

  }


  // Use login admin information as fallback.

  try {

    const savedAdmin = JSON.parse(
      localStorage.getItem("edumanage_admin") || "{}"
    );

    row = { ...savedAdmin, ...row };

  } catch {

    // Keep cached data.

  }


  // Try original GET endpoint.
  // Timeout prevents endless Loading state.

  try {

    const data = await Promise.race([

      api("/setting"),

      new Promise((_, reject) => {

        window.setTimeout(() => {

          reject(
            new Error("Settings GET did not return a response.")
          );

        }, 5000);

      })

    ]);


    const fetchedRow = Array.isArray(data)
      ? (data[0] || {})
      : (data?.data || data?.admin || data || {});


    if (fetchedRow && typeof fetchedRow === "object") {

      row = { ...row, ...fetchedRow };

      localStorage.setItem(
        "edumanage_settings_cache",
        JSON.stringify(row)
      );

    }


  } catch (error) {

    getError = error;

  }


  const fields = [

    ["name", "Admin Name"],

    ["email", "Admin Email"],

    ["school_name", "School Name"],

    ["school_email", "School Email"],

    ["phone", "Phone"],

    ["academic_year", "Academic Year"],

    ["address", "Address"]

  ];


  // Always display the form.

  $("#pageContent").innerHTML = `

    <div class="page-head">

      <div>

        <h2>School Settings</h2>

        <p>Manage school and administrator information.</p>

      </div>

    </div>


    ${getError ? `

      <div class="panel">

        <p class="muted">

          Live settings could not be loaded.
          Showing saved browser values where available.
          The backend GET endpoint must return a response
          to load fresh database values.

        </p>

      </div>

    ` : ""}


    <div class="panel">

      <form id="settingsForm" class="settings-grid">


        ${fields.map(([key, label]) => `

          <div class="field">

            <label>${escapeHtml(label)}</label>

            <input
              name="${key}"
              value="${escapeHtml(row[key] ?? "")}">

          </div>

        `).join("")}


        <div class="field" style="grid-column:1/-1">

          <button
            class="btn primary"
            type="submit">

            Save Settings

          </button>

        </div>


      </form>

    </div>

  `;


  // ========================================
  // UPDATE SETTINGS
  // ========================================

  $("#settingsForm").addEventListener("submit", async (event) => {

    event.preventDefault();


    const body = Object.fromEntries(
      new FormData(event.currentTarget).entries()
    );


    try {

      const result = await api("/setting", {

        method: "PUT",

        body: JSON.stringify(body)

      });


      // Save browser cache after successful backend update.

      localStorage.setItem(
        "edumanage_settings_cache",
        JSON.stringify({ ...row, ...body })
      );


      // Update admin name in header.

      try {

        const savedAdmin = JSON.parse(
          localStorage.getItem("edumanage_admin") || "{}"
        );

        localStorage.setItem(
          "edumanage_admin",

          JSON.stringify({
            ...savedAdmin,
            name: body.name,
            email: body.email
          })
        );

        $("#adminName").textContent = body.name || "Admin";

      } catch {

        // Backend update has already succeeded.

      }


      row = { ...row, ...body };


      toast(
        result?.message || "Settings Updated Successfully"
      );


    } catch (error) {

      toast(error.message);

    }

  });

}


// ========================================
// RESTORE LOGIN SESSION
// ========================================

try {

  const savedAdmin = JSON.parse(
    localStorage.getItem("edumanage_admin") || "{}"
  );

  if (localStorage.getItem("edumanage_token")) {

    showApp(savedAdmin);

  }

} catch (error) {

  localStorage.removeItem("edumanage_token");

  localStorage.removeItem("edumanage_admin");

}
