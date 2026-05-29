const postsContainer = document.getElementById("postsContainer");

function formatTime(value) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value)) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)}h ago`;
  return `${Math.round(minutes / 1440)}d ago`;
}

function postCard(post) {
  const user = post.users || {};
  const image = post.image_url ? `<img class="post-image" src="${post.image_url}" alt="Post media">` : "";
  const canDelete = window.currentUser?.id === post.user_id;

  return `
    <article class="post-card" data-post-card>
      <header class="post-header">
        <img src="${user.avatar_url || "assets/avatars/user.svg"}" alt="${user.full_name || "User"}">
        <div>
          <h4>${user.full_name || "SocialConnect User"}</h4>
          <p>@${user.username || "user"} · ${formatTime(post.created_at)}</p>
        </div>
        ${canDelete ? `<button class="icon-btn" data-delete-post="${post.id}" aria-label="Delete post"><i class="fa-solid fa-trash"></i></button>` : ""}
      </header>
      <div class="post-content">
        <p>${post.content}</p>
        ${image}
      </div>
      <footer class="post-actions">
        <button data-like-post="${post.id}"><i class="fa-regular fa-heart"></i> ${post.likes || 0}</button>
        <button><i class="fa-regular fa-comment"></i> Comment</button>
        <button><i class="fa-solid fa-share"></i> Share</button>
      </footer>
    </article>
  `;
}

async function loadPosts() {
  if (!postsContainer) return;
  const posts = await getPosts();
  postsContainer.innerHTML = posts.length
    ? posts.map(postCard).join("")
    : `<div class="empty-state"><h3>No posts yet</h3><p>Start the conversation with your first post.</p></div>`;
}

async function setupComposer() {
  const forms = document.querySelectorAll("[data-post-form]");

  forms.forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const textarea = form.querySelector("textarea");
      const fileInput = form.querySelector('input[type="file"]');
      const content = textarea.value.trim();
      const file = fileInput?.files?.[0];

      if (!content && !file) return;

      const imageUrl = file ? await uploadImage(file) : "";
      await createPost(content || "Shared a new photo.", imageUrl);
      form.reset();
      await loadPosts();
      window.showToast?.("Post published");
    });
  });
}

function setupPostActions() {
  document.addEventListener("click", async (event) => {
    const likeButton = event.target.closest("[data-like-post]");
    const deleteButton = event.target.closest("[data-delete-post]");

    if (likeButton) {
      await likePost(likeButton.dataset.likePost);
      await loadPosts();
    }

    if (deleteButton && confirm("Delete this post?")) {
      await deletePost(deleteButton.dataset.deletePost);
      await loadPosts();
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  window.currentUser = await checkAuth();
  await setupComposer();
  setupPostActions();
  await loadPosts();
});
