/*
 * layout.js — geometry ของฟอร์ม แกะมาจาก format_prints.xls โดยตรง
 *
 * ที่มาของตัวเลข (อย่าแก้มั่ว ถ้าจะแก้ให้แก้ที่ COL_PX / ROW_TWIPS เท่านั้น):
 *   COL_PX    = ความกว้างคอลัมน์ A..L ของ Excel หน่วย px @96dpi
 *               (width_1/256char -> px = trunc(chars*7+5))
 *   ROW_TWIPS = ความสูงแถว 1..32 หน่วย twip (1 twip = 1/1440 นิ้ว)
 *
 * รวมกริด = 7.625" x 8.65625"
 */

var COL_PX = [87, 51, 37, 37, 79, 86, 48, 40, 37, 51, 79, 100]; // A..L

var ROW_TWIPS = [
  1455, // 1  หัวกระดาษ (โลโก้/ชื่อบริษัทผู้ขาย พิมพ์มากับฟอร์มแล้ว)
   465, // 2  เลขประจำตัวผู้เสียภาษี / เลขที่เอกสาร
   390, // 3  ชื่อลูกค้า
   390, // 4  ที่อยู่ บรรทัด 1 / วันที่
   390, // 5  ที่อยู่ บรรทัด 2
   390, // 6  เครดิต / ครบกำหนด / ผู้ขาย / อ้างอิง
   390, // 7
   390, // 8
   390, // 9  หัวตารางรายการ
   390, // 10 รายการที่ 1
   390, // 11
   330, // 12  <- ในไฟล์ต้นฉบับแถวนี้เตี้ยกว่าเพื่อน คงไว้ให้ตรงฟอร์มเดิม
   390, // 13
   390, // 14
   390, // 15
   390, // 16
   390, // 17
   390, // 18
   390, // 19
   390, // 20
   390, // 21
   390, // 22
   390, // 23
   390, // 24 รายการสุดท้าย
   270, // 25 รวมเงิน
   270, // 26
   270, // 27 ภาษีมูลค่าเพิ่ม
   270, // 28
   270, // 29 จำนวนเงินตัวอักษร / ยอดสุทธิ
   270, // 30
   135, // 31
   270  // 32 ลายเซ็น
];

/* ---- แถวรายการสินค้า ---- */
var ITEM_ROW_FIRST = 10;
var ITEM_ROW_LAST  = 24;
var ITEMS_PER_PAGE = ITEM_ROW_LAST - ITEM_ROW_FIRST + 1; // 15

/*
 * แถว 12 ในไฟล์ต้นฉบับสูง 330 twip ส่วนแถวรายการอื่นสูง 390 twip
 * ผลคือรายการตั้งแต่บรรทัดที่ 4 เป็นต้นไปเลื่อนขึ้น 60 twip (~1 มม.)
 * เทียบกับกริดที่เว้นเท่ากันทุกบรรทัด
 *
 * ถ้าฟอร์มที่พิมพ์มาเส้นห่างเท่ากันหมด ให้เปิดโหมดนี้เพื่อบังคับให้
 * แถวรายการ (10-24) สูงเท่ากัน 390 twip ทุกแถว
 * ค่าเริ่มต้นปิดไว้ = ตรงกับไฟล์เดิมเป๊ะ
 */
var UNIFORM_ITEM_ROWS = false;
var ITEM_ROW_TWIPS = 390;

function rowTwips(row) {          // ความสูงของแถว row (1-based) หน่วย twip
  if (UNIFORM_ITEM_ROWS && row >= ITEM_ROW_FIRST && row <= ITEM_ROW_LAST) {
    return ITEM_ROW_TWIPS;
  }
  return ROW_TWIPS[row - 1];
}

/* ---- helper: แปลงเลขแถว/คอลัมน์แบบ Excel (1-based, A=1) เป็นนิ้ว ---- */

function colX(col) {                 // ขอบซ้ายของคอลัมน์ที่ col (1=A)
  var px = 0;
  for (var i = 0; i < col - 1 && i < COL_PX.length; i++) px += COL_PX[i];
  return px / 96;
}

function colW(from, to) {            // ความกว้างจากคอลัมน์ from ถึง to (รวม to)
  return colX(to + 1) - colX(from);
}

function rowY(row) {                 // ขอบบนของแถวที่ row (1-based)
  var tw = 0;
  for (var i = 1; i < row && i <= ROW_TWIPS.length; i++) tw += rowTwips(i);
  return tw / 1440;
}

function rowH(from, to) {            // ความสูงจากแถว from ถึง to (รวม to)
  return rowY(to + 1) - rowY(from);
}

var GRID_W = colX(COL_PX.length + 1);              // 7.625"
function gridH() { return rowY(ROW_TWIPS.length + 1); }  // 8.65625" (เปลี่ยนตาม UNIFORM_ITEM_ROWS)

/* ---- ตำแหน่งกระดาษ ----
 * กระดาษต่อเนื่อง 9" x 11" ยังไม่ฉีกขอบ
 * แถบรูหนามเตย ~0.5" ต่อข้าง -> พิมพ์ได้จริง 8"
 * วางกริดกึ่งกลาง: (9 - 7.625) / 2 = 0.6875"
 * ระยะขอบบน 0.75" ตามไฟล์ต้นฉบับ
 */
var PAPER = {
  widthIn:  9,
  heightIn: 11,
  originXIn: 0.6875,
  originYIn: 0.75
};

/* ---- ผังช่องข้อมูล ----
 * r1,r2 = แถวเริ่ม/จบ (Excel 1-based)   c1,c2 = คอลัมน์เริ่ม/จบ (A=1)
 * align = left | center | right         pt = ขนาดฟอนต์ (point)
 * wrap  = ตัดบรรทัดได้                  bold
 */
var FIELDS = {
  taxLine:         { r1: 2,  r2: 2,  c1: 4,  c2: 11, align: 'left',   pt: 10.5 },
  docNo:           { r1: 2,  r2: 3,  c1: 12, c2: 12, align: 'left',   pt: 11, wrap: true },
  customerName:    { r1: 3,  r2: 3,  c1: 2,  c2: 10, align: 'left',   pt: 11 },
  customerAddress: { r1: 4,  r2: 5,  c1: 2,  c2: 10, align: 'left',   pt: 11, wrap: true },
  docDate:         { r1: 4,  r2: 5,  c1: 12, c2: 12, align: 'left',   pt: 10 },
  creditDays:      { r1: 6,  r2: 7,  c1: 3,  c2: 3,  align: 'center', pt: 10 },
  dueDate:         { r1: 6,  r2: 7,  c1: 6,  c2: 6,  align: 'center', pt: 10 },
  salesPerson:     { r1: 6,  r2: 7,  c1: 9,  c2: 10, align: 'center', pt: 10 },
  refNo:           { r1: 6,  r2: 7,  c1: 12, c2: 12, align: 'left',   pt: 10, wrap: true },

  remarks:         { r1: 25, r2: 28, c1: 1,  c2: 6,  align: 'left',   pt: 10, wrap: true },
  subTotal:        { r1: 25, r2: 26, c1: 12, c2: 12, align: 'right',  pt: 10 },
  vatRate:         { r1: 27, r2: 28, c1: 9,  c2: 11, align: 'right',  pt: 10 },
  vatAmount:       { r1: 27, r2: 28, c1: 12, c2: 12, align: 'right',  pt: 10 },
  amountText:      { r1: 29, r2: 30, c1: 1,  c2: 7,  align: 'center', pt: 11, bold: true },
  grandTotal:      { r1: 29, r2: 30, c1: 12, c2: 12, align: 'right',  pt: 10 }
};

/* ---- คอลัมน์ในตารางรายการ (ใช้กับทุกแถว ITEM_ROW_FIRST..ITEM_ROW_LAST) ---- */
var ITEM_COLS = {
  no:          { c1: 1,  c2: 1,  align: 'center', pt: 10 },
  description: { c1: 2,  c2: 6,  align: 'left',   pt: 10 },
  packSize:    { c1: 7,  c2: 7,  align: 'right',  pt: 10 },
  packUnit:    { c1: 8,  c2: 8,  align: 'left',   pt: 10 },
  qty:         { c1: 9,  c2: 9,  align: 'right',  pt: 10 },
  unit:        { c1: 10, c2: 10, align: 'center', pt: 10 },
  unitPrice:   { c1: 11, c2: 11, align: 'right',  pt: 10 },
  amount:      { c1: 12, c2: 12, align: 'right',  pt: 10 }
};
