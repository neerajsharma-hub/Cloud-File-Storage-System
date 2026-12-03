require("dotenv").config();

const express = require("express");
const multer = require("multer");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = Number(process.env.PORT || 3001);
const BUCKET = process.env.SUPABASE_BUCKET || "cloud-files";
const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB || 10);

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Configure your .env file.");
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const storage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function safeName(name) {
  return path.basename(name).replace(/[^\w.\- ()]/g, "_").slice(0, 180) || "file";
}

function sendSupabaseError(res, error, fallback) {
  console.error(fallback, error);
  return res.status(500).json({ error: fallback, details: error.message || String(error) });
}
// AUTHENTICATION MIDDLEWARE
async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Please login first"
        });
    }

    const token = authHeader.split(" ")[1];

    const { data: { user }, error } =
        await supabase.auth.getUser(token);

    if (error || !user) {
        return res.status(401).json({
            error: "Invalid or expired session"
        });
    }

    req.user = user;
    next();
}
app.get("/api/files", requireAuth, async (req, res) => {
  res.json({ ok: true, bucket: BUCKET });
});

app.get("/api/files", async (_req, res) => {
  const { data, error } = await supabase.storage.from(BUCKET).list("", {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" }
  });
  if (error) return sendSupabaseError(res, error, "Could not load files.");
  const files = (data || [])
    .filter(item => item.name && item.id)
    .map(item => ({
      name: item.name,
      size: item.metadata?.size ?? null,
      contentType: item.metadata?.mimetype ?? "application/octet-stream",
      createdAt: item.created_at || item.updated_at || null
    }));
  res.json({ files });
});

app.post("/api/files", requireAuth, storage.single("file"), async (req, res) => {{
  if (!req.file) return res.status(400).json({ error: "Please choose a file first." });

  const originalName = safeName(req.file.originalname);
  const objectName = `${Date.now()}-${originalName}`;

  const { error } = await supabase.storage.from(BUCKET).upload(objectName, req.file.buffer, {
    contentType: req.file.mimetype || "application/octet-stream",
    upsert: false
  });

  if (error) return sendSupabaseError(res, error, "Upload failed.");
  res.status(201).json({ message: "File uploaded to cloud successfully.", name: objectName });
});
app.get("/api/files/:name/download", requireAuth, async (req, res) => {
  const name = safeName(req.params.name);
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(name, 60);
  if (error) return sendSupabaseError(res, error, "Could not create download link.");
  res.redirect(data.signedUrl);
});

app.delete("/api/files/:name", requireAuth, async (req, res) => {apiapi
  const name = saapi
  Name(req.params.name);
  const { error } = await supabase.storage.from(BUCKET).remove([name]);
  if (error) return sendSupabaseError(res, error, "Delete failed.");
  res.json({ message: "File deleted successfully." });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Cloud File Storage running at http://localhost:${PORT}`);
});
