function showAuthMessage(message, type = "error") {
  const box = document.querySelector("[data-auth-message]");
  if (!box) return alert(message);
  box.textContent = message;
  box.className = `form-message ${type}`;
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      await loginUser(email, password);
      window.location.href = "index.html";
    } catch (error) {
      showAuthMessage(error.message);
    }
  });

  registerForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fullName = document.getElementById("fullName").value.trim();
    const username = document.getElementById("username").value.trim().replace(/\s+/g, "").toLowerCase();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
      showAuthMessage("Passwords do not match.");
      return;
    }

    try {
      await registerUser(fullName, username, email, password);
      window.location.href = "index.html";
    } catch (error) {
      showAuthMessage(error.message);
    }
  });
});
