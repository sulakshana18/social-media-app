// =========================================
// MESSAGES.JS
// Realtime Chat System
// =========================================

// ELEMENTS
const chatMessages =
  document.getElementById(
    "chatMessages"
  );

const messageForm =
  document.getElementById(
    "messageForm"
  );

const messageInput =
  document.getElementById(
    "messageInput"
  );

const usersList =
  document.getElementById(
    "usersList"
  );

// SELECTED USER
let selectedUserId = null;


// =========================================
// LOAD USERS
// =========================================

async function loadUsers() {

  try {

    const currentUser =
      await getCurrentUser();

    if (!currentUser) return;

    const { data, error } =
      await supabaseClient
        .from("users")
        .select("*")
        .neq("id", currentUser.id);

    if (error) {

      console.error(error.message);
      return;

    }

    renderUsers(data);

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// RENDER USERS
// =========================================

function renderUsers(users) {

  if (!usersList) return;

  usersList.innerHTML = "";

  users.forEach((user) => {

    const div =
      document.createElement("div");

    div.classList.add("chat-item");

    div.innerHTML = `

      <img
        src="${
          user.avatar_url ||
          "assets/avatars/user.png"
        }"
        alt="user">

      <div class="chat-details">

        <h4>${user.full_name}</h4>

        <p>@${user.username}</p>

      </div>

    `;

    // CLICK USER
    div.addEventListener(
      "click",
      () => {

        selectedUserId = user.id;

        loadMessages(user.id);

        // ACTIVE CLASS
        document
          .querySelectorAll(".chat-item")
          .forEach((item) => {

            item.classList.remove(
              "active"
            );

          });

        div.classList.add("active");

      }

    );

    usersList.appendChild(div);

  });

}


// =========================================
// LOAD MESSAGES
// =========================================

async function loadMessages(
  receiverId
) {

  try {

    const currentUser =
      await getCurrentUser();

    if (!currentUser) return;

    const { data, error } =
      await supabaseClient
        .from("messages")
        .select("*")
        .or(
          `
          and(sender_id.eq.${currentUser.id},
          receiver_id.eq.${receiverId}),
          and(sender_id.eq.${receiverId},
          receiver_id.eq.${currentUser.id})
          `
        )
        .order("created_at", {
          ascending: true
        });

    if (error) {

      console.error(error.message);
      return;

    }

    renderMessages(
      data,
      currentUser.id
    );

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// RENDER MESSAGES
// =========================================

function renderMessages(
  messages,
  currentUserId
) {

  if (!chatMessages) return;

  chatMessages.innerHTML = "";

  messages.forEach((message) => {

    const div =
      document.createElement("div");

    div.classList.add("message");

    // SENT / RECEIVED
    if (
      message.sender_id ===
      currentUserId
    ) {

      div.classList.add("sent");

    } else {

      div.classList.add("received");

    }

    div.innerHTML = `

      <p>${message.message}</p>

      <span>
        ${formatTime(
          message.created_at
        )}
      </span>

    `;

    chatMessages.appendChild(div);

  });

  // AUTO SCROLL
  chatMessages.scrollTop =
    chatMessages.scrollHeight;

}


// =========================================
// SEND MESSAGE
// =========================================

if (messageForm) {

  messageForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      try {

        const currentUser =
          await getCurrentUser();

        if (
          !currentUser ||
          !selectedUserId
        ) {

          alert(
            "Select a user first"
          );

          return;

        }

        const message =
          messageInput.value.trim();

        if (!message) return;

        const { error } =
          await supabaseClient
            .from("messages")
            .insert([{

              sender_id:
                currentUser.id,

              receiver_id:
                selectedUserId,

              message: message,

            }]);

        if (error) {

          console.error(error.message);

        } else {

          messageInput.value = "";

          loadMessages(
            selectedUserId
          );

        }

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// REALTIME MESSAGES
// =========================================

function realtimeMessages() {

  supabaseClient
    .channel("chat-channel")

    .on(
      "postgres_changes",
      {

        event: "INSERT",
        schema: "public",
        table: "messages",

      },

      async () => {

        if (selectedUserId) {

          loadMessages(
            selectedUserId
          );

        }

      }

    )

    .subscribe();

}


// =========================================
// FORMAT TIME
// =========================================

function formatTime(date) {

  const options = {

    hour: "2-digit",
    minute: "2-digit",

  };

  return new Date(date)
    .toLocaleTimeString(
      [],
      options
    );

}


// =========================================
// SEARCH USERS
// =========================================

const searchUserInput =
  document.getElementById(
    "searchUserInput"
  );

if (searchUserInput) {

  searchUserInput.addEventListener(
    "keyup",
    () => {

      const value =
        searchUserInput.value
          .toLowerCase();

      const users =
        document.querySelectorAll(
          ".chat-item"
        );

      users.forEach((user) => {

        const text =
          user.innerText
            .toLowerCase();

        if (
          text.includes(value)
        ) {

          user.style.display =
            "flex";

        } else {

          user.style.display =
            "none";

        }

      });

    }

  );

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

    // LOAD USERS
    loadUsers();

    // REALTIME
    realtimeMessages();

  }

);