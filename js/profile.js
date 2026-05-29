// =========================================
// PROFILE.JS
// User Profile Management
// =========================================

// PROFILE ELEMENTS
const profileName =
  document.getElementById("profileName");

const profileUsername =
  document.getElementById("profileUsername");

const profileBio =
  document.getElementById("profileBio");

const profileAvatar =
  document.getElementById("profileAvatar");

const profilePostsContainer =
  document.getElementById(
    "profilePostsContainer"
  );

const editProfileForm =
  document.getElementById(
    "editProfileForm"
  );

const avatarInput =
  document.getElementById(
    "avatarInput"
  );


// =========================================
// LOAD USER PROFILE
// =========================================

async function loadUserProfile() {

  try {

    // CURRENT USER
    const user =
      await getCurrentUser();

    if (!user) {

      window.location.href =
        "login.html";

      return;

    }

    // GET PROFILE DATA
    const { data, error } =
      await supabaseClient
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error) {

      console.error(error.message);
      return;

    }

    // SET DATA
    if (profileName) {

      profileName.innerText =
        data.full_name;

    }

    if (profileUsername) {

      profileUsername.innerText =
        `@${data.username}`;

    }

    if (profileBio) {

      profileBio.innerText =
        data.bio || "No bio yet";

    }

    if (profileAvatar) {

      profileAvatar.src =
        data.avatar_url ||
        "assets/avatars/user.png";

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LOAD USER POSTS
// =========================================

async function loadUserPosts() {

  try {

    const user =
      await getCurrentUser();

    if (!user) return;

    const { data, error } =
      await supabaseClient
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false
        });

    if (error) {

      console.error(error.message);
      return;

    }

    if (!profilePostsContainer)
      return;

    profilePostsContainer.innerHTML =
      "";

    // EMPTY
    if (!data || data.length === 0) {

      profilePostsContainer.innerHTML = `

        <div class="empty-posts">

          <h3>No Posts Yet</h3>

          <p>Create your first post 🚀</p>

        </div>

      `;

      return;

    }

    // LOOP POSTS
    data.forEach((post) => {

      const postDiv =
        document.createElement("div");

      postDiv.classList.add(
        "post-card"
      );

      postDiv.innerHTML = `

        <div class="post-content">

          <p>${post.content}</p>

          ${
            post.image_url
              ? `
              <img
                src="${post.image_url}"
                alt="post">
            `
              : ""
          }

        </div>

        <div class="post-actions">

          <button
            onclick="deleteUserPost('${post.id}')">

            <i class="fa-solid fa-trash"></i>

            Delete

          </button>

        </div>

      `;

      profilePostsContainer.appendChild(
        postDiv
      );

    });

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// UPDATE PROFILE
// =========================================

if (editProfileForm) {

  editProfileForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      try {

        const user =
          await getCurrentUser();

        if (!user) return;

        const fullName =
          document.getElementById(
            "editFullName"
          ).value;

        const username =
          document.getElementById(
            "editUsername"
          ).value;

        const bio =
          document.getElementById(
            "editBio"
          ).value;

        let avatarUrl = "";

        // IMAGE UPLOAD
        if (
          avatarInput &&
          avatarInput.files[0]
        ) {

          avatarUrl =
            await uploadAvatar(
              avatarInput.files[0]
            );

        }

        // UPDATE USER
        const updateData = {

          full_name: fullName,
          username: username,
          bio: bio,

        };

        if (avatarUrl) {

          updateData.avatar_url =
            avatarUrl;

        }

        const { error } =
          await supabaseClient
            .from("users")
            .update(updateData)
            .eq("id", user.id);

        if (error) {

          console.error(error.message);

        } else {

          alert(
            "✅ Profile Updated"
          );

          loadUserProfile();

        }

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// UPLOAD AVATAR
// =========================================

async function uploadAvatar(file) {

  try {

    const fileName =
      `avatar-${Date.now()}-${file.name}`;

    const { error } =
      await supabaseClient.storage
        .from("avatars")
        .upload(fileName, file);

    if (error) {

      console.error(error.message);
      return null;

    }

    // PUBLIC URL
    const {
      data: publicData,
    } =
      supabaseClient.storage
        .from("avatars")
        .getPublicUrl(fileName);

    return publicData.publicUrl;

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// DELETE USER POST
// =========================================

async function deleteUserPost(
  postId
) {

  const confirmDelete =
    confirm(
      "Delete this post?"
    );

  if (!confirmDelete) return;

  try {

    const { error } =
      await supabaseClient
        .from("posts")
        .delete()
        .eq("id", postId);

    if (error) {

      console.error(error.message);

    } else {

      alert("🗑️ Post Deleted");

      loadUserPosts();

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// REALTIME PROFILE POSTS
// =========================================

function realtimeProfilePosts() {

  supabaseClient
    .channel("profile-posts")

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "posts",

      },

      () => {

        loadUserPosts();

      }

    )

    .subscribe();

}


// =========================================
// FOLLOW USER
// =========================================

async function followUser(
  followingId
) {

  try {

    const user =
      await getCurrentUser();

    if (!user) return;

    const { error } =
      await supabaseClient
        .from("followers")
        .insert([{

          follower_id: user.id,
          following_id: followingId,

        }]);

    if (error) {

      console.error(error.message);

    } else {

      alert("✅ User Followed");

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LOGOUT
// =========================================

const logoutBtn =
  document.getElementById(
    "logoutBtn"
  );

if (logoutBtn) {

  logoutBtn.addEventListener(
    "click",
    async () => {

      await logoutUser();

    }

  );

}


// =========================================
// INIT
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    // CHECK LOGIN
    if (
      typeof checkAuth === "function"
    ) {

      await checkAuth();

    }

    // LOAD PROFILE
    loadUserProfile();

    // LOAD POSTS
    loadUserPosts();

    // REALTIME
    realtimeProfilePosts();

  }

);