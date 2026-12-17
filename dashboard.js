requireLogin();
let editingId = null;
let ownCampaigns = [];

function campaignCard(c) {
  return `<article class="card"><span class="tag">${escapeHTML(c.category)}</span><h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.description)}</p><p class="small">📍 ${escapeHTML(c.location)} · ${formatDate(c.eventDate)}</p><div class="actions"><button class="btn edit-button" data-id="${c._id}">Edit</button><button class="btn danger delete-button" data-id="${c._id}">Delete</button><button class="btn outline volunteers-button" data-id="${c._id}">View volunteers</button></div></article>`;
}
async function loadDashboard() {
  try {
    const [stats, mine, joined] = await Promise.all([api("/users/dashboard"), api("/campaigns/mine"), api("/volunteers/mine")]);
    ownCampaigns = mine.campaigns;
    document.getElementById("welcome").textContent = `Welcome, ${getUser()?.name || "User"} · Role: ${getUser()?.role || "user"}`;
    document.getElementById("my-campaigns").textContent = stats.statistics.myCampaigns;
    document.getElementById("joined-campaigns").textContent = stats.statistics.joinedCampaigns;
    document.getElementById("all-campaigns").textContent = stats.statistics.totalCampaigns;
    document.getElementById("all-volunteers").textContent = stats.statistics.totalVolunteers;
    document.getElementById("my-campaign-list").innerHTML = ownCampaigns.map(campaignCard).join("") || '<p class="muted">No campaigns created yet. Organizer access is required to create one.</p>';
    document.getElementById("joined-list").innerHTML = joined.registrations.filter(x => x.campaign).map(x => `<article class="card"><h3>${escapeHTML(x.campaign.title)}</h3><p>${escapeHTML(x.campaign.location)}</p><button class="btn danger leave-button" data-id="${x.campaign._id}">Leave campaign</button></article>`).join("") || '<p class="muted">You have not joined any campaigns.</p>';
    document.getElementById("impact-campaign").innerHTML = ownCampaigns.map(c => `<option value="${c._id}">${escapeHTML(c.title)}</option>`).join("");
    document.querySelectorAll(".edit-button").forEach(b => b.addEventListener("click", () => startEdit(b.dataset.id)));
    document.querySelectorAll(".delete-button").forEach(b => b.addEventListener("click", () => deleteCampaign(b.dataset.id)));
    document.querySelectorAll(".leave-button").forEach(b => b.addEventListener("click", () => leaveCampaign(b.dataset.id)));
    document.querySelectorAll(".volunteers-button").forEach(b => b.addEventListener("click", () => viewVolunteers(b.dataset.id)));
  } catch (e) { showMessage("form-message", e.message, true); }
}
function startEdit(id) {
  const c = ownCampaigns.find(x => x._id === id); if (!c) return;
  editingId = id;
  for (const key of ["title","description","category","location"]) document.getElementById(key).value = c[key];
  document.getElementById("eventDate").value = new Date(c.eventDate).toISOString().slice(0,10);
  document.getElementById("form-title").textContent = "Edit campaign";
  document.getElementById("cancel-edit").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function deleteCampaign(id) {
  if (!confirm("Delete this campaign and its volunteer registrations?")) return;
  try { await api(`/campaigns/${id}`, { method:"DELETE" }); await loadDashboard(); }
  catch(e) { alert(e.message); }
}
async function leaveCampaign(id) {
  try { await api(`/volunteers/${id}/leave`, { method:"DELETE" }); await loadDashboard(); }
  catch(e) { alert(e.message); }
}
async function viewVolunteers(id) {
  try {
    const data = await api(`/volunteers/campaign/${id}`);
    const names = data.volunteers.map(v => `${v.user?.name || "User"} (${v.user?.email || ""})`).join("\n");
    alert(names || "No volunteers have joined yet.");
  } catch(e) { alert(e.message); }
}
document.getElementById("campaign-form").addEventListener("submit", async e => {
  e.preventDefault();
  const body = Object.fromEntries(["title","description","category","location","eventDate"].map(k => [k, document.getElementById(k).value]));
  try {
    await api(editingId ? `/campaigns/${editingId}` : "/campaigns", { method:editingId ? "PATCH" : "POST", body:JSON.stringify(body) });
    e.target.reset(); editingId = null; document.getElementById("form-title").textContent = "Create a campaign";
    document.getElementById("cancel-edit").classList.add("hidden");
    showMessage("form-message", "Campaign saved successfully."); await loadDashboard();
  } catch(err) { showMessage("form-message", err.message, true); }
});
document.getElementById("cancel-edit").addEventListener("click", () => {
  editingId = null; document.getElementById("campaign-form").reset();
  document.getElementById("form-title").textContent = "Create a campaign";
  document.getElementById("cancel-edit").classList.add("hidden");
});
document.getElementById("impact-form").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    await api("/impact", { method:"POST", body:JSON.stringify({
      campaignId:document.getElementById("impact-campaign").value,
      metric:document.getElementById("metric").value,
      value:Number(document.getElementById("value").value),
      evidence:document.getElementById("evidence").value
    })});
    e.target.reset(); showMessage("impact-message", "Impact report submitted.");
  } catch(err) { showMessage("impact-message", err.message, true); }
});
loadDashboard();
