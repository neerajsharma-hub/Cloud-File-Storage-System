# Cloud File Storage System

A student project built with Node.js, Express, HTML, CSS, JavaScript and Supabase Storage.

## Features

- Upload files to a private Supabase Storage bucket
- List stored files
- Download files using short-lived signed URLs
- Delete files from cloud storage
- File-size validation (10 MB default)
- Responsive dashboard UI

## Requirements

- Node.js 18 or later
- A Supabase project
- A private Storage bucket named `cloud-files` (or update `SUPABASE_BUCKET`)

## Setup

1. Extract the ZIP and open this folder in VS Code.
2. Open a terminal in this folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env`.
5. In Supabase Dashboard, open **Project Settings → API** (or API Keys):
   - Copy the Project URL into `SUPABASE_URL`.
   - Copy the **service_role** secret key into `SUPABASE_SERVICE_ROLE_KEY`.
   - Never share this key, put it in frontend code, or commit `.env` to GitHub.
6. Keep the Storage bucket private and set `SUPABASE_BUCKET=cloud-files`.
7. Start the app:

   ```bash
   npm start
   ```

8. Open `http://localhost:3001`.

## Important security notes

- The service-role key is used only by the Express backend. It bypasses Storage RLS policies, so do not expose it in browser JavaScript.
- This starter project is intended for a local student demonstration. Before public deployment or multi-user use, add authentication, per-user authorization, rate limiting, stronger file-type validation, and ownership checks.
- Do not upload sensitive personal documents to a demo project.
- The default maximum upload size is 10 MB and can be changed in `.env`.

## Project structure

```text
cloud-file-storage-system/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```
