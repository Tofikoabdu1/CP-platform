# CSEC ASTU Bootcamp — Google Sheets & Student Auth Implementation Guide

This guide explains how to replace the demo data in `lib/bootcamp-data.ts` with **real Google Sheets data** and add **Google Sign-In authentication** for students—with **no backend server** required.

---

## Architecture Overview

```text
Next.js Frontend (Browser)
  ├── Google Identity Services (Student signs in → gets signed Google idToken)
  └── fetch() ──► Google Apps Script Web App (doGet / doPost)
                      ├── Verifies Google idToken & student email
                      ├── Validates rotating session code
                      └── Reads & writes Google Sheet tabs (Students, Sessions, Attendance)
```

Why this works without a backend:
- **Google Sign-In** proves who the student is (`email`), so nobody can check in using someone else's Student ID.
- **Google Apps Script** runs inside your Google account as a free serverless endpoint (`doGet` / `doPost`) with direct read/write access to your Google Sheet—no API keys or service-account secrets exposed in the browser.

---

## Step 1: Create the Google Sheet

Create a new Google Sheet named **`CSEC ASTU CP Bootcamp`** with **3 tabs**:

### Tab 1: `Students`
| `student_id` | `name` | `email` | `handle` | `solved` | `badge` | `status` | `attendance_pct` | `streak` |
|---|---|---|---|---|---|---|---|---|
| `UGR/23104/13` | `Abebe Kebede` | `abebe@gmail.com` | `abebe_dp` | `142` | `EtCPC Finalist` | `Active` | `=IFERROR(ROUND(COUNTIF(Attendance!C:C, A2)/COUNTA(Sessions!A2:A)*100), 0)` | `0` |

> **Important:** The `email` column must match the Google account each student will use to sign in.

### Tab 2: `Sessions`
| `session_id` | `week_label` | `session_number` | `topic` | `date_label` | `date_iso` | `duration` | `location` | `code` | `is_active` | `capacity` | `rotation_interval` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `ses-w1-01` | `WEEK 1` | `1` | `Inputs, Outputs & Lists` | `Sat, Oct 12` | `2026-10-12` | `90 min` | `B-508 Lab 2` | `X9K2M4` | `TRUE` | `120` | `30` |

### Tab 3: `Attendance`
Leave row 2+ empty; Apps Script will append rows automatically on check-in:
| `timestamp` | `session_id` | `student_id` | `student_name` | `email` |
|---|---|---|---|---|

---

## Step 1B: Gemini Prompt to Generate Your `Students` Sheet

Yes—using Gemini to format your raw student list (from a Google Form, Excel sheet, or Telegram list) into a clean CSV for the `Students` tab is a great time-saver. Just verify the generated emails and `UGR/...` IDs before importing.

Copy and paste this prompt into Gemini alongside your raw student list:

```text
You are formatting a student roster for a Google Sheets attendance system for the CSEC ASTU Competitive Programming Bootcamp.

Convert the raw student data I provide below into a clean CSV table with these exact column headers in this exact order:
student_id,name,email,handle,solved,badge,status

Rules:
1. student_id: Keep the exact university ID format (e.g., UGR/25412/14). Trim extra spaces.
2. name: Title Case full name.
3. email: Lowercase email address, trimmed of spaces. If any row is missing an email, put MISSING_EMAIL so I can fix it manually.
4. handle: Codeforces handle if provided; otherwise leave blank.
5. solved: Integer number of solved problems if provided; otherwise 0.
6. badge: If provided keep it; otherwise "Participant".
7. status: Default to "Active".
8. Remove duplicate rows (keep the latest entry if the same student_id or email appears twice).
9. Output ONLY a valid CSV code block ready to download or paste into Google Sheets, and list any rows with missing emails or malformed IDs below the CSV.

Here is the raw student data:
[PASTE YOUR RAW STUDENT LIST HERE]
```

To import in Google Sheets: **File → Import → Upload** (or paste into `Students` starting at cell `A1`).

---

## Step 2: Set Up Google Sign-In (OAuth Client ID)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create/select a project.
2. Open **APIs & Services → OAuth consent screen**:
   - Choose **External**, fill in App Name (`CSEC ASTU Bootcamp`), User Support Email, and Developer Contact Email.
   - Add scopes: `email`, `profile`, `openid`.
   - While in Testing mode, add test users, or click **Publish App** so all bootcamp students can sign in.
3. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (for local development)
     - Your deployed site URL (e.g., `https://your-bootcamp-site.vercel.app`)
   - Copy the **Client ID** (looks like `123456789-xxxx.apps.googleusercontent.com`).

---

## Step 3: Deploy the Google Apps Script (`Code.gs`)

In your Google Sheet, click **Extensions → Apps Script**, replace the default code with the script below, and update `ADMIN_PASSPHRASE` to match your admin passphrase:

```javascript
const ADMIN_PASSPHRASE = 'csec-astu-2026';

function getSheet(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map((h) => String(h).trim());
  return data.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function verifyGoogleToken(idToken) {
  const res = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true }
  );
  if (res.getResponseCode() !== 200) return null;
  const info = JSON.parse(res.getContentText());
  if (!info.email || info.email_verified !== 'true') return null;
  return String(info.email).toLowerCase().trim();
}

// GET: Fetch students, active session, and recent check-in feed
function doGet() {
  const students = sheetToObjects(getSheet('Students')).map((s) => ({
    id: String(s.student_id || ''),
    name: String(s.name || ''),
    email: String(s.email || '').toLowerCase().trim(),
    handle: String(s.handle || ''),
    solved: Number(s.solved || 0),
    attendancePct: Number(s.attendance_pct || 0),
    streak: Number(s.streak || 0),
    longestStreak: Number(s.streak || 0),
    badge: String(s.badge || 'Participant'),
    status: String(s.status || 'Active'),
  }));

  const sessions = sheetToObjects(getSheet('Sessions'));
  const current = sessions[sessions.length - 1] || null;
  const attendance = sheetToObjects(getSheet('Attendance'));

  const currentFeed = current
    ? attendance
        .filter((a) => String(a.session_id) === String(current.session_id))
        .reverse()
        .slice(0, 30)
        .map((a, idx) => ({
          id: `att-${idx}-${a.student_id}`,
          studentId: String(a.student_id),
          studentName: String(a.student_name),
          timestamp: String(a.timestamp),
          sessionId: String(a.session_id),
        }))
    : [];

  return jsonResponse({
    ok: true,
    students,
    session: current
      ? {
          id: String(current.session_id),
          weekLabel: String(current.week_label),
          sessionNumber: Number(current.session_number),
          topic: String(current.topic),
          dateLabel: String(current.date_label),
          dateIso: String(current.date_iso),
          duration: String(current.duration),
          location: String(current.location),
          code: String(current.code).toUpperCase(),
          isActive: String(current.is_active).toUpperCase() === 'TRUE',
          capacity: Number(current.capacity || 120),
          basePresentCount: currentFeed.length,
          rotationInterval: Number(current.rotation_interval || 30),
        }
      : null,
    feed: currentFeed,
  });
}

// POST: Handle authenticated student check-in and admin session updates
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const body = JSON.parse(e.postData.contents || '{}');

    if (body.action === 'checkin') {
      const email = verifyGoogleToken(body.idToken || '');
      if (!email) {
        return jsonResponse({ ok: false, type: 'unauthorized', message: 'Invalid Google sign-in.' });
      }

      const students = sheetToObjects(getSheet('Students'));
      const student = students.find(
        (s) => String(s.email || '').toLowerCase().trim() === email
      );
      if (!student) {
        return jsonResponse({
          ok: false,
          type: 'not_registered',
          message: `Email ${email} is not registered in the Students sheet.`,
        });
      }

      const sessions = sheetToObjects(getSheet('Sessions'));
      const current = sessions[sessions.length - 1];
      if (!current || String(current.is_active).toUpperCase() !== 'TRUE') {
        return jsonResponse({ ok: false, type: 'wrong', message: 'Attendance window is closed.' });
      }

      const submittedCode = String(body.code || '').toUpperCase().trim();
      if (submittedCode !== String(current.code).toUpperCase().trim()) {
        return jsonResponse({
          ok: false,
          type: 'wrong',
          studentName: student.name,
          studentId: student.student_id,
          message: 'Incorrect or expired session code.',
        });
      }

      const attSheet = getSheet('Attendance');
      const existing = sheetToObjects(attSheet).find(
        (a) =>
          String(a.session_id) === String(current.session_id) &&
          String(a.student_id) === String(student.student_id)
      );

      if (existing) {
        return jsonResponse({
          ok: true,
          type: 'duplicate',
          studentName: student.name,
          studentId: student.student_id,
          timestamp: String(existing.timestamp),
          streak: Number(student.streak || 0),
          weekLabel: String(current.week_label),
          message: 'Already checked in for this session.',
        });
      }

      const nowStr = Utilities.formatDate(new Date(), 'Africa/Addis_Ababa', 'HH:mm:ss');
      attSheet.appendRow([
        nowStr,
        current.session_id,
        student.student_id,
        student.name,
        email,
      ]);

      return jsonResponse({
        ok: true,
        type: 'accepted',
        studentName: student.name,
        studentId: student.student_id,
        timestamp: nowStr,
        streak: Number(student.streak || 0) + 1,
        weekLabel: String(current.week_label),
      });
    }

    // Admin actions (rotate code / toggle session)
    if (body.passphrase !== ADMIN_PASSPHRASE) {
      return jsonResponse({ ok: false, message: 'Unauthorized admin action.' });
    }

    const sesSheet = getSheet('Sessions');
    const lastRow = sesSheet.getLastRow();
    if (body.action === 'updateCode' && lastRow >= 2) {
      sesSheet.getRange(lastRow, 9).setValue(String(body.code).toUpperCase());
      return jsonResponse({ ok: true });
    }
    if (body.action === 'toggleActive' && lastRow >= 2) {
      sesSheet.getRange(lastRow, 10).setValue(body.isActive ? 'TRUE' : 'FALSE');
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, message: 'Unknown action.' });
  } finally {
    lock.releaseLock();
  }
}
```

### Deploy the Script
1. Click **Deploy → New deployment**.
2. Select type **Web app**.
3. Set **Execute as**: `Me`.
4. Set **Who has access**: `Anyone`.
5. Click **Deploy**, authorize permissions, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> **CORS Note:** When calling `doPost` from the browser, send `Content-Type: text/plain;charset=utf-8` (not `application/json`) so the browser skips the CORS preflight `OPTIONS` request, which Google Apps Script does not support.

---

## Step 4: Wire Up the Next.js Frontend

### 1. Add Environment Variables
Create `.env.local` in the project root:

```env
NEXT_PUBLIC_APPS_SCRIPT_URL="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"
```

### 2. Load Google Identity Services in `app/layout.tsx`
Add `next/script` inside `<body ...>` in [app/layout.tsx](file:///c:/Bootcamp_platform/app/layout.tsx):

```tsx
import Script from 'next/script';
// ...
<Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
```

### 3. Sync `lib/bootcamp-store.tsx` with Google Sheets
In [lib/bootcamp-store.tsx](file:///c:/Bootcamp_platform/lib/bootcamp-store.tsx):
- On mount (`useEffect`), `fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL!)` to load real `students`, `session`, and `feed` into state (replacing `INITIAL_LEADERBOARD_STUDENTS`, `INITIAL_ANALYTICS_ROSTER`, `INITIAL_SESSION`, and `INITIAL_CHECK_IN_FEED`).
- Poll every `5–10s` on `/admin` and `/admin/projector` so live check-ins from students appear automatically on the projector and admin feed.
- Update `submitCheckIn` to accept `(idToken: string, code: string)` and `POST` to `NEXT_PUBLIC_APPS_SCRIPT_URL` with `headers: { 'Content-Type': 'text/plain;charset=utf-8' }`.
- Update `rotateCodeNow` and `toggleSessionActive` to `POST` the new code/status to Apps Script so students checking in validate against the same code shown on `/admin/projector`.

### 4. Require Google Sign-In in `components/StudentCheckInView.tsx`
In [components/StudentCheckInView.tsx](file:///c:/Bootcamp_platform/components/StudentCheckInView.tsx):
- Render a Google Sign-In button using `window.google.accounts.id.initialize({ client_id, callback })` and `renderButton(...)` when the student is not signed in yet.
- Once signed in, store the `idToken` (and decoded `email` / `name`) in component state or `sessionStorage`.
- Replace the editable `studentId` input with a read-only badge showing the signed-in student's Google account (so they cannot type another student's ID).
- On submit, pass `(idToken, code)` to `submitCheckIn` and route to `/check-in/states` based on the Apps Script response (`accepted`, `duplicate`, or `wrong`).

---

## Step 5: Verification Checklist

1. **Unauthenticated check-in blocked:** Verify the check-in submit button is disabled/hidden until the student signs in with Google.
2. **Valid check-in:** Sign in with a registered email in `Students`, enter the active `Sessions` code, and verify a new row appears in the `Attendance` tab.
3. **Duplicate check-in:** Submit again for the same session and verify Apps Script returns `duplicate` without adding a second row.
4. **Wrong code / closed session:** Enter a wrong code or set `is_active` to `FALSE` and verify `wrong` is returned.
5. **Unregistered email:** Sign in with an email not in `Students` and verify `not_registered` is shown clearly.
