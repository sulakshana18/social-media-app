// =========================================
// SUPABASE CONFIGURATION
// =========================================

// Import Supabase Client
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// Create Supabase Client
const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// =========================================
// TEST CONNECTION
// =========================================

async function testConnection() {

  try {

    const { data, error } = await supabaseClient
      .from("users")
      .select("*")
      .limit(1);

    if (error) {

      console.error("Supabase Error:", error.message);

    } else {

      console.log("✅ Supabase Connected Successfully");
      console.log(data);

    }

  } catch (err) {

    console.error("Connection Failed:", err.message);

  }

}

// Run Test
testConnection();


// =========================================
// AUTH FUNCTIONS
// =========================================

// REGISTER USER
async function registerUser(
  name,
  username,
  email,
  password
) {

  try {

    // CREATE AUTH USER
    const { data, error } = await supabaseClient.auth.signUp({

      email: email,
      password: password,

    });

    if (error) {

      alert(error.message);
      return;

    }

    // INSERT USER DATA INTO TABLE
    const user = data.user;

    const { error: profileError } = await supabaseClient
      .from("users")
      .insert([{

        id: user.id,
        full_name: name,
        username: username,
        email: email,
        avatar_url: "assets/avatars/user.png",
        bio: "",

      }]);

    if (profileError) {

      console.error(profileError.message);

    }

    alert("✅ Registration Successful");

    // Redirect
    window.location.href = "login.html";

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LOGIN USER
// =========================================

async function loginUser(email, password) {

  try {

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({

        email: email,
        password: password,

      });

    if (error) {

      alert(error.message);
      return;

    }

    console.log("Logged In:", data);

    alert("✅ Login Successful");

    // Redirect Home
    window.location.href = "index.html";

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LOGOUT USER
// =========================================

async function logoutUser() {

  const { error } =
    await supabaseClient.auth.signOut();

  if (error) {

    console.error(error.message);

  } else {

    alert("Logged Out");

    window.location.href = "login.html";

  }

}


// =========================================
// GET CURRENT USER
// =========================================

async function getCurrentUser() {

  const {

    data: { user },

  } = await supabaseClient.auth.getUser();

  return user;

}


// =========================================
// CHECK LOGIN
// =========================================

async function checkAuth() {

  const user = await getCurrentUser();

  // If user not logged in
  if (!user) {

    window.location.href = "login.html";

  }

}


// =========================================
// CREATE POST
// =========================================

async function createPost(
  content,
  imageUrl = ""
) {

  try {

    const user = await getCurrentUser();

    if (!user) {

      alert("Please login first");
      return;

    }

    const { data, error } =
      await supabaseClient
        .from("posts")
        .insert([{

          user_id: user.id,
          content: content,
          image_url: imageUrl,

        }]);

    if (error) {

      console.error(error.message);

    } else {

      console.log("Post Created", data);

      alert("✅ Post Published");

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// GET POSTS
// =========================================

async function getPosts() {

  try {

    const { data, error } =
      await supabaseClient
        .from("posts")
        .select(`
          *,
          users (
            full_name,
            username,
            avatar_url
          )
        `)
        .order("created_at", {
          ascending: false
        });

    if (error) {

      console.error(error.message);

    } else {

      console.log("Posts:", data);

      return data;

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// UPLOAD IMAGE
// =========================================

async function uploadImage(file) {

  try {

    const fileName =
      `${Date.now()}-${file.name}`;

    const { data, error } =
      await supabaseClient.storage
        .from("post-images")
        .upload(fileName, file);

    if (error) {

      console.error(error.message);
      return null;

    }

    // GET PUBLIC URL
    const {

      data: publicUrlData,

    } = supabaseClient.storage
      .from("post-images")
      .getPublicUrl(fileName);

    return publicUrlData.publicUrl;

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// DELETE POST
// =========================================

async function deletePost(postId) {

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

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LIKE POST
// =========================================

async function likePost(postId) {

  try {

    const user = await getCurrentUser();

    const { error } =
      await supabaseClient
        .from("likes")
        .insert([{

          post_id: postId,
          user_id: user.id,

        }]);

    if (error) {

      console.error(error.message);

    } else {

      console.log("❤️ Post Liked");

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// REALTIME POSTS
// =========================================

function listenForPosts() {

  supabaseClient
    .channel("posts-channel")

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "posts",

      },

      (payload) => {

        console.log(
          "Realtime Update:",
          payload
        );

      }

    )

    .subscribe();

}


// =========================================
// INIT REALTIME
// =========================================

listenForPosts();


// =========================================
// EXPORT FUNCTIONS
// =========================================

window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.createPost = createPost;
window.getPosts = getPosts;
window.likePost = likePost;
window.deletePost = deletePost;
window.uploadImage = uploadImage;
window.checkAuth = checkAuth;