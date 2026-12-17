/**
 * Smagtronics Website Leads — Google Sheets Storage & Periodic Email Digest
 *
 * SETUP:
 * 1. Create a Google Sheet under your @smagtronics.com Google Workspace account.
 * 2. Rename Sheet1 tab to: Leads
 * 3. Add headers in Row 1 (A1:H1):
 *    Timestamp | Lead Type | Name | Email | Company | Item / Document | Message | Email Sent
 * 4. Go to Extensions -> Apps Script, delete any starter code, paste this file, and Save.
 * 5. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into GOOGLE_SHEET_WEBHOOK_URL inside:
 *    index.html, smagrack.html, and download.html
 * 7. For periodic emails to sales@smagtronics.com:
 *    In Apps Script -> Triggers (clock icon) -> Add Trigger:
 *    - Choose function: sendPeriodicLeadDigest
 *    - Event source: Time-driven
 *    - Type: Day timer (e.g., 9am to 10am) or Hour timer
 */

const SHEET_NAME = 'Leads';
const RECIPIENT_EMAIL = 'sales@smagtronics.com';

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    const data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date(),
      data.type || 'Website Lead',
      data.name || '',
      data.email || '',
      data.company || '',
      data.item || '',
      data.message || '',
      'NO'
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendPeriodicLeadDigest() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) return;

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const values = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  const pendingRows = [];

  for (let i = 0; i < values.length; i++) {
    if (String(values[i][7]).toUpperCase() !== 'YES') {
      pendingRows.push({ rowIndex: i + 2, data: values[i] });
    }
  }

  if (pendingRows.length === 0) return;

  let htmlBody = `<h3>New Smagtronics Website Leads (${pendingRows.length})</h3>`;
  htmlBody += `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px;">`;
  htmlBody += `<tr style="background:#05162A;color:#fff;"><th>Time</th><th>Type</th><th>Name</th><th>Email</th><th>Company</th><th>Item / Document</th><th>Message</th></tr>`;

  pendingRows.forEach(item => {
    const r = item.data;
    htmlBody += `<tr>
      <td>${r[0]}</td>
      <td>${r[1]}</td>
      <td>${r[2]}</td>
      <td>${r[3]}</td>
      <td>${r[4]}</td>
      <td>${r[5]}</td>
      <td>${r[6]}</td>
    </tr>`;
  });
  htmlBody += `</table><p style="font-size:11px;color:#666;">Logged in Google Sheet: <a href="${ss.getUrl()}">${ss.getName()}</a></p>`;

  MailApp.sendEmail({
    to: RECIPIENT_EMAIL,
    subject: `Smagtronics Lead Digest — ${pendingRows.length} New Inquiry(ies)`,
    htmlBody: htmlBody
  });

  // Mark rows as emailed
  pendingRows.forEach(item => {
    sheet.getRange(item.rowIndex, 8).setValue('YES');
  });
}
