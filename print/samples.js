/*
 * samples.js — ข้อมูลตัวอย่าง ถอดมาจาก format_prints.xls ทั้งสองชีต
 * ใช้ตรวจว่าตำแหน่งพิมพ์ตรงฟอร์มจริงหรือยัง
 */

var SAMPLES = {
  'hop inn 1': {
    docNo: '6909/006',
    taxId: '0107568000035',
    branch: 'สำนักงานใหญ่',
    customerName: 'บริษัท ฮ็อป อินน์ โฮเต็ล จำกัด (มหาชน)',
    customerAddress: 'เลขที่2 อาคารเพลินจิต เซ็นเตอร์ ชั้นที่5 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110',
    docDate: '03.09.2569',
    creditDays: 30,
    dueDate: '03.09.2569',
    salesPerson: 'ธัญญรัศม์',
    refNo: '26000010 H3 00277',
    vatRate: 0.07,
    items: [
      { no: 1, description: 'Ozone Generator (5,000 mg/h)', qty: 2, unit: 'Set', unitPrice: 9980 }
    ]
  },

  'ลัคกี้ ยูเนี่ยน': {
    docNo: '6909/004',
    taxId: '0105533075568',
    branch: 'สำนักงานใหญ่',
    customerName: 'บริษัท ลัคกี้ ยูเนี่ยน ฟู้ดส์ จำกัด',
    customerAddress: '1/74-75 ในการนิคมอุตสาหกรรมสมุทรสาคร หมู่ที่ 2 ถนนพระราม 2 ตำบลท่าทราย อำเภอเมืองสมุทรสาคร จังหวัดสมุทรสาคร 74000',
    docDate: '02.09.2569',
    creditDays: 30,
    dueDate: '02.10.2569',
    salesPerson: 'ธัญญรัศม์',
    refNo: '4500020290',
    vatRate: 0.07,
    items: [
      { no: 1, description: 'AMMONIA Compressor Oil 46',    packSize: 200, packUnit: 'Lts', qty: 1, unit: 'Dr.', unitPrice: 35800 },
      { no: 2, description: 'Refrigerant Compressor oil 68', packSize: 200, packUnit: 'Lts', qty: 2, unit: 'Dr.', unitPrice: 37800 }
    ]
  },

  'ทดสอบ 20 รายการ (2 หน้า)': {
    docNo: '6909/999',
    taxId: '0105533075568',
    branch: 'สำนักงานใหญ่',
    customerName: 'บริษัท ทดสอบการพิมพ์ จำกัด',
    customerAddress: '99/99 หมู่ 9 ถนนทดสอบ ตำบลทดสอบ อำเภอทดสอบ จังหวัดทดสอบ 10000',
    docDate: '08.09.2569',
    creditDays: 30,
    dueDate: '08.10.2569',
    salesPerson: 'ธัญญรัศม์',
    refNo: 'TEST-0001',
    vatRate: 0.07,
    remarks: 'ทดสอบการตัดหน้าเมื่อรายการเกิน 15 บรรทัด',
    items: (function () {
      var a = [];
      for (var i = 1; i <= 20; i++) {
        a.push({
          no: i,
          description: 'รายการทดสอบลำดับที่ ' + i + ' — Test Item ' + i,
          packSize: 200, packUnit: 'Lts',
          qty: i, unit: 'Dr.', unitPrice: 1000 + i
        });
      }
      return a;
    })()
  }
};
