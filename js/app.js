// =========================================
// APP.JS
// Main Application Script
// =========================================

// =========================================
// GLOBAL VARIABLES
// =========================================

let currentUser = null;


// =========================================
// APP INIT
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    console.log(
      "🚀 Social Media App Started"
    );

    // CHECK AUTH
    await initializeAuth();

    // LOAD USER
    await loadCurrentUser();

    // INIT COMPONENTS
    initializeNavbar();

    initializeSidebar();

    initializeTheme();

    initializeModals();

    initializeSearch();

    initializeRealtime();

  }

);


// =========================================
// INITIALIZE AUTH
// =========================================

async function initializeAuth() {

  try {

    const {

      data: { session },

    } =
      await supabaseClient.auth.getSession();

    // NO SESSION
    if (!session) {

      // ALLOW AUTH PAGES
      const allowedPages = [

        "login.html",
        "register.html",

      ];

      const currentPage =
        window.location.pathname
          .split("/")
          .pop();

      if (
        !allowedPages.includes(
          currentPage
        )
      ) {

        window.location.href =
          "login.html";

      }

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// LOAD CURRENT USER
// =========================================

async function loadCurrentUser() {

  try {

    const user =
      await getCurrentUser();

    if (!user) return;

    currentUser = user;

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

    updateUserUI(data);

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// UPDATE USER UI
// =========================================

function updateUserUI(user) {

  // NAV PROFILE
  const navProfile =
    document.querySelector(
      ".nav-profile"
    );

  if (navProfile) {

    navProfile.src =
      user.avatar_url ||
      "assets/avatars/user.png";

  }

  // SIDEBAR PROFILE
  const sidebarProfile =
    document.querySelector(
      ".sidebar-profile img"
    );

  if (sidebarProfile) {

    sidebarProfile.src =
      user.avatar_url ||
      "assets/avatars/user.png";

  }

  // SIDEBAR NAME
  const sidebarName =
    document.querySelector(
      ".sidebar-profile h3"
    );

  if (sidebarName) {

    sidebarName.innerText =
      user.full_name;

  }

  // SIDEBAR USERNAME
  const sidebarUsername =
    document.querySelector(
      ".sidebar-profile p"
    );

  if (sidebarUsername) {

    sidebarUsername.innerText =
      `@${user.username}`;

  }

}


// =========================================
// NAVBAR
// =========================================

function initializeNavbar() {

  // MOBILE MENU
  const menuBtn =
    document.getElementById(
      "menuBtn"
    );

  const mobileMenu =
    document.getElementById(
      "mobileMenu"
    );

  if (
    menuBtn &&
    mobileMenu
  ) {

    menuBtn.addEventListener(
      "click",
      () => {

        mobileMenu.classList.toggle(
          "active"
        );

      }

    );

  }

}


// =========================================
// SIDEBAR
// =========================================

function initializeSidebar() {

  const menuItems =
    document.querySelectorAll(
      ".sidebar-menu li"
    );

  menuItems.forEach((item) => {

    item.addEventListener(
      "click",
      () => {

        menuItems.forEach((i) => {

          i.classList.remove(
            "active"
          );

        });

        item.classList.add(
          "active"
        );

      }

    );

  });

}


// =========================================
// THEME TOGGLE
// =========================================

function initializeTheme() {

  const themeBtn =
    document.getElementById(
      "themeToggle"
    );

  if (!themeBtn) return;

  // LOAD SAVED THEME
  const savedTheme =
    localStorage.getItem(
      "theme"
    );

  if (savedTheme === "dark") {

    document.body.classList.add(
      "dark-theme"
    );

  }

  themeBtn.addEventListener(
    "click",
    () => {

      document.body.classList.toggle(
        "dark-theme"
      );

      // SAVE THEME
      if (
        document.body.classList.contains(
          "dark-theme"
        )
      ) {

        localStorage.setItem(
          "theme",
          "dark"
        );

      } else {

        localStorage.setItem(
          "theme",
          "light"
        );

      }

    }

  );

}


// =========================================
// MODALS
// =========================================

function initializeModals() {

  const openModalBtn =
    document.getElementById(
      "openPostModal"
    );

  const postModal =
    document.getElementById(
      "postModal"
    );

  const closeModalBtns =
    document.querySelectorAll(
      ".close-modal"
    );

  // OPEN
  if (
    openModalBtn &&
    postModal
  ) {

    openModalBtn.addEventListener(
      "click",
      () => {

        postModal.classList.add(
          "active"
        );

      }

    );

  }

  // CLOSE
  closeModalBtns.forEach((btn) => {

    btn.addEventListener(
      "click",
      () => {

        document
          .querySelectorAll(
            ".modal"
          )
          .forEach((modal) => {

            modal.classList.remove(
              "active"
            );

          });

      }

    );

  });

  // CLOSE OUTSIDE
  window.addEventListener(
    "click",
    (e) => {

      document
        .querySelectorAll(".modal")
        .forEach((modal) => {

          if (e.target === modal) {

            modal.classList.remove(
              "active"
            );

          }

        });

    }

  );

}


// =========================================
// SEARCH
// =========================================

function initializeSearch() {

  const searchInput =
    document.getElementById(
      "searchInput"
    );

  if (!searchInput) return;

  searchInput.addEventListener(
    "keyup",
    () => {

      const value =
        searchInput.value
          .toLowerCase();

      // POSTS
      const posts =
        document.querySelectorAll(
          ".post-card"
        );

      posts.forEach((post) => {

        const text =
          post.innerText
            .toLowerCase();

        if (
          text.includes(value)
        ) {

          post.style.display =
            "block";

        } else {

          post.style.display =
            "none";

        }

      });

    }

  );

}


// =========================================
// REALTIME
// =========================================

function initializeRealtime() {

  // POSTS
  supabaseClient
    .channel("global-posts")

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "posts",

      },

      () => {

        console.log(
          "📢 Posts Updated"
        );

      }

    )

    .subscribe();

  // NOTIFICATIONS
  supabaseClient
    .channel(
      "global-notifications"
    )

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "notifications",

      },

      () => {

        console.log(
          "🔔 Notifications Updated"
        );

      }

    )

    .subscribe();

}


// =========================================
// TOAST NOTIFICATION
// =========================================

function showToast(
  message,
  type = "success"
) {

  const toast =
    document.createElement("div");

  toast.classList.add(
    "toast",
    type
  );

  toast.innerText = message;

  document.body.appendChild(
    toast
  );

  setTimeout(() => {

    toast.classList.add(
      "show"
    );

  }, 100);

  // REMOVE
  setTimeout(() => {

    toast.classList.remove(
      "show"
    );

    setTimeout(() => {

      toast.remove();

    }, 300);

  }, 3000);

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

      try {

        await logoutUser();

        showToast(
          "Logged Out Successfully"
        );

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// ONLINE STATUS
// =========================================

window.addEventListener(
  "online",
  () => {

    showToast(
      "Internet Connected 🌐"
    );

  }

);

window.addEventListener(
  "offline",
  () => {

    showToast(
      "No Internet Connection ❌",
      "error"
    );

  }

);


// =========================================
// SCROLL TO TOP
// =========================================

const scrollBtn =
  document.getElementById(
    "scrollTopBtn"
  );

window.addEventListener(
  "scroll",
  () => {

    if (!scrollBtn) return;

    if (
      window.scrollY > 300
    ) {

      scrollBtn.classList.add(
        "show"
      );

    } else {

      scrollBtn.classList.remove(
        "show"
      );

    }

  }

);

if (scrollBtn) {

  scrollBtn.addEventListener(
    "click",
    () => {

      window.scrollTo({

        top: 0,
        behavior: "smooth",

      });

    }

  );

}


// =========================================
// EXPORT GLOBALS
// =========================================

window.showToast =
  showToast;

window.currentUser =
  currentUser;