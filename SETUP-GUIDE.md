# Charlie Interactive Book - Setup Guide
# מדריך התקנה - ספר אינטראקטיבי צ'ארלי ומפעל השוקולד

---

## Step 1: Enable GitHub Pages (5 minutes)
## שלב 1: הפעלת GitHub Pages

1. Go to: https://github.com/ny280687/charlie-interactive-book/settings/pages
2. Under **Source**, select **Deploy from a branch**
3. Under **Branch**, select **main** and **/ (root)**
4. Click **Save**
5. Wait 2-3 minutes. Your app will be live at:
   **https://ny280687.github.io/charlie-interactive-book/**

---

## Step 2: Create the Google Sheet (5 minutes)
## שלב 2: יצירת גיליון Google Sheets

1. Go to https://sheets.google.com and create a **new blank spreadsheet**
2. Name it: **Charlie Interactive Book - Student Data**
3. The sheet tabs (Dashboard, Answers, Reports) will be **created automatically** when the first student syncs

---

## Step 3: Set Up Google Apps Script (10 minutes)
## שלב 3: הגדרת Google Apps Script

1. In your Google Sheet, go to **Extensions > Apps Script**
2. Delete any existing code in the editor
3. Open the file `google-apps-script.js` from the GitHub repository
4. **Copy the entire contents** and paste into the Apps Script editor
5. Click the **Save** icon (or Ctrl+S)
6. Click **Deploy > New deployment**
7. Click the gear icon and select **Web app**
8. Set:
   - **Description**: Charlie Interactive Book API
   - **Execute as**: Me
   - **Who has access**: Anyone
9. Click **Deploy**
10. Click **Authorize access** and follow the prompts
    - You may see "Google hasn't verified this app" - click **Advanced > Go to [project name]**
    - Click **Allow**
11. **Copy the Web App URL** (it looks like: `https://script.google.com/macros/s/AKfy.../exec`)

---

## Step 4: Connect the App to Google Sheets (2 minutes)
## שלב 4: חיבור האפליקציה ל-Google Sheets

1. Open the app: https://ny280687.github.io/charlie-interactive-book/
2. Click **Teacher Dashboard** (bottom of start screen)
3. Enter the access key: **28061987**
4. In the **Google Sheets Connection** section at the top:
   - Paste the Web App URL you copied in Step 3
   - Click **Save**
   - Click **Test** to verify the connection
5. You should see: "Connected! Found 0 student(s) in the sheet."

---

## Step 5: Share with Students (2 minutes)
## שלב 5: שיתוף עם תלמידים

Share this link with your students:
**https://ny280687.github.io/charlie-interactive-book/**

Each student needs to:
1. Open the link on their device
2. Enter their name and class
3. Start reading and answering questions

**Important**: Students also need the API URL for their data to sync.
The simplest way: tell them to click **Teacher Dashboard**, enter the key,
paste the URL and save it. Then click Back to return to reading.

Alternatively, you can share the link with a URL parameter:
`https://ny280687.github.io/charlie-interactive-book/?api=YOUR_APPS_SCRIPT_URL`
(This feature can be added in a future update)

---

## How It Works
## איך זה עובד

### For Students:
- Students read chapters, answer questions, and write book reports
- Their progress syncs automatically to Google Sheets every time they save
- They can also export a text report and sync manually with "Sync to Sheets"
- Progress is saved locally too, so they can continue on the same device offline

### For Teachers:
- The Teacher Dashboard shows ALL students from the Google Sheet
- **Students tab**: Click on any student to see their full answers and report
- **Question Analysis tab**: See correct/wrong rates per question across all students
- Click **Refresh** to get the latest data
- Stats at the top show: total students, average score, average progress, completed count

### Google Sheet Structure:
- **Dashboard tab**: One row per student - name, class, last active, scores
- **Answers tab**: Every answer from every student - question, answer, correct/wrong
- **Reports tab**: Book report sections and word banks per student

---

## Troubleshooting
## פתרון בעיות

**"Connection failed" when testing the API:**
- Make sure the Apps Script is deployed as a Web App with "Anyone" access
- Check that you copied the full URL (starts with `https://script.google.com/macros/s/`)
- Try redeploying: Deploy > Manage deployments > Edit > Deploy

**Students don't appear in the dashboard:**
- Students must have the API URL saved in their browser
- They need to answer at least one question for data to sync
- Click Refresh to fetch latest data

**Scores show 0%:**
- MCQ score is calculated only from submitted (locked) chapter quizzes
- Students need to click "Submit Chapter Answers" to lock their answers

---

## Access Key
## מפתח גישה למורה

Teacher Dashboard access key: **28061987**
(Change this in the code if needed - search for TEACHER_KEY in index.html)
