/**
 * A Math hub -> Star Tracker sync (Google Apps Script)
 *
 * Paste this into the Star Tracker spreadsheet: Extensions > Apps Script.
 * Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 * Send the web app URL (ends in /exec) so it can be added to progress.js.
 *
 * Every time a signed-in student finishes a Test yourself, the hub sends
 *   { name, cls, col: "11A", stars: 1-3, pct, app, part, when }
 * The class tells the level: its first digit is the Secondary level, so 4E1 goes
 * to the tabs starting "S4" and 1C2 to the tabs starting "S1".
 * This script looks through those tabs whose name ends in " data", finds the
 * header row containing that column (e.g. 11A) and the student's row by name,
 * and writes the stars only if they beat what is already there (best score kept).
 * If the name or the column is not found, nothing is changed.
 *
 * The E Math hub sends the same, except that Sec 4 E Math topics use col "E1" to "E6"
 * (the S4 tab is shared with A Math, whose chapters use 1A, 2A, ...). Sec 1 to 3 E Math use 1A, 2A, ...
 *
 * The G1 Computing hub (wenjunthenwj.github.io/g1-computing) sends the same thing plus
 *   subject: "G1 Comp", and col is the homework's column header: a Mark My Sheet exercise
 *   such as "PHONEBILL", or a Theory Tester topic tab such as "Theory Excel".
 * With a subject, only the " data" tabs whose name contains it are searched ("S4 G1 Comp data"),
 * whatever class the student typed.
 */

var HEADER_SEARCH_ROWS = 10;   // header row ("Name", "11A", ...) is within the first 10 rows
var LOG_SHEET = 'Stars log';   // set to '' to turn the log off

function doPost(e) {
  var out = { ok: false };
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = recordStars_(body);
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'A Math stars sync' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function norm_(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9@ ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function recordStars_(b) {
  var col = String(b.col || '').trim().replace(/\s+/g, ' ').toUpperCase();
  var subject = String(b.subject || '').trim().slice(0, 30);
  var stars = Number(b.stars);
  var name = norm_(b.name);
  if (subject ? !/^[A-Z0-9][A-Z0-9_ ]{1,39}$/.test(col) : !/^(\d{1,2}A|E\d{1,2})$/.test(col)) return { ok: false, error: 'bad column' };
  if (!(stars >= 1 && stars <= 3) || Math.floor(stars) !== stars) return { ok: false, error: 'bad stars' };
  if (!name) return { ok: false, error: 'no name' };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var result = { ok: true, written: false, reason: 'name or column not found' };
    var level = (String(b.cls || '').match(/\d/) || [''])[0];
    var sheets = ss.getSheets().filter(function (sh) {
      var nm = sh.getName();
      if (!/ data$/i.test(nm)) return false;
      if (subject) return nm.toLowerCase().indexOf(subject.toLowerCase()) >= 0;
      return !level || new RegExp('^S' + level + '(\\D|$)', 'i').test(nm.trim());
    });
    if (!sheets.length) result.reason = subject ? 'no ' + subject + ' data tab' : 'no Sec ' + level + ' data tab';
    for (var i = 0; i < sheets.length; i++) {
      var sh = sheets[i];
      if (!/ data$/i.test(sh.getName())) continue;
      var lastRow = sh.getLastRow(), lastCol = sh.getLastColumn();
      if (lastRow < 2 || lastCol < 2) continue;
      var head = sh.getRange(1, 1, Math.min(HEADER_SEARCH_ROWS, lastRow), lastCol).getDisplayValues();
      var hr = -1, cc = -1, nc = 0;
      for (var r = 0; r < head.length && hr < 0; r++) {
        for (var c = 0; c < head[r].length; c++) {
          if (String(head[r][c]).trim().replace(/\s+/g, ' ').toUpperCase() === col) { hr = r; cc = c; break; }
        }
      }
      if (hr < 0) continue;
      for (var c2 = 0; c2 < head[hr].length; c2++) if (norm_(head[hr][c2]) === 'name') { nc = c2; break; }

      var first = hr + 2, n = lastRow - hr - 1;
      if (n < 1) continue;
      var names = sh.getRange(first, nc + 1, n, 1).getDisplayValues().map(function (x) { return norm_(x[0]); });
      var row = names.indexOf(name);
      if (row < 0) {
        // fallback: a unique sheet name that contains every word the student typed (at least 2 words)
        var words = name.split(' ');
        if (words.length >= 2) {
          var hits = [];
          names.forEach(function (nm, k) {
            var have = ' ' + nm + ' ';
            if (nm && words.every(function (w) { return have.indexOf(' ' + w + ' ') >= 0; })) hits.push(k);
          });
          if (hits.length === 1) row = hits[0];
        }
      }
      if (row < 0) continue;

      var cell = sh.getRange(first + row, cc + 1);
      var cur = Number(cell.getValue()) || 0;
      if (stars > cur) {
        cell.setValue(stars);
        result = { ok: true, written: true, sheet: sh.getName(), cell: cell.getA1Notation(), stars: stars, was: cur };
      } else {
        result = { ok: true, written: false, reason: 'already has ' + cur, sheet: sh.getName(), cell: cell.getA1Notation() };
      }
      break;
    }
    log_(ss, b, result);
    return result;
  } finally {
    lock.releaseLock();
  }
}

function log_(ss, b, result) {
  if (!LOG_SHEET) return;
  try {
    var lg = ss.getSheetByName(LOG_SHEET);
    if (!lg) {
      lg = ss.insertSheet(LOG_SHEET);
      lg.appendRow(['Time', 'Name typed', 'Class typed', 'Column', 'Stars', '%', 'App', 'Test', 'Result']);
      lg.setFrozenRows(1);
    }
    lg.appendRow([new Date(), String(b.name || '').slice(0, 80), "'" + String(b.cls || '').slice(0, 20), String(b.col || ''), Number(b.stars) || '',
      Number(b.pct) || '', String(b.app || '').slice(0, 60), String(b.part || '').slice(0, 60),
      result.written ? 'Saved to ' + result.sheet + ' ' + result.cell : (result.reason || result.error || '')]);
  } catch (e) {}
}

/** Run from the editor to check the G1 Computing route (writes nothing unless "Test Student" is in the G1 Comp data tab). */
function testRecordG1() {
  Logger.log(JSON.stringify(recordStars_({ name: 'Test Student', cls: '4A', subject: 'G1 Comp', col: 'PHONEBILL', stars: 2, pct: 70, app: 'g1/mark-my-sheet', part: 'PHONEBILL' })));
}

/** Run this once from the editor to check it works (writes nothing unless "Test Student" is in a data tab). */
function testRecord() {
  Logger.log(JSON.stringify(recordStars_({ name: 'Test Student', cls: '4A', col: '11A', stars: 2, pct: 70, app: 'amath/calculus', part: 'Chapter 11' })));
}
