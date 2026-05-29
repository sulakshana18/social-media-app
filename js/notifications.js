// =========================================
// NOTIFICATIONS.JS
// =========================================

// ELEMENTS
const notificationsList =
  document.getElementById(
    "notificationsList"
  );

const markAllReadBtn =
  document.getElementById(
    "markAllReadBtn"
  );


// =========================================
// LOAD NOTIFICATIONS
// =========================================

async function loadNotifications() {

  try {

    const user =
      await getCurrentUser();

    if (!user) return;

    const { data, error } =
      await supabaseClient
        .from("notifications")
        .select(`
          *,
          users (
            full_name,
            avatar_url
          )
        `)
        .eq("receiver_id", user.id)
        .order("created_at", {
          ascending: false
        });

    if (error) {

      console.error(error.message);
      return;

    }

    renderNotifications(data);

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// RENDER NOTIFICATIONS
// =========================================

function renderNotifications(
  notifications
) {

  if (!notificationsList) return;

  notificationsList.innerHTML = "";

  // EMPTY
  if (
    !notifications ||
    notifications.length === 0
  ) {

    notificationsList.innerHTML = `

      <div class="empty-notifications">

        <h4>No Notifications</h4>

      </div>

    `;

    return;

  }

  notifications.forEach((notification) => {

    const div =
      document.createElement("div");

    div.classList.add(
      "notification-item"
    );

    if (!notification.is_read) {

      div.classList.add("unread");

    }

    div.innerHTML = `

      <img
        src="${
          notification.users
            ?.avatar_url ||
          "assets/avatars/user.png"
        }"
        alt="user">

      <div class="notification-content">

        <p>

          <strong>
            ${
              notification.users
                ?.full_name ||
              "User"
            }
          </strong>

          ${notification.message}

        </p>

        <span>

          ${formatNotificationTime(
            notification.created_at
          )}

        </span>

      </div>

    `;

    // MARK AS READ
    div.addEventListener(
      "click",
      async () => {

        await markAsRead(
          notification.id
        );

      }

    );

    notificationsList.appendChild(div);

  });

}


// =========================================
// MARK SINGLE READ
// =========================================

async function markAsRead(id) {

  try {

    const { error } =
      await supabaseClient
        .from("notifications")
        .update({

          is_read: true

        })
        .eq("id", id);

    if (error) {

      console.error(error.message);

    } else {

      loadNotifications();

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// MARK ALL READ
// =========================================

if (markAllReadBtn) {

  markAllReadBtn.addEventListener(
    "click",
    async () => {

      try {

        const user =
          await getCurrentUser();

        if (!user) return;

        const { error } =
          await supabaseClient
            .from("notifications")
            .update({

              is_read: true

            })
            .eq(
              "receiver_id",
              user.id
            );

        if (error) {

          console.error(
            error.message
          );

        } else {

          loadNotifications();

        }

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// REALTIME NOTIFICATIONS
// =========================================

function realtimeNotifications() {

  supabaseClient
    .channel(
      "notifications-channel"
    )

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "notifications",

      },

      () => {

        loadNotifications();

      }

    )

    .subscribe();

}


// =========================================
// FORMAT TIME
// =========================================

function formatNotificationTime(
  date
) {

  const now = new Date();

  const notificationDate =
    new Date(date);

  const diff =
    Math.floor(
      (now - notificationDate) /
      1000
    );

  if (diff < 60) {

    return `${diff}s ago`;

  }

  if (diff < 3600) {

    return `${Math.floor(
      diff / 60
    )}m ago`;

  }

  if (diff < 86400) {

    return `${Math.floor(
      diff / 3600
    )}h ago`;

  }

  return `${Math.floor(
    diff / 86400
  )}d ago`;

}


// =========================================
// INIT
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    if (
      typeof checkAuth === "function"
    ) {

      await checkAuth();

    }

    loadNotifications();

    realtimeNotifications();

  }

);