# ✦ Praise Sanctuary AG — Church Management System
### Powered by Firebase · Deployed via GitHub Actions

---

## ⚡ Quick Overview

| What | Details |
|------|---------|
| **Church** | Assemblies of God Praise Sanctuary |
| **Location** | Kwamo, Israel, Praise Sanctuary Road, Ghana |
| **MTN MoMo** | 0546452288 · Assemblies of God Praise Sanctuary |
| **Backend** | Firebase (Auth + Firestore + Storage + Hosting) |
| **Deploy** | GitHub → push to `main` → auto-live in ~60 seconds |
| **Total setup time** | ~25 minutes |

# The public website

The homepage (index.html) is now the church's public website. The staff management system has moved to app.html (also reachable at /app).

To change what the website says, edit one file: js/site/content.js. Service times, the pastors, ministries, giving details, FAQs and verses all live there. Search it for CONFIRM to find details that still need checking before launch.

Sermons, events and gallery photos published in the staff portal appear on the website automatically. If none are published yet, the website uses anything listed in content.js, or shows a friendly "coming soon" message.

Prayer requests sent from the website are saved in Firestore under prayerRequests with source set to website.

Photos go in assets/images/. See the README in that folder.

Visitor features: next service countdown with a live badge during service, add to calendar, dark mode, a larger text button for easier reading, MoMo number copy and *170# dial button, map and directions, WhatsApp chat button (once a number is added), installable on phones, and works offline.

---

## 📋 Setup Checklist

- [ ] Step 1 — Create Firebase project
- [ ] Step 2 — Enable Auth, Firestore, Storage, Hosting
- [ ] Step 3 — Add your config to `js/firebase-init.js` and `public-gallery.html`
- [ ] Step 4 — Create GitHub repo and push code
- [ ] Step 5 — Connect GitHub to Firebase (get service account + token)
- [ ] Step 6 — Add 3 secrets to GitHub
- [ ] Step 7 — Push to `main` → watch it deploy live!
- [ ] Step 8 — Register and promote yourself to Admin

---

# PART 1 — FIREBASE SETUP

## Step 1 · Create a Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"**
3. Name it: `praise-sanctuary-ag`
4. Disable Google Analytics (you can enable later)
5. Click **"Create project"** → wait ~30 seconds → **"Continue"**

---

## Step 2 · Enable Firebase Services

### A) Authentication
1. Left sidebar → **Build** → **Authentication**
2. Click **"Get started"**
3. Click **"Email/Password"** provider
4. Enable **"Email/Password"** (top toggle)
5. Click **Save**

### B) Firestore Database
1. Left sidebar → **Build** → **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in production mode"** (rules are in `firestore.rules`)
4. Select a region close to Ghana — choose **`europe-west1`** (Belgium) or **`us-central1`**
5. Click **"Enable"**

### C) Storage
1. Left sidebar → **Build** → **Storage**
2. Click **"Get started"**
3. Click **"Next"** → choose the same region you picked above
4. Click **"Done"**

### D) Hosting
1. Left sidebar → **Build** → **Hosting**
2. Click **"Get started"** → click **"Next"** → click **"Continue to console"**
3. Your site URL will be: `https://praise-sanctuary-ag.web.app`

---

## Step 3 · Get Your Firebase Config

1. Click the **⚙️ gear icon** (top left) → **"Project settings"**
2. Scroll down to **"Your apps"** section
3. Click **"</>  Web"** icon to register a web app
4. App nickname: `praise-sanctuary-web` → click **"Register app"**
5. You'll see a config block like this:

```javascript
const firebaseConfig = {
  apiKey:            "AIzaSyXXXXXXXXXXXXXXXXXXXX",
  authDomain:        "praise-sanctuary-ag.firebaseapp.com",
  projectId:         "praise-sanctuary-ag",
  storageBucket:     "praise-sanctuary-ag.appspot.com",
  messagingSenderId: "123456789012",
  appId:             "1:123456789012:web:abcdef123456"
};
```

6. Copy this entire config block
7. Click **"Continue to console"**

---

## Step 4 · Add Config to the App

Open **`js/firebase-init.js`** in a text editor.

Find this section near the top:

```javascript
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID"
};
```

**Replace it** with your actual config from Step 3.

Then open **`public-gallery.html`** and do the same — there is an identical config block near the top of the `<script type="module">` tag.

---

# PART 2 — GITHUB SETUP

## Step 5 · Create a GitHub Repository

1. Go to **https://github.com** → sign in
2. Click **"New"** (green button, top left)
3. Repository name: `praise-sanctuary-cms`
4. Set to **Private** (recommended for church data)
5. Click **"Create repository"**

---

## Step 6 · Push Your Code to GitHub

Open a terminal/command prompt in your project folder and run:

```bash
# Initialise Git (if not already done)
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit — Praise Sanctuary AG CMS"

# Connect to GitHub (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/praise-sanctuary-cms.git

# Push to main branch
git branch -M main
git push -u origin main
```

Your code is now on GitHub. ✅

---

# PART 3 — CONNECT GITHUB TO FIREBASE (Auto-Deploy)

## Step 7 · Get Your Firebase Service Account

This is a special key that lets GitHub Actions deploy to your Firebase project.

1. Go to **Firebase Console** → ⚙️ **Project settings** → **"Service accounts"** tab
2. Click **"Generate new private key"**
3. Click **"Generate key"** in the popup
4. A `.json` file downloads — **keep it safe, never commit it to GitHub**
5. Open the file in a text editor — you'll need its contents in the next step

---

## Step 8 · Get Your Firebase CI Token

This token lets the CLI deploy Firestore/Storage rules.

1. Install Firebase CLI on your computer:
   ```bash
   npm install -g firebase-tools
   ```
2. Run:
   ```bash
   firebase login:ci
   ```
3. Your browser opens → sign in with your Google account
4. A long token appears in the terminal — copy it

---

## Step 9 · Add Secrets to GitHub

1. On GitHub, go to your repository
2. Click **Settings** tab → **Secrets and variables** → **Actions**
3. Click **"New repository secret"** and add these 3 secrets:

| Secret Name | Value |
|------------|-------|
| `FIREBASE_SERVICE_ACCOUNT` | The entire contents of the `.json` file from Step 7 |
| `FIREBASE_PROJECT_ID` | Your Firebase project ID (e.g. `praise-sanctuary-ag`) |
| `FIREBASE_TOKEN` | The CI token from Step 8 |

---

## Step 10 · Trigger Your First Deploy

Now push any change to `main` and GitHub will automatically deploy to Firebase!

```bash
# Make a tiny change (add a blank line to README.md), then:
git add .
git commit -m "Trigger first Firebase deploy"
git push
```

**Watch it deploy:**
1. Go to your GitHub repo → **"Actions"** tab
2. You'll see **"🔥 Deploy to Firebase Hosting"** running
3. Green checkmark = deployed! ✅
4. Your live URL: `https://YOUR_PROJECT_ID.web.app`

---

# PART 4 — FIRST-TIME APP SETUP

## Step 11 · Make Yourself Admin

After your app is live:

1. Open your live URL
2. Click **"Register"** and create your account
3. Check your email and verify it
4. Sign in — you'll have `member` role by default
5. Go to **Firebase Console** → **Firestore Database** → **`profiles`** collection
6. Find your document (it has your name)
7. Click **Edit** (pencil icon) on the `role` field
8. Change `"member"` to `"admin"`
9. Click **Update**
10. Sign out of the app and sign back in — you now have full Admin access!

---

## Step 12 · Enable Public Gallery Read (Storage Rules)

1. Go to **Firebase Console** → **Storage** → **Rules**
2. The `storage.rules` file is already deployed — but verify it reads:
```
allow read: if true;  // for gallery images
allow write: if request.auth != null && ...
```

---

# PART 5 — HOW AUTO-DEPLOY WORKS (Day to Day)

```
You edit code locally
        ↓
git add . && git commit -m "description" && git push
        ↓
GitHub detects push to 'main'
        ↓
GitHub Actions runs .github/workflows/firebase-deploy.yml
        ↓
Step 1: Deploys your HTML/CSS/JS to Firebase Hosting
Step 2: Deploys Firestore rules and indexes
Step 3: Deploys Storage rules
        ↓
Your live site is updated in ~60 seconds ✅
```

### Pull Request Previews (Optional — for teams)
If you remove `channelId: live` from the workflow, pull requests get their own preview URL (e.g. `https://praise-sanctuary-ag--pr-5-abc123.web.app`). Great for reviewing changes before they go live.

---

# PART 6 — FIRESTORE DATA STRUCTURE

All your church data is stored in Firestore collections:

| Collection | What it stores |
|-----------|----------------|
| `profiles` | Member records (doc ID = Firebase Auth UID) |
| `transactions` | Offerings, tithes, donations |
| `departments` | All 12 departments (auto-seeded on first admin login) |
| `events` | Church events and services |
| `attendance` | Event attendance records |
| `galleryAlbums` | Photo album metadata |
| `galleryPhotos` | Photo URLs (files in Storage) |
| `expenses` | Church expenditure records |
| `prayerRequests` | Prayer request submissions |
| `sermons` | Sermon records with audio/video links |
| `pledges` | Member pledge tracking |

---

# PART 7 — USER ROLES

| Role | Access |
|------|--------|
| `member` | View dashboard, view members, view events |
| `department_head` | + Record offerings, add events, take attendance, add expenses/sermons |
| `pastor` | + Edit members, manage gallery, view reports, approve expenses |
| `admin` | Full access — user management, delete records, change roles |

**To change a user's role:**
- In the app: Admin → User Management → 🔑 button
- In Firestore: `profiles` → find user → edit `role` field

---

# PART 8 — SECURITY RULES SUMMARY

Firestore rules (`firestore.rules`) enforce:
- **Public read** — only gallery albums/photos marked `isPublic: true`
- **Authenticated read** — all other data requires login
- **Write restrictions** — based on role (member → dept_head → pastor → admin)
- **Own profile** — users can always update their own profile
- **Admin only** — deleting members, changing roles

Storage rules (`storage.rules`) enforce:
- **Public read** — gallery images (needed for `public-gallery.html`)
- **Authenticated write** — only logged-in users can upload
- **Size limit** — 10MB per file

---

# PART 9 — TROUBLESHOOTING

### "Firebase not initialised"
- Check `js/firebase-init.js` — make sure you replaced all `YOUR_*` placeholders with real values
- Do the same in `public-gallery.html`

### GitHub Actions failing
- Check the **Actions** tab → click the failed run → expand steps to see errors
- Most common: missing or wrong secret values
- Re-check `FIREBASE_SERVICE_ACCOUNT` contains the full JSON (including `{` and `}`)

### "Permission denied" errors in Firestore
- Your Firestore rules may not have deployed yet — run `firebase deploy --only firestore:rules` manually
- Or wait for the next push to trigger a deploy

### Photos not uploading
- Check Storage rules are deployed
- Check the file is under 10MB
- Check browser console for the specific error

### "auth/email-already-in-use" on register
- That email already has an account — use Sign In instead

### New user doesn't see Admin features after role change
- They need to **sign out and sign back in** for the new role to take effect

---

# PART 10 — FILE STRUCTURE

```
praise-sanctuary-cms/
│
├── index.html                ← Public church website (homepage)
├── app.html                  ← Staff management system (login + all pages)
├── public-gallery.html       ← Public gallery (no login required)
├── manifest.json             ← PWA manifest (install as mobile app)
├── sw.js                     ← Service worker (offline support)
│
├── firebase.json             ← Firebase Hosting + Firestore + Storage config
├── firestore.rules           ← Firestore security rules
├── firestore.indexes.json    ← Firestore query indexes
├── storage.rules             ← Firebase Storage security rules
├── .firebaserc               ← Firebase project alias
│
├── .github/
│   └── workflows/
│       └── firebase-deploy.yml   ← GitHub Actions auto-deploy
│
├── styles/
│   ├── main.css              ← App styles (maroon/gold church theme)
│   └── auth.css              ← Login/register page styles
│
└── js/
    ├── firebase-init.js      ← 🔥 PUT YOUR FIREBASE CONFIG HERE
    ├── firebase-client.js    ← DB/Auth/Storage helper wrappers
    ├── auth.js               ← Login, register, session management
    ├── app.js                ← Navigation, modals, toasts, receipt printing
    └── pages/
        ├── dashboard.js      ← Home dashboard with KPIs
        ├── members.js        ← Member CRUD management
        ├── offerings.js      ← Tithe/offering recording + MTN MoMo
        └── all-pages.js      ← Departments, Events, Attendance, Gallery,
                              │   Reports, Expenses, Sermons,
                              └── Admin Users, Settings
```

---

## 💰 Ghana Payment Methods

| Method | Details |
|--------|---------|
| **MTN MoMo** | Church number: **0546452288** (Assemblies of God Praise Sanctuary) |
| **Bank Transfer** | GCB, Fidelity, Absa, Ecobank, Stanbic, Zenith, Calbank |
| **Cash** | Works offline — syncs to Firestore when internet returns |

---

## 🆘 Need Help?

- Firebase docs: **https://firebase.google.com/docs**
- GitHub Actions docs: **https://docs.github.com/en/actions**
- Firestore queries: **https://firebase.google.com/docs/firestore/query-data**

---

*Praise Sanctuary AG Church Management System*
*Built for the Kingdom · Powered by Firebase · Auto-deployed from GitHub*
