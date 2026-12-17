const API_URL = window.CLIMORA_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("climora_token");
const getUser = () => { try { return JSON.parse(localStorage.getItem("climora_user") || "null"); } catch { return null; } };

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  let response;
  try { response = await fetch(`${API_URL}${path}`, { ...options, headers }); }
  catch { throw new Error("Cannot reach backend. Check that Node server is running."); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function saveSession(data) {
  localStorage.setItem("climora_token", data.token);
  localStorage.setItem("climora_user", JSON.stringify(data.user));
}
function logout() {
  localStorage.removeItem("climora_token");
  localStorage.removeItem("climora_user");
  location.href = "login.html";
}
function requireLogin() {
  if (!getToken()) location.href = "login.html";
}
function showMessage(id, message, error = false) {
  const el = document.getElementById(id);
  if (el) { el.textContent = message; el.style.color = error ? "#b93b32" : "#176b4a"; }
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]);
}
function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
}
async function loadNavigation() {
  const area = document.getElementById("user-navigation");
  if (!area) return;
  const user = getUser();
  if (!user) area.innerHTML = '<a href="login.html">Login</a><a class="btn light" href="register.html">Join CLIMORA</a>';
  else {
    area.innerHTML = `<a href="dashboard.html">Dashboard</a><span>${escapeHTML(user.name)}</span><button class="btn light" id="logout-button">Logout</button>`;
    document.getElementById("logout-button").addEventListener("click", logout);
  }
}
document.addEventListener("DOMContentLoaded", loadNavigation);
