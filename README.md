# Smart Form Website with AI (School Event Registration)

A Next.js (App Router) + TypeScript + Tailwind CSS web application that collects **School Event Registration** responses, generates a **1–2 sentence AI summary** using `@google/genai` (`gemini-2.5-flash`), appends rows (`Date`, `Name`, `Email`, `Choice`, `Message`, `AI Summary`) to a **Google Sheet** (with a seamless local JSON fallback if no webhook URL is configured yet), and protects the `/admin` dashboard behind a password.

## Features Built
1. **Form Page (`/`)**:
   - Fields: Full Name, Email Address, Event Choice dropdown, and a multi-line Message box.
   - Client + server validation with clear error messages when required fields are missing or invalid.
   - Confirmation ("Thank you") message showing the saved entry and generated AI summary.
   - Mobile-first responsive layout.
2. **Google Sheet Integration (`google-apps-script/Code.gs` + `src/lib/storage.ts`)**:
   - Exact columns: `Date`, `Name`, `Email`, `Choice`, `Message`, `AI Summary`.
   - Automatically appends a new row on every submission and falls back gracefully to local JSON storage (`data/submissions.json`, git-ignored) if `GOOGLE_SHEETS_WEBHOOK_URL` is not set or temporarily unreachable.
3. **AI Summary (`src/lib/gemini.ts`)**:
   - Sends the message to Gemini (`gemini-2.5-flash`) via `@google/genai` on the server to write a concise **1–2 sentence** summary.
   - If Gemini fails or `GEMINI_API_KEY` is not set, saves `"Summary unavailable; response saved."` while still saving the form submission.
4. **Admin Panel (`/admin`)**:
   - Gated behind `ADMIN_PASSWORD` verified via `/api/admin/submissions`.
   - Displays total response count, search/filter box across all fields and AI summaries, and a responsive table of responses.

## Local Development
1. Extract the zip archive and open the project folder.
2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000` for the form and `http://localhost:3000/admin` for the admin panel.

## Publishing to GitHub & Hosting on Vercel
1. **Verify no secrets are tracked**: `.env`, `.env*.local`, and `/data` are listed in `.gitignore`. Never put real API keys or passwords inside source files.
2. Push your repository to **GitHub**.
3. Import the GitHub repository into **Vercel** and add these **Environment Variables** in Vercel Project Settings:
   - `GEMINI_API_KEY`
   - `ADMIN_PASSWORD`
   - `GOOGLE_SHEETS_WEBHOOK_URL` (optional; deployed from `google-apps-script/Code.gs`)
4. Deploy on Vercel.
