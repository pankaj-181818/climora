document.getElementById("login-form").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    const result = await api("/auth/login", { method:"POST", body:JSON.stringify({
      email:document.getElementById("email").value, password:document.getElementById("password").value
    })});
    saveSession(result); location.href = "dashboard.html";
  } catch (err) { showMessage("message", err.message, true); }
});
