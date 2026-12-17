// Electrical System Audit from Official Blueprint "HOUSING_K KHWAN นางสาวพีรยา ขจรพันธ์ 26-11-23.pdf"
// (Sheets A-701 Lighting Plan, A-702 Power Plan, A-703 Equipment Details, A-704 Installation Details)
// AND Room-by-Room Comparison with the Newly Designed Mirrored House Floor Plan

export const OFFICIAL_ELECTRICAL_META = {
  documentName: 'HOUSING_K KHWAN นางสาวพีรยา ขจรพันธ์ 26-11-23 (แผ่น A-701 ถึง A-704)',
  architect: 'UD Architect Studio (นายปฐพงศ์ วงศ์สุข ภ-สถ 13106)',
  standardHeights: [
    { label: 'ปลั๊กกราวด์คู่ทั่วไป (ฝังผนัง)', height: '0.30 ม. จากพื้น (A-704)' },
    { label: 'ปลั๊กเคาน์เตอร์ / โต๊ะเครื่องแป้ง / ทีวี / อ่างล้างหน้า', height: '1.20 ม. จากพื้น (A-702)' },
    { label: 'สวิตช์เปิด-ปิดไฟ (S / S2)', height: '1.20 ม. จากพื้น (A-704)' },
    { label: 'ตู้เมนไฟฟ้า MDB (Load Panel)', height: '1.80 ม. จากพื้น (A-704)' },
    { label: 'ออดกระดิ่ง (B.) & ปลั๊กอินเทอร์เน็ตเดิม (N)', height: '2.40 ม. จากพื้น (A-702)' }
  ],
  totals: {
    duplexOutlets220V: 27, // 21 ปลั๊กกราวด์คู่ภายใน + 6 ปลั๊กกันน้ำ WP.
    indoorOutlets: 21,
    wpOutlets: 6,
    tvOutlets: 4,
    internetOutlets: 1,
    switchesTotalButtons: 22, // 10 ทางเดียว (S) + 12 สองทาง (S2 = 6 คู่วงจร)
    switchPlatesCount: 11,
    lightsTotal: 43, // 38 ดาวน์ไลท์/หัวเสา 7W + 3 โคมแขวน + 2 โคมยาวครัว 16W
    aircons: 4,
    waterHeaters: 2,
    junctionBoxes: 6 // J. 4 จุด + P. 1 จุด + H. 1 จุด (+ EV ในสัญลักษณ์)
  }
};

// มาตรฐานความสูงติดตั้งจริงของบ้านใหม่ (ปรับจาก A-704 โดยยกปลั๊กทั่วไปทุกจุดเป็น H=0.50 ม.)
export const NEW_HOUSE_ELECTRICAL_HEIGHTS = [
  { label: 'ปลั๊กกราวด์คู่ทั่วไปทั้งบ้าน', height: 'H=0.5 ม. จากพื้น (ทุกจุด ≥ 50 ซม. ไม่มีปลั๊กระดับพื้น 0 ซม. หรือ 30 ซม.)' },
  { label: 'ปลั๊กมุมกาแฟ / โซนทานอาหาร', height: 'H=1.1 ม. จากพื้น' },
  { label: 'ปลั๊กเคาน์เตอร์ครัว / อ่างล้างหน้า / ทีวี / ซักผ้า / ภายนอก', height: 'H=1.2 ม. จากพื้น' },
  { label: 'สวิตช์เปิด-ปิดไฟ (S / S2)', height: 'H=1.2 ม. จากพื้น' },
  { label: 'ตู้เมน MDB & ปลั๊กกล้อง CCTV ใต้ฝ้า/ชายคา', height: 'MDB H=1.8 ม. • CCTV H=2.7–2.8 ม.' }
];

// ตารางที่ 1: สรุประบบไฟ จำนวนและตำแหน่งรูปลั๊ก สวิตช์ และหลอดไฟ ตามแบบเดิม "HOUSING_K KHWAN นางสาวพีรยา ขจรพันธ์ 26-11-23"
export const OFFICIAL_ROOM_SUMMARY = [
  {
    id: 'off_carport',
    room: '1. ที่จอดรถ 2 คัน & เสาหน้าบ้าน',
    gridRef: 'เสา A–C / แนว 3–5 (+0.10 ม.)',
    outletsCount: 1,
    outletsType: 'WP. 1 ชุด',
    outletsDetail: '• ปลั๊กกราวด์คู่กันน้ำ (WP. H=1.20 ม.) 1 จุด ที่ผนังฝั่งติดห้องนั่งเล่น\n• กล่องพักสาย J. 1 จุด ที่เสาหน้าซ้ายสุด (รองรับไฟรั้ว/ประตูรั้ว)',
    switchesCount: 0,
    switchesDetail: 'ไม่มีสวิตช์ในโรงรถ (คุมจากแผงสวิตช์ในห้องนั่งเล่น วงจร 1 และวงจร 8)',
    lightsCount: 9,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W ฝ้าโรงรถ 6 ดวง (วงจร 1)\n• โคมไฟติดเสาหน้าบ้าน LED 7W 3 ดวง (วงจร 8: เสาซ้ายโรงรถ, เสากลาง, เสาขวาเฉลียง)',
    specialLoads: 'กล่อง J. เสาหน้าโรงรถ 1 จุด (มีสัญลักษณ์ EV. ในตารางประกอบแบบ)'
  },
  {
    id: 'off_porch',
    room: '2. เฉลียงทางเข้าหน้าบ้าน',
    gridRef: 'เสา C–D / แนว 4–5 (+0.40 ม.)',
    outletsCount: 0,
    outletsType: 'ไม่มี',
    outletsDetail: 'ไม่มีเต้ารับไฟฟ้าบริเวณเฉลียง',
    switchesCount: 0,
    switchesDetail: 'ไม่มีสวิตช์ข้างนอก (เปิด-ปิดจากสวิตช์วงจร 2 ข้างประตูในห้องนั่งเล่น)',
    lightsCount: 2,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W ใต้ฝ้าเฉลียง 2 ดวง (วงจร 2)',
    specialLoads: '—'
  },
  {
    id: 'off_living',
    room: '3. ห้องนั่งเล่น / รับแขก',
    gridRef: 'เสา C–D / แนว 3–4 (+0.50 ม.)',
    outletsCount: 4,
    outletsType: 'ปลั๊กคู่ 4 ชุด + TV 1',
    outletsDetail: '• ผนังซ้าย (ติดโรงรถ/หลังโซฟา): ปลั๊กกราวด์คู่ H=0.30 ม. จำนวน 2 จุด (หัว-ท้ายโซฟา)\n• ผนังขวา (ติดห้องนอน 2/หลังทีวี): ปลั๊กกราวด์คู่ 2 จุด (H=1.20 ม. 1 จุด + H=0.30 ม. 1 จุด) + ปลั๊ก TV 1 จุด (H=1.20 ม.)',
    switchesCount: 5,
    switchesDetail: '• ข้างประตูบานเลื่อนหน้าบ้าน (ผนังซ้าย): แผงสวิตช์ S วงจร 1–4 (4 ปุ่ม: โรงรถ, เฉลียง, ดาวน์ไลท์นั่งเล่น, โคมแขวนนั่งเล่น) + S วงจร 8 (1 ปุ่ม: ไฟเสาหน้าบ้าน 3 ต้น)',
    lightsCount: 5,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W ฝังฝ้า 4 ดวง (สี่มุมห้อง วงจร 3)\n• โคมแขวนเพดานกลางห้อง LED 1×9W 1 ชุด (วงจร 4)',
    specialLoads: 'แอร์ AIR-1 (1 เครื่อง) เหนือประตูทางเข้าหน้าบ้าน'
  },
  {
    id: 'off_dining_hall',
    room: '4. โซนทานอาหาร & โถงหน้าห้องน้ำ 2',
    gridRef: 'เสา C–D / แนว 2–3 (+0.50 ม.)',
    outletsCount: 1,
    outletsType: 'ปลั๊กคู่ 1 ชุด',
    outletsDetail: '• ผนังขวา (ข้างซุ้มทางเดินติดผนังห้องนอน 1): ปลั๊กกราวด์คู่ H=0.30 ม. 1 จุด\n• โถงหน้าห้องน้ำ 2: ไม่มีปลั๊กไฟ',
    switchesCount: 3,
    switchesDetail: '• ผนังซ้ายโซนทานอาหาร (ข้างประตูห้องนอนใหญ่): สวิตช์ S 2 ปุ่ม (วงจร 5 ดาวน์ไลท์ + วงจร 6 โคมแขวนโต๊ะอาหาร)\n• ผนังหน้าห้องน้ำ 2: สวิตช์ S 1 ปุ่ม คุมไฟโถงทางเดิน (อยู่คู่กับสวิตช์ห้องน้ำ 2)',
    lightsCount: 7,
    lightsDetail: '• โซนทานอาหาร: ดาวน์ไลท์ LED 7W 4 ดวง (วงจร 5) + โคมแขวนเหนือโต๊ะอาหาร 2 ดวง (วงจร 6)\n• โถงหน้าห้องน้ำ 2: ดาวน์ไลท์ LED 7W 1 ดวง',
    specialLoads: '—'
  },
  {
    id: 'off_kitchen',
    room: '5. ห้องครัวปิด',
    gridRef: 'เสา C–D / แนว 1–2 (+0.40 ม.)',
    outletsCount: 2,
    outletsType: 'WP. 2 ชุด + N 1',
    outletsDetail: '• มุมซ้ายบน (จุดตู้เย็น): ปลั๊กกราวด์คู่กันน้ำ WP. 1 จุด\n• เหนือเคาน์เตอร์ข้างซิงก์ล้างจาน: ปลั๊กกราวด์คู่กันน้ำ WP. H=1.20 ม. 1 จุด\n• ข้างตู้ MDB: ปลั๊ก INTERNET (N) H=2.40 ม. 1 จุด',
    switchesCount: 1,
    switchesDetail: '• ข้างประตูบานเลื่อนครัว (ใกล้ตู้ MDB): สวิตช์ S 1 ปุ่ม คุมโคมไฟยาวในครัว 2 ชุด',
    lightsCount: 2,
    lightsDetail: '• โคมไฟแบบยาว LED 16W (LED Tube) กลางฝ้าครัว 2 ชุด',
    specialLoads: '• ตู้เมนไฟฟ้า MDB (สูง 1.80 ม.) 1 ตู้\n• ออดกระดิ่ง B. (H=2.40 ม.) 1 จุด\n• Junction Box เครื่องดูดควัน H. 1 จุด'
  },
  {
    id: 'off_washing',
    room: '6. ลานซักล้างหลังบ้าน & ปั๊มน้ำ',
    gridRef: 'นอกอาคาร แนว 1 (+0.10 ม.)',
    outletsCount: 1,
    outletsType: 'WP. 1 ชุด',
    outletsDetail: '• ผนังด้านนอกหลังห้องครัว: ปลั๊กกราวด์คู่กันน้ำ WP. H=1.20 ม. 1 จุด (สำหรับเครื่องซักผ้า)',
    switchesCount: 0,
    switchesDetail: 'ไม่มีสวิตช์และไม่มีโคมไฟภายนอกหลังบ้านในแปลน A-701',
    lightsCount: 0,
    lightsDetail: '0 ดวง (ไม่มีโคมไฟส่องลานซักล้างในแบบเดิม)',
    specialLoads: '• Junction Box ปั๊มน้ำ (P.) 1 จุด + กล่องพักสายภายนอก (J.) 1 จุด มุมหลังห้องน้ำ 1'
  },
  {
    id: 'off_master',
    room: '7. ห้องนอนใหญ่ (Master Bedroom)',
    gridRef: 'เสา B–C / แนว 1–3 (+0.50 ม.)',
    outletsCount: 6,
    outletsType: 'ปลั๊กคู่ 6 ชุด + TV 1',
    outletsDetail: '• ผนังหัวเตียง (หลังบ้าน): ปลั๊กกราวด์คู่ ซ้าย-ขวาของเตียง 2 จุด (H=0.30 ม.)\n• ผนังซ้าย (กั้นห้องน้ำ 1 ใต้แอร์ AIR-4): ปลั๊กกราวด์คู่ 1 จุด (H=0.30 ม.)\n• ผนังปลายเตียง (ติดโรงรถ): โต๊ะเครื่องแป้ง H=1.20 ม. 1 จุด + หลังทีวี H=1.20 ม. 2 จุดเรียงกัน + ปลั๊ก TV 1 จุด',
    switchesCount: 5,
    switchesDetail: '• ข้างประตูเข้าห้อง: สวิตช์สองทาง S2 จำนวน 2 ปุ่ม\n• หัวเตียงฝั่งซ้าย: สวิตช์สองทาง S2 จำนวน 2 ปุ่ม (คุมไฟห้อง 2 โซนร่วมกับหน้าประตู)\n• ผนังหน้าห้องน้ำ 1: สวิตช์ S 1 ปุ่ม คุมดาวน์ไลท์หน้าห้องน้ำ (คู่กับสวิตช์ห้องน้ำ 1)',
    lightsCount: 6,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W ในห้องนอน 5 ดวง (หัวเตียง 2 + ปลายเตียง 3 แยก 2 โซน)\n• โคมดาวน์ไลท์ LED 7W โซนแต่งตัวหน้าห้องน้ำ 1 อีก 1 ดวง',
    specialLoads: 'แอร์ AIR-4 (1 เครื่อง) ผนังกั้นห้องน้ำ 1 (คอยล์ร้อน CDU-4 หลังห้องน้ำ 1)'
  },
  {
    id: 'off_bath1',
    room: '8. ห้องน้ำ 1 (ในห้องนอนใหญ่)',
    gridRef: 'เสา A–B / แนว 1–2 (+0.40 ม.)',
    outletsCount: 1,
    outletsType: 'WP. 1 ชุด',
    outletsDetail: '• ข้างอ่างล้างหน้า: ปลั๊กกราวด์คู่กันน้ำ WP. H=1.20 ม. 1 จุด',
    switchesCount: 1,
    switchesDetail: '• สวิตช์ทางเดียว S 1 ปุ่ม ติดตั้งผนังด้านนอกหน้าประตูห้องน้ำ 1',
    lightsCount: 2,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W (ฝ้าทนชื้น +2.60 ม.) 2 ดวง (โซนแห้ง 1 + โซนอาบน้ำ 1)',
    specialLoads: 'Junction Box เครื่องทำน้ำอุ่น (WH.) 1 จุด โซนฝักบัว'
  },
  {
    id: 'off_bed2',
    room: '9. ห้องนอน 2 (เดิม — หน้าบ้านปีกขวา)',
    gridRef: 'เสา D–E / แนว 3–4 (+0.50 ม.)',
    outletsCount: 5,
    outletsType: 'ปลั๊กคู่ 5 ชุด + TV 1',
    outletsDetail: '• ผนังหัวเตียง (ผนังขวาสุด): ปลั๊กกราวด์คู่ ซ้าย-ขวาของเตียง 2 จุด (H=0.30 ม.)\n• ผนังบน (ติดห้องน้ำ 2 ข้างตู้เสื้อผ้า): ปลั๊กกราวด์คู่ H=1.20 ม. 1 จุด\n• ผนังซ้าย (ติดห้องนั่งเล่น/หลังทีวี): ปลั๊กกราวด์คู่ 2 จุด (H=1.20 ม. 1 + 0.30 ม. 1) + ปลั๊ก TV 1 จุด',
    switchesCount: 4,
    switchesDetail: '• ข้างประตูเข้าห้อง: สวิตช์สองทาง S2 (วงจร 9–10) 2 ปุ่ม\n• หัวเตียงมุมล่างขวา: สวิตช์สองทาง S2 (วงจร 9–10) 2 ปุ่ม',
    lightsCount: 4,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W 4 ดวง (แบ่งซ้าย 2 ดวง วงจร 9 + ขวา 2 ดวง วงจร 10)',
    specialLoads: 'แอร์ AIR-2 (1 เครื่อง) เหนือหน้าต่างซุ้มโค้งหน้าบ้าน + กล่อง J. มุมเสานอกบ้าน 1 จุด'
  },
  {
    id: 'off_bed1',
    room: '10. ห้องนอน 1 (เดิม — หลังบ้านปีกขวา)',
    gridRef: 'เสา D–E / แนว 1–2 (+0.50 ม.)',
    outletsCount: 5,
    outletsType: 'ปลั๊กคู่ 5 ชุด + TV 1',
    outletsDetail: '• ผนังหัวเตียง (ผนังขวาสุด): ปลั๊กกราวด์คู่ ซ้าย-ขวาของเตียง 2 จุด (H=0.30 ม.)\n• ผนังล่าง (ติดห้องน้ำ 2 ข้างตู้เสื้อผ้า): ปลั๊กกราวด์คู่ H=1.20 ม. 1 จุด\n• ผนังซ้าย (ติดครัว/ทานอาหาร หลังทีวี): ปลั๊กกราวด์คู่ 2 จุด (H=1.20 ม. 1 + 0.30 ม. 1) + ปลั๊ก TV 1 จุด',
    switchesCount: 4,
    switchesDetail: '• ข้างประตูเข้าห้อง: สวิตช์สองทาง S2 (วงจร 11–12) 2 ปุ่ม\n• หัวเตียงมุมบนขวา: สวิตช์สองทาง S2 (วงจร 11–12) 2 ปุ่ม',
    lightsCount: 4,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W 4 ดวง (แบ่งซ้าย 2 ดวง วงจร 11 + ขวา 2 ดวง วงจร 12)',
    specialLoads: 'แอร์ AIR-3 (1 เครื่อง) ผนังหลังบ้าน + กล่อง J. มุมเสาหลังบ้าน 1 จุด'
  },
  {
    id: 'off_bath2',
    room: '11. ห้องน้ำ 2 (ส่วนกลาง)',
    gridRef: 'เสา D–E / แนว 2–3 (+0.40 ม.)',
    outletsCount: 1,
    outletsType: 'WP. 1 ชุด',
    outletsDetail: '• ข้างอ่างล้างหน้า: ปลั๊กกราวด์คู่กันน้ำ WP. H=1.20 ม. 1 จุด',
    switchesCount: 1,
    switchesDetail: '• สวิตช์ทางเดียว S 1 ปุ่ม ติดตั้งผนังด้านนอกหน้าประตูห้องน้ำ 2',
    lightsCount: 2,
    lightsDetail: '• โคมดาวน์ไลท์ LED 7W (ฝ้าทนชื้น +2.60 ม.) 2 ดวง (โซนแห้ง 1 + โซนอาบน้ำ 1)',
    specialLoads: 'Junction Box เครื่องทำน้ำอุ่น (WH.) 1 จุด โซนฝักบัว'
  }
];

// ตารางที่ 2: ตารางเปรียบเทียบแบบเดิม (A-701/A-702) กับ "ผังบ้านที่ออกแบบใหม่ (Mirrored + Home Office + Storage + CCTV/Mesh)"
export const ELECTRICAL_COMPARISON_ROWS = [
  {
    id: 'cmp_office',
    zoneName: 'ห้องทำงาน (เดิม: ห้องนอน 2)',
    statusBadge: 'ปรับใหญ่ (ศูนย์กลางเน็ต/CCTV)',
    statusColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
    oldOutlets: '5 ชุด + 1 TV',
    newOutlets: '6 ชุด + Fiber + 2 LAN (ตัด TV)',
    deltaOutlets: '+1 ชุด (+2 LAN)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'S×2 (ไฟห้องทำงาน + ตู้หนังสือ)',
    deltaSwitches: 'ลด 2 ปุ่ม (ตัด S2, ไม่พ่วงโถง)',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4–6 ดวง + ไฟตู้หนังสือ 1 เส้น',
    deltaLights: '+1 ถึง +3 จุด',
    actionSummary: [
      '❌ ยกเลิกปลั๊กหัวเตียงเดิม 2 จุดที่ผนังตะวันตก (เพราะบิวท์อินชั้นหนังสือเต็มผนังทับ) และยกเลิกปลั๊กทีวีเดิม (ผนังเปลี่ยนเป็นประตูกระจก 4 บาน)',
      '⚠️ หลบหน้าต่างซุ้มโค้ง W4 ×3 (ขอบล่าง +0.30 ม. ถึงขอบบน +2.75 ม.): ย้ายแอร์ AIR-2 มาผนังใต้ของห้อง และย้ายปลั๊ก UPS/Router/Fiber/2 LAN (EO1) มาผนังใต้กับเสามุมขวาบน EO2 (ช่วงผนังทึบ 65 ซม.)',
      '➕ วางปลั๊กคู่ทั้งห้องที่ระดับ H=0.5 ม. จากพื้นทุกจุด (ไม่มีปลั๊กฝังพื้น 0 ซม. หรือ 30 ซม. — EO1, EO2, EO4 ที่ผนัง และ EO3 ยึดขา/ใต้ท็อปโต๊ะทำงาน H=0.5 ม.) พร้อม AIR-2 สำหรับช่วงค่ำ',
      '🔄 สวิตช์หน้าประตูกระจก D-OF (SW2 S×2): คุมเฉพาะไฟดาวน์ไลท์ห้องทำงาน + ไฟตู้หนังสือ (ไม่ทำสวิตช์โถงกลางในห้องทำงาน)'
    ]
  },
  {
    id: 'cmp_storage',
    zoneName: 'ห้องเก็บของ + ซักผ้า (เดิม: ห้องนอน 1)',
    statusBadge: 'ลดจุดฟุ่มเฟือย + เพิ่มปลั๊กซักผ้า',
    statusColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    oldOutlets: '5 ชุด + 1 TV + แอร์ AIR-3',
    newOutlets: '3 ชุด (มี WP. ซักผ้า 1) • ตัด TV & แอร์',
    deltaOutlets: '-2 ชุด (-1 TV, -1 แอร์)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'S ทางเดียว 1 ปุ่ม (ข้างประตูใหม่)',
    deltaSwitches: 'ลด 3 ปุ่ม (ตัด S2)',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4 ดวง (แสงขาวสว่าง)',
    deltaLights: 'เท่าเดิม (0)',
    actionSummary: [
      '❌ ตัดปลั๊กหัวเตียง/หลังทีวีเดิมออก 2 ชุด, ตัดปลั๊กสายอากาศ TV และยกเลิกแอร์ AIR-3 (ห้องเก็บของไม่ใช้แอร์ ประหยัดงบได้มาก)',
      '➕ เปลี่ยนมุมขวาล่าง (ติดผนังครัว x=5.5, y=11.85) เป็นปลั๊กกันน้ำ WP. H=1.20 ม. 1 ชุด สำหรับเครื่องซักผ้าในร่ม (แยกเบรกเกอร์ RCBO)',
      '⚠️ ย้ายสวิตช์ SW5 มาฝั่งซ้ายประตู D3-ST (ด้านมือจับ) และขยับปลั๊ก EO6 ลงพ้นระยะวงสวิงเปิดประตู 90 ซม.',
      '🔄 ย้ายสวิตช์มาข้างประตูใหม่ฝั่งโถงหน้าห้องน้ำ 2 ใช้สวิตช์ทางเดียว S เพียง 1 ปุ่ม (ไม่ต้องเดินสาย 2 ทาง S2)'
    ]
  },
  {
    id: 'cmp_living_dining',
    zoneName: 'โถงรับแขก & ทานอาหาร + กล้องในบ้าน C6',
    statusBadge: 'สลับผนังทีวี + เพิ่มปลั๊กฝ้า C6',
    statusColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300',
    oldOutlets: '5 ชุด + 1 TV (นั่งเล่น 4 + อาหาร 1)',
    newOutlets: '6 ชุด + 1 LAN + 1 ปลั๊กฝ้า C6',
    deltaOutlets: '+2 ชุด (+1 LAN)',
    oldSwitches: 'S ทางเดียว 8 ปุ่ม (นั่งเล่น 5, อาหาร 2, โถง 1)',
    newSwitches: 'โถง 2 ทาง SW1↔SW3 + ทานอาหาร',
    deltaSwitches: 'เพิ่มสวิตช์โถง 2 ทางหน้าห้องนอน',
    oldLights: '12 จุด (ดาวน์ไลท์ 9 + โคมแขวน 3)',
    newLights: '12 จุด (คงเดิม สลับซ้าย-ขวา)',
    deltaLights: 'เท่าเดิม (0)',
    actionSummary: [
      '🔄 แผงสวิตช์ขาออกหน้าประตูหลัก D1 (SW1 S×5): รวมปุ่มคุมไฟโถงกลาง + โคมแขวน + เฉลียง + โรงจอดรถ + เสาหน้าบ้านไว้จุดเดียว สำหรับกดปิดบ้านตอน 08:00 และ 16:30 น.',
      '🔄 วงจรสวิตช์โถงกลาง 2 ทาง (SW1 หน้าบ้าน ↔ SW3 หน้าห้องนอนใหญ่): ช่วง 22:00–23:00 น. เดินจากห้องทำงานผ่านโถงกลางเข้าห้องนอนใหญ่ กดปิดไฟโถงกลางหน้าห้องนอนได้เลย (ไม่ต้องทำในห้องทำงาน)',
      '➕ มุม Coffee Bar ตอนเช้า 07:30 น. (EO12 ปลั๊กคู่ 16A H=1.1 ม. ผนังตะวันตกโซนทานอาหาร): เดินออกจากห้องนอนใหญ่เพียง 3 ก้าว ชงกาแฟได้ทันทีโดยไม่ต้องเดินลึกถึงโซนเตา',
      '⚠️ โซฟาอยู่หน้าประตูกระจก D-OF และเสาฝั่งใต้ระหว่าง D-OF กับซุ้มโค้งแคบ 40 ซม. — ติดปลั๊กผนังเสาแบบกล่องบาง EO11 สูง H=0.5 ม. (ไม่ใช้ปลั๊กฝังพื้น) + ปลั๊กฝ้ากล้อง C6 (EO13 H=2.8 ม.) + ทีวี H=1.2/0.5 ม.'
    ]
  },
  {
    id: 'cmp_master',
    zoneName: 'ห้องนอนใหญ่ (Master Bedroom — ติดสวน 10 ม.)',
    statusBadge: 'หลบตู้เสื้อผ้า 2.8ม. + เพิ่ม LAN Mesh',
    statusColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300',
    oldOutlets: '6 ชุด + 1 TV + แอร์ AIR-4',
    newOutlets: '6 ชุด + 1 LAN CAT6 + 1 TV + แอร์',
    deltaOutlets: 'เท่าเดิม (+1 LAN)',
    oldSwitches: 'S2 4 ปุ่ม + S หน้าห้องน้ำ 1 ปุ่ม',
    newSwitches: 'S2 4 ปุ่ม + แยกไฟโถงแต่งตัว/ห้องน้ำ 1 (S×2)',
    deltaSwitches: 'เท่าเดิม (แยกไฟแต่งตัว 07:00 น.)',
    oldLights: 'ดาวน์ไลท์ 6 ดวง (ห้อง 5 + แต่งตัว 1)',
    newLights: 'ดาวน์ไลท์ 6 ดวง (ขยับพ้นตู้เสื้อผ้า)',
    deltaLights: 'เท่าเดิม (ขยับแนวโคม)',
    actionSummary: [
      '⚠️ สำคัญมาก: ผังใหม่วางตู้เสื้อผ้า 2.85 ม. ทับผนังห้องน้ำ 1 เต็มแนว! ต้องย้ายปลั๊กและสวิตช์หน้าห้องน้ำออกไปไว้โถงเว้าทิศเหนือ พร้อมขยับสวิตช์หัวเตียง SW9 พ้นหน้าต่าง W5-4 (และเช็กวงกบ W5-5 ไม่ให้ชนแนวตู้เสื้อผ้า)',
      '💡 รองรับ Flow เช้า 07:00–07:30 น.: แยกสวิตช์ไฟโถงแต่งตัวหน้าตู้เสื้อผ้า (SW10 S×2) ออกจากไฟหลักห้องนอน เพื่อให้คนตื่นก่อนเปิดไฟอาบน้ำ-แต่งตัวได้โดยไม่แยงตาคนที่ยังนอน',
      '🔄 ย้ายจุดจ่ายไฟแอร์ AIR-4 จากผนังห้องน้ำ 1 มาไว้ผนังฝั่งประตูห้อง + เพิ่มเต้ารับ LAN CAT6 (#1 Wired Backhaul) ที่ผนังทีวี H=1.20 ม. เสียบตัวลูก Mesh Wi-Fi 6'
    ]
  },
  {
    id: 'cmp_kitchen_rear',
    zoneName: 'ห้องครัวปิด + พื้นตากผ้าเดิม + ปั๊มน้ำมุมที่ดิน',
    statusBadge: 'ย้ายสายปั๊มน้ำ + เพิ่มไฟหลังบ้าน',
    statusColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
    oldOutlets: 'ครัว WP. 2 ชุด + ซักล้าง WP. 1 + N 1',
    newOutlets: 'ครัว WP. 3 ชุด + หลังครัว WP. 1 (ย้าย N)',
    deltaOutlets: '+1 ชุดเคาน์เตอร์ครัว',
    oldSwitches: 'S ทางเดียว 1 ปุ่ม (ไฟครัว)',
    newSwitches: 'S ทางเดียว 2 ปุ่ม (+ไฟลานตากผ้า)',
    deltaSwitches: '+1 ปุ่ม',
    oldLights: 'โคมยาวครัว 2 ชุด (หลังบ้าน 0 ดวง)',
    newLights: 'โคมยาวครัว 2 ชุด + โคมกันน้ำหลังบ้าน 1 ดวง',
    deltaLights: '+1 ดวงหลังบ้าน',
    actionSummary: [
      '⚠️ ปรับให้ตรงแปลนครัวล่าสุด: ย้ายปลั๊กตู้เย็น (EO14) ไปหลังตู้เย็นข้างประตูหลังบ้าน D5, ย้ายปลั๊กเคาน์เตอร์ EO15 (มุมชงกาแฟในครัวใกล้ประตู D2) และ EO16 มาผนังตะวันตกฝั่งซ้ายพ้นเตาและซิงก์/W7',
      '🔄 รวมสวิตช์ไฟครัว + ไฟลานตากผ้าหลังบ้าน (S×2) ไว้ที่ผนังทางเข้าประตู D2 ข้างตู้ MDB (แทนการติดสวิตช์ที่ผนังใต้ซึ่งชนซิงก์และ W7)',
      '🔄 ย้ายจุดปลั๊กอินเทอร์เน็ต (N) เดิมไปไว้ในห้องทำงาน และย้ายสายเมนปั๊มน้ำ (P.) ฝังดินไปมุมที่ดินตะวันตกเฉียงใต้',
      '➕ เพิ่มโคมไฟกิ่งกันน้ำเหนือประตูหลังครัว D5 ส่องพื้นตากผ้า 1 ดวง (แบบเดิมไม่มีไฟหลังบ้านเลย)'
    ]
  },
  {
    id: 'cmp_exterior_cctv',
    zoneName: 'โรงจอดรถ, เฉลียง & ชายคารอบบ้าน (C1, C2, C3-4 C545D, C5)',
    statusBadge: 'เพิ่มปลั๊ก WP กล้อง 4 จุด + EV',
    statusColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    oldOutlets: 'โรงรถ WP. 1 ชุด + กล่อง J. 4 จุด',
    newOutlets: 'โรงรถ/สวน WP. 2 ชุด + ใต้ฝ้ากล้อง WP. 4 ชุด',
    deltaOutlets: '+5 ชุด WP. กันน้ำ',
    oldSwitches: '0 ปุ่มข้างนอก (คุมในบ้าน)',
    newSwitches: 'เซนเซอร์ Motion 2 จุด + Photo-Cell เสาหน้า',
    deltaSwitches: 'เปิด-ปิดอัตโนมัติตอนกลับค่ำ',
    oldLights: '11 ดวง (โรงรถ 6 + เฉลียง 2 + เสาหน้า 3)',
    newLights: '11 ดวง + Auto Sensor 3 จุด',
    deltaLights: 'เพิ่มระบบไฟอัตโนมัติ',
    actionSummary: [
      '➕ เพิ่ม Motion Sensor 2 จุด (MS1 ใต้ฝ้าเฉลียง + MS2 ทางเดินโรงรถ↔เฉลียง) รองรับจังหวะกลับบ้านค่ำ 20:00 น.+ ลงจากรถแล้วไฟติดส่องทางเดินเข้าประตูหน้าบ้านอัตโนมัติ (มีสวิตช์ Override ที่ SW1)',
      '➕ เพิ่ม Photo-Cell / Timer (PC1) คุมไฟเสาหน้าบ้าน 3 ต้นเปิด-ปิดเองตามแสงแดด และเพิ่มปลั๊กกันน้ำ 220V (WP) ใต้ฝ้าสำหรับกล้อง 4 จุด (C1, C2, C3-4, C5) + สวน 1 จุด',
      '⚠️ ย้ายจุดชาร์จ EV Charger จากหน้าโรงรถ (ที่ชนวงกบหน้าต่าง W1-A) มาไว้ผนังทึบด้านหลังโรงรถติดห้องนอนใหญ่ช่วงกลาง (ระหว่าง W2 กับ W3) + สายไฟไปมอเตอร์ประตูรั้วเลื่อนเดี่ยว 6.00 ม.'
    ]
  },
  {
    id: 'cmp_bathrooms',
    zoneName: 'ห้องน้ำ 1 (Master) & ห้องน้ำ 2 (ส่วนกลาง)',
    statusBadge: 'คงจำนวนเดิม (สลับฝั่งตามผัง)',
    statusColor: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
    oldOutlets: 'WP. 2 ชุด (ห้องละ 1 ข้างอ่างล้างหน้า)',
    newOutlets: 'WP. 2 ชุด + WH. น้ำอุ่น 2 จุด',
    deltaOutlets: 'เท่าเดิม (0)',
    oldSwitches: 'S 2 ปุ่ม (หน้าห้องน้ำห้องละ 1 ปุ่ม)',
    newSwitches: 'S 2 ปุ่ม (ย้ายหน้าประตูห้องน้ำ 1 ทิศเหนือ)',
    deltaSwitches: 'เท่าเดิม (0)',
    oldLights: 'ดาวน์ไลท์กันชื้น 4 ดวง (ห้องละ 2 ดวง)',
    newLights: 'ดาวน์ไลท์กันชื้น 4 ดวง (+พัดลมดูดอากาศถ้าต้องการ)',
    deltaLights: 'เท่าเดิม (0)',
    actionSummary: [
      '✅ จำนวนปลั๊กกันน้ำข้างอ่างล้างหน้า (WP. H=1.20 ม.) และจุดเครื่องทำน้ำอุ่น (WH.) เหมาะสมครบถ้วนแล้ว เพียงสลับซ้าย-ขวาตามผังใหม่',
      '💡 ทางเลือกเสริม: หากต้องการลดความชื้นสะสมไวขึ้น สามารถเพิ่มพัดลมดูดอากาศฝังฝ้า 6 นิ้ว ห้องละ 1 ตัว พ่วงกับสวิตช์ไฟห้องน้ำได้'
    ]
  }
];

export const COMPARISON_GRAND_SUMMARY = {
  outlets: {
    oldTotal: 27,
    newTotal: 34,
    exactNewTotal: 34,
    diffText: '+7 ชุดสุทธิ (ตัดจุดซ้ำซ้อนในห้องเก็บของ/หัวเตียงเดิม แล้วเพิ่มจุดใช้งานจริง + ปลั๊กกล้อง CCTV 5 จุด)'
  },
  switches: {
    oldTotalButtons: 22,
    newTotalButtons: 21, // 5 (SW1) + 2 (SW2) + 3 (SW3) + 2 (SW4) + 1 (SW5) + 2 (SW6) + 2 (SW8) + 2 (SW9) + 2 (SW10)
    diffText: 'ลดลง 1 ปุ่ม (22 ➔ 21 ปุ่ม: ทำสวิตช์โถงกลาง 2 ทาง SW1↔SW3 หน้าบ้าน-หน้าห้องนอน + ตัด S2 ห้องทำงาน/เก็บของ)'
  },
  lights: {
    oldTotal: 43,
    newTotal: 46, // +1 ไฟกิ่งหลังครัวส่องลานตากผ้า + 2 ดาวน์ไลท์/ไฟเส้นห้องทำงาน
    diffText: '+1 ถึง +3 จุด (เพิ่มไฟส่องพื้นตากผ้าหลังบ้าน 1 ดวง + เสริมไฟห้องทำงาน/ตู้หนังสือ)'
  },
  lanAndSpecial: {
    oldText: 'ปลั๊ก TV 4 จุด, ปลั๊ก N ข้างตู้ MDB 1 จุด, แอร์ 4 เครื่อง',
    newText: 'ท่อ Fiber 1" เข้าห้องทำงาน + สาย LAN CAT6 2 เส้น (ห้องนอนใหญ่ & ทีวีรับแขก) + ตัดแอร์ห้องเก็บของเหลือ 3 เครื่อง + ตัด TV เหลือ 2 จุด'
  }
};

// ตำแหน่งอุปกรณ์ไฟฟ้าบนผังบ้านใหม่ (2D Interactive Electrical Map Coordinates: 1 unit = 1m)
export const NEW_ELECTRICAL_PLAN_POINTS = {
  // 1. ปลั๊กไฟ 220V ภายใน & กันน้ำ WP. & ปลั๊กกล้อง CCTV (ระบุความสูง H จากพื้นทุกจุด ≥ 0.50 ม.)
  outlets: [
    // Home Office (6) — Relocated clear of W4 arched windows, H=0.5 everywhere
    { id: 'EO1', x: 4.95, y: 6.98, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่×2 (UPS/Router/Fiber/2 LAN) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO2', x: 5.65, y: 3.48, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่เสามุมเหนือ (พ้น W4-3) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO3', x: 4.20, y: 5.05, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่โต๊ะทำงาน (ยึดขาโต๊ะ/ใต้ท็อป ไม่ฝังพื้น) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO4', x: 3.55, y: 6.98, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ผนังใต้โต๊ะทำงาน H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    // Storage + Washer (3) — Clear of D3-ST door swing
    { id: 'EO5', x: 5.50, y: 11.85, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. เครื่องซักผ้า H=1.2', kind: 'wp', room: 'ห้องเก็บของ' },
    { id: 'EO6', x: 5.72, y: 9.85, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ (พ้นวงสวิงประตู D3-ST) H=0.5', kind: 'indoor', room: 'ห้องเก็บของ' },
    { id: 'EO7', x: 3.60, y: 11.95, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่สำรอง (พ้น W6) H=0.5', kind: 'indoor', room: 'ห้องเก็บของ' },
    // Living & Dining (6 + C6)
    { id: 'EO8', x: 9.72, y: 5.10, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กทีวีบน + LAN CAT6 H=1.2', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO9', x: 9.72, y: 5.85, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กทีวีล่าง/กล่องสัญญาณ H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO10', x: 6.28, y: 3.52, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กข้างโซฟาฝั่งเหนือ H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO11', x: 6.28, y: 6.95, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กข้างโซฟาฝั่งใต้ (ติดผนังเสา 40 ซม. แทนฝังพื้น) H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO12', x: 6.28, y: 9.35, height: 'H=1.1', mapTag: 'H=1.1', label: 'ปลั๊กคู่×2 16A (มุม Coffee Bar + ชาบู) H=1.1', kind: 'indoor', room: 'ทานอาหาร (มุมกาแฟ)' },
    { id: 'EO13', x: 9.62, y: 3.65, height: 'H=2.8', mapTag: 'C6 2.8', label: 'ปลั๊กฝ้า 220V กล้อง C6 H=2.8', kind: 'cctv', room: 'มุมขวาบนประตูหน้า' },
    // Kitchen & Rear (4) — Aligned with Fridge beside D5, Stove & Sink under W7
    { id: 'EO14', x: 8.50, y: 11.92, height: 'H=0.5', mapTag: 'WP 0.5', label: 'WP. หลังตู้เย็น (ข้างประตู D5) H=0.5', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO15', x: 6.32, y: 10.45, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. เคาน์เตอร์มุมกาแฟใกล้ประตู D2 H=1.2', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO16', x: 6.32, y: 11.82, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. เคาน์เตอร์มุมซ้ายพ้นซิงก์/W7 H=1.2', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO17', x: 8.45, y: 12.50, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. นอกหลังครัวพ้น W7 H=1.2', kind: 'wp', room: 'พื้นตากผ้า' },
    // Master Bedroom (6)
    { id: 'EO18', x: 10.92, y: 11.96, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กหัวเตียงซ้าย (พ้น W5-4) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO19', x: 12.90, y: 11.96, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กหัวเตียงขวา (พ้น W5-5) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO20', x: 11.85, y: 7.95, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่×2 ทีวี + Mesh + LAN CAT6 H=1.2', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO21', x: 13.35, y: 7.95, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กโต๊ะเครื่องแป้ง H=1.2', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO22', x: 15.70, y: 8.40, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กโถงแต่งตัว (ย้ายหลบตู้เสื้อผ้า) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    // Bathrooms (2)
    { id: 'EO23', x: 4.55, y: 7.45, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ข้างอ่างล้างหน้า ห้องน้ำ 2 H=1.2', kind: 'wp', room: 'ห้องน้ำ 2' },
    { id: 'EO24', x: 15.70, y: 9.65, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ข้างอ่างล้างหน้า ห้องน้ำ 1 H=1.2', kind: 'wp', room: 'ห้องน้ำ 1' },
    // Garage & Exterior CCTV Eaves (2 + 4)
    { id: 'EO25', x: 10.28, y: 5.40, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ในโรงจอดรถ H=1.2', kind: 'wp', room: 'โรงจอดรถ' },
    { id: 'EO26', x: 15.72, y: 7.45, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ฝั่งสวน 10 ม. H=1.2', kind: 'wp', room: 'โรงจอดรถ/สวน' },
    { id: 'EO27', x: 16.08, y: 6.95, height: 'H=2.7', mapTag: 'C1 2.7', label: 'WP. ฝ้าโรงรถ กล้อง C1 H=2.7', kind: 'cctv', room: 'ฝ้าโรงรถ' },
    { id: 'EO28', x: 10.00, y: 2.85, height: 'H=2.7', mapTag: 'C2 2.7', label: 'WP. ฝ้าเฉลียง กล้อง C2 H=2.7', kind: 'cctv', room: 'ฝ้าเฉลียง' },
    { id: 'EO29', x: 16.28, y: 12.25, height: 'H=2.8', mapTag: 'C3 2.8', label: 'WP. ชายคามุมห้องน้ำ 1 กล้อง C545D H=2.8', kind: 'cctv', room: 'ชายคามุมห้องน้ำ 1' },
    { id: 'EO30', x: 1.62, y: 2.95, height: 'H=2.7', mapTag: 'C5 2.7', label: 'WP. ชายคาตะวันตก กล้อง C5 H=2.7', kind: 'cctv', room: 'ชายคาตะวันตก' }
  ],

  // 2. สวิตช์ไฟ (S / S2) บนผังบ้านใหม่ (H=1.20 ม.)
  switches: [
    { id: 'SW1', x: 9.15, y: 3.55, code: 'S×5', label: 'แผงหน้าประตูหลัก D1 (โถงกลาง 2 ทาง / โคมแขวน / เฉลียง / โรงรถ / เสาหน้า)' },
    { id: 'SW2', x: 5.75, y: 6.82, code: 'S×2', label: 'หน้าประตูกระจกห้องทำงาน (ไฟดาวน์ไลท์ห้องทำงาน + ไฟตู้หนังสือ)' },
    { id: 'SW3', x: 9.75, y: 7.65, code: 'S×3', label: 'หน้าประตูห้องนอนใหญ่ (โถงกลาง 2 ทาง + ดาวน์ไลท์ทานอาหาร + โคมแขวนอาหาร)' },
    { id: 'SW4', x: 5.05, y: 7.55, code: 'S×2', label: 'สวิตช์โถงโค้ง + ห้องน้ำ 2' },
    { id: 'SW5', x: 4.72, y: 8.92, code: 'S×1', label: 'สวิตช์ห้องเก็บของ (ฝั่งมือจับพ้นบาน D3-ST)' },
    { id: 'SW6', x: 7.82, y: 10.35, code: 'S×2', label: 'สวิตช์ไฟครัว + ไฟหลังบ้าน (พ้นซิงก์/W7)' },
    { id: 'SW8', x: 10.25, y: 8.95, code: 'S2×2', label: 'สวิตช์ 2 ทาง หน้าประตูห้องนอนใหญ่' },
    { id: 'SW9', x: 10.92, y: 11.52, code: 'S2×2', label: 'สวิตช์ 2 ทาง หัวเตียง (พ้น W5-4 และไม่ทับปลั๊ก EO18)' },
    { id: 'SW10', x: 15.45, y: 8.98, code: 'S×2', label: 'สวิตช์แยกไฟโถงแต่งตัว/ตู้เสื้อผ้า + ห้องน้ำ 1' }
  ],

  // เส้นเชื่อมวงจรสวิตช์ 2 ทาง (SW1 ↔ SW3 โถงกลาง และ SW8 ↔ SW9 ห้องนอนใหญ่)
  switchLinks: [
    { from: 'SW1', to: 'SW3', label: 'สวิตช์โถงกลาง 2 ทาง (โถงหน้าบ้าน ↔ หน้าห้องนอนใหญ่)' },
    { from: 'SW8', to: 'SW9', label: 'สวิตช์ห้องนอนใหญ่ 2 ทาง (หน้าประตู ↔ หัวเตียง)' }
  ],

  // 2.5 เซนเซอร์ไฟอัตโนมัติ (Motion Sensor เฉลียง/โรงรถ + Photo-Cell เสาหน้าบ้าน)
  sensors: [
    { id: 'MS1', x: 8.00, y: 2.55, code: 'AUTO', label: 'Motion Sensor เฉลียงหน้าบ้าน (ไฟติดเองตอนกลับค่ำ 20:00 น.+)' },
    { id: 'MS2', x: 10.65, y: 2.65, code: 'AUTO', label: 'Motion Sensor ทางเดินโรงรถ ↔ เฉลียง (ส่องทางลงจากรถ)' },
    { id: 'PC1', x: 10.00, y: 1.65, code: 'AUTO', label: 'Photo-Cell / Timer ไฟเสาหน้าบ้าน 3 ต้น (เปิด-ปิดตามแสง)' }
  ],

  // 3. โคมไฟแสงสว่างหลัก (ผูกวงจรสวิตช์ circuitId ทุกดวง)
  lights: [
    // Front pillars (3) + Porch (2) + Garage (6)
    { id: 'L1', x: 6.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านฝั่งตะวันตก (SW1 / Photo-Cell)' },
    { id: 'L2', x: 10.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านกลาง (SW1 / Photo-Cell)' },
    { id: 'L3', x: 16.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านฝั่งตะวันออก (SW1 / Photo-Cell)' },
    { id: 'L4', x: 7.2, y: 2.65, kind: 'downlight', circuitId: 'c_porch', label: 'ดาวน์ไลท์เฉลียงหน้าบ้าน ซ้าย (SW1 / MS1)' },
    { id: 'L5', x: 8.8, y: 2.65, kind: 'downlight', circuitId: 'c_porch', label: 'ดาวน์ไลท์เฉลียงหน้าบ้าน ขวา (SW1 / MS1)' },
    { id: 'L6', x: 11.3, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #1 (SW1 / MS2)' },
    { id: 'L7', x: 13.0, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #2 (SW1 / MS2)' },
    { id: 'L8', x: 14.7, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #3 (SW1 / MS2)' },
    { id: 'L9', x: 11.3, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #4 (SW1 / MS2)' },
    { id: 'L10', x: 13.0, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #5 (SW1 / MS2)' },
    { id: 'L11', x: 14.7, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #6 (SW1 / MS2)' },
    // Home Office (4 + LED strip)
    { id: 'L12', x: 3.1, y: 4.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันตกเฉียงเหนือ (SW2)' },
    { id: 'L13', x: 5.0, y: 4.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันออกเฉียงเหนือ (SW2)' },
    { id: 'L14', x: 3.1, y: 6.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันตกเฉียงใต้ (SW2)' },
    { id: 'L15', x: 5.0, y: 6.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันออกเฉียงใต้ (SW2)' },
    // Living (4 + 1 pendant) & Dining (4 + 2 pendant) & Alcove (1)
    { id: 'L16', x: 6.8, y: 4.1, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ซ้ายบน (2 ทาง SW1↔SW3)' },
    { id: 'L17', x: 9.1, y: 4.1, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ขวาบน (2 ทาง SW1↔SW3)' },
    { id: 'L18', x: 6.8, y: 6.3, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ซ้ายล่าง (2 ทาง SW1↔SW3)' },
    { id: 'L19', x: 9.1, y: 6.3, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ขวาล่าง (2 ทาง SW1↔SW3)' },
    { id: 'L20', x: 8.0, y: 5.2, kind: 'pendant', circuitId: 'c_living_pendant', label: 'โคมแขวนกลางโถงรับแขก (SW1)' },
    { id: 'L21', x: 6.8, y: 7.4, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ซ้ายบน (SW3)' },
    { id: 'L22', x: 9.1, y: 7.4, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ขวาบน (SW3)' },
    { id: 'L23', x: 6.8, y: 9.3, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ซ้ายล่าง (SW3)' },
    { id: 'L24', x: 9.1, y: 9.3, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ขวาล่าง (SW3)' },
    { id: 'L25', x: 7.7, y: 8.0, kind: 'pendant', circuitId: 'c_dining_pendant', label: 'โคมแขวนเหนือโต๊ะอาหาร ซ้าย (SW3)' },
    { id: 'L26', x: 8.4, y: 8.0, kind: 'pendant', circuitId: 'c_dining_pendant', label: 'โคมแขวนเหนือโต๊ะอาหาร ขวา (SW3)' },
    { id: 'L27', x: 5.4, y: 8.0, kind: 'downlight', circuitId: 'c_alcove', label: 'ดาวน์ไลท์โถงโค้งหน้าห้องน้ำ 2 (SW4)' },
    // Bath 2 (2) & Storage (4)
    { id: 'L28', x: 2.6, y: 7.95, kind: 'downlight', circuitId: 'c_bath2', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 2 โซนอาบน้ำ (SW4)' },
    { id: 'L29', x: 4.0, y: 7.95, kind: 'downlight', circuitId: 'c_bath2', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 2 โซนแห้ง (SW4)' },
    { id: 'L30', x: 3.0, y: 9.6, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #1 (SW5)' },
    { id: 'L31', x: 5.0, y: 9.6, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #2 (SW5)' },
    { id: 'L32', x: 3.0, y: 11.3, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #3 (SW5)' },
    { id: 'L33', x: 5.0, y: 11.3, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #4 (SW5)' },
    // Kitchen (2 linear + 1 rear wall light above Back Door D5)
    { id: 'L34', x: 7.2, y: 11.0, kind: 'linear', circuitId: 'c_kitchen', label: 'โคมยาว LED 16W ครัว ซ้าย (SW6)' },
    { id: 'L35', x: 8.9, y: 11.0, kind: 'linear', circuitId: 'c_kitchen', label: 'โคมยาว LED 16W ครัว ขวา (SW6)' },
    { id: 'L36', x: 9.45, y: 12.35, kind: 'pillar', circuitId: 'c_rear_light', label: 'โคมกิ่งกันน้ำเหนือประตูหลัง D5 (SW6)' },
    // Master Bedroom (5 + 1 alcove) & Bath 1 (2)
    { id: 'L37', x: 10.8, y: 8.6, kind: 'downlight', circuitId: 'c_master_front', label: 'ดาวน์ไลท์ห้องนอนใหญ่ แถวปลายเตียง #1 (2 ทาง SW8↔SW9)' },
    { id: 'L38', x: 12.1, y: 8.6, kind: 'downlight', circuitId: 'c_master_front', label: 'ดาวน์ไลท์ห้องนอนใหญ่ แถวปลายเตียง #2 (2 ทาง SW8↔SW9)' },
    { id: 'L39', x: 13.3, y: 8.6, kind: 'downlight', circuitId: 'c_master_front', label: 'ดาวน์ไลท์ห้องนอนใหญ่ แถวปลายเตียง #3 (2 ทาง SW8↔SW9)' },
    { id: 'L40', x: 10.9, y: 11.1, kind: 'downlight', circuitId: 'c_master_bed', label: 'ดาวน์ไลท์ห้องนอนใหญ่ เหนือเตียง ซ้าย (2 ทาง SW8↔SW9)' },
    { id: 'L41', x: 12.9, y: 11.1, kind: 'downlight', circuitId: 'c_master_bed', label: 'ดาวน์ไลท์ห้องนอนใหญ่ เหนือเตียง ขวา (2 ทาง SW8↔SW9)' },
    { id: 'L42', x: 15.15, y: 8.45, kind: 'downlight', circuitId: 'c_master_alcove', label: 'ดาวน์ไลท์โถงแต่งตัวหน้าตู้เสื้อผ้า (SW10 แยกเปิดเช้า 07:00)' },
    { id: 'L43', x: 15.15, y: 9.9, kind: 'downlight', circuitId: 'c_bath1', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 1 โซนแห้ง (SW10)' },
    { id: 'L44', x: 15.15, y: 11.5, kind: 'downlight', circuitId: 'c_bath1', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 1 โซนอาบน้ำ (SW10)' }
  ],

  // 3.5 เส้นโยงวงจรหลอดไฟ ↔ สวิตช์ (ทั้งหมด 18 วงจร)
  lightingCircuits: [
    {
      id: 'c_pillars',
      label: 'วงจรไฟเสาหน้าบ้าน 3 ต้น (SW1 / Photo-Cell)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.14,
      paths: [
        [{ x: 9.15, y: 3.55 }, { x: 10.0, y: 1.9 }, { x: 6.0, y: 1.9 }],
        [{ x: 10.0, y: 1.9 }, { x: 16.0, y: 1.9 }]
      ]
    },
    {
      id: 'c_porch',
      label: 'วงจรไฟเฉลียงหน้าบ้าน (SW1 / MS1)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.12,
      paths: [[{ x: 9.15, y: 3.55 }, { x: 8.8, y: 2.65 }, { x: 7.2, y: 2.65 }]]
    },
    {
      id: 'c_garage',
      label: 'วงจรไฟโรงจอดรถ 6 ดวง (SW1 / MS2)',
      switchIds: ['SW1'],
      color: '#CA8A04',
      bend: 0.15,
      paths: [
        [
          { x: 9.15, y: 3.55 },
          { x: 11.3, y: 3.4 },
          { x: 13.0, y: 3.4 },
          { x: 14.7, y: 3.4 },
          { x: 14.7, y: 6.0 },
          { x: 13.0, y: 6.0 },
          { x: 11.3, y: 6.0 }
        ]
      ]
    },
    {
      id: 'c_living_dl',
      label: 'วงจรโถงกลาง 2 ทาง (SW1 ↔ SW3)',
      switchIds: ['SW1', 'SW3'],
      color: '#0284C7',
      twoWay: true,
      bend: 0.16,
      paths: [
        [
          { x: 9.15, y: 3.55 },
          { x: 9.1, y: 4.1 },
          { x: 6.8, y: 4.1 },
          { x: 6.8, y: 6.3 },
          { x: 9.1, y: 6.3 },
          { x: 9.75, y: 7.65 }
        ]
      ]
    },
    {
      id: 'c_living_pendant',
      label: 'วงจรโคมแขวนโถงรับแขก (SW1)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.14,
      paths: [[{ x: 9.15, y: 3.55 }, { x: 8.0, y: 5.2 }]]
    },
    {
      id: 'c_dining_dl',
      label: 'วงจรดาวน์ไลท์โซนทานอาหาร (SW3)',
      switchIds: ['SW3'],
      color: '#EA580C',
      bend: 0.14,
      paths: [
        [
          { x: 9.75, y: 7.65 },
          { x: 9.1, y: 7.4 },
          { x: 6.8, y: 7.4 },
          { x: 6.8, y: 9.3 },
          { x: 9.1, y: 9.3 }
        ]
      ]
    },
    {
      id: 'c_dining_pendant',
      label: 'วงจรโคมแขวนโต๊ะอาหาร (SW3)',
      switchIds: ['SW3'],
      color: '#D97706',
      bend: 0.14,
      paths: [[{ x: 9.75, y: 7.65 }, { x: 8.4, y: 8.0 }, { x: 7.7, y: 8.0 }]]
    },
    {
      id: 'c_office_dl',
      label: 'วงจรดาวน์ไลท์ห้องทำงาน (SW2)',
      switchIds: ['SW2'],
      color: '#D97706',
      bend: 0.14,
      paths: [
        [
          { x: 5.75, y: 6.82 },
          { x: 5.0, y: 6.2 },
          { x: 3.1, y: 6.2 },
          { x: 3.1, y: 4.2 },
          { x: 5.0, y: 4.2 }
        ]
      ]
    },
    {
      id: 'c_office_led',
      label: 'วงจรไฟเส้น LED ชั้นหนังสือ (SW2)',
      switchIds: ['SW2'],
      color: '#F59E0B',
      bend: 0.14,
      paths: [[{ x: 5.75, y: 6.82 }, { x: 2.58, y: 6.75 }]]
    },
    {
      id: 'c_alcove',
      label: 'วงจรดาวน์ไลท์โถงโค้ง (SW4)',
      switchIds: ['SW4'],
      color: '#D97706',
      bend: 0.12,
      paths: [[{ x: 5.05, y: 7.55 }, { x: 5.4, y: 8.0 }]]
    },
    {
      id: 'c_bath2',
      label: 'วงจรไฟห้องน้ำ 2 (SW4)',
      switchIds: ['SW4'],
      color: '#0EA5E9',
      bend: 0.12,
      paths: [[{ x: 5.05, y: 7.55 }, { x: 4.0, y: 7.95 }, { x: 2.6, y: 7.95 }]]
    },
    {
      id: 'c_storage',
      label: 'วงจรไฟห้องเก็บของ 4 ดวง (SW5)',
      switchIds: ['SW5'],
      color: '#D97706',
      bend: 0.14,
      paths: [
        [
          { x: 4.72, y: 8.92 },
          { x: 5.0, y: 9.6 },
          { x: 3.0, y: 9.6 },
          { x: 3.0, y: 11.3 },
          { x: 5.0, y: 11.3 }
        ]
      ]
    },
    {
      id: 'c_kitchen',
      label: 'วงจรโคมยาวห้องครัว 2 ชุด (SW6)',
      switchIds: ['SW6'],
      color: '#D97706',
      bend: 0.12,
      paths: [[{ x: 7.82, y: 10.35 }, { x: 7.2, y: 11.0 }, { x: 8.9, y: 11.0 }]]
    },
    {
      id: 'c_rear_light',
      label: 'วงจรไฟกิ่งหลังครัว D5 (SW6)',
      switchIds: ['SW6'],
      color: '#EA580C',
      bend: 0.14,
      paths: [[{ x: 7.82, y: 10.35 }, { x: 9.45, y: 12.35 }]]
    },
    {
      id: 'c_master_front',
      label: 'วงจรห้องนอนใหญ่ 2 ทาง แถวปลายเตียง (SW8 ↔ SW9)',
      switchIds: ['SW8', 'SW9'],
      color: '#0284C7',
      twoWay: true,
      bend: 0.14,
      paths: [[{ x: 10.25, y: 8.95 }, { x: 10.8, y: 8.6 }, { x: 12.1, y: 8.6 }, { x: 13.3, y: 8.6 }]]
    },
    {
      id: 'c_master_bed',
      label: 'วงจรห้องนอนใหญ่ 2 ทาง แถวหัวเตียง (SW8 ↔ SW9)',
      switchIds: ['SW8', 'SW9'],
      color: '#0284C7',
      twoWay: true,
      bend: 0.14,
      paths: [[{ x: 10.25, y: 8.95 }, { x: 10.92, y: 11.52 }, { x: 10.9, y: 11.1 }, { x: 12.9, y: 11.1 }]]
    },
    {
      id: 'c_master_alcove',
      label: 'วงจรไฟโถงแต่งตัว 07:00 น. (SW10)',
      switchIds: ['SW10'],
      color: '#D97706',
      bend: 0.12,
      paths: [[{ x: 15.45, y: 8.98 }, { x: 15.15, y: 8.45 }]]
    },
    {
      id: 'c_bath1',
      label: 'วงจรไฟห้องน้ำ 1 (SW10)',
      switchIds: ['SW10'],
      color: '#0EA5E9',
      bend: 0.12,
      paths: [[{ x: 15.45, y: 8.98 }, { x: 15.15, y: 9.9 }, { x: 15.15, y: 11.5 }]]
    }
  ],

  // 4. ตู้เมนไฟ MDB, แอร์ 3 เครื่อง (ตัด AIR-3), น้ำอุ่น WH., ปั๊มน้ำ P., ชาร์จรถ EV.
  heavyLoads: [
    { id: 'MDB', x: 6.88, y: 10.35, label: 'MDB ตู้เมนไฟ H=1.8', color: '#DC2626' },
    { id: 'EV', x: 12.60, y: 7.55, label: 'EV Charger (ย้ายมาผนังทึบกลางพ้น W1-A)', color: '#059669' },
    { id: 'GATE', x: 15.85, y: 0.35, label: 'ไฟมอเตอร์รั้ว', color: '#0284C7' },
    { id: 'AIR1', x: 8.00, y: 3.50, label: 'AIR-1 (รับแขก — เช็กดรอปฝ้าเหนือ D1)', color: '#0EA5E9' },
    { id: 'AIR2', x: 4.00, y: 7.00, label: 'AIR-2 (ย้ายมาผนังใต้พ้น W4)', color: '#0EA5E9' },
    { id: 'AIR4', x: 10.22, y: 10.50, label: 'AIR-4 (ย้ายเป่าข้างเตียง)', color: '#0EA5E9' },
    { id: 'WH1', x: 15.75, y: 11.85, label: 'WH.1 น้ำอุ่น', color: '#EA580C' },
    { id: 'WH2', x: 2.65, y: 7.38, label: 'WH.2 น้ำอุ่น (ผนังเหนือพ้น W8-B2)', color: '#EA580C' },
    { id: 'PUMP', x: 1.54, y: 13.64, label: 'P. ปั๊มน้ำ (ย้ายมุมที่ดิน)', color: '#D97706' }
  ]
};

// จุดตรวจสอบตำแหน่งไฟที่ชนแบบแปลนปัจจุบัน (แจ้งเจ้าของบ้านและช่างไฟก่อนเดินท่อ)
export const ELECTRICAL_CONFLICT_ALERTS = [
  {
    id: 'ec_office_w4',
    severity: 'critical',
    room: 'ห้องทำงาน (เดิม นอน 2)',
    title: 'AIR-2 และปลั๊กผนังเหนือ ชนหน้าต่างซุ้มโค้ง W4 ×3',
    issue: 'หน้าต่างโค้ง W4 สูงตั้งแต่ +0.30 ม. ถึง +2.75 ม. (เกือบเต็มความสูงผนัง 3.00 ม.) แอร์ AIR-2 ตำแหน่งเดิมติดเหนือหน้าต่างไม่ได้ และปลั๊ก EO1/EO2 เดิมชนวงกบหน้าต่าง',
    solution: 'ย้ายแอร์ AIR-2 มาผนังทิศใต้ของห้องทำงานแทน และย้ายปลั๊ก UPS/Router/Fiber (EO1) มาผนังใต้กับเสามุมขวาบน (EO2)'
  },
  {
    id: 'ec_kitchen_w7',
    severity: 'critical',
    room: 'ห้องครัวปิด',
    title: 'ปลั๊กเคาน์เตอร์/ตู้เย็น และสวิตช์ SW7 เดิม ชนเตา + ซิงก์ + หน้าต่าง W7',
    issue: 'แปลนปัจจุบันวางตู้เย็นข้างประตูหลังบ้าน D5, ซิงก์อยู่ใต้หน้าต่าง W7 และเตาอยู่ผนังตะวันตก ทำให้ปลั๊ก EO14 (เดิมอยู่บนเตา), EO16 และสวิตช์ SW7 (เดิมอยู่กลางซิงก์/W7) ติดตั้งไม่ได้',
    solution: 'ย้าย EO14 ไปหลังตู้เย็นข้าง D5, ย้ายปลั๊กเคาน์เตอร์ EO15/EO16 มาผนังตะวันตกฝั่งพ้นเตาและมุมซ้าย และรวมสวิตช์ไฟครัว+หลังบ้าน (S×2) ไว้ข้างประตู D2'
  },
  {
    id: 'ec_ev_w1a',
    severity: 'critical',
    room: 'โรงจอดรถ',
    title: 'ตำแหน่ง EV Charger เดิม (x=10.25, y=3.65) ชนหน้าต่าง W1-A',
    issue: 'หน้าต่าง W1-A (กว้าง 0.50 ม.) เปิดช่องแสงที่ช่วง y=3.85..4.35 ม. จึงชนกับตำแหน่งกล่อง EV Charger เดิมที่หัวเสาฝั่งห้องรับแขก',
    solution: 'ย้ายกล่อง EV Charger มาผนังทึบด้านหลังโรงรถติดห้องนอนใหญ่ช่วงกลาง (ระหว่าง W2 กับ W3) เดินสายสะดวกและไม่บังหน้าต่าง'
  },
  {
    id: 'ec_master_w54',
    severity: 'critical',
    room: 'ห้องนอนใหญ่',
    title: 'สวิตช์หัวเตียง SW9 เดิม ชนหน้าต่าง W5-4 (+ เช็กแนว W5-5 กับตู้เสื้อผ้า)',
    issue: 'สวิตช์ 2 ทางหัวเตียงซ้าย (SW9) ตำแหน่งเดิมตรงกับช่องหน้าต่าง W5-4 (x=10.30..10.80) และปลั๊กหัวเตียงใกล้ขอบวงกบ ส่วนตู้เสื้อผ้า 2.85 ม. ทับผนังห้องน้ำ 1 เต็มแนว',
    solution: 'ขยับ SW9 และปลั๊กหัวเตียงมาอยู่ในช่วงผนังทึบหัวเตียง (x=10.85..12.95), ย้ายปลั๊ก/สวิตช์หน้าห้องน้ำ 1 ออกโถงเว้าเหนือ และเช็กแนววงกบ W5-5 ไม่ให้ชนขอบตู้เสื้อผ้า'
  },
  {
    id: 'ec_storage_door',
    severity: 'warning',
    room: 'ห้องเก็บของ',
    title: 'สวิตช์ SW5 และปลั๊ก EO6 เดิม อยู่หลังบานประตู D3-ST',
    issue: 'ประตูห้องเก็บของ D3-ST (0.90 ม.) เปิดสวิงเข้าด้านขวาไปบังผนังจุดเดิม ทำให้เข้าห้องมาแล้วต้องเอื้อมหลังประตูเพื่อเปิดไฟ',
    solution: 'ย้ายสวิตช์ SW5 มาฝั่งซ้ายมือจับประตู และขยับปลั๊ก EO6 ลงต่ำกว่าแนววงสวิงบานประตู'
  },
  {
    id: 'ec_living_pillar',
    severity: 'warning',
    room: 'โถงรับแขก',
    title: 'เสาแคบข้างโซฟา (40 ซม.) และระยะเหนือประตูหน้า D1 สำหรับแอร์ AIR-1',
    issue: 'ผนังทึบระหว่างประตูกระจก D-OF กับซุ้มโค้งเหลือเสากว้างเพียง 40 ซม. และเหนือประตู D1 (สูง 2.40 ม.) เหลือระยะถึงฝ้า 60 ซม. ถ้าทำดรอปฝ้ารางม่านอาจเบียดแอร์ AIR-1',
    solution: 'ใช้บล็อกปลั๊กผนังบาง (EO11) สูง H=0.5 ม. บนผนังเสา 40 ซม. (ไม่ใช้ปลั๊กฝังพื้น) และเช็กระดับฝ้าเหนือ D1 ให้เหลือความสูงพอสำหรับคอยล์เย็น AIR-1 (อย่างน้อย 35–40 ซม.)'
  },
  {
    id: 'ec_bath2_w8b2',
    severity: 'warning',
    room: 'ห้องน้ำ 2',
    title: 'เครื่องทำน้ำอุ่น WH.2 ต้องติดผนังเหนือ (หลบหน้าต่าง W8-B2)',
    issue: 'ผนังฝั่งตะวันตกในโซนอาบน้ำมีหน้าต่างบานกระทุ้ง W8-B2 อยู่ตรงกลางพอดี ไม่ควรเจาะยึดเครื่องทำน้ำอุ่นทับวงกบ',
    solution: 'ติดตั้งจุดจ่ายไฟและเครื่องทำน้ำอุ่น WH.2 บนผนังทึบฝั่งทิศเหนือของโซนอาบน้ำแทน'
  }
];

// แผนระบบไฟตามเส้นทางเคลื่อนที่ในชีวิตประจำวัน (07:00–23:00 น.)
export const DAILY_FLOW_ELECTRICAL_PLAN = [
  {
    id: 'flow_morning_prep',
    time: '07.00–07.30 น.',
    activity: 'ตื่นนอน อาบน้ำ แต่งตัว (ปีกตะวันออก)',
    route: 'ห้องนอนใหญ่ → ห้องน้ำ 1 → ตู้เสื้อผ้า 2.85 ม.',
    electricalSetup: 'แยกสวิตช์ SW10 (S×2) คุมไฟดาวน์ไลท์โถงแต่งตัวหน้าตู้เสื้อผ้ากับห้องน้ำ 1 ออกจากไฟหลักห้องนอน (SW8/SW9) และมีปลั๊ก WP. ข้างอ่างล้างหน้า + โต๊ะเครื่องแป้ง (EO21/EO24) พร้อมใช้งานโดยไม่รบกวนคนที่ยังนอน'
  },
  {
    id: 'flow_morning_coffee',
    time: '07.30–08.00 น.',
    activity: 'ทำกาแฟเช้า / แยกใช้ห้องน้ำ 1 & 2',
    route: 'ห้องนอนใหญ่ → โซนทานอาหาร (Coffee Bar) / ห้องครัว',
    electricalSetup: 'เตรียมจุด Coffee Bar ที่ปลั๊กคู่ 16A (EO12) ผนังตะวันตกโซนทานอาหาร (ห่างประตูห้องนอนใหญ่เพียง 3 ก้าว ไม่ต้องเดินลึกถึงโซนเตา) หรือปลั๊ก EO15 มุมเคาน์เตอร์ครัวใกล้ประตูบานเลื่อน D2'
  },
  {
    id: 'flow_leave_return',
    time: '08.00 น. / 16.30 น. / 20.00 น.',
    activity: 'ปิดบ้านขึ้นรถ (ขาออกทางเดียว) & กลับบ้านช่วงค่ำ',
    route: 'ห้องทำงาน/โถงกลาง ↔ เฉลียง ↔ โรงจอดรถ',
    electricalSetup: 'แผงสวิตช์หลัก SW1 (S×5) ข้างประตูหน้าบ้าน D1 กดปิดไฟโถงกลาง เฉลียง โรงรถ และเสาหน้าบ้านจบในจุดเดียว ส่วนตอนกลับค่ำ 20:00 น.+ มี Motion Sensor MS1+MS2 เปิดไฟเฉลียง/ทางเดินโรงรถอัตโนมัติ (มี Photo-Cell PC1 คุมไฟเสาหน้าบ้าน)'
  },
  {
    id: 'flow_evening_sleep',
    time: '20.00–23.00 น.',
    activity: 'นั่งทำงานช่วงค่ำ → อาบน้ำเข้านอน',
    route: 'ห้องทำงาน → โถงกลาง → ห้องนอนใหญ่ → ห้องน้ำ 1 → เตียง',
    electricalSetup: 'ช่วงค่ำเปิดแอร์เฉพาะ AIR-2 ในห้องทำงาน พอ 22:00 น. เดินออกมาปิดไฟห้องทำงานที่หน้าประตูกระจก (SW2) แล้วเดินผ่านโถงกลางมากดปิดไฟโถงกลางที่หน้าประตูห้องนอนใหญ่ (SW3 — วงจร 2 ทางคู่กับ SW1) จากนั้นปิดไฟห้องนอนจากหัวเตียง (SW9)'
  }
];
