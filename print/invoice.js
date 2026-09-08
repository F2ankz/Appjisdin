/*
 * invoice.js — เครื่องวาดฟอร์ม
 * ต้องโหลด layout.js และ thai-baht.js ก่อนไฟล์นี้
 *
 * ใช้งาน: renderInvoice(data, document.getElementById('pages'))
 */

/* ---------- ตัวช่วยจัดรูปแบบ ---------- */

function money(n) {
  if (n === null || n === undefined || n === '') return '';
  return (+n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function qtyText(n) {
  if (n === null || n === undefined || n === '') return '';
  return (+n).toLocaleString('en-US', { maximumFractionDigits: 3 });
}

function inches(v) { return v.toFixed(4) + 'in'; }

/* ---------- สร้าง element ของช่องข้อมูลหนึ่งช่อง ---------- */

function makeField(spec, text, extraClass) {
  var el = document.createElement('div');
  el.className = 'f al-' + (spec.align || 'left') +
    (spec.wrap ? ' wrap' : '') +
    (spec.bold ? ' bold' : '') +
    (extraClass ? ' ' + extraClass : '');

  el.style.left   = inches(colX(spec.c1));
  el.style.width  = inches(colW(spec.c1, spec.c2));
  el.style.top    = inches(rowY(spec.r1));
  el.style.height = inches(rowH(spec.r1, spec.r2));
  el.style.fontSize = (spec.pt || 10) + 'pt';

  el.textContent = text === null || text === undefined ? '' : String(text);
  return el;
}

/* ---------- เส้นไกด์ (ไว้เทียบกับฟอร์มจริงตอนตั้งตำแหน่ง) ---------- */

function buildGuides() {
  var g = document.createElement('div');
  g.className = 'guides';
  var COLNAME = 'ABCDEFGHIJKL';

  for (var c = 1; c <= COL_PX.length + 1; c++) {
    var v = document.createElement('div');
    v.className = 'gline-v';
    v.style.left = inches(colX(c));
    g.appendChild(v);
    if (c <= COL_PX.length) {
      var lc = document.createElement('div');
      lc.className = 'glabel';
      lc.style.left = inches(colX(c) + 0.02);
      lc.style.top = '0';
      lc.textContent = COLNAME[c - 1];
      g.appendChild(lc);
    }
  }
  for (var r = 1; r <= ROW_TWIPS.length + 1; r++) {
    var h = document.createElement('div');
    h.className = 'gline-h';
    h.style.top = inches(rowY(r));
    g.appendChild(h);
    if (r <= ROW_TWIPS.length) {
      var lr = document.createElement('div');
      lr.className = 'glabel';
      lr.style.left = '0';
      lr.style.top = inches(rowY(r));
      lr.textContent = r;
      g.appendChild(lr);
    }
  }
  return g;
}

/* ---------- สร้างหนึ่งหน้ากระดาษ ---------- */

function buildSheet() {
  var sheet = document.createElement('div');
  sheet.className = 'sheet';

  var tl = document.createElement('div'); tl.className = 'tractor left';
  var tr = document.createElement('div'); tr.className = 'tractor right';
  sheet.appendChild(tl);
  sheet.appendChild(tr);

  var grid = document.createElement('div');
  grid.className = 'grid';
  grid.style.setProperty('--origin-x', inches(PAPER.originXIn));
  grid.style.setProperty('--origin-y', inches(PAPER.originYIn));
  grid.style.setProperty('--grid-w', inches(GRID_W));
  grid.style.setProperty('--grid-h', inches(gridH()));
  grid.appendChild(buildGuides());

  sheet.appendChild(grid);
  sheet._grid = grid;
  return sheet;
}

/* ---------- คำนวณยอด ---------- */

function computeTotals(data) {
  var lines = data.items || [];
  var sub = 0;
  for (var i = 0; i < lines.length; i++) {
    var it = lines[i];
    var amt = (it.amount !== undefined && it.amount !== null && it.amount !== '')
      ? +it.amount
      : (+it.qty || 0) * (+it.unitPrice || 0);
    it._amount = Math.round(amt * 100) / 100;
    sub += it._amount;
  }
  sub = Math.round(sub * 100) / 100;

  var rate = (data.vatRate === undefined || data.vatRate === null) ? 0.07 : +data.vatRate;
  var vat = Math.round(sub * rate * 100) / 100;
  var grand = Math.round((sub + vat) * 100) / 100;

  return { subTotal: sub, vatRate: rate, vatAmount: vat, grandTotal: grand };
}

/* ---------- วาดทั้งเอกสาร ---------- */

function renderInvoice(data, container) {
  container.innerHTML = '';

  var totals = computeTotals(data);
  var items = data.items || [];

  // ซอยรายการเป็นหน้าๆ หน้าละ ITEMS_PER_PAGE บรรทัด
  var pages = [];
  for (var i = 0; i < items.length; i += ITEMS_PER_PAGE) {
    pages.push(items.slice(i, i + ITEMS_PER_PAGE));
  }
  if (pages.length === 0) pages.push([]);

  for (var p = 0; p < pages.length; p++) {
    var isLast = (p === pages.length - 1);
    var sheet = buildSheet();
    var grid = sheet._grid;

    /* --- ส่วนหัว: พิมพ์ทุกหน้า --- */
    var taxLine = data.taxLine ||
      (data.taxId ? 'เลขประจำตัวผู้เสียภาษีอากร ' + data.taxId +
        (data.branch ? ' ( ' + data.branch + ' )' : '') : '');

    var docNo = data.docNo || '';
    if (pages.length > 1) docNo += '  (' + (p + 1) + '/' + pages.length + ')';

    grid.appendChild(makeField(FIELDS.taxLine, taxLine));
    grid.appendChild(makeField(FIELDS.docNo, docNo));
    grid.appendChild(makeField(FIELDS.customerName, data.customerName));
    grid.appendChild(makeField(FIELDS.customerAddress, data.customerAddress));
    grid.appendChild(makeField(FIELDS.docDate, data.docDate));
    grid.appendChild(makeField(FIELDS.creditDays, data.creditDays));
    grid.appendChild(makeField(FIELDS.dueDate, data.dueDate));
    grid.appendChild(makeField(FIELDS.salesPerson, data.salesPerson));
    grid.appendChild(makeField(FIELDS.refNo, data.refNo));

    /* --- ตารางรายการ --- */
    for (var k = 0; k < pages[p].length; k++) {
      var it = pages[p][k];
      var row = ITEM_ROW_FIRST + k;

      var cells = {
        no:          it.no !== undefined && it.no !== null && it.no !== '' ? it.no : (p * ITEMS_PER_PAGE + k + 1),
        description: it.description,
        packSize:    qtyText(it.packSize),
        packUnit:    it.packUnit,
        qty:         qtyText(it.qty),
        unit:        it.unit,
        unitPrice:   money(it.unitPrice),
        amount:      money(it._amount)
      };

      for (var key in ITEM_COLS) {
        if (!Object.prototype.hasOwnProperty.call(ITEM_COLS, key)) continue;
        var col = ITEM_COLS[key];
        var spec = {
          r1: row, r2: row,
          c1: col.c1, c2: col.c2,
          align: col.align, pt: col.pt
        };
        var isNum = (key === 'unitPrice' || key === 'amount' || key === 'qty' || key === 'packSize');
        grid.appendChild(makeField(spec, cells[key], isNum ? 'num' : ''));
      }
    }

    /* --- ท้ายเอกสาร: พิมพ์เฉพาะหน้าสุดท้าย --- */
    if (isLast) {
      grid.appendChild(makeField(FIELDS.remarks, data.remarks));
      grid.appendChild(makeField(FIELDS.subTotal, money(totals.subTotal), 'num'));
      grid.appendChild(makeField(FIELDS.vatRate, Math.round(totals.vatRate * 100) + '%', 'num'));
      grid.appendChild(makeField(FIELDS.vatAmount, money(totals.vatAmount), 'num'));
      grid.appendChild(makeField(FIELDS.amountText, data.amountText || bahtText(totals.grandTotal)));
      grid.appendChild(makeField(FIELDS.grandTotal, money(totals.grandTotal), 'num'));
    }

    container.appendChild(sheet);
  }

  return totals;
}
