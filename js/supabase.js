const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const hasSupabaseKeys =
  SUPABASE_URL.startsWith("http") &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY" &&
  window.supabase;

const supabaseClient = hasSupabaseKeys
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const STORAGE_KEY = "socialconnect:data";
const SESSION_KEY = "socialconnect:session";

const demoAvatar = "assets/avatars/user.svg";

function readStore() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);

  const seed = {
    users: [
      {
        id: "demo-user",
        full_name: "Aarav Sharma",
        username: "aarav",
        email: "demo@socialconnect.app",
        password: "password123",
        avatar_url: demoAvatar,
        bio: "Frontend learner, coffee fan, and weekend photographer."
      }
    ],
    posts: [
      {
        id: crypto.randomUUID(),
        user_id: "demo-user",
        content: "Welcome to SocialConnect. Create a post, like updates, edit your profile, and try the chat.",
        image_url: "assets/images/cover.jpg",
        likes: 12,
        created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString()
      }
    ],
    messages: [
      {
        id: crypto.randomUUID(),
        from: "demo-user",
        text: "Hey, the feed is working now.",
        created_at: new Date(Date.now() - 1000 * 60 * 7).toISOString()
      },
      {
        id: crypto.randomUUID(),
        from: "me",
        text: "Nice. I will test posting and profile edits.",
        created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString()
      }
    ]
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  localStorage.setItem(SESSION_KEY, "demo-user");
  return seed;
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getSessionId() {
  return localStorage.getItem(SESSION_KEY);
}

async function registerUser(name, username, email, password) {
  const store = readStore();
  const exists = store.users.some(
    (user) => user.email.toLowerCase() === email.toLowerCase() || user.username === username
  );

  if (exists) throw new Error("Email or username already exists.");

  const user = {
    id: crypto.randomUUID(),
    full_name: name,
    username,
    email,
    password,
    avatar_url: demoAvatar,
    bio: "New to SocialConnect."
  };

  store.users.push(user);
  writeStore(store);
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

async function loginUser(email, password) {
  const store = readStore();
  const user = store.users.find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password
  );

  if (!user) throw new Error("Invalid email or password.");

  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

async function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}

async function getCurrentUser() {
  const store = readStore();
  return store.users.find((user) => user.id === getSessionId()) || null;
}

async function checkAuth() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const publicPages = ["login.html", "register.html"];
  const user = await getCurrentUser();

  if (!user && !publicPages.includes(currentPage)) {
    window.location.href = "login.html";
  }

  return user;
}

async function updateProfile(updates) {
  const store = readStore();
  const userId = getSessionId();
  const index = store.users.findIndex((user) => user.id === userId);
  if (index === -1) throw new Error("Please login first.");

  store.users[index] = { ...store.users[index], ...updates };
  writeStore(store);
  return store.users[index];
}

async function createPost(content, imageUrl = "") {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please login first.");

  const store = readStore();
  const post = {
    id: crypto.randomUUID(),
    user_id: user.id,
    content,
    image_url: imageUrl,
    likes: 0,
    created_at: new Date().toISOString()
  };

  store.posts.unshift(post);
  writeStore(store);
  return post;
}

async function getPosts() {
  const store = readStore();
  return store.posts
    .map((post) => ({
      ...post,
      users: store.users.find((user) => user.id === post.user_id)
    }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

async function deletePost(postId) {
  const store = readStore();
  store.posts = store.posts.filter((post) => post.id !== postId);
  writeStore(store);
}

async function likePost(postId) {
  const store = readStore();
  const post = store.posts.find((item) => item.id === postId);
  if (post) post.likes += 1;
  writeStore(store);
}

async function uploadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

async function getMessages() {
  return readStore().messages;
}

async function sendMessage(text) {
  const store = readStore();
  store.messages.push({
    id: crypto.randomUUID(),
    from: "me",
    text,
    created_at: new Date().toISOString()
  });
  writeStore(store);
}

window.supabaseClient = supabaseClient;
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.getCurrentUser = getCurrentUser;
window.checkAuth = checkAuth;
window.updateProfile = updateProfile;
window.createPost = createPost;
window.getPosts = getPosts;
window.deletePost = deletePost;
window.likePost = likePost;
window.uploadImage = uploadImage;
window.getMessages = getMessages;
window.sendMessage = sendMessage;
