const API_BASE = "/api";

const state = {
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: localStorage.getItem("token") || null,
  appointments: [],
  currentView: "dashboard",
  calMonth: new Date().getMonth(),
  calYear: new Date().getFullYear(),
  selectedDate: new Date().toISOString().slice(0, 10),
  selectedSlot: null,
  statusFilter: "ALL",
  dateFilter: "",
  searchQuery: ""
};

const VIEW_TITLES = {
  dashboard: "Dashboard",
  book: "Book Appointment",
  slots: "Available Slots",
  appointments: "My Appointments",
  history: "Appointment History",
  profile: "Profile & Settings"
};

// DOM Refs
const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");
const toastContainer = document.getElementById("toast-container");
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const topbarTitle = document.getElementById("topbar-title");
const globalSearch = document.getElementById("global-search");

const profileDropdownBtn = document.getElementById("profile-dropdown-btn");
const profileDropdown = document.getElementById("profile-dropdown");

const rescheduleModal = document.getElementById("reschedule-modal");
const rescheduleForm = document.getElementById("reschedule-form");
const rescheduleDate = document.getElementById("reschedule-date");
const rescheduleSlot = document.getElementById("reschedule-slot");

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3800);
}

function setSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  state.token = null;
  state.user = null;
  state.appointments = [];
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    clearSession();
    renderApp();
    throw new Error(data.message || "Session expired. Please sign in again.");
  }
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

// Auth Tabs & Forms
document.getElementById("tab-login").addEventListener("click", () => {
  document.getElementById("tab-login").classList.add("active");
  document.getElementById("tab-signup").classList.remove("active");
  document.getElementById("login-form").classList.remove("hidden");
  document.getElementById("signup-form").classList.add("hidden");
});

document.getElementById("tab-signup").addEventListener("click", () => {
  document.getElementById("tab-signup").classList.add("active");
  document.getElementById("tab-login").classList.remove("active");
  document.getElementById("signup-form").classList.remove("hidden");
  document.getElementById("login-form").classList.add("hidden");
});

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("login-submit-btn");
  btn.disabled = true;
  try {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setSession(data.token, data.user);
    showToast("Welcome back!");
    renderApp();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    btn.disabled = false;
  }
});

document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("signup-submit-btn");
  btn.disabled = true;
  try {
    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const phone = document.getElementById("signup-phone").value.trim();
    const password = document.getElementById("signup-password").value;
    await apiFetch("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, phone: Number(phone), password })
    });
    showToast("Account created! Please sign in.");
    document.getElementById("tab-login").click();
    document.getElementById("login-email").value = email;
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    btn.disabled = false;
  }
});

function handleLogout() {
  clearSession();
  renderApp();
  showToast("Signed out.");
}

document.getElementById("logout-btn").addEventListener("click", handleLogout);
document.getElementById("dropdown-logout-btn").addEventListener("click", handleLogout);

// Navigation
function switchView(view) {
  state.currentView = view;
  topbarTitle.textContent = VIEW_TITLES[view] || "Dashboard";

  document.querySelectorAll(".view-section").forEach((el) => el.classList.add("hidden"));
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".sidebar-nav .nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });

  closeMobileSidebar();
  profileDropdown.classList.add("hidden");

  if (view === "book") {
    document.getElementById("booking-workspace").classList.remove("hidden");
    document.getElementById("booking-confirmation").classList.add("hidden");
    renderCalendar();
    loadBookSlots(state.selectedDate);
  } else if (view === "slots") {
    const picker = document.getElementById("slots-date-picker");
    if (!picker.value) picker.value = new Date().toISOString().slice(0, 10);
    loadSlotsPage(picker.value);
  } else if (view === "appointments") {
    renderAppointmentsTable();
  } else if (view === "history") {
    renderHistoryList();
  } else if (view === "profile") {
    loadProfile();
  }
  refreshIcons();
}

document.addEventListener("click", (e) => {
  const viewBtn = e.target.closest("[data-view]");
  if (viewBtn && state.token) {
    switchView(viewBtn.dataset.view);
  }
  if (!e.target.closest(".profile-menu-wrap")) {
    profileDropdown.classList.add("hidden");
  }
});

profileDropdownBtn.addEventListener("click", () => {
  profileDropdown.classList.toggle("hidden");
});

function closeMobileSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.add("hidden");
}

mobileMenuBtn.addEventListener("click", () => {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.remove("hidden");
});

sidebarBackdrop.addEventListener("click", closeMobileSidebar);

// Data Loading
async function loadAppointments() {
  const recentBox = document.getElementById("recent-activity-box");
  if (recentBox) {
    recentBox.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
  }
  try {
    const data = await apiFetch("/appointments");
    state.appointments = data.appointments || [];
    renderDashboard();
    if (state.currentView === "appointments") renderAppointmentsTable();
    if (state.currentView === "history") renderHistoryList();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadProfile() {
  try {
    const data = await apiFetch("/auth/profile");
    if (data.user) {
      state.user = data.user;
      localStorage.setItem("user", JSON.stringify(data.user));
      updateUserUI();
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

function updateUserUI() {
  const u = state.user || {};
  const name = u.name || "User";
  const email = u.email || "";
  const initial = name.charAt(0).toUpperCase();

  document.getElementById("welcome-heading").textContent = `Welcome back, ${name}`;
  document.getElementById("topbar-user-name").textContent = name;
  document.getElementById("topbar-avatar").textContent = initial;
  document.getElementById("dropdown-name").textContent = name;
  document.getElementById("dropdown-email").textContent = email;

  document.getElementById("profile-name").textContent = name;
  document.getElementById("profile-email").textContent = email;
  document.getElementById("profile-avatar").textContent = initial;
  document.getElementById("profile-id").textContent = u.id || u._id || "—";
  document.getElementById("profile-phone").textContent = u.phone || "—";
}

// Dashboard Rendering
function renderDashboard() {
  const appts = state.appointments;
  const total = appts.length;
  const pending = appts.filter((a) => a.status === "Pending").length;
  const confirmed = appts.filter((a) => a.status === "Confirmed").length;
  const completed = appts.filter((a) => a.status === "Completed").length;
  const cancelled = appts.filter((a) => a.status === "Cancelled").length;
  const upcomingCount = pending + confirmed;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-upcoming").textContent = upcomingCount;
  document.getElementById("kpi-completed").textContent = completed;
  document.getElementById("kpi-cancelled").textContent = cancelled;

  const notifDot = document.getElementById("notif-dot");
  notifDot.classList.toggle("hidden", upcomingCount === 0);

  // Next Upcoming Appointment
  const nowStr = new Date().toISOString().slice(0, 10);
  const nextAppt = appts.find(
    (a) => (a.status === "Pending" || a.status === "Confirmed") && a.date >= nowStr
  );
  const nextBox = document.getElementById("next-appointment-box");
  if (nextAppt) {
    nextBox.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Date</span><strong>${nextAppt.date}</strong></div>
        <div class="summary-row"><span>Time Slot</span><strong>${nextAppt.timeSlot}</strong></div>
        <div class="summary-row"><span>Reason</span><strong>${nextAppt.reason || "General"}</strong></div>
        <div class="summary-row"><span>Status</span><span class="badge badge-${nextAppt.status}">${nextAppt.status}</span></div>
      </div>
    `;
  } else {
    nextBox.innerHTML = `<div class="empty-state">No upcoming appointments scheduled.</div>`;
  }

  // Status Overview Bars
  const statusBox = document.getElementById("status-overview-box");
  const statuses = [
    { label: "Pending", count: pending },
    { label: "Confirmed", count: confirmed },
    { label: "Completed", count: completed },
    { label: "Cancelled", count: cancelled }
  ];
  statusBox.innerHTML = statuses
    .map((s) => {
      const pct = total ? Math.round((s.count / total) * 100) : 0;
      return `
        <div class="status-bar-row">
          <div class="status-bar-meta">
            <span>${s.label}</span>
            <span>${s.count} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill fill-${s.label}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join("");

  // Recent Activity
  const recentBox = document.getElementById("recent-activity-box");
  const recent = appts.slice(0, 5);
  if (!recent.length) {
    recentBox.innerHTML = `<div class="empty-state">No booking activity yet. Book your first appointment!</div>`;
  } else {
    recentBox.innerHTML = buildTableHTML(recent, false);
  }
}

// Calendar & Booking
function renderCalendar() {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  document.getElementById("cal-month-label").textContent =
    `${monthNames[state.calMonth]} ${state.calYear}`;

  const firstDay = new Date(state.calYear, state.calMonth, 1).getDay();
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const container = document.getElementById("calendar-days");
  container.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    container.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(state.calMonth + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    const dateStr = `${state.calYear}-${mm}-${dd}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal-day";
    btn.textContent = d;

    if (dateStr < todayStr) {
      btn.disabled = true;
    }
    if (dateStr === todayStr) btn.classList.add("today");
    if (dateStr === state.selectedDate) btn.classList.add("selected");

    btn.addEventListener("click", () => {
      state.selectedDate = dateStr;
      state.selectedSlot = null;
      renderCalendar();
      loadBookSlots(dateStr);
    });

    container.appendChild(btn);
  }
}

document.getElementById("cal-prev").addEventListener("click", () => {
  state.calMonth--;
  if (state.calMonth < 0) {
    state.calMonth = 11;
    state.calYear--;
  }
  renderCalendar();
});

document.getElementById("cal-next").addEventListener("click", () => {
  state.calMonth++;
  if (state.calMonth > 11) {
    state.calMonth = 0;
    state.calYear++;
  }
  renderCalendar();
});

async function loadBookSlots(date) {
  document.getElementById("selected-date-label").textContent = date;
  const container = document.getElementById("book-slots-container");
  const submitBtn = document.getElementById("book-submit-btn");
  const summaryBox = document.getElementById("booking-summary");

  submitBtn.disabled = true;
  summaryBox.classList.add("hidden");
  container.innerHTML = '<div class="skeleton"></div>';

  try {
    const data = await apiFetch(`/appointments/available-slots?date=${date}`);
    container.innerHTML = "";
    if (!data.availableSlots.length) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No slots available for ${date}.</div>`;
      return;
    }
    data.availableSlots.forEach((slot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-btn";
      btn.textContent = slot;
      btn.addEventListener("click", () => {
        container.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.selectedSlot = slot;
        document.getElementById("summary-date").textContent = date;
        document.getElementById("summary-slot").textContent = slot;
        summaryBox.classList.remove("hidden");
        submitBtn.disabled = false;
      });
      container.appendChild(btn);
    });
  } catch (err) {
    container.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

document.getElementById("book-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.selectedDate || !state.selectedSlot) return;

  const btn = document.getElementById("book-submit-btn");
  btn.disabled = true;
  try {
    const reason = document.getElementById("book-reason").value.trim();
    const data = await apiFetch("/appointments", {
      method: "POST",
      body: JSON.stringify({
        date: state.selectedDate,
        timeSlot: state.selectedSlot,
        reason: reason || undefined
      })
    });

    document.getElementById("booking-workspace").classList.add("hidden");
    document.getElementById("booking-confirmation").classList.remove("hidden");
    document.getElementById("confirm-details").innerHTML = `
      <div class="summary-row"><span>Date</span><strong>${data.appointment.date}</strong></div>
      <div class="summary-row"><span>Time</span><strong>${data.appointment.timeSlot}</strong></div>
      <div class="summary-row"><span>Status</span><span class="badge badge-Pending">Pending</span></div>
    `;
    document.getElementById("book-reason").value = "";
    state.selectedSlot = null;
    await loadAppointments();
    refreshIcons();
  } catch (err) {
    showToast(err.message, "error");
    btn.disabled = false;
  }
});

document.getElementById("book-another-btn").addEventListener("click", () => {
  document.getElementById("booking-confirmation").classList.add("hidden");
  document.getElementById("booking-workspace").classList.remove("hidden");
  loadBookSlots(state.selectedDate);
});

// Available Slots Page
async function loadSlotsPage(date) {
  const container = document.getElementById("slots-page-container");
  container.innerHTML = '<div class="skeleton"></div>';
  try {
    const data = await apiFetch(`/appointments/available-slots?date=${date}`);
    container.innerHTML = "";
    if (!data.availableSlots.length) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No open slots for ${date}.</div>`;
      return;
    }
    data.availableSlots.forEach((slot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-btn";
      btn.textContent = slot;
      btn.addEventListener("click", () => {
        state.selectedDate = date;
        switchView("book");
      });
      container.appendChild(btn);
    });
  } catch (err) {
    container.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

document.getElementById("slots-refresh-btn").addEventListener("click", () => {
  const date = document.getElementById("slots-date-picker").value;
  if (date) loadSlotsPage(date);
});

// Appointments Table & Actions
function buildTableHTML(appts, withActions = true) {
  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Time Slot</th>
          <th>Reason</th>
          <th>Status</th>
          ${withActions ? "<th>Actions</th>" : ""}
        </tr>
      </thead>
      <tbody>
        ${appts
          .map((a) => {
            const canModify = a.status === "Pending" || a.status === "Confirmed";
            return `
              <tr>
                <td><strong>${a.date}</strong></td>
                <td>${a.timeSlot}</td>
                <td>${a.reason || "—"}</td>
                <td><span class="badge badge-${a.status}">${a.status}</span></td>
                ${
                  withActions
                    ? `<td>
                        <div class="table-actions">
                          ${
                            canModify
                              ? `<button class="btn btn-secondary btn-sm" data-reschedule="${a._id}">Reschedule</button>
                                 <button class="btn btn-danger-soft btn-sm" data-cancel="${a._id}">Cancel</button>`
                              : `<span style="color:var(--text-muted);font-size:0.8rem;">Locked</span>`
                          }
                        </div>
                      </td>`
                    : ""
                }
              </tr>
            `;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

function renderAppointmentsTable() {
  const wrap = document.getElementById("appointments-table-wrap");
  let filtered = state.appointments;

  if (state.statusFilter !== "ALL") {
    filtered = filtered.filter((a) => a.status === state.statusFilter);
  }
  if (state.dateFilter) {
    filtered = filtered.filter((a) => a.date === state.dateFilter);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.date.includes(q) ||
        a.timeSlot.includes(q) ||
        (a.reason && a.reason.toLowerCase().includes(q)) ||
        a.status.toLowerCase().includes(q)
    );
  }

  if (!filtered.length) {
    wrap.innerHTML = `<div class="empty-state">No appointments match your filters.</div>`;
    return;
  }
  wrap.innerHTML = buildTableHTML(filtered, true);
}

function renderHistoryList() {
  const wrap = document.getElementById("history-list-wrap");
  const history = state.appointments.filter(
    (a) => a.status === "Completed" || a.status === "Cancelled"
  );
  if (!history.length) {
    wrap.innerHTML = `<div class="empty-state">No completed or cancelled appointments yet.</div>`;
    return;
  }
  wrap.innerHTML = buildTableHTML(history, false);
}

// Filters
document.getElementById("status-filter-pills").addEventListener("click", (e) => {
  const pill = e.target.closest(".filter-pill");
  if (!pill) return;
  document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  state.statusFilter = pill.dataset.status;
  renderAppointmentsTable();
});

document.getElementById("filter-date").addEventListener("change", (e) => {
  state.dateFilter = e.target.value;
  renderAppointmentsTable();
});

document.getElementById("clear-filters-btn").addEventListener("click", () => {
  state.statusFilter = "ALL";
  state.dateFilter = "";
  state.searchQuery = "";
  globalSearch.value = "";
  document.getElementById("filter-date").value = "";
  document.querySelectorAll(".filter-pill").forEach((p) =>
    p.classList.toggle("active", p.dataset.status === "ALL")
  );
  renderAppointmentsTable();
});

globalSearch.addEventListener("input", (e) => {
  state.searchQuery = e.target.value.trim();
  if (state.currentView !== "appointments") {
    switchView("appointments");
  } else {
    renderAppointmentsTable();
  }
});

// Cancel & Reschedule Actions
document.addEventListener("click", async (e) => {
  const cancelId = e.target.closest("[data-cancel]")?.dataset.cancel;
  if (cancelId) {
    try {
      await apiFetch(`/appointments/${cancelId}/cancel`, { method: "PATCH" });
      showToast("Appointment cancelled.");
      await loadAppointments();
    } catch (err) {
      showToast(err.message, "error");
    }
    return;
  }

  const reschedId = e.target.closest("[data-reschedule]")?.dataset.reschedule;
  if (reschedId) {
    const appt = state.appointments.find((a) => a._id === reschedId);
    if (!appt) return;
    document.getElementById("reschedule-id").value = appt._id;
    rescheduleDate.value = appt.date;
    rescheduleDate.min = new Date().toISOString().slice(0, 10);
    document.getElementById("reschedule-reason").value = appt.reason || "";
    await populateRescheduleSlots(appt.date, appt.timeSlot);
    rescheduleModal.classList.remove("hidden");
  }
});

async function populateRescheduleSlots(date, currentSlot = "") {
  rescheduleSlot.innerHTML = `<option value="">Loading...</option>`;
  try {
    const data = await apiFetch(`/appointments/available-slots?date=${date}`);
    const slots = [...new Set([currentSlot, ...data.availableSlots].filter(Boolean))];
    rescheduleSlot.innerHTML = slots
      .map((s) => `<option value="${s}" ${s === currentSlot ? "selected" : ""}>${s}</option>`)
      .join("");
  } catch (err) {
    rescheduleSlot.innerHTML = `<option value="">No slots</option>`;
  }
}

rescheduleDate.addEventListener("change", () => {
  if (rescheduleDate.value) populateRescheduleSlots(rescheduleDate.value);
});

function closeRescheduleModal() {
  rescheduleModal.classList.add("hidden");
}

document.getElementById("close-reschedule-btn").addEventListener("click", closeRescheduleModal);
document.getElementById("cancel-reschedule-btn").addEventListener("click", closeRescheduleModal);

rescheduleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("reschedule-id").value;
  try {
    await apiFetch(`/appointments/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        date: rescheduleDate.value,
        timeSlot: rescheduleSlot.value,
        reason: document.getElementById("reschedule-reason").value.trim()
      })
    });
    closeRescheduleModal();
    showToast("Appointment rescheduled!");
    await loadAppointments();
  } catch (err) {
    showToast(err.message, "error");
  }
});

function renderApp() {
  if (state.token && state.user) {
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    updateUserUI();
    switchView(state.currentView || "dashboard");
    loadAppointments();
  } else {
    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
  }
  refreshIcons();
}

renderApp();
