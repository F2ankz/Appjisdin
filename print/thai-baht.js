/*
 * thai-baht.js — แปลงจำนวนเงินเป็นตัวอักษรไทย
 * ตรวจกับข้อมูลจริงในไฟล์ต้นฉบับ:
 *   21357.20 -> สองหมื่นหนึ่งพันสามร้อยห้าสิบเจ็ดบาทยี่สิบสตางค์
 *  119198.00 -> หนึ่งแสนหนึ่งหมื่นเก้าพันหนึ่งร้อยเก้าสิบแปดบาทถ้วน
 */

var TH_DIGIT = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
var TH_PLACE = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];

/* อ่านเลขจำนวนเต็มไม่เกิน 6 หลัก */
function readGroup(n) {
  var s = String(n), out = '', len = s.length;
  for (var i = 0; i < len; i++) {
    var d = +s[i];
    if (d === 0) continue;
    var place = len - i - 1;          // 0=หน่วย 1=สิบ 2=ร้อย ...
    if (place === 0 && d === 1 && len > 1) out += 'เอ็ด';
    else if (place === 1 && d === 1)       out += 'สิบ';
    else if (place === 1 && d === 2)       out += 'ยี่สิบ';
    else                                   out += TH_DIGIT[d] + TH_PLACE[place];
  }
  return out;
}

/* อ่านเลขจำนวนเต็มใดๆ (ซอยทีละ 6 หลักแล้วต่อด้วย "ล้าน") */
function readInteger(n) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'ศูนย์';
  var groups = [];
  while (n > 0) { groups.unshift(n % 1000000); n = Math.floor(n / 1000000); }
  var out = '';
  for (var i = 0; i < groups.length; i++) {
    if (groups[i] !== 0) out += readGroup(groups[i]);
    // ต่อ "ล้าน" หนึ่งครั้งต่อการข้ามกลุ่ม ไม่ใช่ตามจำนวนกลุ่มที่เหลือ
    if (i < groups.length - 1 && out !== '') out += 'ล้าน';
  }
  return out;
}

/* จำนวนเงิน -> ข้อความเต็ม เช่น "...บาทยี่สิบสตางค์" / "...บาทถ้วน" */
function bahtText(amount) {
  var neg = amount < 0;
  amount = Math.abs(+amount || 0);
  var cents = Math.round(amount * 100);
  var baht  = Math.floor(cents / 100);
  var satang = cents % 100;

  var out = readInteger(baht) + 'บาท';
  out += (satang === 0) ? 'ถ้วน' : readGroup(satang) + 'สตางค์';
  return (neg ? 'ลบ' : '') + out;
}
