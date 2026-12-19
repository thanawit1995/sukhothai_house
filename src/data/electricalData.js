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
    { label: 'ออดกระดิ่ง (B.), อินเทอร์เน็ต (N) & ปลั๊กคู่ข้าง MDB', height: '2.40 ม. จากพื้น (A-702)' }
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
  { label: 'ปลั๊กสูงห้องทำงาน/เก็บของ/มุมกาแฟ/ครัว/ห้องน้ำ/ทีวี', height: 'H=1.2 ม. จากพื้น' },
  { label: 'สวิตช์เปิด-ปิดไฟ (S / S2) • ตู้ MDB • ปลั๊กสูงข้าง MDB', height: 'สวิตช์ 1.2 ม. • MDB 1.8 ม. • ปลั๊กข้าง MDB 2.4 ม.' },
  { label: 'ปลั๊กกล้อง CCTV ใต้ฝ้า/ชายคา & กล่อง Junction (J.)', height: 'CCTV H=2.7–2.8 ม. • J.1–J.4 +2.7 ม. / นอกบ้าน' }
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
    outletsCount: 4,
    outletsType: 'WP. 2 + ปลั๊กคู่ 1 + H=2.40 + N 1',
    outletsDetail: '• ผนังด้านบนติดโถง (ข้างตู้ MDB): ปลั๊กคู่ H=2.40 ม. 1 จุด + ออด B. + ปลั๊ก INTERNET (N) H=2.40 ม.\n• ผนังเคาน์เตอร์ครัว: ปลั๊กกันน้ำ WP. 2 จุด (มุมตู้เย็น & ข้างซิงก์) + ปลั๊กคู่ H=1.20 ม. 1 จุด (ข้างกล่องดูดควัน H.)',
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
    statusBadge: 'ปรับใหญ่ (โต๊ะคู่ขนาน + เน็ต/CCTV)',
    statusColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
    oldOutlets: '5 ชุด + 1 TV',
    newOutlets: '5 จุดติดผนัง (H=0.5×3 + H=1.2×2) + 2 LAN',
    deltaOutlets: 'ครบ 5 จุดตามแบบ (+2 LAN)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'S×2 ผนังทึบ (ดาวน์ไลท์ + โคมกลมกลางห้อง)',
    deltaSwitches: 'ลด 2 ปุ่ม (ตัด S2 & ไฟตู้หนังสือ)',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4 + โคมกลมกลางห้อง 1 (ตัดไฟตู้)',
    deltaLights: '+1 จุด (โคมกลมกลางห้อง)',
    actionSummary: [
      '🧱 ตัดหน้าต่าง W5-1 และ W5-2 ผนังตะวันตกออก ก่อทึบ 100% เพื่อบิวท์อินชั้นหนังสือ 3.70 ม. เต็มแนวและกันความร้อนช่วงบ่าย พร้อมวางโต๊ะทำงาน 2 ตัวชนกันขนานแนวยาว หันหน้าทิศเหนือ-ใต้',
      '🔌 ใช้โควตาปลั๊ก 5 จุดติดผนังทั้งหมด: ผนังใต้ฝั่งห้องน้ำ 2 (EO3 H=0.5 ม. พ่วงโต๊ะคู่ • จุด Fiber + Modem ใต้แอร์ AIR-2 • EO1 H=0.5 ม. สำหรับ UPS/H500/Modem • EO2 H=1.2 ม. สำหรับ Router/แท่นชาร์จ), เสามุมเหนือ EO4 (H=0.5 ม.) และปลั๊กสูงข้างตู้หนังสือ EO4B (H=1.2 ม.)',
      '🌐 เดินท่อ LAN CAT6 จากจุด Modem ใต้แอร์ AIR-2 (LAN0) ไปยังผนังทีวีโถงรับแขก (LAN1) และผนังทีวีห้องนอนใหญ่ (LAN2) รวม 2 เส้นสำหรับวางตัวลูก Mesh Wi-Fi 6 / Smart TV',
      '⚠️ ความปลอดภัยแนวผนังห้องน้ำ 2: เดินท่อไฟและท่อ LAN บนผนังฝั่งแห้ง (ห้องทำงาน) เยื้องพ้นแนวท่อน้ำดี/น้ำทิ้งในห้องน้ำ 2 อย่างน้อย 15–20 ซม. และแยกวงจรสายดินสมบูรณ์',
      '💡 สวิตช์ห้องทำงาน (SW2 S×2): ติดบนผนังทึบมุมทางเข้า (พ้นประตูกระจก D-OF) คุมดาวน์ไลท์ 4 ดวง + โคมไฟติดเพดานทรงกลมกลางห้องทำงาน (L45) — ตัดวงจรไฟ LED ชั้นหนังสือออกแล้ว'
    ]
  },
  {
    id: 'cmp_storage',
    zoneName: 'ห้องเก็บของ (เดิม: ห้องนอน 1)',
    statusBadge: 'ปลั๊กตำแหน่งเดิมตาม A-702 (ยก 0.30→0.50 ม.)',
    statusColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    oldOutlets: '5 ชุด + 1 TV + แอร์ AIR-3',
    newOutlets: '5 จุดตำแหน่งเดิมตาม A-702 (H=0.5×3 + H=1.2×2)',
    deltaOutlets: 'ครบ 5 จุดตามแปลนเดิม (ตัด TV • ยก 30→50 ซม.)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'S ทางเดียว 1 ปุ่ม (ข้างประตูใหม่)',
    deltaSwitches: 'ลด 3 ปุ่ม (ตัด S2)',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4 ดวง 9–12W (แนะนำพอแล้ว / เสริมโคมยาวถ้าชั้นสูง)',
    deltaLights: '4 ดวงเพียงพอ (+1 ทางเลือก)',
    actionSummary: [
      '🚚 ย้ายเครื่องซักผ้าและระบบน้ำดี/น้ำเสียออกจากห้องเก็บของไปไว้ที่ตำแหน่งตู้เย็นเดิมในห้องครัวแล้ว (ห้องเก็บของแห้งสนิท ไม่มีท่อน้ำรั่วซึม)',
      '🔌 คงตำแหน่งปลั๊ก 5 จุดเดิมตามแบบขออนุญาต A-702 ทั้งหมด โดยยกปลั๊กสูง 30 ซม. ทั้ง 3 จุดขึ้นเป็นสูง 50 ซม.: ผนังตะวันตกคู่เดิม EO7 (ใต้/หลังบ้าน H=0.30→0.50) & EO7B (ข้าง W5-3 H=0.30→0.50), ผนังเหนือฝั่งห้องน้ำ 2 EO7C (ข้างประตู D3-ST H=1.20), ผนังตะวันออกติดครัว/ทานอาหารคู่เดิม EO6 (บน H=1.20) & EO7D (ล่าง H=0.30→0.50)',
      '❌ ตัดปลั๊ก TV และแอร์ AIR-3 ในห้องเก็บของออกทั้งหมด (ไม่ต้องเจาะ/ไม่ต้องวางบล็อกร้อยสาย)',
      '🔄 ย้ายสวิตช์ SW5 มาฝั่งมือจับประตู D3-ST ใช้สวิตช์ทางเดียว S เพียง 1 ปุ่ม และเว้นชั้นวางของไม่ให้บังเต้ารับ EO7/EO7B และหน้าต่าง W5-3'
    ]
  },
  {
    id: 'cmp_living_dining',
    zoneName: 'โถงรับแขก & ทานอาหาร + กล้องในบ้าน C6',
    statusBadge: 'โคมกลมกลางโถง + โถง 2 ทาง',
    statusColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300',
    oldOutlets: '5 ชุด + 1 TV (นั่งเล่น 4 + อาหาร 1)',
    newOutlets: '4 ชุด + 1 LAN + 1 ปลั๊กฝ้า C6 (ย้าย EO12 เข้าครัว)',
    deltaOutlets: 'ย้ายมุมกาแฟเข้าครัว (0 สุทธิ)',
    oldSwitches: 'S ทางเดียว 8 ปุ่ม (นั่งเล่น 5, อาหาร 2, โถง 1)',
    newSwitches: 'โถง 2 ทาง SW1↔SW3 + ทานอาหาร',
    deltaSwitches: 'โถง 2 ทาง หน้าบ้าน ↔ หน้าห้องนอน',
    oldLights: '12 จุด (ดาวน์ไลท์ 9 + โคมแขวน 3)',
    newLights: '12 จุด (เปลี่ยนกลางโถงเป็นโคมกลม 1)',
    deltaLights: 'คงเดิม 12 ดวง (ปรับแบบโคม)',
    actionSummary: [
      '🔄 แผงสวิตช์ขาออกหน้าประตูหลัก D1 (SW1 S×5): ย้ายมาติดผนังฝั่งติดโรงจอดรถ (ตามแปลนบ้านเดิม) รวมปุ่มคุมไฟโถงกลาง 2 ทาง + โคมกลมกลางโถง + เฉลียง + โรงจอดรถ + เสาหน้าบ้านไว้จุดเดียว',
      '🔄 วงจรสวิตช์โถงกลาง 2 ทาง (SW1 ผนังโรงรถ ↔ SW3 ด้านขวาประตูห้องนอนใหญ่): ขยับ SW3 ขึ้นเล็กน้อย (y=8.95) พ้นผนังครัวใหม่ที่ร่นเข้ามา 1.00 ม. และขยับดาวน์ไลท์ทานอาหาร L23/L24 เข้าในโถง 4.00×5.90 ม.',
      '💡 เปลี่ยนไฟกลางเพดานห้องโถงรับแขก (L20) จากโคมแขวนเป็น "โคมไฟติดเพดานทรงกลม LED" ดีไซน์เรียบโล่งไม่บังแนวสายตาและแอร์ AIR-1',
      '➕ ปลั๊กเสาข้างโซฟา EO11 (H=0.5 ม.) + ช่อง LAN CAT6 #1 ผนังทีวี (LAN1 H=1.2 ม.) + ปลั๊กฝ้ากล้อง C6 (EO13 H=2.8 ม.) • ย้ายตู้กาแฟและปลั๊ก EO12 (H=1.2 ม.) เข้าไปไว้ชิดผนังตะวันออกในห้องครัวแล้ว'
    ]
  },
  {
    id: 'cmp_master',
    zoneName: 'ห้องนอนใหญ่ (Master Bedroom — ติดสวน 10 ม.)',
    statusBadge: 'ตู้ 2.0ม.+1.0ม. • โต๊ะแป้งหน้าห้องน้ำ',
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
      '🔄 ย้ายโต๊ะเครื่องแป้งไปไว้โถงหน้าห้องน้ำ 1 (ผนังตะวันออก) พร้อมปลั๊ก EO21 (H=1.2 ม.) และย้ายปลั๊กคู่ EO22 (H=0.5 ม.) มารวมที่ผนังทีวีห้องนอนใหญ่คู่กับ EO20 (H=1.2 ม.)',
      '🔄 เพิ่มตู้เสื้อผ้าเล็กยาว 1.00 ม. ต่อกับตู้ใหญ่ 2.00 ม. ตลอดแนวผนังห้องน้ำ 1 และย้ายหน้าต่าง W5-5 มาข้างเตียงฝั่งขวาไม่ให้ตู้เสื้อผ้าทับ',
      '💡 รองรับ Flow เช้า 07:00–07:30 น.: แยกสวิตช์ไฟโถงแต่งตัวหน้าห้องน้ำ (SW10 S×2) ออกจากไฟหลักห้องนอน (SW8/SW9) และย้ายจุดจ่ายไฟแอร์ AIR-4 + เพิ่มช่อง LAN CAT6 #2 (LAN2 H=1.2 ม.) ที่ผนังทีวีคู่ EO20/EO22 สำหรับต่อ Mesh Wi-Fi 6'
    ]
  },
  {
    id: 'cmp_kitchen_rear',
    zoneName: 'ห้องครัวปิด 4×3 ม. (+ซักผ้า) + พื้นตากผ้าเดิม',
    statusBadge: 'ขยาย 4×3 ม. + ย้ายตู้เย็น & เครื่องซักผ้า',
    statusColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
    oldOutlets: 'ปลั๊ก H=2.4 (MDB) + WP 2 + H=1.2 + WP นอก 1',
    newOutlets: 'WP 1.2 ซักผ้า + H=1.2 กาแฟ + WP 0.5 ตู้เย็น + WP 1.2 เคาน์เตอร์ + H=2.4 MDB + นอก 1',
    deltaOutlets: '+2 ชุด (ย้าย EO5 ซักผ้า & EO12 กาแฟเข้าครัว)',
    oldSwitches: 'S ทางเดียว 1 ปุ่ม (ไฟครัว)',
    newSwitches: 'S ทางเดียว 1 ปุ่ม (ขยับตามผนังครัวใหม่)',
    deltaSwitches: 'คงเดิม 1 ปุ่ม (ตัดสวิตช์หลังบ้าน)',
    oldLights: 'โคมยาวครัว 2 ชุด (หลังบ้าน 0 ดวง)',
    newLights: 'โคมยาวครัว 2 ชุด (จัดกลางพื้นที่ 4×3 ม.)',
    deltaLights: 'เท่าเดิม 2 ชุด (แนะนำเสริมใต้ตู้ถ้าต้องการ)',
    actionSummary: [
      '📐 ขยับผนังครัวร่นเข้าห้องโถง 1.00 ม. เพิ่มพื้นที่เป็น 4.00×3.00 ม. (12.0 ตร.ม.) • ขยับตู้ MDB (H=1.8), ปลั๊กสูง EO16 (H=2.4) + ออด B. และสวิตช์ SW6 (S×1) ตามผนังใหม่และเลื่อนพ้นตู้เย็นหัวเคาน์เตอร์',
      '🧊 ย้ายตู้เย็นมาไว้หัวเคาน์เตอร์ครัวมุมเหนือ-ตะวันตก (พื้นที่เพิ่มใหม่) พร้อมย้ายปลั๊กตู้เย็น EO14 (WP 0.5 ม.) มาไว้หลังตู้เย็นฝั่งผนังตะวันตก',
      '☕ ย้ายตู้กาแฟ (Coffee Bar) มาชิดผนังตะวันออกในห้องครัวพร้อมปลั๊กคู่ 16A (EO12 H=1.2 ม. เยื้องต่ำกว่า AIR-4 ฝั่งห้องนอนใหญ่)',
      '🫧 เปลี่ยนตำแหน่งตู้เย็นเดิมข้างประตู D5 เป็นจุดติดตั้งเครื่องซักผ้า ย้ายปลั๊ก EO5 (WP 1.2 ม. แยก RCBO) และย้ายระบบน้ำดี/น้ำเสียมาต่อเข้าที่นี่แทนห้องเก็บของ (แนะนำแยกท่อน้ำทิ้งเครื่องซักผ้า Ø50RL ลงบ่อพักตรง ไม่ผ่านบ่อดักไขมันซิงก์)'
    ]
  },
  {
    id: 'cmp_exterior_cctv',
    zoneName: 'โรงจอดรถ, เฉลียง, กล้องรอบบ้าน & กล่อง Junction J.1–J.4',
    statusBadge: 'ตัดเซนเซอร์ + ลงพิกัด J.1–J.4 ครบ',
    statusColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    oldOutlets: 'โรงรถ WP. 1 ชุด + กล่อง J. 4 จุด',
    newOutlets: 'โรงรถ/สวน WP. 2 ชุด + ใต้ฝ้ากล้อง WP. 4 ชุด',
    deltaOutlets: '+5 ชุด WP. กันน้ำ',
    oldSwitches: '0 ปุ่มข้างนอก (คุมจาก SW1 ในบ้าน)',
    newSwitches: 'คุมจาก SW1 ข้างประตูหลักจุดเดียว (ไม่ใส่ Sensor)',
    deltaSwitches: 'ตัด Photo-cell / Motion sensor ออก',
    oldLights: '11 ดวง (โรงรถ 6 + เฉลียง 2 + เสาหน้า 3)',
    newLights: '11 ดวง (เปิด-ปิดจาก SW1)',
    deltaLights: 'ตัดเซนเซอร์อัตโนมัติตามสั่ง',
    actionSummary: [
      '❌ ตัด Photo-cell และ Motion sensor ออกทั้งหมดตามที่เจ้าของบ้านต้องการ ใช้การเปิด-ปิดไฟเฉลียง โรงรถ และไฟเสาหน้าบ้าน 3 ต้นจากแผงสวิตช์หลัก SW1 หน้าประตู D1',
      '📦 ปรับผังกล่องพักสายไฟ Junction (J.1–J.4) ให้ตรงบ้านใหม่ (Mirror + ถังน้ำมุมที่ดิน): J.1 มุมหน้าโรงรถ (ไฟรั้ว+ประตูรีโมต), J.2 มุมหลังห้องน้ำ 1 (ไฟสวน 10 ม. + เดินท่อฝังดินไปปลั๊ก EO26 กลางรั้วตะวันออก), J.3 มุมหลังห้องเก็บของ (เดินท่อฝังดินไปปั๊มน้ำ P. มุมที่ดิน), J.4 มุมหน้าห้องทำงาน (ไฟทางเดินตะวันตก)',
      '📷 เตรียมปลั๊กกันน้ำ WP ใต้ฝ้า/ชายคาสำหรับกล้อง CCTV 4 จุดนอกบ้าน (C1, C2, C3-4, C5) + สายไฟไปมอเตอร์ประตูรั้วเลื่อนเดี่ยว 6.00 ม. (ไม่มีกล่อง EV)'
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
    diffText: '+7 ชุดสุทธิ (ทำงาน 5 • เก็บของ 5 ตาม A-702 ยก 30→50 ซม. • ครัวเพิ่มเครื่องซักผ้า EO5 + MDB H=2.4 • CCTV 5 จุด)'
  },
  switches: {
    oldTotalButtons: 22,
    newTotalButtons: 20, // 5 (SW1) + 2 (SW2) + 3 (SW3) + 2 (SW4) + 1 (SW5) + 1 (SW6) + 2 (SW8) + 2 (SW9) + 2 (SW10)
    diffText: 'ลดลง 2 ปุ่ม (22 ➔ 20 ปุ่ม: ตัดไฟเส้นตู้หนังสือ + ตัดไฟหลังบ้าน + ตัด S2 ห้องทำงาน/เก็บของ คงโถง 2 ทาง SW1↔SW3)'
  },
  lights: {
    oldTotal: 43,
    newTotal: 44, // 44 โคม (รวมโคมกลมกลางโถงและกลางห้องทำงาน ตัดไฟหลังบ้านและไฟเส้นตู้หนังสือออก)
    diffText: '+1 โคม (เพิ่มโคมกลมกลางห้องทำงาน เปลี่ยนโคมกลางโถงเป็นโคมกลม ตัดไฟหลังบ้านและไฟเส้นตู้หนังสือออก)'
  },
  lanAndSpecial: {
    oldText: 'ปลั๊ก TV 4 จุด, ปลั๊ก N ข้างตู้ MDB 1 จุด, แอร์ 4 เครื่อง, กล่อง J. 4 จุด + P. + H.',
    newText: 'ท่อ Fiber + Modem ใต้ AIR-2 โยง LAN CAT6 2 เส้นไปโถงรับแขก (LAN1) & ห้องนอนใหญ่ (LAN2) ทำ Mesh • แอร์ 3 เครื่อง • กล่อง J.1–J.4, P. มุมที่ดิน, H. ครัว (ไม่มี EV)'
  }
};

// ตำแหน่งอุปกรณ์ไฟฟ้าบนผังบ้านใหม่ (2D Interactive Electrical Map Coordinates: 1 unit = 1m)
export const NEW_ELECTRICAL_PLAN_POINTS = {
  // 1. ปลั๊กไฟ 220V ภายใน & กันน้ำ WP. & ปลั๊กกล้อง CCTV (ระบุความสูง H จากพื้นทุกจุด ≥ 0.50 ม.)
  outlets: [
    // Home Office (5 wall outlets — NO desk/floor pop-up; 3x H=0.5 + 2x H=1.2)
    { id: 'EO1', x: 4.72, y: 7.06, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ UPS + Tapo H500 + Modem (ข้างจุด Fiber ใต้ AIR-2) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO2', x: 5.28, y: 7.06, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่สูง Router Wi-Fi 6 / แท่นชาร์จบนชั้น (ผนังใต้ฝั่งโถงโค้ง) H=1.2', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO3', x: 3.15, y: 7.06, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ผนังใต้ (พ่วงรางไฟเข้าโต๊ะทำงานคู่/เครื่องฟอก — เยื้องท่อห้องน้ำ 2) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO4', x: 5.68, y: 3.48, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่เสามุมเหนือ-ตะวันออก (พ้น W4-3) H=0.5', kind: 'indoor', room: 'ห้องทำงาน' },
    { id: 'EO4B', x: 2.35, y: 3.48, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่สูงข้างตู้หนังสือฝั่งเหนือ (ตัด W5-1 แล้ว/พ้น W4-1) H=1.2', kind: 'indoor', room: 'ห้องทำงาน' },
    // Storage Room (5 outlets — EXACT official A-702 positions, former H=0.30 raised to H=0.50; washer moved to Kitchen)
    { id: 'EO6', x: 5.74, y: 9.92, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่ผนังตะวันออกคู่บน (ตำแหน่งเดิมตาม A-702) H=1.2', kind: 'indoor', room: 'ห้องเก็บของ' },
    { id: 'EO7D', x: 5.74, y: 9.52, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ผนังตะวันออกคู่ล่าง (ตำแหน่งเดิมตาม A-702 ยกจาก 0.30→0.50 ม.) H=0.5', kind: 'indoor', room: 'ห้องเก็บของ' },
    { id: 'EO7C', x: 4.18, y: 8.84, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่ผนังเหนือฝั่งห้องน้ำ 2 ข้างประตู D3-ST (ตำแหน่งเดิมตาม A-702) H=1.2', kind: 'indoor', room: 'ห้องเก็บของ' },
    { id: 'EO7', x: 2.26, y: 11.78, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ผนังตะวันตกฝั่งใต้ (ตำแหน่งเดิมตาม A-702 ยกจาก 0.30→0.50 ม.) H=0.5', kind: 'indoor', room: 'ห้องเก็บของ' },
    { id: 'EO7B', x: 2.26, y: 9.75, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ผนังตะวันตกข้างหน้าต่าง W5-3 (ตำแหน่งเดิมตาม A-702 ยกจาก 0.30→0.50 ม.) H=0.5', kind: 'indoor', room: 'ห้องเก็บของ' },
    // Living & Dining (4 + C6 — EO12 Coffee Bar moved inside Kitchen)
    { id: 'EO8', x: 9.72, y: 5.20, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กทีวีบน + จุดทีวีโถงรับแขก H=1.2', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO9', x: 9.72, y: 5.88, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กทีวีล่าง/กล่องสัญญาณ H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO10', x: 6.28, y: 3.52, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กข้างโซฟาฝั่งเหนือ H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO11', x: 6.28, y: 6.95, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กข้างโซฟาฝั่งใต้ (ติดผนังเสา 40 ซม. แทนฝังพื้น) H=0.5', kind: 'indoor', room: 'โถงรับแขก' },
    { id: 'EO13', x: 9.30, y: 3.55, height: 'H=2.8', mapTag: 'C6 2.8', label: 'ปลั๊กฝ้า 220V กล้อง C6 H=2.8', kind: 'cctv', room: 'มุมขวาบนประตูหน้า' },
    // Kitchen 4x3m & Rear (5 kitchen + 1 rear = 6 — washer EO5 at old fridge spot, coffee bar EO12 on East wall, fridge EO14 at NW head of counter, MDB high EO16 shifted East)
    { id: 'EO5', x: 8.50, y: 12.02, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. เครื่องซักผ้า/อบผ้า (ย้ายมาตำแหน่งตู้เย็นเดิมข้างประตู D5 แยก RCBO + น้ำดี/น้ำทิ้ง) H=1.2', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO12', x: 9.66, y: 10.98, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่ 1 ชุด 16A (ตู้กาแฟ Coffee Bar ชิดผนังตะวันออกในครัว — เยื้องพ้นแนว AIR-4) H=1.2', kind: 'indoor', room: 'ห้องครัว' },
    { id: 'EO14', x: 6.38, y: 9.70, height: 'H=0.5', mapTag: 'WP 0.5', label: 'WP. หลังตู้เย็น (หัวเคาน์เตอร์ครัวฝั่งเหนือ พื้นที่เพิ่มใหม่ 4×3 ม.) H=0.5', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO15', x: 6.38, y: 12.02, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. เคาน์เตอร์ครัวผนังใต้ซ้ายของซิงก์/W7 H=1.2', kind: 'wp', room: 'ห้องครัว' },
    { id: 'EO16', x: 7.55, y: 9.36, height: 'H=2.4', mapTag: 'H=2.4', label: 'ปลั๊กคู่สูงข้างตู้ MDB + ออดกระดิ่ง B. (ผนังครัวใหม่ร่นเข้าโถง 1 ม.) H=2.4', kind: 'indoor', room: 'ห้องครัว' },
    { id: 'EO17', x: 8.45, y: 12.50, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. นอกหลังครัวพ้น W7 H=1.2', kind: 'wp', room: 'พื้นตากผ้า' },
    // Master Bedroom (6 — wardrobe 2.00m + small wardrobe 1.00m + vanity in Bath 1 alcove)
    { id: 'EO18', x: 10.92, y: 11.96, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กหัวเตียงซ้าย (พ้น W5-4) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO19', x: 12.68, y: 11.96, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กหัวเตียงขวา (พ้น W5-5 ที่ย้ายใหม่) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO20', x: 11.65, y: 7.95, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กคู่×2 ทีวี + ช่อง LAN Mesh H=1.2', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO21', x: 15.72, y: 8.32, height: 'H=1.2', mapTag: 'H=1.2', label: 'ปลั๊กบนโต๊ะเครื่องแป้ง หน้าห้องน้ำ 1 (ไดร์เป่าผม/เครื่องหนีบ) H=1.2', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    { id: 'EO22', x: 12.25, y: 7.95, height: 'H=0.5', mapTag: 'H=0.5', label: 'ปลั๊กคู่ล่างโซนทีวี ห้องนอนใหญ่ (คู่กับ EO20) H=0.5', kind: 'indoor', room: 'ห้องนอนใหญ่' },
    // Bathrooms (2)
    { id: 'EO23', x: 4.55, y: 7.45, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ข้างอ่างล้างหน้า ห้องน้ำ 2 H=1.2', kind: 'wp', room: 'ห้องน้ำ 2' },
    { id: 'EO24', x: 15.70, y: 9.65, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ข้างอ่างล้างหน้า ห้องน้ำ 1 H=1.2', kind: 'wp', room: 'ห้องน้ำ 1' },
    // Garage & Exterior CCTV Eaves (2 + 4)
    { id: 'EO25', x: 10.28, y: 5.40, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. ในโรงจอดรถ H=1.2', kind: 'wp', room: 'โรงจอดรถ' },
    { id: 'EO26', x: 25.80, y: 7.23, height: 'H=1.2', mapTag: 'WP 1.2', label: 'WP. กลางรั้วฝั่งตะวันออก สวน 10 ม. (กล่องกันฝน IP65/RCBO • เดินท่อ HDPE ฝังดินจาก J.2) H=1.2', kind: 'wp', room: 'รั้วฝั่งตะวันออก (สวน 10 ม.)' },
    { id: 'EO27', x: 16.08, y: 6.95, height: 'H=2.7', mapTag: 'C1 2.7', label: 'WP. ฝ้าโรงรถ กล้อง C1 H=2.7', kind: 'cctv', room: 'ฝ้าโรงรถ' },
    { id: 'EO28', x: 10.00, y: 2.85, height: 'H=2.7', mapTag: 'C2 2.7', label: 'WP. ฝ้าเฉลียง กล้อง C2 H=2.7', kind: 'cctv', room: 'ฝ้าเฉลียง' },
    { id: 'EO29', x: 16.38, y: 12.05, height: 'H=2.8', mapTag: 'C3 2.8', label: 'WP. ชายคามุมห้องน้ำ 1 กล้อง C545D H=2.8', kind: 'cctv', room: 'ชายคามุมห้องน้ำ 1' },
    { id: 'EO30', x: 1.62, y: 2.95, height: 'H=2.7', mapTag: 'C5 2.7', label: 'WP. ชายคาตะวันตก กล้อง C5 H=2.7', kind: 'cctv', room: 'ชายคาตะวันตก' }
  ],

  // 2. สวิตช์ไฟ (S / S2) บนผังบ้านใหม่ (H=1.20 ม.)
  switches: [
    { id: 'SW1', x: 9.82, y: 3.62, code: 'S×5', label: 'แผงผนังฝั่งติดที่จอดรถ ข้างประตู D1 (โถงกลาง 2 ทาง / โคมกลมกลางโถง / เฉลียง / โรงรถ / เสาหน้า)' },
    { id: 'SW2', x: 5.78, y: 7.06, code: 'S×2', label: 'ผนังทึบมุมทางเข้าห้องทำงาน (พ้นประตูกระจก D-OF: ดาวน์ไลท์ 4 ดวง + โคมกลมกลางห้อง)' },
    { id: 'SW3', x: 9.78, y: 8.95, code: 'S×3', label: 'ด้านขวาประตูห้องนอนใหญ่ พ้นผนังครัวใหม่ (โถงกลาง 2 ทาง + ดาวน์ไลท์ทานอาหาร + โคมแขวนอาหาร)' },
    { id: 'SW4', x: 5.05, y: 7.55, code: 'S×2', label: 'สวิตช์โถงโค้ง + ห้องน้ำ 2' },
    { id: 'SW5', x: 4.78, y: 8.95, code: 'S×1', label: 'สวิตช์ห้องเก็บของ (ฝั่งมือจับพ้นบาน D3-ST)' },
    { id: 'SW6', x: 8.00, y: 9.36, code: 'S×1', label: 'สวิตช์ไฟครัว (ทางเดียว S×1 ข้างประตู D2 บนผนังครัวใหม่)' },
    { id: 'SW8', x: 10.25, y: 8.95, code: 'S2×2', label: 'สวิตช์ 2 ทาง หน้าประตูห้องนอนใหญ่' },
    { id: 'SW9', x: 10.92, y: 11.52, code: 'S2×2', label: 'สวิตช์ 2 ทาง หัวเตียง (พ้น W5-4 และไม่ทับปลั๊ก EO18)' },
    { id: 'SW10', x: 15.45, y: 8.98, code: 'S×2', label: 'สวิตช์แยกไฟโถงแต่งตัว/ตู้เสื้อผ้า + ห้องน้ำ 1' }
  ],

  // เส้นเชื่อมวงจรสวิตช์ 2 ทาง (SW1 ↔ SW3 โถงกลาง และ SW8 ↔ SW9 ห้องนอนใหญ่)
  switchLinks: [
    { from: 'SW1', to: 'SW3', label: 'สวิตช์โถงกลาง 2 ทาง (โถงหน้าบ้าน ↔ หน้าห้องนอนใหญ่)' },
    { from: 'SW8', to: 'SW9', label: 'สวิตช์ห้องนอนใหญ่ 2 ทาง (หน้าประตู ↔ หัวเตียง)' }
  ],

  // 3. โคมไฟแสงสว่างหลัก (ผูกวงจรสวิตช์ circuitId ทุกดวง — ตัด Motion Sensor & Photo-cell ออก)
  lights: [
    // Front pillars (3) + Porch (2) + Garage (6)
    { id: 'L1', x: 6.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านฝั่งตะวันตก (SW1)' },
    { id: 'L2', x: 10.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านกลาง (SW1)' },
    { id: 'L3', x: 16.0, y: 1.9, kind: 'pillar', circuitId: 'c_pillars', label: 'ไฟหัวเสาหน้าบ้านฝั่งตะวันออก (SW1)' },
    { id: 'L4', x: 7.2, y: 2.65, kind: 'downlight', circuitId: 'c_porch', label: 'ดาวน์ไลท์เฉลียงหน้าบ้าน ซ้าย (SW1)' },
    { id: 'L5', x: 8.8, y: 2.65, kind: 'downlight', circuitId: 'c_porch', label: 'ดาวน์ไลท์เฉลียงหน้าบ้าน ขวา (SW1)' },
    { id: 'L6', x: 11.3, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #1 (SW1)' },
    { id: 'L7', x: 13.0, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #2 (SW1)' },
    { id: 'L8', x: 14.7, y: 3.4, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #3 (SW1)' },
    { id: 'L9', x: 11.3, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #4 (SW1)' },
    { id: 'L10', x: 13.0, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #5 (SW1)' },
    { id: 'L11', x: 14.7, y: 6.0, kind: 'downlight', circuitId: 'c_garage', label: 'ดาวน์ไลท์โรงจอดรถ #6 (SW1)' },
    // Home Office (4 downlights + 1 center round ceiling lamp + LED strip)
    { id: 'L12', x: 3.1, y: 4.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันตกเฉียงเหนือ (SW2)' },
    { id: 'L13', x: 5.0, y: 4.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันออกเฉียงเหนือ (SW2)' },
    { id: 'L14', x: 3.1, y: 6.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันตกเฉียงใต้ (SW2)' },
    { id: 'L15', x: 5.0, y: 6.2, kind: 'downlight', circuitId: 'c_office_dl', label: 'ดาวน์ไลท์ห้องทำงาน ตะวันออกเฉียงใต้ (SW2)' },
    { id: 'L45', x: 4.25, y: 5.25, kind: 'ceilingRound', circuitId: 'c_office_ceiling', label: 'โคมไฟติดเพดานทรงกลม LED กลางห้องทำงาน (SW2)' },
    // Living (4 + 1 round ceiling lamp) & Dining (4 + 2 pendant) & Alcove (1)
    { id: 'L16', x: 6.8, y: 4.1, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ซ้ายบน (2 ทาง SW1↔SW3)' },
    { id: 'L17', x: 9.1, y: 4.1, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ขวาบน (2 ทาง SW1↔SW3)' },
    { id: 'L18', x: 6.8, y: 6.3, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ซ้ายล่าง (2 ทาง SW1↔SW3)' },
    { id: 'L19', x: 9.1, y: 6.3, kind: 'downlight', circuitId: 'c_living_dl', label: 'ดาวน์ไลท์โถงรับแขก ขวาล่าง (2 ทาง SW1↔SW3)' },
    { id: 'L20', x: 8.0, y: 5.2, kind: 'ceilingRound', circuitId: 'c_living_pendant', label: 'โคมไฟติดเพดานทรงกลม LED กลางโถงรับแขก (SW1)' },
    { id: 'L21', x: 6.8, y: 7.15, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ซ้ายบน (SW3)' },
    { id: 'L22', x: 9.1, y: 7.15, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ขวาบน (SW3)' },
    { id: 'L23', x: 6.8, y: 8.55, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ซ้ายล่าง (SW3 — พ้นผนังครัวใหม่)' },
    { id: 'L24', x: 9.1, y: 8.55, kind: 'downlight', circuitId: 'c_dining_dl', label: 'ดาวน์ไลท์โซนทานอาหาร ขวาล่าง (SW3 — พ้นผนังครัวใหม่)' },
    { id: 'L25', x: 7.7, y: 7.80, kind: 'pendant', circuitId: 'c_dining_pendant', label: 'โคมแขวนเหนือโต๊ะอาหาร ซ้าย (SW3)' },
    { id: 'L26', x: 8.4, y: 7.80, kind: 'pendant', circuitId: 'c_dining_pendant', label: 'โคมแขวนเหนือโต๊ะอาหาร ขวา (SW3)' },
    { id: 'L27', x: 5.4, y: 8.0, kind: 'downlight', circuitId: 'c_alcove', label: 'ดาวน์ไลท์โถงโค้งหน้าห้องน้ำ 2 (SW4)' },
    // Bath 2 (2) & Storage (4)
    { id: 'L28', x: 2.6, y: 7.95, kind: 'downlight', circuitId: 'c_bath2', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 2 โซนอาบน้ำ (SW4)' },
    { id: 'L29', x: 4.0, y: 7.95, kind: 'downlight', circuitId: 'c_bath2', label: 'ดาวน์ไลท์กันชื้น ห้องน้ำ 2 โซนแห้ง (SW4)' },
    { id: 'L30', x: 3.0, y: 9.6, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #1 (SW5)' },
    { id: 'L31', x: 5.0, y: 9.6, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #2 (SW5)' },
    { id: 'L32', x: 3.0, y: 11.3, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #3 (SW5)' },
    { id: 'L33', x: 5.0, y: 11.3, kind: 'downlight', circuitId: 'c_storage', label: 'ดาวน์ไลท์ห้องเก็บของ #4 (SW5)' },
    // Kitchen 4x3m (2 linear — centered in expanded kitchen; rear laundry light removed)
    { id: 'L34', x: 7.2, y: 10.65, kind: 'linear', circuitId: 'c_kitchen', label: 'โคมยาว LED 16W ครัว ซ้าย (SW6)' },
    { id: 'L35', x: 8.9, y: 10.65, kind: 'linear', circuitId: 'c_kitchen', label: 'โคมยาว LED 16W ครัว ขวา (SW6)' },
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

  // 3.5 เส้นโยงวงจรหลอดไฟ ↔ สวิตช์ (ทั้งหมด 17 วงจร)
  lightingCircuits: [
    {
      id: 'c_pillars',
      label: 'วงจรไฟเสาหน้าบ้าน 3 ต้น (SW1)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.14,
      paths: [
        [{ x: 9.82, y: 3.62 }, { x: 10.0, y: 1.9 }, { x: 6.0, y: 1.9 }],
        [{ x: 10.0, y: 1.9 }, { x: 16.0, y: 1.9 }]
      ]
    },
    {
      id: 'c_porch',
      label: 'วงจรไฟเฉลียงหน้าบ้าน (SW1)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.12,
      paths: [[{ x: 9.82, y: 3.62 }, { x: 8.8, y: 2.65 }, { x: 7.2, y: 2.65 }]]
    },
    {
      id: 'c_garage',
      label: 'วงจรไฟโรงจอดรถ 6 ดวง (SW1)',
      switchIds: ['SW1'],
      color: '#CA8A04',
      bend: 0.15,
      paths: [
        [
          { x: 9.82, y: 3.62 },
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
          { x: 9.82, y: 3.62 },
          { x: 9.1, y: 4.1 },
          { x: 6.8, y: 4.1 },
          { x: 6.8, y: 6.3 },
          { x: 9.1, y: 6.3 },
          { x: 9.78, y: 8.95 }
        ]
      ]
    },
    {
      id: 'c_living_pendant',
      label: 'วงจรโคมไฟติดเพดานทรงกลมกลางโถงรับแขก (SW1)',
      switchIds: ['SW1'],
      color: '#D97706',
      bend: 0.14,
      paths: [[{ x: 9.82, y: 3.62 }, { x: 8.0, y: 5.2 }]]
    },
    {
      id: 'c_dining_dl',
      label: 'วงจรดาวน์ไลท์โซนทานอาหาร (SW3)',
      switchIds: ['SW3'],
      color: '#EA580C',
      bend: 0.14,
      paths: [
        [
          { x: 9.78, y: 8.95 },
          { x: 9.1, y: 8.55 },
          { x: 6.8, y: 8.55 },
          { x: 6.8, y: 7.15 },
          { x: 9.1, y: 7.15 }
        ]
      ]
    },
    {
      id: 'c_dining_pendant',
      label: 'วงจรโคมแขวนโต๊ะอาหาร (SW3)',
      switchIds: ['SW3'],
      color: '#D97706',
      bend: 0.14,
      paths: [[{ x: 9.78, y: 8.95 }, { x: 8.4, y: 7.80 }, { x: 7.7, y: 7.80 }]]
    },
    {
      id: 'c_office_dl',
      label: 'วงจรดาวน์ไลท์ห้องทำงาน (SW2)',
      switchIds: ['SW2'],
      color: '#D97706',
      bend: 0.14,
      paths: [
        [
          { x: 5.78, y: 7.06 },
          { x: 5.0, y: 6.2 },
          { x: 3.1, y: 6.2 },
          { x: 3.1, y: 4.2 },
          { x: 5.0, y: 4.2 }
        ]
      ]
    },
    {
      id: 'c_office_ceiling',
      label: 'วงจรโคมไฟติดเพดานทรงกลมกลางห้องทำงาน (SW2)',
      switchIds: ['SW2'],
      color: '#EA580C',
      bend: 0.14,
      paths: [[{ x: 5.78, y: 7.06 }, { x: 4.25, y: 5.25 }]]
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
          { x: 4.78, y: 8.95 },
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
      paths: [[{ x: 8.00, y: 9.36 }, { x: 7.2, y: 10.65 }, { x: 8.9, y: 10.65 }]]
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

  // 4. ตู้เมนไฟ MDB, แอร์ 3 เครื่อง, น้ำอุ่น WH., กล่อง Junction J.1-J.4 / H., ปั๊มน้ำ P. (ไม่มี EV)
  heavyLoads: [
    { id: 'MDB', x: 7.05, y: 9.36, label: 'MDB ตู้เมนไฟ H=1.8 (ผนังครัวใหม่ ขยับพ้นตู้เย็นหัวเคาน์เตอร์)', color: '#DC2626' },
    { id: 'H.', x: 6.22, y: 11.02, label: 'H. กล่องพักสายเครื่องดูดควัน H=2.1', color: '#9333EA' },
    { id: 'J.1', x: 15.85, y: 2.05, label: 'J.1 กล่องพักสายหน้าโรงรถ (ไฟรั้ว+ประตูรีโมต)', color: '#78716C' },
    { id: 'J.2', x: 15.95, y: 12.48, label: 'J.2 กล่องพักสายหลังห้องน้ำ 1 (ไฟสวน 10 ม.)', color: '#78716C' },
    { id: 'J.3', x: 1.82, y: 12.25, label: 'J.3 กล่องพักสายมุมหลังห้องเก็บของ (เดินดินไปปั๊ม P.)', color: '#78716C' },
    { id: 'J.4', x: 1.82, y: 3.55, label: 'J.4 กล่องพักสายมุมหน้าห้องทำงาน (ไฟทางเดินตะวันตก)', color: '#78716C' },
    { id: 'GATE', x: 15.85, y: 0.35, label: 'ไฟมอเตอร์รั้ว', color: '#0284C7' },
    { id: 'AIR1', x: 8.00, y: 3.50, label: 'AIR-1 (รับแขก — เช็กดรอปฝ้าเหนือ D1)', color: '#0EA5E9' },
    { id: 'AIR2', x: 4.05, y: 6.72, label: 'AIR-2 ห้องทำงาน (H=2.40 ม. • จุด Modem/LAN อยู่ด้านล่าง)', color: '#0EA5E9' },
    { id: 'AIR4', x: 10.22, y: 10.50, label: 'AIR-4 (ย้ายเป่าข้างเตียง)', color: '#0EA5E9' },
    { id: 'WH1', x: 15.75, y: 11.85, label: 'WH.1 น้ำอุ่น', color: '#EA580C' },
    { id: 'WH2', x: 2.65, y: 7.38, label: 'WH.2 น้ำอุ่น (ผนังเหนือพ้น W8-B2)', color: '#EA580C' },
    { id: 'P.', x: 1.54, y: 13.64, label: 'P. ปั๊มน้ำอัตโนมัติ (ย้ายมุมที่ดินตะวันตกเฉียงใต้)', color: '#D97706' }
  ],

  // 5. ช่องต่ออินเทอร์เน็ต (Modem ใต้ AIR-2) & ท่อร้อยสาย LAN CAT6 ไปโถงกลางและห้องนอนใหญ่ (ทำ Mesh Wi-Fi 6)
  lanPoints: [
    {
      id: 'LAN0',
      x: 4.05,
      y: 7.06,
      height: 'H=0.5–1.2',
      mapTag: 'MODEM',
      room: 'ห้องทำงาน (ใต้ AIR-2)',
      label: 'จุดท่อ Fiber + Modem Internet ใต้ AIR-2 (ต้นทางสาย LAN CAT6 2 เส้นไปโถง & ห้องนอน)'
    },
    {
      id: 'LAN1',
      x: 9.72,
      y: 4.78,
      height: 'H=1.2',
      mapTag: 'LAN 1.2',
      room: 'โถงรับแขก (ผนังทีวี)',
      label: 'ช่อง LAN CAT6 #1 ผนังทีวีโถงรับแขก (เผื่อต่อ Mesh / Smart TV) H=1.2'
    },
    {
      id: 'LAN2',
      x: 12.88,
      y: 7.95,
      height: 'H=1.2',
      mapTag: 'LAN 1.2',
      room: 'ห้องนอนใหญ่ (ผนังทีวี)',
      label: 'ช่อง LAN CAT6 #2 ผนังทีวีห้องนอนใหญ่ (ทำ Mesh Wi-Fi 6 Wired Backhaul) H=1.2'
    }
  ],

  lanRoutes: [
    {
      id: 'lan_to_living',
      label: 'สาย LAN CAT6 #1 (ใต้ AIR-2 ➔ ผนังทีวีโถงรับแขก)',
      color: '#4F46E5',
      bend: 0.12,
      points: [
        { x: 4.05, y: 7.06 },
        { x: 6.10, y: 6.65 },
        { x: 9.72, y: 4.78 }
      ]
    },
    {
      id: 'lan_to_master',
      label: 'สาย LAN CAT6 #2 (ใต้ AIR-2 ➔ ผนังทีวีห้องนอนใหญ่ Mesh)',
      color: '#4F46E5',
      bend: 0.10,
      points: [
        { x: 4.05, y: 7.06 },
        { x: 6.10, y: 7.18 },
        { x: 10.00, y: 7.62 },
        { x: 12.88, y: 7.95 }
      ]
    }
  ]
};

// รายละเอียดกล่อง Junction (J.1–J.4), ปั๊มน้ำ (P.) & ดูดควัน (H.)
export const JUNCTION_AND_PUMP_SPECS = [
  {
    id: 'J.1',
    name: 'กล่องพักสาย J.1 (เสาหน้าโรงจอดรถฝั่งตะวันออก)',
    oldLoc: 'เสาหน้าซ้ายโรงจอดรถเดิม (ตาม A-702)',
    newLoc: 'เสาหน้าขวาโรงจอดรถใหม่ (x=15.85, y=2.05)',
    height: 'H=0.50 / ฝ้า +2.60 ม.',
    wireSpec: 'THW 2×2.5 + G 2.5 sq.mm. ร้อยท่อ IMC/HDPE ฝังดินไป GATE',
    purpose: 'จุดกระจายไฟมอเตอร์ประตูรั้วเลื่อนเดี่ยว 6.00 ม., ไฟหัวเสารั้วหน้าบ้าน และไฟสนามหน้าสวน 10 ม.'
  },
  {
    id: 'J.2',
    name: 'กล่องพักสาย J.2 (มุมหลังห้องน้ำ 1 ติดสวน 10 ม.)',
    oldLoc: 'มุมนอกห้องน้ำ 1 (A-702 เดิม)',
    newLoc: 'มุมตะวันออกเฉียงใต้หลังห้องน้ำ 1 (x=15.95, y=12.48)',
    height: 'ใต้ชายคา H=2.70 ม.',
    wireSpec: 'VAF/NYM 2×2.5 + G (เบรกเกอร์ 16A วงจรไฟภายนอก)',
    purpose: 'แยกสายไฟส่องสวน 10 ม. ฝั่งตะวันออก, เดินท่อ HDPE ฝังดินไปปลั๊กกลางรั้วตะวันออก (EO26 H=1.2 ม. แยก RCBO) และแยกคนละกล่องกันน้ำกับปลั๊กกล้อง Tapo C545D (C3-4)'
  },
  {
    id: 'J.3',
    name: 'กล่องพักสาย J.3 (มุมหลังห้องเก็บของ ฝั่งตะวันตกเฉียงใต้)',
    oldLoc: 'มุมหลังห้องนอน 1 เดิม (A-702)',
    newLoc: 'มุมผนังนอกหลังห้องเก็บของ (x=1.82, y=12.25)',
    height: 'H=1.20 ม. (กล่องกันน้ำ IP65)',
    wireSpec: 'THW/NYY 2×2.5 + G 2.5 ร้อยท่อ HDPE ฝังดินไปปั๊ม P.',
    purpose: 'จุดเชื่อมท่อสายไฟลงดินออกไปยังแท่นปั๊มน้ำ+ถังน้ำ 1,000 ลิตร ที่มุมที่ดินตะวันตกเฉียงใต้ และไฟทางเดินข้างบ้าน'
  },
  {
    id: 'J.4',
    name: 'กล่องพักสาย J.4 (มุมหน้าห้องทำงาน ฝั่งตะวันตกเฉียงเหนือ)',
    oldLoc: 'มุมหน้าห้องนอน 2 เดิม (A-702)',
    newLoc: 'มุมผนังนอกหน้าห้องทำงาน (x=1.82, y=3.55)',
    height: 'ใต้ชายคา H=2.60 ม.',
    wireSpec: 'THW 2×1.5–2.5 + G ร้อยท่อ uPVC/กันน้ำ',
    purpose: 'จ่ายไฟกิ่ง/ไฟส่องทางเดินระยะร่น 2.00 ม. ฝั่งตะวันตก และเชื่อมต่อไฟรั้วด้านหน้าฝั่งซ้าย'
  },
  {
    id: 'P.',
    name: 'จุดปั๊มน้ำอัตโนมัติ P. (ย้ายออกมุมที่ดิน + ถัง 1,000L)',
    oldLoc: 'ผนังหลังห้องน้ำ 1 (A-702 เดิม)',
    newLoc: 'แท่นคอนกรีตมุมที่ดินตะวันตกเฉียงใต้ (x=1.54, y=13.64)',
    height: 'H=0.60 ม. + ตู้กันฝน IP65 พร้อมปลั๊ก/เบรกเกอร์ RCBO',
    wireSpec: 'NYY/THW 3×2.5 sq.mm. ร้อยท่อ HDPE ฝังดินลึก 40 ซม. แยกเบรกเกอร์เฉพาะ 16A จาก MDB',
    purpose: 'ลดเสียงรบกวนเข้าห้องนอนใหญ่/ห้องน้ำ 1 และเซอร์วิสง่ายข้างลานหลังบ้าน'
  },
  {
    id: 'H.',
    name: 'กล่องพักสายเครื่องดูดควัน H. (ห้องครัวปิด)',
    oldLoc: 'ผนังกลางห้องครัวเดิม (A-702)',
    newLoc: 'ผนังตะวันตกห้องครัวเหนือแนวเตา (x=6.22, y=11.02)',
    height: 'H=2.10 ม. (ซ่อนในปล่องฮู้ด)',
    wireSpec: 'THW 2×2.5 + G 2.5 sq.mm. (ร่วมวงจรปลั๊กครัว/แยกสวิตช์ตัวเครื่อง)',
    purpose: 'จ่ายไฟเครื่องดูดควันแบบต่อปล่องออกหลังบ้านโดยไม่ต้องโชว์ปลั๊กลอย'
  }
];

// จุดตรวจสอบตำแหน่งไฟที่ชนแบบแปลนปัจจุบัน (แจ้งเจ้าของบ้านและช่างไฟก่อนเดินท่อ)
export const ELECTRICAL_CONFLICT_ALERTS = [
  {
    id: 'ec_office_w4',
    severity: 'critical',
    room: 'ห้องทำงาน (เดิม นอน 2)',
    title: 'AIR-2 ชน W4 + เตือนแนวท่อน้ำผนังห้องน้ำ 2 & ตัดหน้าต่าง W5-1/W5-2',
    issue: 'หน้าต่างโค้ง W4 สูงตั้งแต่ +0.30 ม. ถึง +2.75 ม. (เกือบเต็มความสูงผนัง) แอร์ AIR-2 ตำแหน่งเดิมติดไม่ได้ ส่วนหน้าต่าง W5-1/W5-2 เดิมชนแนวชั้นหนังสือ จึงตัดออกก่อทึบ 100%',
    solution: 'ย้ายแอร์ AIR-2 มาผนังทิศใต้ของห้องทำงาน, ก่อผนังตะวันตกทึบ 100%, ย้ายสวิตช์ SW2 (S×2) มาผนังทึบมุมทางเข้า (พ้นประตูกระจก D-OF) และตั้งปลั๊ก 5 จุดติดผนัง (H=0.5×3 + H=1.2×2 รวม EO4B ข้างตู้หนังสือ H=1.2) โดยฝั่งห้องน้ำ 2 เยื้องพ้นท่อน้ำ'
  },
  {
    id: 'ec_kitchen_w7',
    severity: 'critical',
    room: 'ห้องครัวปิด 4×3 ม.',
    title: 'ครัวขยายเข้าโถง 1 ม.: เช็กคาน B2/พื้น S1, ระยะตู้เย็น vs MDB & แยกท่อน้ำทิ้งเครื่องซักผ้า',
    issue: 'ตามแบบโครงสร้าง S-06 คาน B2 และขอบพื้นลดระดับ S1 (+0.40 ม.) อยู่ที่ระยะ 2.00 ม. จากแนวเสา 1 ส่วนพื้นที่ 1.00 ม. ที่ร่นเพิ่มเป็นพื้นสำเร็จ PS (+0.50 ม.) • นอกจากนี้ตู้เย็นใหม่มุมเหนือ-ตะวันตกอยู่ใกล้ตู้ MDB และน้ำทิ้งเครื่องซักผ้าควรไม่ไหลปนบ่อดักไขมัน',
    solution: 'แจ้งวิศวกรโครงสร้างขยับคาน B2 และขยายพื้น S1 (+0.40 ม.) เป็น 3.00 ม. ก่อนเทพื้น • ขยับ MDB (x=7.05) + EO16 (x=7.55) + SW6 (x=8.00) พ้นตู้เย็น • ย้าย EO5 (WP 1.2 แยก RCBO) มาหลังเครื่องซักผ้าข้าง D5 และต่อท่อน้ำทิ้ง Ø50RL ลงบ่อพักตรง (เลี่ยงบ่อดักไขมัน) พร้อมเยื้องกล่องปลั๊กหลังผนัง D ไม่ให้ชนกับ EO6/EO7D ฝั่งห้องเก็บของ'
  },
  {
    id: 'ec_master_w54',
    severity: 'critical',
    room: 'ห้องนอนใหญ่',
    title: 'ย้ายโต๊ะแป้งไปโถงหน้าห้องน้ำ + ตู้ 2.00 ม. & ตู้เล็ก 1.00 ม. + ย้าย W5-5',
    issue: 'สวิตช์ 2 ทางหัวเตียงซ้าย (SW9) ตำแหน่งเดิมตรงกับช่องหน้าต่าง W5-4 (x=10.30..10.80) และหน้าต่าง W5-5 ตำแหน่งเดิมตรงกับแนวตู้เสื้อผ้าด้านขวา',
    solution: 'ย้ายโต๊ะเครื่องแป้งไปโถงหน้าห้องน้ำ 1 (พร้อมปลั๊ก EO21 H=1.2), ย้าย EO22 (H=0.5) มารวมที่ผนังทีวีคู่กับ EO20 (H=1.2), วางตู้เสื้อผ้าใหญ่ 2.00 ม. + ตู้เล็ก 1.00 ม. เต็มแนวผนังห้องน้ำ 1, ย้ายหน้าต่าง W5-5 มาข้างเตียงฝั่งขวา (x=12.85..13.35) พ้นแนวตู้ และขยับ SW9/EO18/EO19 เข้าช่วงผนังทึบหัวเตียง'
  },
  {
    id: 'ec_storage_door',
    severity: 'warning',
    room: 'ห้องเก็บของ',
    title: 'สวิตช์ SW5 อยู่หลังบานประตู & เยื้องกล่องปลั๊กผนัง D (ฝั่งติดครัว) / W5-3',
    issue: 'ประตู D3-ST (0.90 ม.) เปิดเข้าด้านขวาบังจุดสวิตช์เดิม และปลั๊กคู่ EO6/EO7D ตำแหน่งเดิมตาม A-702 อยู่ผนังเดียวกับหลังตู้เย็นครัวใหม่ ส่วน EO7B อยู่ติดหน้าต่าง W5-3',
    solution: 'วางสวิตช์ SW5 ฝั่งมือจับประตู D3-ST • คงปลั๊ก 5 จุดตาม A-702 (ยก 0.30→0.50 ม. ทั้ง 3 จุด) โดยเว้นชั้นวางของไม่บัง EO7/EO7B และเยื้องตำแหน่งเจาะบล็อกปลั๊กฝั่งห้องเก็บของกับครัว 10–15 ซม. ไม่ให้ทะลุชนกัน'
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
    route: 'ห้องนอนใหญ่ → ห้องน้ำ 1 → โต๊ะเครื่องแป้ง + ตู้ 2.00 ม./1.00 ม.',
    electricalSetup: 'แยกสวิตช์ SW10 (S×2) คุมไฟดาวน์ไลท์โถงแต่งตัวหน้าห้องน้ำ 1 กับห้องน้ำ 1 ออกจากไฟหลักห้องนอน (SW8/SW9) และมีปลั๊กบนโต๊ะแป้ง EO21 (H=1.2) + WP. อ่างล้างหน้า EO24 พร้อมใช้งานโดยไม่รบกวนคนที่ยังนอน (ส่วน EO22 H=0.5 ย้ายไปอยู่คู่กับ EO20 ผนังทีวี)'
  },
  {
    id: 'flow_morning_coffee',
    time: '07.30–08.00 น.',
    activity: 'ทำกาแฟเช้า / แยกใช้ห้องน้ำ 1 & 2',
    route: 'ห้องนอนใหญ่ → ประตูบานเลื่อน D2 → ตู้กาแฟ (ผนังตะวันออกในครัว 4×3 ม.)',
    electricalSetup: 'ย้ายตู้กาแฟ (Coffee Bar) เข้ามาชิดผนังตะวันออกในห้องครัวพร้อมปลั๊กคู่ 16A (EO12 H=1.2 ม. เดินจากห้องนอนใหญ่เปิด D2 ถึงทันที) เยื้องพ้นแนวแอร์ AIR-4 ฝั่งห้องนอนใหญ่ และใกล้ตู้เย็นหัวเคาน์เตอร์กับซิงก์ล้างแก้ว'
  },
  {
    id: 'flow_leave_return',
    time: '08.00 น. / 16.30 น. / 20.00 น.',
    activity: 'ปิดบ้านขึ้นรถ (ขาออกทางเดียว) & กลับบ้านช่วงค่ำ',
    route: 'ห้องทำงาน/โถงกลาง ↔ เฉลียง ↔ โรงจอดรถ',
    electricalSetup: 'แผงสวิตช์หลัก SW1 (S×5) ข้างประตูหน้าบ้าน D1 กดปิด-เปิดไฟโถงกลาง 2 ทาง, โคมกลมกลางโถง, เฉลียง, โรงรถ และเสาหน้าบ้านจบในจุดเดียว (ไม่มี Photo-cell / Motion sensor)'
  },
  {
    id: 'flow_evening_sleep',
    time: '20.00–23.00 น.',
    activity: 'นั่งทำงานช่วงค่ำ → อาบน้ำเข้านอน',
    route: 'ห้องทำงาน → โถงกลาง → ห้องนอนใหญ่ → ห้องน้ำ 1 → เตียง',
    electricalSetup: 'ช่วงค่ำเปิดแอร์เฉพาะ AIR-2 ในห้องทำงาน พอ 22:00 น. เดินออกมาปิดไฟห้องทำงานที่หน้าประตูกระจก (SW2) แล้วเดินผ่านโถงกลางมากดปิดไฟโถงกลางที่หน้าประตูห้องนอนใหญ่ (SW3 — วงจร 2 ทางคู่กับ SW1) จากนั้นปิดไฟห้องนอนจากหัวเตียง (SW9)'
  }
];
