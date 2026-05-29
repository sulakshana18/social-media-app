document.addEventListener("DOMContentLoaded", async () => {
  const user = await checkAuth();
  if (!user) return;

  const nameInput = document.getElementById("profileName");
  const usernameInput = document.getElementById("profileUsername");
  const bioInput = document.getElementById("profileBio");

  if (nameInput) nameInput.value = user.full_name || "";
  if (usernameInput) usernameInput.value = user.username || "";
  if (bioInput) bioInput.value = user.bio || "";

  const posts = await getPosts();
  const postCount = posts.filter((post) => post.user_id === user.id).length;
  const postCountEl = document.getElementById("postCount");
  if (postCountEl) postCountEl.textContent = postCount;

  document.getElementById("profileForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    await updateProfile({
      full_name: nameInput.value.trim(),
      username: usernameInput.value.trim().replace(/\s+/g, "").toLowerCase(),
      bio: bioInput.value.trim()
    });
    await window.hydrateUserUI?.();
    window.showToast?.("Profile saved");
  });
});
