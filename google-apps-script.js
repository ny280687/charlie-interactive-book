/**
 * Charlie Interactive Book - Google Apps Script Backend
 *
 * SETUP INSTRUCTIONS:
 * 1. Open a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire file
 * 4. Click "Deploy" > "New deployment"
 * 5. Type: "Web app"
 * 6. Execute as: "Me"
 * 7. Who has access: "Anyone"
 * 8. Click "Deploy" and authorize when prompted
 * 9. Copy the Web App URL
 * 10. In the Charlie app, go to Teacher Dashboard > Setup > paste the URL
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === "sync") {
      syncStudentData(data);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    var action = e.parameter.action;
    if (action === "students") {
      return getStudentsData();
    }
    return ContentService.createTextOutput(JSON.stringify({ error: "unknown action" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function ensureSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function syncStudentData(data) {
  /* ---- Dashboard tab ---- */
  var dashboard = ensureSheet("Dashboard", [
    "Student Name", "Class", "Last Active",
    "Chapters Done", "MCQ Score %", "Questions Answered",
    "Total Questions"
  ]);

  var vals = dashboard.getDataRange().getValues();
  var row = -1;
  for (var i = 1; i < vals.length; i++) {
    if (vals[i][0] === data.studentName && vals[i][1] === data.studentClass) {
      row = i + 1;
      break;
    }
  }

  var rowData = [
    data.studentName,
    data.studentClass,
    new Date().toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" }),
    data.chaptersCompleted || 0,
    data.mcqScore || 0,
    data.questionsAnswered || 0,
    data.totalQuestions || 0
  ];

  if (row > 0) {
    dashboard.getRange(row, 1, 1, 7).setValues([rowData]);
  } else {
    dashboard.appendRow(rowData);
  }

  /* ---- Answers tab ---- */
  if (data.answers && data.answers.length > 0) {
    var answers = ensureSheet("Answers", [
      "Student Name", "Class", "Question ID", "Question",
      "Level", "Type", "Student Answer", "Correct Answer",
      "Is Correct", "Timestamp"
    ]);

    // Delete old rows for this student
    var aVals = answers.getDataRange().getValues();
    for (var j = aVals.length - 1; j >= 1; j--) {
      if (aVals[j][0] === data.studentName && aVals[j][1] === data.studentClass) {
        answers.deleteRow(j + 1);
      }
    }

    // Write current answers
    var now = new Date().toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" });
    var newRows = data.answers.map(function (a) {
      return [
        data.studentName, data.studentClass,
        a.questionId, a.questionText, a.level, a.type,
        a.studentAnswer, a.correctAnswer || "",
        a.isCorrect === "" ? "" : (a.isCorrect ? "Yes" : "No"),
        now
      ];
    });
    if (newRows.length > 0) {
      answers.getRange(answers.getLastRow() + 1, 1, newRows.length, 10).setValues(newRows);
    }
  }

  /* ---- Reports tab ---- */
  if (data.report) {
    var reports = ensureSheet("Reports", [
      "Student Name", "Class", "Setting", "Characters",
      "Plot", "Themes", "Dilemma", "Message",
      "Reflection", "Word Bank", "Timestamp"
    ]);

    var rVals = reports.getDataRange().getValues();
    var rRow = -1;
    for (var k = 1; k < rVals.length; k++) {
      if (rVals[k][0] === data.studentName && rVals[k][1] === data.studentClass) {
        rRow = k + 1;
        break;
      }
    }

    var wb = (data.wordBank || []).map(function (w) {
      return w.word + " = " + w.he;
    }).join(", ");

    var repData = [
      data.studentName, data.studentClass,
      data.report.setting || "", data.report.characters || "",
      data.report.plot || "", data.report.themes || "",
      data.report.dilemma || "", data.report.message || "",
      data.report.reflection || "", wb,
      new Date().toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })
    ];

    if (rRow > 0) {
      reports.getRange(rRow, 1, 1, 11).setValues([repData]);
    } else {
      reports.appendRow(repData);
    }
  }
}

function getStudentsData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var result = { students: [], answers: [], reports: [] };

  var dashboard = ss.getSheetByName("Dashboard");
  if (dashboard && dashboard.getLastRow() > 1) {
    var dVals = dashboard.getRange(2, 1, dashboard.getLastRow() - 1, 7).getValues();
    dVals.forEach(function (r) {
      result.students.push({
        name: r[0], class: r[1], lastActive: r[2],
        chaptersCompleted: r[3], mcqScore: r[4],
        questionsAnswered: r[5], totalQuestions: r[6]
      });
    });
  }

  var answers = ss.getSheetByName("Answers");
  if (answers && answers.getLastRow() > 1) {
    var aVals = answers.getRange(2, 1, answers.getLastRow() - 1, 10).getValues();
    aVals.forEach(function (r) {
      result.answers.push({
        studentName: r[0], class: r[1], questionId: r[2],
        question: r[3], level: r[4], type: r[5],
        studentAnswer: r[6], correctAnswer: r[7],
        isCorrect: r[8], timestamp: r[9]
      });
    });
  }

  var reports = ss.getSheetByName("Reports");
  if (reports && reports.getLastRow() > 1) {
    var rVals = reports.getRange(2, 1, reports.getLastRow() - 1, 11).getValues();
    rVals.forEach(function (r) {
      result.reports.push({
        studentName: r[0], class: r[1],
        setting: r[2], characters: r[3], plot: r[4],
        themes: r[5], dilemma: r[6], message: r[7],
        reflection: r[8], wordBank: r[9], timestamp: r[10]
      });
    });
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
