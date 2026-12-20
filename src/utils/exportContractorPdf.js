import {
  FLOOR_PLAN_2D_DOORS,
  FLOOR_PLAN_2D_WINDOWS,
  FLOOR_PLAN_2D_ROOMS
} from '../data/floorPlan2DData';
import {
  OFFICIAL_ELECTRICAL_META,
  NEW_HOUSE_ELECTRICAL_HEIGHTS,
  ELECTRICAL_COMPARISON_ROWS,
  COMPARISON_GRAND_SUMMARY,
  JUNCTION_AND_PUMP_SPECS,
  ELECTRICAL_CONFLICT_ALERTS
} from '../data/electricalData';
import { CCTV_EQUIPMENT_LIST } from '../data/housePlanData';

const ARCH_CHANGE_HIGHLIGHTS = [
  {
    zone: 'ประตูหน้าบ้าน (D1)',
    oldSpec: 'บานเลื่อนกระจก 3.10 × 2.45 ม.',
    newSpec: 'ประตูไม้สักบานคู่ทึบ 1.80 × 2.20 ม. (บานละ 90 ซม. เปิดเข้าใน)',
    note: 'เพิ่มความเป็นส่วนตัว เหลือระยะเหนือวงกบถึงฝ้า 80 ซม. พอสำหรับแอร์ AIR-1 • เผื่อช่องก่ออิฐตามขนาดรวมวงกบจริงหน้างาน'
  },
  {
    zone: 'ห้องทำงาน (เดิม: ห้องนอน 2)',
    oldSpec: 'ห้องนอน + หน้าต่าง W5-1/W5-2',
    newSpec: 'ตัด W5-1/W5-2 ก่อทึบ 100% • ชั้นหนังสือ 0.60 × 3.00 × 2.00 ม. • ประตูกระจก 4 บาน D-OF (3.10 × 2.40 ม.)',
    note: 'วางชั้นหนังสือชิดผนังตะวันตกฝั่งใต้ เว้นพื้นที่ด้านทิศเหนือ ~0.70 ม. • ผนังทางเดินทิศใต้ปิดทึบ • โต๊ะทำงานคู่ขนานหันเหนือ-ใต้'
  },
  {
    zone: 'ห้องเก็บของ (เดิม: ห้องนอน 1)',
    oldSpec: 'ห้องนอน + ปลั๊ก TV + แอร์ AIR-3',
    newSpec: 'พื้นที่เก็บของโล่ง (ไม่มีชั้นวางของบิวท์อิน) • คงแอร์ AIR-3 ตามแบบ A-702 • ตัดปลั๊ก TV',
    note: 'ติดตั้ง AIR-3 ผนังทิศใต้ใกล้เสา D (วาง CDU-3 ด้านนอกข้างลานซักล้าง พ้น W6) • ย้ายเครื่องซักผ้าและท่อน้ำดี/น้ำเสียไปห้องครัวแล้ว • คงปลั๊ก 5 จุดตามแบบ A-702 (ยก H=0.30→0.50 ม. ทั้ง 3 จุด)'
  },
  {
    zone: 'ห้องครัวปิด (+ เครื่องซักผ้า)',
    oldSpec: '4.00 × 2.00 ม. (เครื่องซักผ้าอยู่ห้องเก็บของ)',
    newSpec: 'ขยายเข้าโถง 1.00 ม. เป็น 4.00 × 3.00 ม. (12.0 ตร.ม.)',
    note: 'แจ้งวิศวกรขยับคาน B2 และขยายพื้น S1 (+0.40 ม.) • ตู้เย็นย้ายมาหัวเคาน์เตอร์ฝั่งเหนือ • เครื่องซักผ้าอยู่จุดตู้เย็นเดิมข้างประตู D5 (แยกท่อน้ำทิ้ง Ø50RL ลงบ่อพักตรง)'
  },
  {
    zone: 'ห้องนอนใหญ่ (Master Bedroom)',
    oldSpec: 'ตู้เสื้อผ้า + ประตูห้องน้ำฝั่งเดิม',
    newSpec: 'ตู้เสื้อผ้าใหญ่ 2.00 ม. + ตู้เล็ก 1.00 ม. ขนานผนังห้องน้ำ 1 • โต๊ะแป้งอยู่โถงหน้าห้องน้ำ 1',
    note: 'ประตู D4-B1 เปิดฝั่งเหนือ • ย้ายหน้าต่าง W5-5 ข้างเตียงฝั่งขวา • ย้ายแอร์ AIR-4 เป่าข้างเตียง • เพิ่มช่อง LAN2 (H=1.20 ม.) ผนังทีวี'
  },
  {
    zone: 'โถงรับแขก & ผนังทีวี',
    oldSpec: 'หน้าต่าง W1 ขนาด 1.80 ม.',
    newSpec: 'ปรับเป็น W1-A / W1-B (0.50 × 2.05 ม.) ขนาบซ้าย-ขวาสมมาตร',
    note: 'เว้นผนังทึบกลาง 2.30 ม. แขวนทีวี • ปลั๊กเสาแคบ EO11 (H=0.50 ม.) • เพิ่มช่อง LAN1 (H=1.20 ม.) และปลั๊กฝ้ากล้อง C6 (H=2.80 ม.)'
  },
  {
    zone: 'ประตูรั้ว & งานภายนอก',
    oldSpec: 'ประตูเลื่อน 5.15 ม. + กล่อง EV (ในสัญลักษณ์)',
    newSpec: 'ประตูรั้วเลื่อนบานเดี่ยว 6.00 ม. (เตรียมท่อไฟมอเตอร์) • ไม่มี EV',
    note: 'ย้ายถังสำรองน้ำ 1,000L + ปั๊มน้ำ P. ไปมุมที่ดินตะวันตกเฉียงใต้ • ตัด Photo-cell/Motion sensor ทั้งหมด'
  }
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatThaiDate(date = new Date()) {
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatFileDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildContractorSpecHtml() {
  const now = new Date();
  const thaiDate = formatThaiDate(now);
  const fileDate = formatFileDate(now);
  const docTitle = `สเปคเปลี่ยนแปลงสำหรับช่าง_บ้านคุณพีรยา_${fileDate}`;

  const archRowsHtml = ARCH_CHANGE_HIGHLIGHTS.map(
    (item, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <th scope="row">${escapeHtml(item.zone)}</th>
        <td class="muted">${escapeHtml(item.oldSpec)}</td>
        <td class="strong">${escapeHtml(item.newSpec)}</td>
        <td>${escapeHtml(item.note)}</td>
      </tr>`
  ).join('');

  const doorRowsHtml = FLOOR_PLAN_2D_DOORS.map(
    (d) => `
      <tr>
        <th scope="row" class="nowrap">${escapeHtml(d.code)}</th>
        <td>${escapeHtml(d.location)}</td>
        <td class="nowrap strong">${escapeHtml(d.size)}</td>
        <td>${escapeHtml(d.type)}</td>
        <td>${escapeHtml(d.material)}</td>
        <td>${escapeHtml(d.note)}</td>
      </tr>`
  ).join('');

  const windowRowsHtml = FLOOR_PLAN_2D_WINDOWS.map(
    (w) => `
      <tr>
        <th scope="row" class="nowrap">${escapeHtml(w.code)}</th>
        <td>${escapeHtml(w.location)}</td>
        <td class="nowrap strong">${escapeHtml(w.size)}</td>
        <td class="nowrap">${escapeHtml(w.qty)}</td>
        <td>${escapeHtml(w.material)}</td>
        <td>${escapeHtml(w.note)}</td>
      </tr>`
  ).join('');

  const roomRowsHtml = FLOOR_PLAN_2D_ROOMS.map(
    (r) => `
      <tr>
        <th scope="row">${escapeHtml(r.name)}</th>
        <td class="nowrap">${escapeHtml(r.zone)}</td>
        <td class="nowrap strong">${escapeHtml(r.dim)}</td>
        <td class="nowrap">${escapeHtml(r.area)}</td>
        <td>${escapeHtml(r.floor)}</td>
        <td>${escapeHtml(r.note)}</td>
      </tr>`
  ).join('');

  const heightItemsHtml = NEW_HOUSE_ELECTRICAL_HEIGHTS.map(
    (h) => `
      <div class="height-card">
        <div class="height-label">${escapeHtml(h.label)}</div>
        <div class="height-value">${escapeHtml(h.height)}</div>
      </div>`
  ).join('');

  const elecCompareRowsHtml = ELECTRICAL_COMPARISON_ROWS.map(
    (row) => `
      <tr>
        <th scope="row">
          <div>${escapeHtml(row.zoneName)}</div>
          <span class="pill">${escapeHtml(row.statusBadge)}</span>
        </th>
        <td>
          <div class="old-text">${escapeHtml(row.oldOutlets)}</div>
          <div class="strong">${escapeHtml(row.newOutlets)}</div>
          <div class="delta">${escapeHtml(row.deltaOutlets)}</div>
        </td>
        <td>
          <div class="old-text">${escapeHtml(row.oldSwitches)}</div>
          <div class="strong">${escapeHtml(row.newSwitches)}</div>
          <div class="delta">${escapeHtml(row.deltaSwitches)}</div>
        </td>
        <td>
          <div class="old-text">${escapeHtml(row.oldLights)}</div>
          <div class="strong">${escapeHtml(row.newLights)}</div>
          <div class="delta">${escapeHtml(row.deltaLights)}</div>
        </td>
        <td>
          <ul class="compact-list">
            ${row.actionSummary.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </td>
      </tr>`
  ).join('');

  const junctionRowsHtml = JUNCTION_AND_PUMP_SPECS.map(
    (j) => `
      <tr>
        <th scope="row" class="nowrap">${escapeHtml(j.id)}</th>
        <td>
          <div class="strong">${escapeHtml(j.name)}</div>
          <div class="muted">${escapeHtml(j.purpose)}</div>
        </td>
        <td>${escapeHtml(j.oldLoc)}</td>
        <td class="strong">${escapeHtml(j.newLoc)}</td>
        <td class="nowrap">${escapeHtml(j.height)}</td>
        <td>${escapeHtml(j.wireSpec)}</td>
      </tr>`
  ).join('');

  const alertCardsHtml = ELECTRICAL_CONFLICT_ALERTS.map((a) => {
    const isCritical = a.severity === 'critical';
    return `
      <div class="alert-card ${isCritical ? 'critical' : 'warning'}">
        <div class="alert-head">
          <span class="severity-badge ${isCritical ? 'sev-crit' : 'sev-warn'}">
            ${isCritical ? 'สำคัญมาก' : 'ข้อควรระวัง'}
          </span>
          <span class="alert-room">${escapeHtml(a.room)}</span>
          <span class="alert-title">${escapeHtml(a.title)}</span>
        </div>
        <div class="alert-body">
          <div><strong>ปัญหา/ประเด็น:</strong> ${escapeHtml(a.issue)}</div>
          <div><strong>แนวทางหน้างาน:</strong> ${escapeHtml(a.solution)}</div>
        </div>
      </div>`;
  }).join('');

  const cctvRowsHtml = CCTV_EQUIPMENT_LIST.map(
    (c, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <th scope="row">${escapeHtml(c.item)}</th>
        <td class="nowrap strong">${escapeHtml(c.qty)}</td>
        <td>${escapeHtml(c.role)}</td>
      </tr>`
  ).join('');

  return `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(docTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 11mm 10mm 13mm 10mm;
    }
    * {
      box-sizing: border-box;
      font-family: 'Noto Sans Thai', 'Leelawadee UI', 'Thonburi', 'Tahoma', sans-serif;
    }
    body {
      margin: 0;
      padding: 0;
      background: #f5f5f4;
      color: #1c1917;
      font-size: 9.5pt;
      line-height: 1.42;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 16px;
      background: #1c1917;
      color: #fafaf9;
      border-bottom: 2px solid #d97706;
    }
    .toolbar-info {
      font-size: 13px;
      font-weight: 700;
    }
    .toolbar-sub {
      font-size: 11px;
      color: #d6d3d1;
      font-weight: 400;
    }
    .toolbar-actions {
      display: flex;
      gap: 8px;
      flex-shrink: 0;
    }
    .btn {
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary {
      background: #f59e0b;
      color: #1c1917;
    }
    .btn-secondary {
      background: #44403c;
      color: #fafaf9;
    }
    .page {
      width: 210mm;
      max-width: 100%;
      margin: 14px auto 28px;
      padding: 12mm 11mm;
      background: #ffffff;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.10);
      border-radius: 10px;
    }
    .doc-header {
      border: 1.5px solid #d6d3d1;
      border-left: 6px solid #b45309;
      border-radius: 8px;
      padding: 12px 14px;
      background: #fefaf3;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      gap: 14px;
      align-items: flex-start;
    }
    .doc-header h1 {
      margin: 0 0 3px;
      font-size: 14.5pt;
      font-weight: 800;
      color: #1c1917;
      line-height: 1.25;
    }
    .doc-subtitle {
      font-size: 9pt;
      color: #57534e;
      margin: 0;
    }
    .doc-meta {
      text-align: right;
      font-size: 8.5pt;
      color: #44403c;
      white-space: nowrap;
      line-height: 1.5;
    }
    .orientation-note {
      margin-top: 6px;
      padding: 4px 8px;
      border-radius: 6px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      color: #065f46;
      font-size: 8.2pt;
      font-weight: 600;
      display: inline-block;
    }
    section {
      margin-top: 13px;
    }
    h2 {
      margin: 0 0 6px;
      font-size: 10.8pt;
      font-weight: 800;
      color: #78350f;
      padding: 4px 9px;
      background: #fef3c7;
      border-left: 4px solid #b45309;
      border-radius: 4px;
      break-after: avoid;
      page-break-after: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.9pt;
      line-height: 1.38;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    th, td {
      border: 0.75px solid #d6d3d1;
      padding: 4.5px 6px;
      text-align: left;
      vertical-align: top;
    }
    thead th {
      background: #f5f5f4;
      color: #1c1917;
      font-weight: 700;
      white-space: nowrap;
    }
    tbody th {
      background: #fafaf9;
      font-weight: 700;
      color: #1c1917;
    }
    .num {
      text-align: center;
      width: 24px;
      color: #57534e;
    }
    .nowrap {
      white-space: nowrap;
    }
    .strong {
      font-weight: 700;
      color: #1c1917;
    }
    .muted {
      color: #57534e;
    }
    .old-text {
      color: #78716c;
      text-decoration: line-through;
      font-size: 7.3pt;
    }
    .delta {
      margin-top: 2px;
      display: inline-block;
      padding: 1px 5px;
      border-radius: 4px;
      background: #fef3c7;
      color: #78350f;
      font-size: 7.2pt;
      font-weight: 700;
    }
    .pill {
      display: inline-block;
      margin-top: 3px;
      padding: 1px 5px;
      border-radius: 999px;
      background: #f5f5f4;
      border: 0.75px solid #d6d3d1;
      color: #44403c;
      font-size: 6.9pt;
      font-weight: 600;
    }
    .compact-list {
      margin: 0;
      padding-left: 14px;
    }
    .compact-list li {
      margin-bottom: 2px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 7px;
      margin-bottom: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .kpi-card {
      border: 1px solid #d6d3d1;
      border-top: 3px solid #d97706;
      border-radius: 6px;
      padding: 6px 8px;
      background: #fafaf9;
    }
    .kpi-label {
      font-size: 7.4pt;
      font-weight: 700;
      color: #57534e;
    }
    .kpi-value {
      font-size: 13pt;
      font-weight: 800;
      color: #1c1917;
      line-height: 1.25;
      margin: 1px 0;
    }
    .kpi-sub {
      font-size: 7.1pt;
      color: #57534e;
      line-height: 1.3;
    }
    .height-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .height-card {
      border: 0.75px solid #e7e5e4;
      border-radius: 6px;
      padding: 5px 8px;
      background: #fefaf3;
    }
    .height-label {
      font-size: 7.6pt;
      font-weight: 700;
      color: #78350f;
    }
    .height-value {
      font-size: 7.8pt;
      color: #292524;
    }
    .alert-list {
      display: grid;
      gap: 6px;
    }
    .alert-card {
      border: 1px solid #d6d3d1;
      border-left-width: 4px;
      border-radius: 6px;
      padding: 6px 9px;
      font-size: 7.9pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .alert-card.critical {
      border-left-color: #dc2626;
      background: #fef2f2;
    }
    .alert-card.warning {
      border-left-color: #d97706;
      background: #fffbeb;
    }
    .alert-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      margin-bottom: 2px;
    }
    .severity-badge {
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 7pt;
      font-weight: 800;
      color: #ffffff;
    }
    .sev-crit { background: #dc2626; }
    .sev-warn { background: #b45309; }
    .alert-room {
      font-size: 7.5pt;
      font-weight: 700;
      color: #57534e;
    }
    .alert-title {
      font-weight: 800;
      color: #1c1917;
    }
    .alert-body {
      color: #292524;
      line-height: 1.38;
    }
    .page-break {
      break-before: page;
      page-break-before: always;
    }
    .sign-grid {
      margin-top: 16px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sign-box {
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      padding: 10px 10px 8px;
      text-align: center;
      font-size: 8pt;
    }
    .sign-line {
      margin: 26px 8px 4px;
      border-bottom: 1px dashed #78716c;
    }
    .doc-footer {
      margin-top: 10px;
      padding-top: 6px;
      border-top: 0.75px solid #e7e5e4;
      display: flex;
      justify-content: space-between;
      font-size: 7.3pt;
      color: #78716c;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .toolbar {
        display: none !important;
      }
      .page {
        width: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <div class="toolbar-info">เอกสารสรุปสเปคที่เปลี่ยนแปลงสำหรับส่งช่าง (พร้อมพิมพ์เป็น PDF)</div>
      <div class="toolbar-sub">เลือกปลายทาง “Save as PDF / บันทึกเป็น PDF” ขนาดกระดาษ A4 แนวตั้ง</div>
    </div>
    <div class="toolbar-actions">
      <button class="btn btn-primary" type="button" onclick="window.print()">พิมพ์ / บันทึกเป็น PDF</button>
      <button class="btn btn-secondary" type="button" onclick="window.close()">ปิด</button>
    </div>
  </div>

  <main class="page">
    <header class="doc-header">
      <div>
        <h1>สรุปสเปคที่เปลี่ยนแปลงสำหรับผู้รับเหมา / ช่าง</h1>
        <p class="doc-subtitle">
          โครงการบ้านรัตนาภร เฟส 8 • เจ้าของบ้าน: คุณพีรยา ขจรพันธ์ • แบบอ้างอิง: ${escapeHtml(OFFICIAL_ELECTRICAL_META.documentName)}
        </p>
        <div class="orientation-note">
          ทิศทางผังฉบับปรับปรุงถูกต้องแล้ว: หน้าบ้านทิศเหนือ • โรงจอดรถ/สวน 10 ม. ทิศตะวันออก • ห้องทำงาน/ห้องเก็บของ ทิศตะวันตก
        </div>
      </div>
      <div class="doc-meta">
        <div><strong>วันที่ออกเอกสาร:</strong> ${escapeHtml(thaiDate)}</div>
        <div><strong>ผู้ออกแบบเดิม:</strong> UD Architect Studio</div>
        <div><strong>สถานะ:</strong> ฉบับปรับแก้ส่งช่างหน้างาน</div>
      </div>
    </header>

    <section>
      <h2>1. สรุปการปรับปรุงหลักด้านสถาปัตยกรรมและพื้นที่ (เทียบกับแบบขออนุญาตเดิม)</h2>
      <table>
        <thead>
          <tr>
            <th class="num">#</th>
            <th>โซน / รายการ</th>
            <th>แบบเดิม</th>
            <th>สเปคใหม่ที่ต้องการก่อสร้างจริง</th>
            <th>รายละเอียด / ข้อกำหนดหน้างาน</th>
          </tr>
        </thead>
        <tbody>${archRowsHtml}</tbody>
      </table>
    </section>

    <section>
      <h2>2. ตารางประตูและช่องเปิด (Door Schedule — ฉบับปรับปรุงล่าสุด)</h2>
      <table>
        <thead>
          <tr>
            <th>รหัส</th>
            <th>ตำแหน่ง</th>
            <th>ขนาด (ก×ส)</th>
            <th>รูปแบบบาน</th>
            <th>วัสดุ / สเปก</th>
            <th>หมายเหตุปรับแบบ</th>
          </tr>
        </thead>
        <tbody>${doorRowsHtml}</tbody>
      </table>
    </section>

    <section>
      <h2>3. ตารางหน้าต่าง (Window Schedule — ฉบับปรับปรุงล่าสุด)</h2>
      <table>
        <thead>
          <tr>
            <th>รหัส</th>
            <th>ตำแหน่ง</th>
            <th>ขนาด (ก×ส)</th>
            <th>จำนวน</th>
            <th>รูปแบบ / วัสดุ</th>
            <th>หมายเหตุปรับแบบ</th>
          </tr>
        </thead>
        <tbody>${windowRowsHtml}</tbody>
      </table>
    </section>

    <section class="page-break">
      <h2>4. สรุปสัดส่วนห้องและระดับพื้น (Room Proportions &amp; Floor Levels)</h2>
      <table>
        <thead>
          <tr>
            <th>ห้อง / พื้นที่</th>
            <th>โซน / ทิศ</th>
            <th>ขนาด (ก×ล)</th>
            <th>พื้นที่</th>
            <th>ระดับ / วัสดุปูพื้น</th>
            <th>หมายเหตุการใช้งาน</th>
          </tr>
        </thead>
        <tbody>${roomRowsHtml}</tbody>
      </table>
    </section>

    <section>
      <h2>5. มาตรฐานความสูงและยอดรวมงานระบบไฟฟ้า (สเปคใหม่)</h2>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">ปลั๊กไฟ 220V (รวม WP/CCTV)</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.outlets.oldTotal} → ${COMPARISON_GRAND_SUMMARY.outlets.newTotal} ชุด</div>
          <div class="kpi-sub">${escapeHtml(COMPARISON_GRAND_SUMMARY.outlets.diffText)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">สวิตช์ทางเดียว (S)</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.switches.oldTotalButtons} → ${COMPARISON_GRAND_SUMMARY.switches.newTotalButtons} ปุ่ม</div>
          <div class="kpi-sub">${escapeHtml(COMPARISON_GRAND_SUMMARY.switches.diffText)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">โคมไฟแสงสว่าง</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.lights.oldTotal} → ${COMPARISON_GRAND_SUMMARY.lights.newTotal} ดวง</div>
          <div class="kpi-sub">${escapeHtml(COMPARISON_GRAND_SUMMARY.lights.diffText)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">LAN / แอร์ / ระบบพิเศษ</div>
          <div class="kpi-value" style="font-size: 9.5pt;">Fiber + CAT6 ×2</div>
          <div class="kpi-sub">${escapeHtml(COMPARISON_GRAND_SUMMARY.lanAndSpecial.newText)}</div>
        </div>
      </div>
      <div class="height-grid">${heightItemsHtml}</div>
    </section>

    <section>
      <h2>6. ตารางเปรียบเทียบงานระบบไฟฟ้า เดิม → ใหม่ รายโซน</h2>
      <table>
        <thead>
          <tr>
            <th>ห้อง / โซน</th>
            <th>ปลั๊กไฟ 220V</th>
            <th>สวิตช์ไฟ</th>
            <th>หลอดไฟ</th>
            <th>รายการแก้ไข / เพิ่ม / ย้ายตำแหน่ง</th>
          </tr>
        </thead>
        <tbody>${elecCompareRowsHtml}</tbody>
      </table>
    </section>

    <section class="page-break">
      <h2>7. กล่องพักสาย Junction (J.1–J.4), ปั๊มน้ำ (P.) และฮู้ดดูดควัน (H.)</h2>
      <table>
        <thead>
          <tr>
            <th>รหัส</th>
            <th>อุปกรณ์ / วัตถุประสงค์</th>
            <th>ตำแหน่งเดิม</th>
            <th>ตำแหน่งใหม่</th>
            <th>ความสูงติดตั้ง</th>
            <th>สเปกสายและท่อ</th>
          </tr>
        </thead>
        <tbody>${junctionRowsHtml}</tbody>
      </table>
    </section>

    <section>
      <h2>8. จุดตรวจสอบหน้างานก่อนก่อสร้างและเดินท่อไฟ</h2>
      <div class="alert-list">${alertCardsHtml}</div>
    </section>

    <section>
      <h2>9. รายการเตรียมจุดไฟ &amp; สาย LAN สำหรับกล้อง CCTV และ Mesh Wi-Fi 6</h2>
      <table>
        <thead>
          <tr>
            <th class="num">#</th>
            <th>อุปกรณ์</th>
            <th>จำนวน</th>
            <th>ตำแหน่งติดตั้งและหน้าที่</th>
          </tr>
        </thead>
        <tbody>${cctvRowsHtml}</tbody>
      </table>
    </section>

    <div class="sign-grid">
      <div class="sign-box">
        <div class="strong">เจ้าของบ้านผู้ตรวจแบบ</div>
        <div class="sign-line"></div>
        <div>( คุณพีรยา ขจรพันธ์ )</div>
        <div class="muted">วันที่ ....... / ....... / .............</div>
      </div>
      <div class="sign-box">
        <div class="strong">ผู้รับเหมา / โฟร์แมนก่อสร้าง</div>
        <div class="sign-line"></div>
        <div>( ........................................ )</div>
        <div class="muted">วันที่ ....... / ....... / .............</div>
      </div>
      <div class="sign-box">
        <div class="strong">ช่างไฟฟ้า / ผู้ควบคุมงานระบบ</div>
        <div class="sign-line"></div>
        <div>( ........................................ )</div>
        <div class="muted">วันที่ ....... / ....... / .............</div>
      </div>
    </div>

    <footer class="doc-footer">
      <span>โครงการบ้านรัตนาภร เฟส 8 • เอกสารสรุปสเปคเปลี่ยนแปลงส่งช่าง</span>
      <span>ออกเอกสารเมื่อ ${escapeHtml(thaiDate)}</span>
    </footer>
  </main>

  <script>
    (function () {
      var printed = false;
      function triggerPrint() {
        if (printed) return;
        printed = true;
        try { window.focus(); window.print(); } catch (e) {}
      }
      var timer = setTimeout(triggerPrint, 1200);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          clearTimeout(timer);
          setTimeout(triggerPrint, 180);
        }).catch(function () {});
      }
    })();
  </script>
</body>
</html>`;
}

export function exportContractorSpecPdf() {
  const html = buildContractorSpecHtml();

  // Open synchronously on user gesture so popup blockers allow the preview/print tab.
  const win = window.open('', '_blank');
  if (win && win.document) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    return { ok: true, method: 'window' };
  }

  // Fallback to hidden iframe print if popup window is blocked.
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    return { ok: false, method: 'none' };
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  setTimeout(() => {
    try {
      iframe.parentNode?.removeChild(iframe);
    } catch {
      // Ignore cleanup errors.
    }
  }, 60_000);

  return { ok: true, method: 'iframe' };
}
