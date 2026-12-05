# CSEC ASTU Competitive Programming Bootcamp — User & Admin Guide

---

## Part 1: Student (User) Guide

### 1. Navigating the Platform
- **Home (`/`):** Bootcamp overview, 4-week curriculum (`W01`–`W04`), weekly schedule, and top-5 leaderboard preview.
- **Check-In (`/check-in`):** Mark your attendance during live sessions.
- **Progress (`/progress`):** Solve weekly Codeforces/LeetCode problems and build your daily streak.
- **Leaderboard (`/leaderboard`):** View live cohort standings and Top 3 podium.

*(On mobile phones, tap the **menu button (`☰`)** in the top-right corner next to **Check In** to access Progress, Leaderboard, Curriculum, Schedule, and FAQ.)*

---

### 2. Signing In with Google
To prevent anyone from checking in or submitting solutions using another student's ID, you must sign in with your **registered Gmail account** (the email listed for you in the bootcamp roster).
- Once you sign in on `/check-in` or `/progress`, your session stays active across both pages until you close the tab or click **Switch**.

---

### 3. Checking In to a Live Session (`/check-in`)
1. Open `/check-in` (or scan the QR code on the projector to pre-fill the code).
2. Click **Sign in with Google** and choose your registered email.
3. Enter the **6-character code** displayed on the projector or mini-player.
4. Click **Submit Attendance**:
   - **ACCEPTED:** Your attendance is recorded in Google Sheets.
   - **DUPLICATE:** You already checked in for this session (no duplicate entry is added).
   - **WRONG ANSWER:** The code is incorrect, expired, or the attendance window is closed.

---

### 4. Problem Progress Sheet & Daily Streaks (`/progress`)
1. Open `/progress` and sign in with your registered Google account.
2. Filter problems by **`ALL`**, **`WEEK 1`**, **`WEEK 2`**, **`WEEK 3`**, or **`WEEK 4`**.
3. Click any problem title to open it on **Codeforces** or **LeetCode** and solve it.
4. Copy your **submission URL** (must start with `https://codeforces.com/` or `https://leetcode.com/`), paste it into the input box next to the problem, and click **Submit**.

#### How Daily Streaks Work
- **Solve at least 1 problem today:** Your active daily streak increases by **+1** (solving multiple problems on the same day increases `Solved`, while daily streak increments once per day).
- **Miss a full day (East Africa Time, UTC+3):** Your active daily streak resets to **`0`**, while your **Best Streak** is preserved.
- Each submission link can only be used once and each problem can only be credited once per student.

---

### 5. How the Leaderboard Score Works (`/leaderboard`)
Students are ranked automatically using:

```text
score = attendance% + (longest_streak × 10) + (solved × 5)
```

Tie-breakers: **Solved** → **Attendance %** → **Best Streak** → **Name**.

---

## Part 2: Organizer (Admin) Guide

### 1. Logging In (`/admin/login`)
- Open `/admin/login` and enter your organizer passphrase (`NEXT_PUBLIC_ADMIN_PASSPHRASE` / `ADMIN_PASSPHRASE` in `Code.gs`).
- All admin routes (`/admin`, `/admin/analytics`, `/admin/projector`) are protected and redirect unauthenticated users to `/admin/login`.

> **Before going live:** Set a private passphrase in `.env.local` (and Vercel/Netlify environment variables) for `NEXT_PUBLIC_ADMIN_PASSPHRASE`, and set the exact same value for `ADMIN_PASSPHRASE` at the top of `Code.gs` in Google Apps Script (then redeploy `Code.gs` as a New version).

---

### 2. Managing Sessions (`/admin`)
- **Start New Session:**
  - Pick the **Week** (`WEEK 1`–`WEEK 4`), enter the **Topic Name**, **Session Date**, and **Duration**, then click **Start**.
  - This automatically deactivates previous sessions (`is_active = FALSE`) and creates a new active session row in the `Sessions` tab (supporting 1, 2, or multiple sessions in the same week).
- **Rotate Code / Close & Reopen Session:**
  - Click **Rotate** to generate a new 6-character code immediately, or **Close Session** / **Reopen Session** to lock/unlock attendance. Changes sync to Google Sheets.
- **Launch Projector View (`/admin/projector`):**
  - Full-screen lecture-hall display with giant code, countdown ring, live present count, and QR code.

---

### 3. Using the Floating Mini Code Player (While Teaching)
- Click **Pop Out Mini Player** on `/admin` or `/admin/projector`.
- In **Chrome / Edge**, this opens a floating, **always-on-top** window (like a music mini-player) that stays visible over VS Code, slides, or any other app.
- Drag the corners/edges to resize it—the code scales automatically.
- Use the **QR** button inside the mini-player to switch between the 6-character code and the scannable QR code, or **Rotate** to refresh the code on the fly.

---

### 4. Adding Practice Problems (`/admin`)
- Scroll to **Add Practice Problem (Progress Sheet)** on `/admin`.
- Select **Week** (`WEEK 1`–`WEEK 4`), enter **Problem Title**, select **Platform** (`Codeforces` or `LeetCode`) and **Difficulty**, paste the **Problem URL**, and click **Add Problem**.
- It immediately writes to the `Problems` tab and appears on `/progress`.

---

### 5. Analytics & Google Sheet Management (`/admin/analytics`)
- View live **Avg Attendance Rate**, **Total Check-Ins**, **5+ Day Streaks**, **At-Risk Students**, **Attendance Rate per Session**, **Weekly Trend**, and the **36-Day Activity Heatmap**.
- **Direct Sheet Control (`Students`, `Sessions`, `Attendance`, `Problems`, `Submissions`):**
  - To add/edit students, edit the `Students` tab directly (make sure `email` matches their Gmail).
  - To reject a fake submission link, change its `status` in the `Submissions` tab from `Verified` to `Rejected`—the student's `solved` count updates automatically.

---

## Part 3: GitHub & Deployment Checklist

1. **Initialize Git & Push to GitHub:**
   - `.gitignore` already excludes `.env*` (except `.env.example`), `node_modules/`, and `.next/`.
   - Run `git init`, `git add .`, `git commit -m "Initial bootcamp platform"`, and push to your GitHub repository.
2. **Deploy on Vercel (or Netlify):**
   - Import the GitHub repository and add these **Environment Variables** in project settings:
     - `NEXT_PUBLIC_APPS_SCRIPT_URL`
     - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
     - `NEXT_PUBLIC_ADMIN_PASSPHRASE`
3. **Update Google Cloud Console (OAuth):**
   - Go to **APIs & Services → OAuth consent screen** and click **Publish App** so all students can sign in.
   - Go to **Credentials → your OAuth Web Client ID → Authorized JavaScript origins** and add your deployed production URL (e.g. `https://your-site.vercel.app`).
