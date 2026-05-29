// =========================================
// REELS.JS
// =========================================

// ELEMENTS
const reelsContainer =
  document.getElementById(
    "reelsContainer"
  );

const uploadModal =
  document.getElementById(
    "uploadModal"
  );

const openUploadModal =
  document.getElementById(
    "openUploadModal"
  );

const closeUploadModal =
  document.getElementById(
    "closeUploadModal"
  );

const uploadReelForm =
  document.getElementById(
    "uploadReelForm"
  );


// =========================================
// OPEN MODAL
// =========================================

if (openUploadModal) {

  openUploadModal.addEventListener(
    "click",
    () => {

      uploadModal.classList.add(
        "active"
      );

    }

  );

}


// =========================================
// CLOSE MODAL
// =========================================

if (closeUploadModal) {

  closeUploadModal.addEventListener(
    "click",
    () => {

      uploadModal.classList.remove(
        "active"
      );

    }

  );

}


// =========================================
// LOAD REELS
// =========================================

async function loadReels() {

  try {

    const { data, error } =
      await supabaseClient
        .from("reels")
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
      return;

    }

    renderReels(data);

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// RENDER REELS
// =========================================

function renderReels(reels) {

  if (!reelsContainer) return;

  reelsContainer.innerHTML = "";

  reels.forEach((reel) => {

    const div =
      document.createElement("div");

    div.classList.add("reel-card");

    div.innerHTML = `

      <video
        src="${reel.video_url}"
        autoplay
        muted
        loop></video>

      <div class="reel-overlay">

        <div class="reel-user">

          <img
            src="${
              reel.users
                ?.avatar_url ||
              "../assets/avatars/user.png"
            }"
            alt="user">

          <div>

            <h4>
              ${
                reel.users
                  ?.full_name
              }
            </h4>

            <p>
              @${reel.users?.username}
            </p>

          </div>

        </div>

        <div class="reel-caption">

          <p>${reel.caption}</p>

        </div>

      </div>

    `;

    reelsContainer.appendChild(div);

  });

}


// =========================================
// UPLOAD REEL
// =========================================

if (uploadReelForm) {

  uploadReelForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      try {

        const user =
          await getCurrentUser();

        if (!user) return;

        const file =
          document.getElementById(
            "reelVideo"
          ).files[0];

        const caption =
          document.getElementById(
            "reelCaption"
          ).value;

        if (!file) {

          alert(
            "Select a video"
          );

          return;

        }

        // FILE NAME
        const fileName =
          `reel-${Date.now()}-${file.name}`;

        // UPLOAD
        const { data, error } =
          await supabaseClient.storage
            .from("reels")
            .upload(
              fileName,
              file
            );

        if (error) {

          console.error(
            error.message
          );

          return;

        }

        // GET URL
        const {
          data: publicData,
        } =
          supabaseClient.storage
            .from("reels")
            .getPublicUrl(
              data.path
            );

        // SAVE REEL
        const {
          error: insertError,
        } =
          await supabaseClient
            .from("reels")
            .insert([{

              user_id: user.id,
              caption: caption,
              video_url:
                publicData.publicUrl,

            }]);

        if (insertError) {

          console.error(
            insertError.message
          );

        } else {

          alert(
            "✅ Reel Uploaded"
          );

          uploadModal.classList.remove(
            "active"
          );

          uploadReelForm.reset();

          loadReels();

        }

      } catch (err) {

        console.error(err.message);

      }

    }

  );

}


// =========================================
// REALTIME REELS
// =========================================

function realtimeReels() {

  supabaseClient
    .channel("reels-channel")

    .on(
      "postgres_changes",
      {

        event: "*",
        schema: "public",
        table: "reels",

      },

      () => {

        loadReels();

      }

    )

    .subscribe();

}


// =========================================
// INIT
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  () => {

    loadReels();

    realtimeReels();

  }

);