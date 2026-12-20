// Penerima data E-Modul Zat Aditif dan Adiktif.
// Tempel di Google Sheets: Ekstensi > Apps Script, lalu Terapkan > Deployment baru > Aplikasi web.
var KUNCI = '__KUNCI__';

function doPost(e) {
  var kunciProses = LockService.getScriptLock();
  try {
    kunciProses.waitLock(30000);
    var data = JSON.parse(e.postData.contents);
    if (data.kunci !== KUNCI) return balas({ ok: false, galat: 'Kunci tidak cocok. Salin ulang skrip dari e-modul.' });
    var buku = SpreadsheetApp.getActiveSpreadsheet();
    (data.lembar || []).forEach(function (l) { tulis(buku, l); });
    SpreadsheetApp.flush();
    return balas({ ok: true, nama: buku.getName(), url: buku.getUrl() });
  } catch (x) {
    return balas({ ok: false, galat: String(x && x.message || x) });
  } finally {
    kunciProses.releaseLock();
  }
}
function balas(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Setiap baris punya ID di kolom A (disembunyikan). ID yang sudah ada diperbarui, ID baru ditambahkan di bawah.
function tulis(buku, l) {
  var s = buku.getSheetByName(l.nama) || buku.insertSheet(l.nama), kepala = ['ID'].concat(l.kolom), n = kepala.length;
  if (s.getMaxColumns() < n) s.insertColumnsAfter(s.getMaxColumns(), n - s.getMaxColumns());
  var lama = s.getLastRow() ? s.getRange(1, 1, 1, n).getDisplayValues()[0] : [];
  if (lama.join('|') !== kepala.join('|')) {
    s.getRange(1, 1, 1, n).setValues([kepala]).setFontWeight('bold').setBackground('#EEE9FF');
    s.setFrozenRows(1); s.hideColumns(1);
  }
  var jumlah = s.getLastRow() - 1, letak = {};
  if (jumlah > 0) s.getRange(2, 1, jumlah, 1).getDisplayValues().forEach(function (r, i) { letak[r[0]] = i + 2; });
  var baru = [];
  (l.baris || []).forEach(function (b) {
    if (!letak[b[0]]) baru.push(b);
    else if (!l.tambahSaja) s.getRange(letak[b[0]], 1, 1, n).setValues([b]);
  });
  if (baru.length) {
    var mulai = s.getLastRow() + 1, perlu = mulai + baru.length - 1 - s.getMaxRows();
    if (perlu > 0) s.insertRowsAfter(s.getMaxRows(), perlu);
    s.getRange(mulai, 1, baru.length, n).setValues(baru);
  }
  (l.hapus || []).map(function (id) { return letak[id]; }).filter(Boolean).sort(function (a, b) { return b - a; }).forEach(function (r) { s.deleteRow(r); });
}
