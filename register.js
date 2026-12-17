document.getElementById("register-form").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    const result = await api("/auth/register", { method:"POST", body:JSON.stringify({
      name:document.getElementById("name").value, email:document.getElementById("email").value,
      password:document.getElementById("password").value
    })});
    saveSession(result); location.href = "dashboard.html";
  } catch (err) { showMessage("message", err.message, true); }
});
