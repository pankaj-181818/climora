async function loadCampaigns() {
  const list = document.getElementById("campaign-list");
  const search = document.getElementById("search").value.trim();
  const category = document.getElementById("category").value;
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  try {
    const data = await api(`/campaigns?${params}`);
    list.innerHTML = data.campaigns.map(c => `
      <article class="card">
        <span class="tag">${escapeHTML(c.category)}</span>
        <h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.description)}</p>
        <p class="small">📍 ${escapeHTML(c.location)} · ${formatDate(c.eventDate)}</p>
        <p class="small">Organized by ${escapeHTML(c.organizer?.name || "Community")} · ${c.volunteerCount} volunteers</p>
        <button class="btn join-button" data-id="${escapeHTML(c._id)}">Join campaign</button>
      </article>`).join("") || '<p class="muted">No campaigns found. Try another search.</p>';
    list.querySelectorAll(".join-button").forEach(button => button.addEventListener("click", async () => {
      if (!getToken()) return location.href = "login.html";
      button.disabled = true;
      try { const result = await api(`/volunteers/${button.dataset.id}/join`, { method:"POST", body:"{}" }); alert(result.message); await loadCampaigns(); await loadStats(); }
      catch (e) { alert(e.message); button.disabled = false; }
    }));
    showMessage("home-message", "");
  } catch (e) { list.innerHTML = ""; showMessage("home-message", e.message, true); }
}
async function loadStats() {
  try {
    const [campaignData, impactData] = await Promise.all([api("/campaigns"), api("/impact/summary")]);
    document.getElementById("total-campaigns").textContent = campaignData.campaigns.length;
    document.getElementById("total-volunteers").textContent = campaignData.campaigns.reduce((n,c) => n + c.volunteerCount, 0);
    const trees = impactData.summary.find(x => x._id === "trees_planted");
    document.getElementById("trees-planted").textContent = trees ? trees.total : 0;
  } catch { /* Homepage remains usable when stats cannot load. */ }
}
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("search").addEventListener("input", loadCampaigns);
  document.getElementById("category").addEventListener("change", loadCampaigns);
  loadCampaigns(); loadStats();
});
