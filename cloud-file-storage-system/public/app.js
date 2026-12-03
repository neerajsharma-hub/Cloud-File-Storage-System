const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("fileInput");
const fileLabel = document.getElementById("fileLabel");
const uploadButton = document.getElementById("uploadButton");
const message = document.getElementById("message");
const filesList = document.getElementById("filesList");
const fileCount = document.getElementById("fileCount");
const refreshButton = document.getElementById("refreshButton");
const dropZone = document.getElementById("dropZone");
const supabaseClient = window.supabase.createClient(
    "https://fsugmaxzahemnmduprdc.supabase.co",
    "sb_publishable_5CT3U2bzJgzPyPzFLy6TrQ_RH6CZNTj"

);

function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function formatBytes(bytes) {
  if (bytes == null) return "Size unavailable";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

fileInput.addEventListener("change", () => {
  fileLabel.textContent = fileInput.files[0]
    ? `${fileInput.files[0].name} · ${formatBytes(fileInput.files[0].size)}`
    : "PDF, image, document or other file";
});

["dragenter", "dragover"].forEach(eventName => dropZone.addEventListener(eventName, event => {
  event.preventDefault();
  dropZone.classList.add("dragover");
}));
["dragleave", "drop"].forEach(eventName => dropZone.addEventListener(eventName, event => {
  event.preventDefault();
  dropZone.classList.remove("dragover");
}));
dropZone.addEventListener("drop", event => {
  if (event.dataTransfer.files.length) {
    fileInput.files = event.dataTransfer.files;
    fileInput.dispatchEvent(new Event("change"));
  }
});

async function loadFiles() {
  filesList.innerHTML = '<div class="empty-state"><span>◌</span><strong>Loading files…</strong></div>';
  try {
    const { data: { session } } = await supabaseClient.auth.getSession();

if (!session) throw new Error("Please login first");

const response = await fetch("/api/files", {
    headers: {
        Authorization: `Bearer ${session.access_token}`
    }
});
    const result = await response.json();
    if (!response.ok) throw new Error(result.details || result.error || "Could not load files.");
    const files = result.files || [];
    fileCount.textContent = files.length;

    if (!files.length) {
      filesList.innerHTML = '<div class="empty-state"><span>☁</span><strong>No files yet</strong><p>Upload your first file to see it here.</p></div>';
      return;
    }

    filesList.innerHTML = files.map(file => `
      <article class="file-row">
        <div class="file-icon">▤</div>
        <div class="file-info">
          <div class="file-name">${escapeHtml(file.name)}</div>
          <div class="file-meta">${formatBytes(file.size)} · ${escapeHtml(file.contentType || "File")}</div>
        </div>
        <div class="file-actions">
         <button type="button" data-download="${escapeHtml(file.name)}">Download</button>
          <button type="button" data-delete="${escapeHtml(file.name)}">Delete</button>
        </div>
      </article>
    `).join("");
  } catch (error) {
    filesList.innerHTML = `<div class="empty-state"><strong>Could not load files</strong><p>${escapeHtml(error.message)}</p></div>`;
  }
}

uploadForm.addEventListener("submit", async event => {
  event.preventDefault();
  const file = fileInput.files[0];
  if (!file) return showMessage("Please choose a file first.", "error");
  if (file.size > 10 * 1024 * 1024) return showMessage("File is larger than the 10 MB limit.", "error");

  uploadButton.disabled = true;
  uploadButton.textContent = "Uploading…";
  showMessage("Uploading your file to cloud storage…");

  try {
    const formData = new FormData();
    formData.append("file", file);
   const { data: { session } } = await supabaseClient.auth.getSession();

if (!session) throw new Error("Please login first");

const response = await fetch("/api/files", {
    method: "POST",
    headers: {
        Authorization: `Bearer ${session.access_token}`
    },
    body: formData
});
    const result = await response.json();
    if (!response.ok) throw new Error(result.details || result.error || "Upload failed.");
    showMessage("File uploaded to Supabase cloud successfully.", "success");
    uploadForm.reset();
    fileLabel.textContent = "PDF, image, document or other file";
    await loadFiles();
  } catch (error) {
    showMessage(error.message, "error");
  } finally {
    uploadButton.disabled = false;
    uploadButton.textContent = "Upload to cloud";
  }
});

filesList.addEventListener("click", async event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const name = button.dataset.delete;
  if (!confirm(`Delete "${name}" from cloud storage?`)) return;

  button.disabled = true;
  try {
   const { data: { session } } = await supabaseClient.auth.getSession();

if (!session) throw new Error("Please login first");

const response = await fetch(`/api/files/${encodeURIComponent(name)}`, {
    method: "DELETE",
    headers: {
        Authorization: `Bearer ${session.access_token}`
    }
});
    const result = await response.json();
    if (!response.ok) throw new Error(result.details || result.error || "Delete failed.");
    showMessage("File deleted from cloud storage.", "success");
    await loadFiles();
  } catch (error) {
    showMessage(error.message, "error");
    button.disabled = false;
  }
});
filesList.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-download]");
    if (!button) return;

    const name = button.dataset.download;

    try {
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (!session) throw new Error("Please login first");

        const response = await fetch(
            `/api/files/${encodeURIComponent(name)}/download`,
            {
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        if (!response.ok) throw new Error("Download failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();

        URL.revokeObjectURL(url);
    } catch (error) {
        showMessage(error.message, "error");
    }
});
refreshButton.addEventListener("click", loadFiles);
loadFiles();



// SIGNUP
document.getElementById("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "Account created! Check your email for verification.";
        e.target.reset();
    }
});

// LOGIN
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "Login successful! Welcome to Cloud File Storage.";
    }
});
// LOGOUT
document.getElementById("logoutButton").addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    } else {
        alert("Logout successful!");
        location.reload();
    }
});
