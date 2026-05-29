// =========================================
// UPLOAD.JS
// Image + Video Upload Handling
// =========================================

// ELEMENTS
const imageInput =
  document.getElementById(
    "uploadImage"
  );

const videoInput =
  document.getElementById(
    "uploadVideo"
  );

const imagePreviewContainer =
  document.getElementById(
    "imagePreview"
  );

const previewImage =
  document.getElementById(
    "previewImage"
  );

const uploadProgress =
  document.getElementById(
    "uploadProgress"
  );


// =========================================
// IMAGE PREVIEW
// =========================================

if (imageInput) {

  imageInput.addEventListener(
    "change",
    (event) => {

      const file =
        event.target.files[0];

      if (!file) return;

      // VALIDATE IMAGE
      if (
        !file.type.startsWith(
          "image/"
        )
      ) {

        alert(
          "Please select an image file"
        );

        return;

      }

      // MAX SIZE 5MB
      if (
        file.size >
        5 * 1024 * 1024
      ) {

        alert(
          "Image size must be below 5MB"
        );

        return;

      }

      const reader =
        new FileReader();

      reader.onload = function (e) {

        previewImage.src =
          e.target.result;

        imagePreviewContainer.style.display =
          "block";

      };

      reader.readAsDataURL(file);

    }

  );

}


// =========================================
// VIDEO PREVIEW
// =========================================

if (videoInput) {

  videoInput.addEventListener(
    "change",
    (event) => {

      const file =
        event.target.files[0];

      if (!file) return;

      // VALIDATE VIDEO
      if (
        !file.type.startsWith(
          "video/"
        )
      ) {

        alert(
          "Please select a video file"
        );

        return;

      }

      // MAX SIZE 20MB
      if (
        file.size >
        20 * 1024 * 1024
      ) {

        alert(
          "Video size must be below 20MB"
        );

        return;

      }

      alert(
        "✅ Video Selected"
      );

    }

  );

}


// =========================================
// UPLOAD IMAGE TO SUPABASE
// =========================================

async function uploadPostImage(
  file
) {

  try {

    showProgress();

    const fileName =
      `post-${Date.now()}-${
        file.name
      }`;

    const { data, error } =
      await supabaseClient.storage
        .from("post-images")
        .upload(fileName, file, {

          cacheControl: "3600",
          upsert: false,

        });

    if (error) {

      console.error(error.message);

      hideProgress();

      return null;

    }

    // GET PUBLIC URL
    const {
      data: publicUrlData,
    } =
      supabaseClient.storage
        .from("post-images")
        .getPublicUrl(
          data.path
        );

    hideProgress();

    return publicUrlData.publicUrl;

  } catch (err) {

    console.error(err.message);

    hideProgress();

  }

}


// =========================================
// UPLOAD VIDEO TO SUPABASE
// =========================================

async function uploadPostVideo(
  file
) {

  try {

    showProgress();

    const fileName =
      `video-${Date.now()}-${
        file.name
      }`;

    const { data, error } =
      await supabaseClient.storage
        .from("post-videos")
        .upload(fileName, file);

    if (error) {

      console.error(error.message);

      hideProgress();

      return null;

    }

    // GET PUBLIC URL
    const {
      data: publicUrlData,
    } =
      supabaseClient.storage
        .from("post-videos")
        .getPublicUrl(
          data.path
        );

    hideProgress();

    return publicUrlData.publicUrl;

  } catch (err) {

    console.error(err.message);

    hideProgress();

  }

}


// =========================================
// DELETE FILE
// =========================================

async function deleteFile(
  bucket,
  filePath
) {

  try {

    const { error } =
      await supabaseClient.storage
        .from(bucket)
        .remove([filePath]);

    if (error) {

      console.error(error.message);

    } else {

      console.log(
        "✅ File Deleted"
      );

    }

  } catch (err) {

    console.error(err.message);

  }

}


// =========================================
// SHOW PROGRESS
// =========================================

function showProgress() {

  if (!uploadProgress) return;

  uploadProgress.style.display =
    "block";

  uploadProgress.innerHTML = `

    <div class="progress-bar">

      <div class="progress-fill"></div>

    </div>

    <p>Uploading...</p>

  `;

}


// =========================================
// HIDE PROGRESS
// =========================================

function hideProgress() {

  if (!uploadProgress) return;

  uploadProgress.style.display =
    "none";

}


// =========================================
// DRAG & DROP UPLOAD
// =========================================

const dropArea =
  document.getElementById(
    "dropArea"
  );

if (dropArea) {

  // PREVENT DEFAULT
  [
    "dragenter",
    "dragover",
    "dragleave",
    "drop",
  ].forEach((eventName) => {

    dropArea.addEventListener(
      eventName,
      preventDefaults,
      false
    );

  });

  function preventDefaults(e) {

    e.preventDefault();
    e.stopPropagation();

  }

  // HIGHLIGHT
  [
    "dragenter",
    "dragover",
  ].forEach((eventName) => {

    dropArea.addEventListener(
      eventName,
      () => {

        dropArea.classList.add(
          "highlight"
        );

      },
      false
    );

  });

  // REMOVE HIGHLIGHT
  [
    "dragleave",
    "drop",
  ].forEach((eventName) => {

    dropArea.addEventListener(
      eventName,
      () => {

        dropArea.classList.remove(
          "highlight"
        );

      },
      false
    );

  });

  // HANDLE DROP
  dropArea.addEventListener(
    "drop",
    handleDrop,
    false
  );

}


// =========================================
// HANDLE DROP
// =========================================

function handleDrop(e) {

  const dt = e.dataTransfer;

  const files = dt.files;

  if (files.length > 0) {

    const file = files[0];

    // IMAGE
    if (
      file.type.startsWith(
        "image/"
      )
    ) {

      imageInput.files = files;

      const reader =
        new FileReader();

      reader.onload =
        function (event) {

          previewImage.src =
            event.target.result;

          imagePreviewContainer.style.display =
            "block";

        };

      reader.readAsDataURL(file);

    }

  }

}


// =========================================
// RESET PREVIEW
// =========================================

function resetUploadPreview() {

  if (previewImage) {

    previewImage.src = "";

  }

  if (imagePreviewContainer) {

    imagePreviewContainer.style.display =
      "none";

  }

  if (imageInput) {

    imageInput.value = "";

  }

  if (videoInput) {

    videoInput.value = "";

  }

}


// =========================================
// EXPORT FUNCTIONS
// =========================================

window.uploadPostImage =
  uploadPostImage;

window.uploadPostVideo =
  uploadPostVideo;

window.deleteFile =
  deleteFile;

window.resetUploadPreview =
  resetUploadPreview;