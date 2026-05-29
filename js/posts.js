// =========================================
// POSTS.JS
// Create, Fetch, Render, Like, Delete Posts
// =========================================

// POSTS CONTAINER
const postsContainer =
  document.getElementById("postsContainer");

// CREATE POST FORM
const createPostForm =
  document.getElementById("createPostForm");

// IMAGE INPUT
const imageUpload =
  document.getElementById("imageUpload");

// IMAGE PREVIEW
const previewImage =
  document.getElementById("previewImage");

// =========================================
// IMAGE PREVIEW
// =========================================

if (imageUpload) {

  imageUpload.addEventListener(
    "change",
    (event) => {

      const file = event.target.files[0];

      if (file) {

        const reader = new FileReader();

        reader.onload = function (e) {

          previewImage.src = e.target.result;

          document
            .getElementById("imagePreview")
            .style.display = "block";

        };

        reader.readAsDataURL(file);

      }

    }

  );

}


// =========================================
// CREATE POST
// =========================================

if (createPostForm) {

  createPostForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      const caption =
        document
          .getElementById("caption")
          .value;

      const file =
        imageUpload?.files[0];

      try {

        let imageUrl = "";

        // Upload Image
        if (file) {

          imageUrl =
            await uploadImage(file);

        }

        // Create Post
        await createPost(
          caption,
          imageUrl
        );

        alert("✅ Post Published");

        // Reset Form
        createPostForm.reset();

        if (previewImage) {

          previewImage.src = "";

          document
            .getElementById("imagePreview")
            .style.display = "none";

        }

        // Reload Posts
        loadPosts();

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// LOAD POSTS
// =========================================

async function loadPosts() {

  if (!postsContainer) return;

  try {

    const posts = await getPosts();

    postsContainer.innerHTML = "";

    if (!posts || posts.length === 0) {

      postsContainer.innerHTML = `

        <div class="empty-posts">

          <h3>No Posts Yet</h3>

          <p>Create your first post 🚀</p>

        </div>

      `;

      return;

    }

    // LOOP POSTS
    posts.forEach((post) => {

      const postCard =
        createPostCard(post);

      postsContainer.appendChild(
        postCard
      );

    });

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// CREATE POST CARD
// =========================================

function createPostCard(post) {

  const div = document.createElement("div");

  div.classList.add("post-card");

  div.innerHTML = `

    <!-- POST HEADER -->
    <div class="post-header">

      <div class="post-user">

        <img
          src="${
            post.users?.avatar_url ||
            'assets/avatars/user.png'
          }"
          alt="user">

        <div>

          <h4>
            ${
              post.users?.full_name ||
              "Unknown User"
            }
          </h4>

          <p>
            @${post.users?.username || "user"}
          </p>

        </div>

      </div>

      <button
        class="delete-post-btn"
        onclick="handleDelete('${post.id}')">

        <i class="fa-solid fa-trash"></i>

      </button>

    </div>

    <!-- POST CONTENT -->
    <div class="post-content">

      <p>${post.content}</p>

      ${
        post.image_url
          ? `
          <img
            src="${post.image_url}"
            alt="post image"
            class="post-image">
        `
          : ""
      }

    </div>

    <!-- POST ACTIONS -->
    <div class="post-actions">

      <button
        onclick="handleLike('${post.id}')">

        <i class="fa-regular fa-heart"></i>

        Like

      </button>

      <button>

        <i class="fa-regular fa-comment"></i>

        Comment

      </button>

      <button>

        <i class="fa-solid fa-share"></i>

        Share

      </button>

    </div>

  `;

  return div;

}


// =========================================
// DELETE POST
// =========================================

async function handleDelete(postId) {

  const confirmDelete =
    confirm(
      "Delete this post?"
    );

  if (!confirmDelete) return;

  try {

    await deletePost(postId);

    alert("🗑️ Post Deleted");

    loadPosts();

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LIKE POST
// =========================================

async function handleLike(postId) {

  try {

    await likePost(postId);

    alert("❤️ Post Liked");

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// REALTIME POSTS
// =========================================

function realtimePosts() {

  supabaseClient
    .channel("realtime-posts")

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "posts",

      },

      () => {

        loadPosts();

      }

    )

    .subscribe();

}


// =========================================
// INIT POSTS
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    // Check Login
    if (
      typeof checkAuth === "function"
    ) {

      await checkAuth();

    }

    // Load Posts
    loadPosts();

    // Realtime
    realtimePosts();

  }

);


// =========================================
// SEARCH POSTS
// =========================================

const searchInput =
  document.getElementById("searchInput");

if (searchInput) {

  searchInput.addEventListener(
    "keyup",
    () => {

      const value =
        searchInput.value.toLowerCase();

      const cards =
        document.querySelectorAll(
          ".post-card"
        );

      cards.forEach((card) => {

        const text =
          card.innerText.toLowerCase();

        if (text.includes(value)) {

          card.style.display = "block";

        } else {

          card.style.display = "none";

        }

      });

    }

  );

}


// =========================================
// LOGOUT BUTTON
// =========================================

const logoutBtn =
  document.getElementById("logoutBtn");

if (logoutBtn) {

  logoutBtn.addEventListener(
    "click",
    async () => {

      await logoutUser();

    }

  );

}