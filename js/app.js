function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => toast.remove(), 2600);
}

function setActiveNav() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.getAttribute("href") === current) link.classList.add("active");
  });
}

function setupSearch() {
  const searchInput = document.getElementById("searchInput");
  searchInput?.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    document.querySelectorAll("[data-post-card], [data-explore-card]").forEach((card) => {
      card.hidden = !card.textContent.toLowerCase().includes(query);
    });
  });
}

function setupTheme() {
  const button = document.getElementById("themeToggle");
  const saved = localStorage.getItem("socialconnect:theme");
  if (saved === "dark") document.body.classList.add("dark-theme");

  button?.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    localStorage.setItem(
      "socialconnect:theme",
      document.body.classList.contains("dark-theme") ? "dark" : "light"
    );
  });
}

async function hydrateUserUI() {
  const user = await getCurrentUser();
  if (!user) return;

  document.querySelectorAll("[data-user-name]").forEach((item) => {
    item.textContent = user.full_name;
  });
  document.querySelectorAll("[data-user-username]").forEach((item) => {
    item.textContent = `@${user.username}`;
  });
  document.querySelectorAll("[data-user-avatar]").forEach((item) => {
    item.src = user.avatar_url || "assets/avatars/user.svg";
  });
  document.querySelectorAll("[data-user-bio]").forEach((item) => {
    item.textContent = user.bio || "No bio yet.";
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  setActiveNav();
  setupSearch();
  setupTheme();
  await hydrateUserUI();

  document.getElementById("logoutBtn")?.addEventListener("click", logoutUser);
});

window.showToast = showToast;
window.hydrateUserUI = hydrateUserUI;
