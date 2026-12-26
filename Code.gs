/**
 * Google Apps Script Web App for "Smart Form Website with AI"
 * Sheet Columns: Date | Name | Email | Choice | Message | AI Summary
 *
 * Setup:
 * 1. Create a Google Sheet and name the tab "Responses" (or update SHEET_NAME).
 * 2. Put headers in Row 1: Date | Name | Email | Choice | Message | AI Summary
 * 3. Open Extensions -> Apps Script, paste this code, and save.
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into GOOGLE_SHEETS_WEBHOOK_URL in your environment.
 */

const SHEET_NAME = "Responses";

function getOrInitSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Date", "Name", "Email", "Choice", "Message", "AI Summary"]);
  }
  return sheet;
}

function doPost(e) {
  try {
    const sheet = getOrInitSheet();
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const payload = JSON.parse(raw);
    const rowObj = payload.row || payload.record || payload;

    const dateVal = rowObj.Date || rowObj.date || new Date().toISOString();
    const nameVal = rowObj.Name || rowObj.name || "";
    const emailVal = rowObj.Email || rowObj.email || "";
    const choiceVal = rowObj.Choice || rowObj.choice || "";
    const messageVal = rowObj.Message || rowObj.message || "";
    const summaryVal =
      rowObj["AI Summary"] || rowObj.aiSummary || "Summary unavailable; response saved.";

    sheet.appendRow([
      String(dateVal),
      String(nameVal),
      String(emailVal),
      String(choiceVal),
      String(messageVal),
      String(summaryVal),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const sheet = getOrInitSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, rows: [] })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const values = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    const rows = values.map(function (r, idx) {
      return {
        id: "sheet-" + (idx + 2),
        Date: String(r[0] || ""),
        Name: String(r[1] || ""),
        Email: String(r[2] || ""),
        Choice: String(r[3] || ""),
        Message: String(r[4] || ""),
        "AI Summary": String(r[5] || "Summary unavailable; response saved."),
      };
    });

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, rows: rows })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
