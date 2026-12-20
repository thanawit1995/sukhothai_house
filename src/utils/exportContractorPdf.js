import {
  FLOOR_PLAN_2D_DOORS,
  FLOOR_PLAN_2D_WINDOWS,
  FLOOR_PLAN_2D_ROOMS
} from '../data/floorPlan2DData';
import {
  OFFICIAL_ELECTRICAL_META,
  NEW_HOUSE_ELECTRICAL_HEIGHTS,
  COMPARISON_GRAND_SUMMARY,
  NEW_ELECTRICAL_PLAN_POINTS,
  JUNCTION_AND_PUMP_SPECS
} from '../data/electricalData';
import {
  CCTV_EQUIPMENT_LIST,
  SOLID_WALLS,
  GLASS_DOORS
} from '../data/housePlanData';

// ---------------------------------------------------------------------------
// Zone-by-zone summary strictly listing ACTUAL changes from original blueprint
// (HOUSING_K KHWAN นางสาวพีรยา ขจรพันธ์ 26-11-23), ordered Outdoor → Indoor.
// Non-blueprint conversational ideas (e.g. built-in shelves/racks, coffee bar,
// Photo-cell/Motion sensors, UPS, loose furniture ideas) are intentionally excluded.
// ---------------------------------------------------------------------------
const ZONE_CHANGE_GROUPS = [
  {
    groupTitle: 'บริเวณนอกบ้าน (Outdoor)',
    zones: [
      {
        num: '1.1',
        zone: 'ประตูรั้ว & รั้วหน้าบ้าน',
        ref: 'A-806, A-807',
        structure: [
          'เปลี่ยนประตูรั้วเลื่อนเหล็กจากกว้าง 5.15 ม. (A-807 เดิม) เป็นประตูเลื่อนบานเดี่ยวกว้าง 6.00 ม. ตรงแนวโรงจอดรถ เลื่อนเปิดไปทางทิศตะวันออก'
        ],
        electrical: [
          'เดินท่อร้อยสายฝังดิน (HDPE/IMC) สาย THW 2×2.5 + G 2.5 sq.mm. จากกล่อง J.1 เสาหน้าโรงจอดรถตะวันออกไปยังจุดมอเตอร์ประตูรั้ว (GATE)',
          'คุมไฟหัวเสา/หน้าบ้าน 3 ต้น (L1–L3) จากแผงสวิตช์ SW1 ข้างประตูหน้าบ้าน'
        ],
        plumbing: ['คงเดิมตามแบบต้นฉบับ']
      },
      {
        num: '1.2',
        zone: 'สวน 10 ม., โรงจอดรถ & ระบบรอบบ้าน',
        ref: 'A-101, A-702, A-705, A-707',
        structure: [
          'จัดวางผังตัวบ้านกลับด้านซ้าย–ขวา (Mirror) จากผังขออนุญาตเดิม • ด้านตะวันออกเป็นสวนโล่ง ~10.03 × 14.45 ม.',
          'โรงจอดรถ 6.00 × 5.70 ม. (ช่วงเสาหน้า 5.55 ม., +0.10 ม.) และลานซักล้างหลังบ้าน 4.00 × 1.30 ม. (+0.10 ม.) คงขนาดเดิม'
        ],
        electrical: [
          'เพิ่มปลั๊กกันน้ำ EO26 (WP H=1.20 ม.) กลางรั้วฝั่งตะวันออก (สวน 10 ม.) กล่องกันฝน IP65/RCBO เดินท่อ HDPE ฝังดินจาก J.2',
          'เพิ่มปลั๊กกันน้ำใต้ฝ้า/ชายคาสำหรับกล้อง CCTV 4 จุด (H=2.70–2.80 ม.): EO27 (C1 ฝ้าโรงรถ), EO28 (C2 ฝ้าเฉลียง), EO29 (C3-4 ชายคาห้องน้ำ 1), EO30 (C5 ชายคาตะวันตก) แยกเบรกเกอร์ CCTV ที่ตู้ MDB',
          'ปรับตำแหน่งกล่องพักสาย J.1–J.4 ตามผังกลับด้าน: J.1 มุมหน้าโรงรถตะวันออก, J.2 หลังห้องน้ำ 1, J.3 มุมหลังห้องเก็บของ (เดินท่อฝังดิน NYY/THW 3×2.5 sq.mm. ไปปั๊ม P.), J.4 มุมหน้าห้องทำงาน',
          'ไม่ติดตั้งกล่อง/สาย EV Charger (เดิมมีเฉพาะในตารางสัญลักษณ์ A-702)',
          'คงปลั๊กกันน้ำ EO25 ในโรงจอดรถ (WP H=1.20 ม.) และ EO17 ผนังนอกหลังครัว (WP H=1.20 ม.)'
        ],
        plumbing: [
          'ย้ายถังสำรองน้ำ & ปั๊มน้ำ (P.) จากหลังห้องน้ำ 1 (A-707 เดิม: 1,500 ลิตร เสา A-1) ไปตั้งแท่น ค.ส.ล. มุมที่ดินตะวันตกเฉียงใต้ ปรับขนาดเป็นถัง 1,000 ลิตร + ปั๊มน้ำอัตโนมัติ (ตู้กันฝน IP65/RCBO)',
          'ปรับแนวท่อน้ำดีเมน Ø25 CW เข้าตัวบ้านจากมุมตะวันตกเฉียงใต้ และสลับซ้าย–ขวาแนวท่อระบายน้ำ, บ่อดักไขมัน, บ่อดักขยะ และถังบำบัด 2 ชุด (≥0.8 ลบ.ม./วัน) ตามผังกลับด้าน'
        ]
      }
    ]
  },
  {
    groupTitle: 'บริเวณในบ้าน (Indoor)',
    zones: [
      {
        num: '2.1',
        zone: 'ประตูหน้าบ้าน & เฉลียง',
        ref: 'A-102, A-601, A-701',
        structure: [
          'เปลี่ยนประตูหน้าบ้าน D1 จากบานเลื่อนกระจก 3.10 × 2.45 ม. เป็นประตูไม้สักบานคู่ทึบ 1.80 × 2.20 ม. (บานละ 0.90 ม. เปิดเข้าด้านใน) ก่อผนังปิดส่วนข้างที่เหลือ (เหลือระยะเหนือวงกบถึงฝ้า 80 ซม.)',
          'ขนาดเฉลียง 4.00 × 1.30 ม. (+0.40 ม.) คงเดิม'
        ],
        electrical: [
          'เพิ่มปลั๊กฝ้ากล้องในบ้าน C6 (EO13 H=2.80 ม.) มุมขวาบนประตูหน้า พ้นแนวแอร์ AIR-1',
          'แผงสวิตช์หลัก SW1 (ทางเดียว S×5) ข้างประตู D1 ผนังฝั่งติดโรงจอดรถ คุม 5 วงจร (ดาวน์ไลท์โถง, โคมกลมกลางโถง, เฉลียง, โรงรถ, ไฟเสาหน้าบ้าน 3 ต้น)',
          'คงดาวน์ไลท์เฉลียง 2 ดวง (L4–L5) และไฟหัวเสาหน้าบ้าน 3 ดวง (L1–L3)'
        ],
        plumbing: ['คงเดิมตามแบบต้นฉบับ (ไม่มีงานระบบน้ำ)']
      },
      {
        num: '2.2',
        zone: 'ห้องนั่งเล่น & โถงทานอาหาร',
        ref: 'A-102, A-602, A-701, A-702',
        structure: [
          'ลดความลึกโถงลง 1.00 ม. จากการร่นผนังห้องครัวเข้าหาโถง (ขนาดสุทธิ 4.00 × 5.90 ม. / 23.60 ตร.ม.)',
          'เปลี่ยนหน้าต่างผนังทีวีฝั่งติดโรงจอดรถจาก W1 (1.80 × 2.25 ม. บานเดียว) เป็น W1-A และ W1-B (0.50 × 2.05 ม. ขอบล่าง +0.80 ม. จำนวน 2 บาน) ขนาบซ้าย–ขวาสมมาตร เว้นผนังทึบกลาง 2.30 ม.',
          'ผนังฝั่งตะวันตกเชื่อมห้องทำงานเปลี่ยนเป็นประตูกระจกบานเลื่อน D-OF (3.10 × 2.40 ม.) • คงซุ้มโค้งเปิดโล่งกว้าง 1.50 ม. สู่โถงหน้าห้องน้ำ 2'
        ],
        electrical: [
          'เปลี่ยนโคมกลางโถงรับแขก (L20) จากโคมแขวนเป็นโคมไฟติดเพดานทรงกลม LED (คงดาวน์ไลท์โถง 4 + ทานอาหาร 4 + โคมแขวนอาหาร 2 + โถงโค้ง 1 = รวม 12 โคม)',
          'ยกปลั๊กคู่เดิม H=0.30 ม. ขึ้นเป็น H=0.50 ม. (EO9, EO10 และ EO11 บนเสาแคบ 40 ซม. ข้างโซฟา) • คงปลั๊กทีวี EO8 (H=1.20 ม.) • ตัด TV Port ออก',
          'เพิ่มช่อง LAN CAT6 #1 (LAN1 H=0.50 ม.) ผนังทีวีฝั่งโรงจอดรถ เดินท่อมาจาก LAN0 ห้องทำงาน',
          'สวิตช์ทางเดียว SW3 (S×2) ขยับขึ้นพ้นผนังครัวใหม่ คุมไฟทานอาหาร • SW4 (S×2) คุมโถงโค้ง & ห้องน้ำ 2',
          'คงแอร์ AIR-1 เหนือประตูหน้า D1 (เช็กระดับฝ้าให้เหลือพื้นที่ติดตั้ง ≥35–40 ซม.)'
        ],
        plumbing: ['คงเดิมตามแบบต้นฉบับ (ไม่มีงานระบบน้ำ)']
      },
      {
        num: '2.3',
        zone: 'ห้องครัวปิด (+ จุดเครื่องซักผ้า)',
        ref: 'A-102, S-06, A-701, A-702, A-705, A-707',
        structure: [
          'ขยายความลึกห้องครัวเข้าหาโถงทานอาหาร 1.00 ม. จากเดิม 4.00 × 2.00 ม. เป็น 4.00 × 3.00 ม. (12.00 ตร.ม.)',
          'โครงสร้างคาน & พื้น (S-06): แจ้งวิศวกรขยับคาน B2 ไปทางทิศเหนือ 1.00 ม. (จากระยะ 2.00 ม. เป็น 3.00 ม. จากแกนเสา 1) และขยายพื้นลดระดับ S1 (+0.40 ม.) เป็น 3.00 ม. ก่อนเทพื้น (พื้นสำเร็จ PS ข้างเคียงลดจาก 2.50 เหลือ 1.50 ม.)',
          'ขยับประตูกระจกบานเลื่อน D2 (1.85 × 2.20 ม.) ตามแนวผนังใหม่ 1.00 ม. • คงประตู D5 (0.90 × 2.15 ม.) และหน้าต่าง W7 (1.20 × 2.05 ม.)'
        ],
        electrical: [
          'ขยับตู้เมน MDB (H=1.80 ม.), ออดกระดิ่ง B. (H=2.40 ม.) และสวิตช์ SW6 (S×1) ตามผนังครัวใหม่ พ้นจุดตู้เย็นมุมเหนือ–ตะวันตก',
          'ย้ายปลั๊กอินเทอร์เน็ต (N) (H=2.40 ม. ตาม A-702 เดิมข้าง MDB) ไปรวมที่จุด LAN0 ในห้องทำงาน',
          'ปรับปลั๊ก WP. ภายในครัว 3 จุด: EO14 (WP H=0.50 ม.) มุมเหนือ–ตะวันตก, EO15 (WP H=1.20 ม.) ผนังใต้ซ้ายของซิงก์/W7 และย้าย EO5 (WP H=1.20 ม. แยก RCBO) จากนอกหลังครัวเข้ามาข้างประตู D5 สำหรับเครื่องซักผ้า',
          'คงกล่องพักสายเครื่องดูดควัน H. (H=2.10 ม.) ตำแหน่งเดิมตามแบบ A-702 (ผนังฝั่งติดห้องเก็บของเหนือแนวเตา) • จัดโคมยาว LED 16W 2 ชุด (L34–L35) กึ่งกลางพื้นที่ใหม่ 4.00 × 3.00 ม.'
        ],
        plumbing: [
          'ย้ายจุดต่อเครื่องซักผ้าจากลานซักล้างภายนอก (+0.10 ม. ตาม A-705/A-707 เดิม) เข้ามาภายในห้องครัวข้างประตู D5 (ย้ายทั้งท่อน้ำดี Ø25 CW และท่อน้ำทิ้ง Ø50 RL)',
          'แยกท่อน้ำทิ้งเครื่องซักผ้า Ø50 RL ต่อตรงลงบ่อพักน้ำทิ้งภายนอก (ไม่ผ่านบ่อดักไขมันของซิงก์) • คงแนวท่อน้ำดี/น้ำทิ้งซิงก์ใต้ W7'
        ]
      },
      {
        num: '2.4',
        zone: 'ห้องทำงาน (เดิม: ห้องนอน 2)',
        ref: 'A-102, A-602, A-701, A-702',
        structure: [
          'เปลี่ยนการใช้งานจากห้องนอน 2 เป็นห้องทำงาน (ขนาดห้อง 4.00 × 3.90 ม. / 15.60 ตร.ม. คงเดิม)',
          'ตัดหน้าต่าง W5-1 และ W5-2 ผนังทิศตะวันตกออกทั้งหมด ก่ออิฐฉาบเรียบปิดทึบ 100% (คงหน้าต่างซุ้มโค้ง W4 ×3 ขนาด 0.70 × 2.45 ม. ด้านทิศเหนือ)',
          'เพิ่มประตูกระจกบานเลื่อน 4 บาน D-OF (3.10 × 2.40 ม.) เต็มผนังฝั่งทิศตะวันออก (ติดโถงรับแขก) พร้อมเสาเอ็น/คานเอ็นรับวงกบ',
          'ปิดทึบผนังทิศใต้ (ติดโถงโค้ง/ห้องน้ำ 2) ยกเลิกประตู D3 เดิม'
        ],
        electrical: [
          'แอร์ AIR-2: คงตำแหน่งเดิมตามแบบก่อสร้าง A-702 (ผนังหน้าบ้านทิศเหนือกึ่งกลางเหนือหน้าต่าง W4 ×3 • CDU-2 ด้านนอกผนังตะวันตก)',
          'ปลั๊กไฟ 5 จุดติดผนัง (ยก 0.30 → 0.50 ม.): ผนังใต้ EO1 (H=0.50 ม.), EO2 (H=1.20 ม.), EO3 (H=0.50 ม.) เยื้องแนวท่อน้ำห้องน้ำ 2 อย่างน้อย 15–20 ซม., เสามุมเหนือ–ตะวันออก EO4 (H=0.50 ม.), มุมเหนือ–ตะวันตก EO4B (H=1.20 ม.) • ตัดปลั๊ก TV ออก',
          'ย้ายจุด Fiber / Internet (N) จากข้าง MDB (A-702) มาที่ผนังใต้ห้องทำงาน (LAN0) และเดินท่อร้อยสาย LAN CAT6 2 เส้นไป LAN1 (โถงรับแขก) และ LAN2 (ห้องนอนใหญ่)',
          'เปลี่ยนสวิตช์สองทาง S2 (4 ปุ่ม, 2 จุด) เป็นสวิตช์ทางเดียว SW2 (S×2) ผนังทึบมุมทางเข้า • เพิ่มโคมกลม LED กลางห้อง 1 ชุด (L45) คงดาวน์ไลท์ 4 ดวง (L12–L15)'
        ],
        plumbing: ['คงเดิมตามแบบต้นฉบับ (ไม่มีงานระบบน้ำในห้อง; ระวังแนวท่อน้ำหลังผนังห้องน้ำ 2)']
      },
      {
        num: '2.5',
        zone: 'ห้องเก็บของ (เดิม: ห้องนอน 1)',
        ref: 'A-102, A-701, A-702',
        structure: [
          'เปลี่ยนการใช้งานจากห้องนอน 1 เป็นห้องเก็บของ (ขนาดห้อง 4.00 × 3.50 ม. / 14.00 ตร.ม., ประตู D3-ST 0.90 × 2.05 ม., หน้าต่าง W5-3 และ W6 คงเดิมตามแบบต้นฉบับ)'
        ],
        electrical: [
          'คงตำแหน่งปลั๊ก 5 จุดตามแบบ A-702 เดิม โดยยกปลั๊ก H=0.30 ม. ทั้ง 3 จุดขึ้นเป็น H=0.50 ม. (EO7, EO7B, EO7D; ส่วน EO6, EO7C คง H=1.20 ม.) • เยื้องบล็อกปลั๊กผนังแกน D กับฝั่งครัว 10–15 ซม. • ตัดปลั๊ก TV ออก',
          'เปลี่ยนสวิตช์สองทาง S2 (4 ปุ่ม, 2 จุด) เป็นสวิตช์ทางเดียว SW5 (S×1) ย้ายมาฝั่งมือจับประตู D3-ST',
          'คงดาวน์ไลท์ 4 ดวง (L30–L33) และคงแอร์ AIR-3 ตำแหน่งเดิมตามแบบ A-702 (ผนังทิศใต้ใกล้เสา D, CDU-3 ด้านนอกข้างลานซักล้าง)'
        ],
        plumbing: ['คงเดิมตามแบบต้นฉบับ (ไม่มีงานระบบน้ำภายในห้อง)']
      },
      {
        num: '2.6',
        zone: 'ห้องนอนใหญ่ & ห้องน้ำ 1–2',
        ref: 'A-102, A-501, A-602, A-701, A-702',
        structure: [
          'ขนาดห้องนอนใหญ่ 4.30 × 4.50 ม. (+โถงหน้าห้องน้ำ 1.70 × 1.50 ม.), ห้องน้ำ 1 (1.70 × 3.00 ม.) และห้องน้ำ 2 (2.80 × 1.50 ม.) คงเดิม',
          'ย้ายประตูห้องน้ำ 1 (D4-B1 0.80 × 2.05 ม.) จากผนังตะวันตกเดิม (A-102) มาเปิดที่ผนังทิศเหนือ (เข้าจากโถงหน้าห้องน้ำ 1) ก่อผนังตะวันตกห้องน้ำ 1 ปิดทึบตลอดแนว',
          'ย้ายหน้าต่าง W5-5 (0.50 × 2.05 ม.) บนผนังทิศใต้มาข้างเตียงฝั่งขวา สมมาตรกับ W5-4 • คง W2, W3, W5-4, W8-B1, W8-B2 และประตู D3-MB, D4-B2'
        ],
        electrical: [
          'ย้ายแอร์ AIR-4 จากผนังกั้นห้องน้ำ 1 เดิมมาผนังทิศตะวันตก (เป่าข้างเตียง • คง CDU-4 ภายนอก)',
          'ยกปลั๊กหัวเตียง EO18/EO19 จาก H=0.30 → 0.50 ม. • ย้าย EO21 (H=1.20 ม.) มาผนังตะวันออกโถงหน้าห้องน้ำ 1 • ย้าย EO22 (H=0.50 ม.) มารวมที่ผนังทีวีคู่ EO20 (H=1.20 ม.) • ตัด TV Port ออก • เพิ่มช่อง LAN CAT6 #2 (LAN2 H=0.50 ม.) ที่ผนังทีวี',
          'ตัดสวิตช์สองทางหัวเตียงออก ใช้สวิตช์ทางเดียว SW8 (S×2) หน้าประตูจุดเดียว • ย้าย SW10 (S×2) มาหน้าประตู D4-B1 ทิศเหนือ • ขยับแนวดาวน์ไลท์ L37–L41 เลี่ยงแนวผนังห้องน้ำ 1',
          'ห้องน้ำ 1 & 2: คง WP. H=1.20 ม. (EO23/EO24), ดาวน์ไลท์กันชื้นห้องละ 2 ดวง, WH.1 ห้องน้ำ 1 และติดตั้ง WH.2 ผนังทิศเหนือโซนอาบน้ำห้องน้ำ 2 (หลบ W8-B2)'
        ],
        plumbing: [
          'ห้องน้ำ 1: ปรับแนวท่อน้ำดี Ø25/Ø12 CW และท่อน้ำทิ้ง/ส้วม (Ø100S, Ø50W, Ø25V) ให้ตรงตำแหน่งประตู D4-B1 ที่ย้ายมาทิศเหนือ (สุขภัณฑ์/โซนเปียก–แห้งจัดตาม A-501 แบบ Mirror)',
          'ห้องน้ำ 2: คงเดิมตามแบบ A-501 / A-705 / A-707 (สลับซ้าย–ขวาตามผัง Mirror)'
        ]
      }
    ]
  }
];

// Sanitized Electrical Comparison rows for the contractor PDF (consistent with Zone Summary, zero UPS / unbuilt ideas)
const PDF_ELECTRICAL_COMPARISON_ROWS = [
  {
    zoneName: 'ประตูรั้ว, สวน 10 ม., โรงจอดรถ & กล้องรอบบ้าน',
    statusBadge: 'เพิ่ม WP + CCTV + J.1–J.4',
    oldOutlets: 'โรงรถ WP. 1 + กล่อง J. 4 จุด',
    newOutlets: 'โรงรถ/สวน WP. 2 + ใต้ฝ้ากล้อง WP. 4',
    deltaOutlets: '+5 ชุด WP.',
    oldSwitches: 'คุมจาก SW1 ในบ้าน',
    newSwitches: 'คุมจาก SW1 ในบ้าน',
    deltaSwitches: 'คงเดิม',
    oldLights: '11 ดวง (โรงรถ 6 + เฉลียง 2 + เสาหน้า 3)',
    newLights: '11 ดวง',
    deltaLights: 'คงเดิม',
    actions: [
      'เพิ่มปลั๊กกันน้ำ EO26 (WP H=1.2 ม.) กลางรั้วตะวันออก เดินท่อ HDPE ฝังดินจาก J.2 (RCBO/IP65)',
      'เพิ่มปลั๊กกันน้ำใต้ฝ้า/ชายคา CCTV 4 จุด (C1, C2, C3-4, C5 H=2.7–2.8 ม.) แยกเบรกเกอร์ CCTV',
      'ปรับพิกัดกล่อง J.1–J.4 ตามผังกลับด้าน • เดินสายไฟจาก J.1 ไปมอเตอร์ประตูรั้วเลื่อนเดี่ยว 6.00 ม. (ไม่มี EV)'
    ]
  },
  {
    zoneName: 'โถงรับแขก, ทานอาหาร & เฉลียง (+กล้อง C6)',
    statusBadge: 'โคมกลมกลางโถง + LAN1',
    oldOutlets: '5 ชุด + 1 TV',
    newOutlets: '4 ชุด + 1 LAN + 1 ปลั๊กฝ้า C6 (ตัด TV)',
    deltaOutlets: 'ตัด TV 1 จุด (+1 LAN)',
    oldSwitches: 'S ทางเดียว 8 ปุ่ม (นั่งเล่น 5, อาหาร 2, โถง 1)',
    newSwitches: 'SW1 S×5 + SW3 S×2 (ทางเดียว)',
    deltaSwitches: 'ลด 1 ปุ่ม',
    oldLights: '12 จุด (ดาวน์ไลท์ 9 + โคมแขวน 3)',
    newLights: '12 จุด (กลางโถงเป็นโคมกลม 1)',
    deltaLights: 'คงเดิม 12 ดวง',
    actions: [
      'ยกปลั๊ก H=0.30 → H=0.50 ม. (EO9, EO10, EO11 บนเสาแคบ 40 ซม.) • ตัด TV Port ออก • เพิ่มช่อง LAN1 (H=0.5 ม.) ผนังทีวี',
      'เพิ่มปลั๊กฝ้ากล้องในบ้าน C6 (EO13 H=2.8 ม.) มุมขวาบนประตู D1 พ้นแอร์ AIR-1',
      'เปลี่ยนโคมแขวนกลางโถง (L20) เป็นโคมกลม LED • ขยับ SW3 (S×2) พ้นผนังครัวใหม่'
    ]
  },
  {
    zoneName: 'ห้องครัวปิด 4×3 ม. (+ เครื่องซักผ้า)',
    statusBadge: 'ขยาย 4×3 ม. + ย้ายเครื่องซักผ้า',
    oldOutlets: 'WP 2 + คู่ 1 (+ N H=2.40) + WP นอก 1',
    newOutlets: 'WP 0.5 (EO14) + WP 1.2 (EO5, EO15) + นอก 1',
    deltaOutlets: 'เท่าเดิม (ย้าย N ไปห้องทำงาน)',
    oldSwitches: 'S ทางเดียว 1 ปุ่ม',
    newSwitches: 'SW6 ทางเดียว 1 ปุ่ม',
    deltaSwitches: 'คงเดิม 1 ปุ่ม',
    oldLights: 'โคมยาว 16W 2 ชุด',
    newLights: 'โคมยาว 16W 2 ชุด (กึ่งกลาง 4×3 ม.)',
    deltaLights: 'คงเดิม 2 ชุด',
    actions: [
      'ขยับตู้ MDB (H=1.8 ม.), ออด B. (H=2.4 ม.) และสวิตช์ SW6 (S×1) ตามผนังครัวใหม่พ้นตู้เย็น',
      'ย้ายปลั๊กอินเทอร์เน็ต (N) ข้าง MDB ไปรวมที่ LAN0 ในห้องทำงาน',
      'ย้าย EO5 (WP H=1.2 ม. แยก RCBO) จากนอกหลังครัวเข้ามาข้างประตู D5 สำหรับเครื่องซักผ้า • ปรับ EO14 (WP 0.5 ม.) มุมเหนือ–ตะวันตก • คงกล่องดูดควัน H. (H=2.1 ม.) ตำแหน่งเดิมตามแบบ A-702'
    ]
  },
  {
    zoneName: 'ห้องทำงาน (เดิม: ห้องนอน 2)',
    statusBadge: 'AIR-2 ตำแหน่งเดิม + LAN0',
    oldOutlets: '5 ชุด + 1 TV',
    newOutlets: '5 จุดติดผนัง (H=0.5×3 + H=1.2×2) + จุด Fiber/LAN0',
    deltaOutlets: 'ครบ 5 จุด (ตัด TV, +Fiber/LAN)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'SW2 ทางเดียว S×2 (ผนังทึบมุมเข้า)',
    deltaSwitches: 'ลด 2 ปุ่ม',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4 + โคมกลมกลางห้อง 1',
    deltaLights: '+1 ดวง',
    actions: [
      'คงแอร์ AIR-2 ตำแหน่งเดิมตามแบบ A-702 (ผนังหน้าบ้านทิศเหนือเหนือ W4×3 • CDU-2 ด้านนอกผนังตะวันตก)',
      'ตั้งปลั๊ก 5 จุด: ผนังใต้ EO1/EO3 (H=0.5), EO2 (H=1.2) เยื้องท่อน้ำห้องน้ำ 2 อย่างน้อย 15–20 ซม., มุมเหนือ EO4 (H=0.5) & EO4B (H=1.2) • ตัดปลั๊ก TV',
      'ย้ายจุดท่อ Fiber + Modem (LAN0) มาผนังใต้ห้องทำงาน เดินท่อ LAN CAT6 2 เส้นไป LAN1 (โถง) และ LAN2 (ห้องนอนใหญ่)',
      'ใช้สวิตช์ทางเดียว SW2 (S×2) ผนังทึบมุมทางเข้า คุมดาวน์ไลท์ 4 ดวง + โคมกลม LED กลางห้อง (L45)'
    ]
  },
  {
    zoneName: 'ห้องเก็บของ (เดิม: ห้องนอน 1)',
    statusBadge: 'คงปลั๊ก 5 จุด A-702 + AIR-3',
    oldOutlets: '5 ชุด + 1 TV + AIR-3',
    newOutlets: '5 จุดเดิมตาม A-702 (H=0.5×3 + H=1.2×2) + AIR-3',
    deltaOutlets: 'ครบ 5 จุด (ตัด TV • ยก 0.30→0.50 ม.)',
    oldSwitches: 'S2 สองทาง 4 ปุ่ม (2 จุด)',
    newSwitches: 'SW5 ทางเดียว S×1',
    deltaSwitches: 'ลด 3 ปุ่ม',
    oldLights: 'ดาวน์ไลท์ 4 ดวง',
    newLights: 'ดาวน์ไลท์ 4 ดวง',
    deltaLights: 'คงเดิม 4 ดวง',
    actions: [
      'คงตำแหน่งปลั๊ก 5 จุดตาม A-702 ยก H=0.30 → H=0.50 ม. ทั้ง 3 จุด (EO7, EO7B, EO7D) • เยื้องบล็อกผนังแกน D กับฝั่งครัว 10–15 ซม.',
      'ตัดปลั๊ก TV • ย้ายสวิตช์ SW5 (S×1) มาฝั่งมือจับประตู D3-ST',
      'คงแอร์ AIR-3 ตำแหน่งเดิมตามแบบ A-702 (ผนังใต้ใกล้เสา D • CDU-3 นอกบ้านข้างลานซักล้าง)'
    ]
  },
  {
    zoneName: 'ห้องนอนใหญ่ (Master Bedroom)',
    statusBadge: 'ย้าย AIR-4 + LAN2 + สวิตช์ทางเดียว',
    oldOutlets: '6 ชุด + 1 TV + AIR-4',
    newOutlets: '6 ชุด + 1 LAN2 + AIR-4 (ตัด TV)',
    deltaOutlets: 'ตัด TV 1 จุด (+1 LAN)',
    oldSwitches: 'S2 4 ปุ่ม + S 1 ปุ่ม',
    newSwitches: 'SW8 S×2 + SW10 S×2 (ทางเดียว)',
    deltaSwitches: 'ลด 1 ปุ่ม',
    oldLights: 'ดาวน์ไลท์ 6 ดวง',
    newLights: 'ดาวน์ไลท์ 6 ดวง (ขยับแนวโคม)',
    deltaLights: 'คงเดิม 6 ดวง',
    actions: [
      'ย้ายแอร์ AIR-4 มาผนังทิศตะวันตกเป่าข้างเตียง (คง CDU-4 นอกบ้าน)',
      'ยกปลั๊กหัวเตียง EO18/EO19 (H=0.30→0.50 ม.) • ย้าย EO21 (H=1.2 ม.) ไปผนังตะวันออกโถงหน้าห้องน้ำ 1 • ย้าย EO22 (H=0.5 ม.) มารวมผนังทีวีคู่ EO20 (H=1.2 ม.) • ตัด TV Port ออก • เพิ่ม LAN2 (H=0.5 ม.)',
      'ตัดสวิตช์สองทางหัวเตียง ใช้ SW8 (S×2) หน้าประตูจุดเดียว • ย้าย SW10 (S×2) หน้าประตู D4-B1 ทิศเหนือ'
    ]
  },
  {
    zoneName: 'ห้องน้ำ 1 & ห้องน้ำ 2',
    statusBadge: 'คงจำนวนเดิม (สลับฝั่งตามผัง)',
    oldOutlets: 'WP. 2 ชุด + WH. 2 จุด',
    newOutlets: 'WP. 2 ชุด + WH. 2 จุด',
    deltaOutlets: 'คงเดิม',
    oldSwitches: 'S 2 ปุ่ม',
    newSwitches: 'S 2 ปุ่ม (ย้าย SW10 หน้า D4-B1)',
    deltaSwitches: 'คงเดิม',
    oldLights: 'ดาวน์ไลท์กันชื้น 4 ดวง',
    newLights: 'ดาวน์ไลท์กันชื้น 4 ดวง',
    deltaLights: 'คงเดิม',
    actions: [
      'คงปลั๊กกันน้ำ WP. H=1.20 ม. (EO23/EO24) และเครื่องทำน้ำอุ่น WH.1 / WH.2 (สลับซ้าย–ขวาตามผัง Mirror)',
      'ติดตั้ง WH.2 ห้องน้ำ 2 บนผนังทึบฝั่งทิศเหนือของโซนอาบน้ำ (หลบหน้าต่าง W8-B2)'
    ]
  }
];

// Sanitized Room rows for contractor PDF (zero unbuilt interior ideas)
const PDF_ROOM_NOTES = {
  room_office: 'เปลี่ยนจากห้องนอน 2 • ตัด W5-1/W5-2 ก่อทึบ 100% • ประตูกระจก D-OF 3.10 ม. • ปิดทึบผนังใต้',
  room_bath2: 'แยกโซนเปียก–แห้ง กระจกนิรภัย 10 มม. มีบานกระทุ้ง W8-B2 (WH.2 ติดผนังเหนือ)',
  room_alcove: 'เชื่อมซุ้มโค้ง 1.50 ม. เข้าห้องน้ำ 2 และห้องเก็บของ',
  room_storage: 'เปลี่ยนจากห้องนอน 1 • คงปลั๊ก 5 จุดตาม A-702 (ยก 0.30→0.50 ม. 3 จุด) • ตัด TV • คง AIR-3',
  room_porch: 'ช่องเปิดระหว่างเสา 3.40 ม. เชื่อมโรงจอดรถ ประตูหลัก D1 ไม้สักบานคู่ 1.80×2.20 ม.',
  room_living: 'ร่นผนังครัวเข้ามา 1.00 ม. • ฝ้าสูง 3.00 ม. • หน้าต่าง W1-A/W1-B เว้นผนังทีวีกลาง 2.30 ม.',
  room_kitchen: 'ขยายเข้าโถง 1.00 ม. เป็น 4×3 ม. (ขยับคาน B2 & ขยายพื้น S1) • ย้ายจุดซักผ้า+น้ำดี/น้ำทิ้งจากลานซักล้างเข้าข้าง D5',
  room_laundry: 'ลานคอนกรีตเดิมหลังครัว รับลมทิศใต้ (จุดเครื่องซักผ้าย้ายเข้าในครัวแล้ว)',
  room_carport: 'ระยะเปิดเสาหน้า 5.55 ม. ตรงแนวประตูรั้วเลื่อนเดี่ยว 6.00 ม.',
  room_master: 'ย้ายประตู D4-B1 เปิดทิศเหนือ • ย้าย W5-5 ข้างเตียงขวา • ย้ายแอร์ AIR-4 ผนังตะวันตก',
  room_bath1: 'ประตู D4-B1 เปิดจากโถงทิศเหนือ ก่อผนังตะวันตกปิดทึบตลอดแนว แยกเปียก–แห้ง'
};

function sanitizeDoorNote(door) {
  if (door.id === 'D4-B1') {
    return 'ย้ายจากผนังตะวันตกเดิม (A-102) มาเปิดฝั่งโถงทิศเหนือ ก่อผนังตะวันตกห้องน้ำ 1 ปิดทึบตลอดแนว';
  }
  return door.note;
}

function sanitizeWindowNote(win) {
  if (win.id === 'W5-5') {
    return 'ย้ายมาผนังทิศใต้ข้างเตียงฝั่งขวา สมมาตรกับ W5-4';
  }
  return win.note;
}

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

function buildCurvedChainPath(points, bend = 0.14) {
  if (!points || points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.001) continue;
    const sign = i % 2 === 0 ? -1 : 1;
    const offset = Math.min(0.45, len * bend) * sign;
    const cx = (p0.x + p1.x) / 2 + (-dy / len) * offset;
    const cy = (p0.y + p1.y) / 2 + (dx / len) * offset;
    d += ` Q ${cx.toFixed(3)} ${cy.toFixed(3)} ${p1.x} ${p1.y}`;
  }
  return d;
}

function renderColumnsSvg() {
  const cols = [
    [5.89, 1.89], [9.89, 1.89], [15.89, 1.89],
    [1.89, 3.19], [5.89, 3.19], [9.89, 3.19],
    [9.89, 7.59], [15.89, 7.59],
    [1.89, 8.59], [5.89, 8.59], [9.89, 8.59],
    [1.89, 12.09], [5.89, 12.09], [9.89, 12.09],
    [14.19, 12.09], [15.89, 12.09]
  ];
  return cols.map(([x, y]) => `<rect x="${x}" y="${y}" width="0.22" height="0.22" fill="#1C1917" />`).join('');
}

function renderHouseShellSvg({ blueprint = false } = {}) {
  const wallStroke = blueprint ? '#292524' : '#44403C';
  const wallsSvg = SOLID_WALLS.map(
    (w) => `<line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="${wallStroke}" stroke-width="${blueprint ? '0.14' : '0.16'}" stroke-linecap="square" />`
  ).join('');
  const glassSvg = GLASS_DOORS.map(
    (g) => `<line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="#0284C7" stroke-width="0.14" stroke-dasharray="0.26 0.08" />`
  ).join('');
  const w4Svg = [2.65, 3.65, 4.65]
    .map(
      (wx) => `
      <rect x="${wx}" y="3.22" width="0.70" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
      <path d="M ${wx} 3.22 A 0.35 0.20 0 0 1 ${wx + 0.70} 3.22" fill="none" stroke="#0D9488" stroke-width="0.04" />`
    )
    .join('');

  return `
    <!-- Eaves Overhang 0.85m -->
    <rect x="1.15" y="1.15" width="15.70" height="11.90" fill="none" stroke="#A8A29E" stroke-width="0.06" stroke-dasharray="0.25 0.15" rx="0.12" />

    <!-- Rear Apron (4.0 x 1.3m) -->
    <rect x="6.0" y="12.2" width="4.0" height="1.3" fill="#ECEAE4" stroke="#BEB7AA" stroke-width="0.05" />
    <text x="7.48" y="12.96" font-size="0.26" fill="#57534E" text-anchor="middle">ลานซักล้างเดิม (+0.10)</text>

    <!-- Relocated Water Tank 1,000L + Pump at SW Plot Corner -->
    <rect x="0.22" y="12.85" width="1.65" height="1.48" fill="#E7E5E4" stroke="#78716C" stroke-width="0.06" rx="0.08" />
    <circle cx="0.78" cy="13.62" r="0.42" fill="#BAE6FD" stroke="#0284C7" stroke-width="0.06" />
    <text x="0.78" y="13.70" font-size="0.19" fill="#0369A1" text-anchor="middle" font-weight="700">1000L</text>
    <rect x="1.32" y="13.42" width="0.44" height="0.44" fill="#FDE68A" stroke="#B45309" stroke-width="0.05" rx="0.05" />
    <text x="1.05" y="12.66" font-size="0.25" fill="#44403C" text-anchor="middle" font-weight="700">ถังน้ำ+ปั๊ม P.</text>

    <!-- Room Floors -->
    <rect x="2.0" y="3.3" width="4.0" height="3.9" fill="#FBF7EE" />
    <rect x="2.0" y="7.2" width="2.8" height="1.5" fill="#E0F2FE" />
    <rect x="4.8" y="7.2" width="1.2" height="1.5" fill="#FAF7F2" />
    <rect x="2.0" y="8.7" width="4.0" height="3.5" fill="#F5F5F4" />
    <rect x="6.0" y="2.0" width="4.0" height="1.3" fill="#EFE6D5" />
    <rect x="6.0" y="3.3" width="4.0" height="5.9" fill="#FFFDF8" />
    <rect x="6.0" y="9.2" width="4.0" height="3.0" fill="#F1F5F9" />
    <rect x="10.0" y="2.0" width="6.0" height="5.7" fill="#EAE7E0" />
    <rect x="10.0" y="7.7" width="4.3" height="4.5" fill="#FBF7EE" />
    <rect x="14.3" y="7.7" width="1.7" height="1.5" fill="#FBF7EE" />
    <rect x="14.3" y="9.2" width="1.7" height="3.0" fill="#E0F2FE" />

    <!-- Highlight Modified Kitchen Extension (+1.00m zone from y=9.2 to y=10.2) -->
    <rect x="6.08" y="9.26" width="3.84" height="0.94" fill="#FEF3C7" opacity="0.55" />
    <line x1="6.0" y1="10.2" x2="10.0" y2="10.2" stroke="#D97706" stroke-width="0.05" stroke-dasharray="0.18 0.12" />

    <!-- Steps -->
    <rect x="6.90" y="1.52" width="2.20" height="0.48" fill="#E6DCCA" stroke="#9A8F7D" stroke-width="0.04" />
    <line x1="6.90" y1="1.76" x2="9.10" y2="1.76" stroke="#9A8F7D" stroke-width="0.04" />
    <rect x="8.90" y="12.20" width="1.10" height="0.40" fill="#DDD7CB" stroke="#8C857A" stroke-width="0.04" />

    <!-- Carport & Porch Overhead Beams -->
    <line x1="6.0" y1="2.0" x2="16.0" y2="2.0" stroke="#A8A29E" stroke-width="0.05" stroke-dasharray="0.18 0.12" />
    <line x1="10.0" y1="2.0" x2="10.0" y2="3.3" stroke="#A8A29E" stroke-width="0.05" stroke-dasharray="0.18 0.12" />
    <line x1="16.0" y1="2.0" x2="16.0" y2="7.7" stroke="#A8A29E" stroke-width="0.05" stroke-dasharray="0.18 0.12" />

    <!-- Basic Architectural Fixtures Only (No non-blueprint built-in furniture ideas) -->
    <g opacity="${blueprint ? '0.45' : '0.88'}">
      <!-- Bath 2 -->
      <rect x="2.14" y="7.34" width="1.00" height="1.22" fill="none" stroke="#0284C7" stroke-width="0.035" stroke-dasharray="0.1 0.06" />
      <line x1="3.14" y1="7.20" x2="3.14" y2="8.70" stroke="#0284C7" stroke-width="0.055" />
      <rect x="3.45" y="7.30" width="0.44" height="0.58" rx="0.14" fill="#FFFFFF" stroke="#64748B" stroke-width="0.035" />
      <rect x="4.08" y="7.28" width="0.58" height="0.40" rx="0.04" fill="#FFFFFF" stroke="#64748B" stroke-width="0.035" />
      <!-- Kitchen Counter, Sink, Stove, Fridge, Washer -->
      <rect x="6.10" y="9.32" width="0.72" height="0.70" rx="0.05" fill="#F8FAFC" stroke="#475569" stroke-width="0.04" />
      <text x="6.46" y="9.74" font-size="0.19" fill="#334155" text-anchor="middle" font-weight="700">ตู้เย็น</text>
      <polygon points="6.10,10.12 6.10,12.10 8.00,12.10 8.00,11.52 6.68,11.52 6.68,10.12" fill="#E5DFD3" stroke="#78716C" stroke-width="0.04" />
      <rect x="6.82" y="11.60" width="1.06" height="0.42" rx="0.04" fill="#F8FAFC" stroke="#64748B" stroke-width="0.035" />
      <rect x="6.18" y="10.62" width="0.42" height="0.64" rx="0.04" fill="#F1F5F9" stroke="#64748B" stroke-width="0.035" />
      <rect x="8.12" y="11.40" width="0.76" height="0.70" rx="0.05" fill="#FFFFFF" stroke="#0284C7" stroke-width="0.045" />
      <text x="8.50" y="11.82" font-size="0.18" fill="#0369A1" text-anchor="middle" font-weight="700">ซักผ้า</text>
      <!-- Bath 1 -->
      <rect x="14.40" y="11.08" width="1.48" height="1.00" fill="none" stroke="#0284C7" stroke-width="0.035" stroke-dasharray="0.1 0.06" />
      <line x1="14.30" y1="11.00" x2="16.00" y2="11.00" stroke="#0284C7" stroke-width="0.055" />
      <rect x="15.34" y="9.28" width="0.56" height="0.82" rx="0.04" fill="#FFFFFF" stroke="#64748B" stroke-width="0.035" />
      <rect x="15.30" y="10.33" width="0.60" height="0.44" rx="0.08" fill="#FFFFFF" stroke="#64748B" stroke-width="0.035" />
      <!-- Car Outlines -->
      <rect x="10.65" y="2.85" width="1.90" height="4.30" fill="none" stroke="#A8A29E" stroke-width="0.05" stroke-dasharray="0.2 0.12" rx="0.35" />
      <rect x="13.45" y="2.85" width="1.90" height="4.30" fill="none" stroke="#A8A29E" stroke-width="0.05" stroke-dasharray="0.2 0.12" rx="0.35" />
    </g>

    <!-- Solid Walls & Columns -->
    ${wallsSvg}
    ${renderColumnsSvg()}

    <!-- Doors -->
    <line x1="5.95" y1="7.2" x2="5.95" y2="8.7" stroke="#A8A29E" stroke-width="0.04" stroke-dasharray="0.14 0.10" />
    <line x1="6.05" y1="7.2" x2="6.05" y2="8.7" stroke="#A8A29E" stroke-width="0.04" stroke-dasharray="0.14 0.10" />
    <!-- D1 double teak door -->
    <rect x="7.10" y="3.22" width="1.80" height="0.16" fill="#FAF7F2" />
    <line x1="7.10" y1="3.30" x2="7.10" y2="4.20" stroke="#B45309" stroke-width="0.08" />
    <line x1="8.90" y1="3.30" x2="8.90" y2="4.20" stroke="#B45309" stroke-width="0.08" />
    <path d="M 7.10 4.20 A 0.90 0.90 0 0 0 8.00 3.30" fill="none" stroke="#B45309" stroke-width="0.035" stroke-dasharray="0.1 0.08" />
    <path d="M 8.90 4.20 A 0.90 0.90 0 0 1 8.00 3.30" fill="none" stroke="#B45309" stroke-width="0.035" stroke-dasharray="0.1 0.08" />
    <!-- D3-MB -->
    <line x1="10.0" y1="7.90" x2="10.90" y2="7.90" stroke="#B45309" stroke-width="0.065" />
    <path d="M 10.90 7.90 A 0.90 0.90 0 0 1 10.0 8.80" fill="none" stroke="#B45309" stroke-width="0.032" stroke-dasharray="0.1 0.08" />
    <!-- D3-ST -->
    <line x1="5.85" y1="8.70" x2="5.85" y2="9.60" stroke="#B45309" stroke-width="0.065" />
    <path d="M 5.85 9.60 A 0.90 0.90 0 0 1 4.95 8.70" fill="none" stroke="#B45309" stroke-width="0.032" stroke-dasharray="0.1 0.08" />
    <!-- D4-B1 -->
    <line x1="14.45" y1="9.20" x2="14.45" y2="10.00" stroke="#B45309" stroke-width="0.065" />
    <path d="M 14.45 10.00 A 0.80 0.80 0 0 0 15.25 9.20" fill="none" stroke="#B45309" stroke-width="0.032" stroke-dasharray="0.1 0.08" />
    <!-- D4-B2 -->
    <line x1="4.80" y1="8.65" x2="4.00" y2="8.65" stroke="#B45309" stroke-width="0.065" />
    <path d="M 4.00 8.65 A 0.80 0.80 0 0 1 4.80 7.85" fill="none" stroke="#B45309" stroke-width="0.032" stroke-dasharray="0.1 0.08" />
    <!-- D5 -->
    <rect x="9.00" y="12.12" width="0.90" height="0.16" fill="#FAF7F2" />
    <line x1="9.90" y1="12.20" x2="9.90" y2="13.10" stroke="#B45309" stroke-width="0.065" />
    <path d="M 9.90 13.10 A 0.90 0.90 0 0 1 9.00 12.20" fill="none" stroke="#B45309" stroke-width="0.032" stroke-dasharray="0.1 0.08" />

    <!-- Glass Sliding Doors (D-OF & D2) -->
    ${glassSvg}

    <!-- Windows -->
    <rect x="9.92" y="3.85" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="9.92" y="6.65" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="10.35" y="7.62" width="0.90" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <path d="M 10.35 7.62 A 0.45 0.22 0 0 1 11.25 7.62" fill="none" stroke="#0D9488" stroke-width="0.04" />
    <rect x="14.15" y="7.62" width="1.45" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    ${w4Svg}
    <rect x="1.92" y="9.05" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="10.30" y="12.12" width="0.50" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="12.85" y="12.12" width="0.50" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="3.10" y="12.12" width="1.60" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="6.75" y="12.12" width="1.20" height="0.16" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="1.92" y="7.70" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
    <rect x="15.92" y="10.30" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.04" />
  `;
}

function buildSiteFloorPlanSvg() {
  return `
    <svg viewBox="-1.6 -3.8 29.4 19.8" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ผังบริเวณและแปลนบ้านฉบับปรับปรุง">
      <!-- Road & Plot Background -->
      <rect x="-1.6" y="-3.6" width="29.4" height="3.6" fill="#E5E7EB" />
      <line x1="-1.6" y1="-1.8" x2="27.8" y2="-1.8" stroke="#FFFFFF" stroke-width="0.09" stroke-dasharray="0.6 0.55" />
      <text x="12.6" y="-2.25" font-size="0.54" fill="#374151" text-anchor="middle" font-weight="700">ถนนโครงการ กว้าง 8.00 ม. (ทิศเหนือ N)</text>

      <!-- North Arrow -->
      <g transform="translate(25.85, -2.0)">
        <circle cx="0" cy="0" r="0.95" fill="#FFFFFF" stroke="#44403C" stroke-width="0.07" />
        <polygon points="0,-0.68 -0.28,0.18 0,0.02 0.28,0.18" fill="#B45309" />
        <text x="0" y="0.65" font-size="0.46" fill="#1C1917" text-anchor="middle" font-weight="800">N</text>
      </g>

      <!-- Land Plot & East Garden -->
      <polygon points="0,0 26.22,0 26.22,14.45 0,14.52" fill="#F5F5F0" stroke="#57534E" stroke-width="0.14" />
      <polygon points="16.0,0 26.22,0 26.22,14.45 16.0,14.47" fill="#E5F0DC" />
      <text x="21.10" y="5.20" font-size="0.64" fill="#2F5227" text-anchor="middle" font-weight="800">พื้นที่สวนฝั่งตะวันออก</text>
      <text x="21.10" y="5.96" font-size="0.48" fill="#3F6B35" text-anchor="middle" font-weight="600">10.03 × 14.45 ม. (~140 ตร.ม.)</text>

      <!-- Perimeter Fence -->
      <line x1="0" y1="0" x2="0" y2="14.52" stroke="#44403C" stroke-width="0.20" />
      <line x1="0" y1="14.52" x2="26.22" y2="14.45" stroke="#44403C" stroke-width="0.20" />
      <line x1="26.22" y1="0" x2="26.22" y2="14.45" stroke="#44403C" stroke-width="0.20" />
      <line x1="0" y1="0" x2="10.0" y2="0" stroke="#44403C" stroke-width="0.20" />
      <line x1="16.0" y1="0" x2="26.22" y2="0" stroke="#44403C" stroke-width="0.20" />

      <!-- Single Sliding Gate 6.00m -->
      <line x1="10.0" y1="-0.15" x2="21.8" y2="-0.15" stroke="#78716C" stroke-width="0.06" stroke-dasharray="0.22 0.16" />
      <rect x="10.05" y="-0.25" width="5.90" height="0.20" fill="#B45309" rx="0.04" />
      <text x="13.0" y="-0.55" font-size="0.44" fill="#78350F" text-anchor="middle" font-weight="800">ประตูรั้วเลื่อนเดี่ยว 6.00 ม. (เลื่อนขวา)</text>

      <!-- EO26 East Fence Outlet marker -->
      <circle cx="25.80" cy="7.23" r="0.32" fill="#047857" stroke="#FFFFFF" stroke-width="0.08" />
      <text x="25.25" y="7.35" font-size="0.38" fill="#065F46" text-anchor="end" font-weight="700">EO26 (WP H=1.2)</text>

      <!-- House Shell -->
      ${renderHouseShellSvg({ blueprint: false })}

      <!-- Room Names & Structural Modification Callouts -->
      <g font-weight="700" text-anchor="middle">
        <text x="4.0" y="5.15" font-size="0.46" fill="#1C1917">ห้องทำงาน</text>
        <text x="4.0" y="5.60" font-size="0.30" fill="#57534E">4.00×3.90 ม. (+0.50)</text>
        <text x="4.0" y="6.00" font-size="0.26" fill="#B45309">ตัด W5-1/W5-2 ทึบ</text>

        <text x="3.4" y="8.12" font-size="0.34" fill="#0C4A6E">ห้องน้ำ 2</text>
        <text x="5.4" y="8.06" font-size="0.22" fill="#57534E">โถงโค้ง</text>

        <text x="4.0" y="10.45" font-size="0.46" fill="#1C1917">ห้องเก็บของ</text>
        <text x="4.0" y="10.90" font-size="0.30" fill="#57534E">4.00×3.50 ม. (+0.50)</text>

        <text x="8.0" y="2.78" font-size="0.34" fill="#44403C">เฉลียง (+0.40)</text>
        <text x="8.0" y="4.56" font-size="0.26" fill="#B45309">D1 ไม้สักคู่ 1.80×2.20 ม.</text>

        <text x="8.0" y="5.78" font-size="0.46" fill="#1C1917">โถงรับแขก</text>
        <text x="8.0" y="6.24" font-size="0.34" fill="#57534E">&amp; ทานอาหาร</text>
        <text x="8.0" y="6.66" font-size="0.29" fill="#57534E">4.00×5.90 ม. (+0.50)</text>

        <text x="8.32" y="10.68" font-size="0.42" fill="#1C1917">ห้องครัวปิด</text>
        <text x="8.32" y="11.12" font-size="0.28" fill="#57534E">4.00×3.00 ม. (+0.40)</text>
        <text x="8.38" y="9.76" font-size="0.23" fill="#92400E">+1.00 ม. (คาน B2/S1)</text>

        <text x="13.0" y="5.00" font-size="0.50" fill="#1C1917">โรงจอดรถ 2 คัน</text>
        <text x="13.0" y="5.48" font-size="0.30" fill="#57534E">6.00×5.70 ม. (+0.10)</text>

        <text x="12.15" y="9.45" font-size="0.44" fill="#1C1917">ห้องนอนใหญ่</text>
        <text x="12.15" y="9.90" font-size="0.29" fill="#57534E">4.30×4.50 ม. (+0.50)</text>
        <text x="15.15" y="10.95" font-size="0.32" fill="#0C4A6E">ห้องน้ำ 1</text>
        <text x="15.15" y="8.55" font-size="0.21" fill="#B45309">D4-B1 เปิดเหนือ</text>
      </g>

      <!-- Callout Tags for Key Openings -->
      <g font-size="0.25" font-weight="700" text-anchor="middle">
        <text x="4.0" y="2.90" fill="#0F766E">W4×3</text>
        <text x="6.34" y="5.25" fill="#0284C7" transform="rotate(-90 6.34 5.25)">D-OF 3.10 ม.</text>
        <text x="9.35" y="4.18" fill="#0F766E">W1-A</text>
        <text x="9.35" y="6.98" fill="#0F766E">W1-B</text>
        <text x="13.10" y="12.68" fill="#0F766E">W5-5 (ย้ายใหม่)</text>
      </g>

      <!-- Dimensions & Setbacks -->
      <g font-size="0.39" fill="#44403C" font-weight="700" text-anchor="middle">
        <text x="0.95" y="7.5" transform="rotate(-90 0.95 7.5)">ร่นตะวันตก 2.00 ม.</text>
        <text x="9.0" y="14.12">ร่นหลังบ้าน 2.00 ม. • ตัวบ้านกว้าง 14.00 ม. × ลึก 10.20 ม.</text>
        <text x="13.11" y="15.25" font-size="0.48" fill="#1C1917">หน้ากว้างที่ดิน 26.22 ม. (ตะวันตก ← → ตะวันออก) • ลึก 14.45–14.52 ม.</text>
      </g>
    </svg>
  `;
}

function buildElectricalPlanSvg() {
  const circuitsSvg = (NEW_ELECTRICAL_PLAN_POINTS.lightingCircuits || [])
    .flatMap((c) =>
      c.paths.map(
        (pts) =>
          `<path d="${buildCurvedChainPath(pts, c.bend ?? 0.14)}" fill="none" stroke="${c.color}" stroke-width="0.032" stroke-dasharray="0.14 0.08" opacity="0.58" />`
      )
    )
    .join('');

  const lightsSvg = NEW_ELECTRICAL_PLAN_POINTS.lights
    .map((lt) => {
      if (lt.kind === 'linear') {
        return `<rect x="${lt.x - 0.36}" y="${lt.y - 0.06}" width="0.72" height="0.12" rx="0.03" fill="#FDE047" stroke="#B45309" stroke-width="0.025" />`;
      }
      if (lt.kind === 'ceilingRound') {
        return `
          <circle cx="${lt.x}" cy="${lt.y}" r="0.19" fill="#FEF9C3" stroke="#D97706" stroke-width="0.04" />
          <circle cx="${lt.x}" cy="${lt.y}" r="0.10" fill="#FDE047" stroke="#B45309" stroke-width="0.02" />`;
      }
      if (lt.kind === 'pendant') {
        return `
          <circle cx="${lt.x}" cy="${lt.y}" r="0.15" fill="#FEF08A" stroke="#D97706" stroke-width="0.035" />
          <circle cx="${lt.x}" cy="${lt.y}" r="0.06" fill="#D97706" />`;
      }
      return `
        <circle cx="${lt.x}" cy="${lt.y}" r="${lt.kind === 'pillar' ? '0.12' : '0.11'}" fill="${lt.kind === 'pillar' ? '#FB923C' : '#FDE047'}" stroke="#92400E" stroke-width="0.028" />
        <line x1="${lt.x - 0.15}" y1="${lt.y}" x2="${lt.x + 0.15}" y2="${lt.y}" stroke="#92400E" stroke-width="0.022" />
        <line x1="${lt.x}" y1="${lt.y - 0.15}" x2="${lt.x}" y2="${lt.y + 0.15}" stroke="#92400E" stroke-width="0.022" />`;
    })
    .join('');

  const switchesSvg = NEW_ELECTRICAL_PLAN_POINTS.switches
    .map(
      (sw) => `
      <g transform="translate(${sw.x}, ${sw.y})">
        <circle cx="0" cy="0" r="0.175" fill="#0284C7" stroke="#FFFFFF" stroke-width="0.032" />
        <text x="0" y="0.04" font-size="0.10" fill="#FFFFFF" text-anchor="middle" font-weight="800">${escapeHtml(sw.code)}</text>
      </g>`
    )
    .join('');

  const lanRoutesSvg = (NEW_ELECTRICAL_PLAN_POINTS.lanRoutes || [])
    .map(
      (r) =>
        `<path d="${buildCurvedChainPath(r.points, r.bend ?? 0.12)}" fill="none" stroke="${r.color}" stroke-width="0.045" stroke-dasharray="0.18 0.08" stroke-linecap="round" opacity="0.82" />`
    )
    .join('');

  const lanPointsSvg = (NEW_ELECTRICAL_PLAN_POINTS.lanPoints || [])
    .map((lp) => {
      const w = lp.mapTag.length >= 6 ? 0.58 : 0.50;
      return `
      <g transform="translate(${lp.x}, ${lp.y})">
        <rect x="${-w / 2}" y="-0.105" width="${w}" height="0.21" rx="0.05" fill="#4F46E5" stroke="#FFFFFF" stroke-width="0.028" />
        <text x="0" y="0.038" font-size="0.10" fill="#FFFFFF" text-anchor="middle" font-weight="800">${escapeHtml(lp.mapTag)}</text>
      </g>`;
    })
    .join('');

  const heavyLoadsSvg = NEW_ELECTRICAL_PLAN_POINTS.heavyLoads
    .filter((hl) => hl.id !== 'GATE')
    .map((hl) => {
      const isAir = hl.id.startsWith('AIR');
      const w = hl.id.length <= 3 ? 0.52 : 0.68;
      // Add subtle airflow direction arrows matching A-702
      let airflow = '';
      if (hl.id === 'AIR1' || hl.id === 'AIR2') {
        airflow = `<path d="M -0.14 0.16 L -0.14 0.28 M 0 0.16 L 0 0.30 M 0.14 0.16 L 0.14 0.28" stroke="#0284C7" stroke-width="0.028" stroke-linecap="round" />`;
      } else if (hl.id === 'AIR3') {
        airflow = `<path d="M -0.14 -0.16 L -0.14 -0.28 M 0 -0.16 L 0 -0.30 M 0.14 -0.16 L 0.14 -0.28" stroke="#0284C7" stroke-width="0.028" stroke-linecap="round" />`;
      } else if (hl.id === 'AIR4') {
        airflow = `<path d="M 0.40 -0.07 L 0.52 -0.07 M 0.40 0 L 0.55 0 M 0.40 0.07 L 0.52 0.07" stroke="#0284C7" stroke-width="0.028" stroke-linecap="round" />`;
      }
      return `
      <g transform="translate(${hl.x}, ${hl.y})">
        <rect x="${-w / 2}" y="-0.115" width="${w}" height="0.23" rx="0.055" fill="${hl.color}" stroke="#FFFFFF" stroke-width="0.03" ${isAir ? 'stroke-opacity="1"' : ''} />
        <text x="0" y="0.04" font-size="0.115" fill="#FFFFFF" text-anchor="middle" font-weight="800">${escapeHtml(hl.id)}</text>
        ${airflow}
      </g>`;
    })
    .join('');

  const outletsSvg = NEW_ELECTRICAL_PLAN_POINTS.outlets
    .filter((ot) => ot.id !== 'EO26')
    .map((ot) => {
      const fill = ot.kind === 'cctv' ? '#6D28D9' : ot.kind === 'wp' ? '#047857' : '#C2410C';
      const tag = ot.mapTag || ot.height || 'H=0.5';
      const w = tag.length >= 6 ? 0.56 : 0.48;
      return `
      <g transform="translate(${ot.x}, ${ot.y})">
        <rect x="${-w / 2}" y="-0.105" width="${w}" height="0.21" rx="0.05" fill="${fill}" stroke="#FFFFFF" stroke-width="0.026" />
        <text x="0" y="0.038" font-size="0.102" fill="#FFFFFF" text-anchor="middle" font-weight="800">${escapeHtml(tag)}</text>
      </g>`;
    })
    .join('');

  return `
    <svg viewBox="0.0 0.55 18.35 14.0" width="100%" style="max-height: 122mm; width: auto; max-width: 100%; margin: 0 auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ผังระบบไฟฟ้าและสาย LAN ฉบับปรับปรุง">
      <!-- House Base -->
      ${renderHouseShellSvg({ blueprint: true })}

      <!-- Faint Room Labels (positioned clear of lamps & switches) -->
      <g font-weight="700" text-anchor="middle" fill="#78716C" opacity="0.65">
        <text x="4.05" y="5.78" font-size="0.35">ห้องทำงาน</text>
        <text x="3.35" y="8.32" font-size="0.26">ห้องน้ำ 2</text>
        <text x="4.0" y="10.75" font-size="0.35">ห้องเก็บของ</text>
        <text x="8.0" y="5.76" font-size="0.34">โถงรับแขก</text>
        <text x="8.0" y="8.28" font-size="0.28">ทานอาหาร</text>
        <text x="8.15" y="11.12" font-size="0.30">ห้องครัว 4×3 ม.</text>
        <text x="13.0" y="4.95" font-size="0.39">โรงจอดรถ 2 คัน</text>
        <text x="11.95" y="9.85" font-size="0.35">ห้องนอนใหญ่</text>
        <text x="15.10" y="10.85" font-size="0.26">ห้องน้ำ 1</text>
      </g>

      <!-- CDU Reference Labels (per A-702) -->
      <rect x="1.34" y="4.50" width="0.52" height="1.05" fill="#F1F5F9" stroke="#64748B" stroke-width="0.035" rx="0.04" />
      <text x="1.60" y="5.02" font-size="0.16" fill="#334155" text-anchor="middle" font-weight="700" transform="rotate(-90 1.60 5.02)">CDU-2</text>
      <rect x="4.85" y="12.32" width="0.88" height="0.36" fill="#F1F5F9" stroke="#64748B" stroke-width="0.035" rx="0.04" />
      <text x="5.29" y="12.56" font-size="0.16" fill="#334155" text-anchor="middle" font-weight="700">CDU-3</text>
      <rect x="14.70" y="12.32" width="0.88" height="0.36" fill="#F1F5F9" stroke="#64748B" stroke-width="0.035" rx="0.04" />
      <text x="15.14" y="12.56" font-size="0.16" fill="#334155" text-anchor="middle" font-weight="700">CDU-4</text>

      <!-- AIR-2 original position highlight ring + pill badge clear of walls -->
      <rect x="3.58" y="3.31" width="0.84" height="0.38" rx="0.08" fill="none" stroke="#0284C7" stroke-width="0.035" stroke-dasharray="0.09 0.06" />
      <rect x="2.70" y="2.60" width="2.60" height="0.30" rx="0.08" fill="#E0F2FE" stroke="#0284C7" stroke-width="0.03" />
      <text x="4.00" y="2.82" font-size="0.185" fill="#0369A1" text-anchor="middle" font-weight="800">AIR-2 ตำแหน่งเดิม (A-702)</text>
      <line x1="4.00" y1="2.90" x2="4.00" y2="3.29" stroke="#0284C7" stroke-width="0.03" stroke-dasharray="0.07 0.05" />

      <!-- Electrical Layers -->
      ${circuitsSvg}
      ${lightsSvg}
      ${lanRoutesSvg}
      ${heavyLoadsSvg}
      ${lanPointsSvg}
      ${outletsSvg}
      ${switchesSvg}

      <!-- Off-Edge Callouts for GATE & EO26 -->
      <g transform="translate(15.45, 0.92)">
        <rect x="-1.55" y="-0.22" width="3.10" height="0.44" rx="0.09" fill="#0284C7" />
        <text x="0" y="0.07" font-size="0.20" fill="#FFFFFF" text-anchor="middle" font-weight="700">↑ GATE มอเตอร์รั้ว 6.00 ม. (จาก J.1)</text>
      </g>
      <g transform="translate(17.34, 7.23)">
        <rect x="-0.85" y="-0.38" width="1.70" height="0.76" rx="0.09" fill="#047857" />
        <text x="0" y="-0.06" font-size="0.18" fill="#FFFFFF" text-anchor="middle" font-weight="700">→ EO26 (WP 1.2)</text>
        <text x="0" y="0.20" font-size="0.14" fill="#D1FAE5" text-anchor="middle">กลางรั้วตะวันออก (J.2)</text>
      </g>
    </svg>
  `;
}

function buildContractorSpecHtml() {
  const now = new Date();
  const thaiDate = formatThaiDate(now);
  const fileDate = formatFileDate(now);
  const docTitle = `สเปคเปลี่ยนแปลงสำหรับช่าง_บ้านคุณพีรยา_${fileDate}`;

  const siteFloorPlanSvg = buildSiteFloorPlanSvg();
  const electricalPlanSvg = buildElectricalPlanSvg();

  const zoneSectionsHtml = ZONE_CHANGE_GROUPS.map(
    (group) => `
      <div class="zone-group-title">${escapeHtml(group.groupTitle)}</div>
      <table class="zone-table">
        <thead>
          <tr>
            <th style="width: 14%;">โซน / แบบอ้างอิง</th>
            <th style="width: 33%;">การปรับโครงสร้าง<br /><span class="th-sub">(ขนาดห้อง เสา คาน พื้น ประตู หน้าต่าง)</span></th>
            <th style="width: 35%;">ระบบไฟ</th>
            <th style="width: 18%;">ระบบน้ำ / สุขาภิบาล</th>
          </tr>
        </thead>
        <tbody>
          ${group.zones
            .map(
              (z) => `
            <tr>
              <th scope="row">
                <div class="zone-num">${escapeHtml(z.num)}</div>
                <div class="zone-name">${escapeHtml(z.zone)}</div>
                <div class="zone-ref">${escapeHtml(z.ref)}</div>
              </th>
              <td>
                <ul class="compact-list">
                  ${z.structure.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
                </ul>
              </td>
              <td>
                <ul class="compact-list">
                  ${z.electrical.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}
                </ul>
              </td>
              <td>
                <ul class="compact-list">
                  ${z.plumbing.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
                </ul>
              </td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>`
  ).join('');

  const doorRowsHtml = FLOOR_PLAN_2D_DOORS.map(
    (d) => `
      <tr>
        <th scope="row" class="nowrap">${escapeHtml(d.code)}</th>
        <td>${escapeHtml(d.location)}</td>
        <td class="nowrap strong">${escapeHtml(d.size)}</td>
        <td>${escapeHtml(d.type)}</td>
        <td>${escapeHtml(d.material)}</td>
        <td>${escapeHtml(sanitizeDoorNote(d))}</td>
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
        <td>${escapeHtml(sanitizeWindowNote(w))}</td>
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
        <td>${escapeHtml(PDF_ROOM_NOTES[r.id] || r.note)}</td>
      </tr>`
  ).join('');

  const heightItemsHtml = NEW_HOUSE_ELECTRICAL_HEIGHTS.map(
    (h) => `
      <div class="height-card">
        <div class="height-label">${escapeHtml(h.label)}</div>
        <div class="height-value">${escapeHtml(h.height)}</div>
      </div>`
  ).join('');

  const elecCompareRowsHtml = PDF_ELECTRICAL_COMPARISON_ROWS.map(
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
            ${row.actions.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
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

  // Filter out UPS per user instruction
  const pdfCctvEquipment = CCTV_EQUIPMENT_LIST.filter(
    (c) => !/ups/i.test(c.item)
  );
  const cctvRowsHtml = pdfCctvEquipment.map(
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
      margin: 7mm 8.5mm 7.5mm 8.5mm;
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
      font-size: 9pt;
      line-height: 1.4;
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
    .toolbar-info { font-size: 13px; font-weight: 700; }
    .toolbar-sub { font-size: 11px; color: #d6d3d1; font-weight: 400; }
    .toolbar-actions { display: flex; gap: 8px; flex-shrink: 0; }
    .btn {
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary { background: #f59e0b; color: #1c1917; }
    .btn-secondary { background: #44403c; color: #fafaf9; }
    .page {
      width: 210mm;
      max-width: 100%;
      margin: 14px auto 28px;
      padding: 11mm 10mm;
      background: #ffffff;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.10);
      border-radius: 10px;
    }
    .doc-header {
      border: 1.5px solid #d6d3d1;
      border-left: 6px solid #b45309;
      border-radius: 8px;
      padding: 11px 14px;
      background: #fefaf3;
      margin-bottom: 11px;
      display: flex;
      justify-content: space-between;
      gap: 14px;
      align-items: flex-start;
    }
    .doc-header h1 {
      margin: 0 0 3px;
      font-size: 14.2pt;
      font-weight: 800;
      color: #1c1917;
      line-height: 1.25;
    }
    .doc-subtitle {
      font-size: 8.6pt;
      color: #57534e;
      margin: 0;
    }
    .doc-meta {
      text-align: right;
      font-size: 8.1pt;
      color: #44403c;
      white-space: nowrap;
      line-height: 1.5;
    }
    section { margin-top: 11px; }
    section.first { margin-top: 0; }
    h2 {
      margin: 0 0 6px;
      font-size: 10.2pt;
      font-weight: 800;
      color: #78350f;
      padding: 4px 9px;
      background: #fef3c7;
      border-left: 4px solid #b45309;
      border-radius: 4px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .zone-group-title {
      margin: 8px 0 4px;
      padding: 3px 8px;
      background: #1c1917;
      color: #fef3c7;
      font-size: 8.8pt;
      font-weight: 700;
      border-radius: 4px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .plan-frame {
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      padding: 7px 8px 6px;
      background: #fcfbf7;
      margin-bottom: 9px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .plan-frame svg {
      display: block;
      width: 100%;
      height: auto;
    }
    .plan-caption {
      font-size: 7.5pt;
      color: #57534e;
      margin-top: 4px;
      display: flex;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .legend-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      font-size: 7.3pt;
      color: #44403c;
      margin-top: 5px;
      padding-top: 4px;
      border-top: 0.75px solid #e7e5e4;
    }
    .leg-item { display: inline-flex; align-items: center; gap: 4px; }
    .dot { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
    .dot.circle { border-radius: 999px; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.5pt;
      line-height: 1.36;
    }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td {
      border: 0.75px solid #d6d3d1;
      padding: 4px 5.5px;
      text-align: left;
      vertical-align: top;
    }
    thead th {
      background: #f5f5f4;
      color: #1c1917;
      font-weight: 700;
    }
    .th-sub { font-weight: 500; color: #57534e; font-size: 6.9pt; }
    tbody th {
      background: #fafaf9;
      font-weight: 700;
      color: #1c1917;
    }
    .zone-table { font-size: 6.1pt; line-height: 1.18; }
    .zone-table td, .zone-table th { padding: 2px 3.8px; }
    .zone-table .compact-list { padding-left: 10px; }
    .zone-table .compact-list li { margin-bottom: 0.7px; }
    .zone-group-title { margin: 4px 0 2px; padding: 2px 7px; font-size: 7.8pt; }
    .zone-num {
      display: inline-block;
      padding: 0 4.5px;
      border-radius: 3px;
      background: #fef3c7;
      color: #92400e;
      font-size: 6.0pt;
      font-weight: 800;
      margin-bottom: 1px;
    }
    .zone-name { font-weight: 800; font-size: 6.35pt; color: #1c1917; line-height: 1.18; }
    .zone-ref { font-size: 5.75pt; color: #78716c; font-weight: 500; margin-top: 1px; }
    .dense-table { font-size: 6.5pt; line-height: 1.19; }
    .dense-table th, .dense-table td { padding: 2.1px 3.8px; }
    .dense-table .compact-list { padding-left: 10px; }
    .dense-table .compact-list li { margin-bottom: 0.8px; }
    .dense-sec { margin-top: 6px; }
    .dense-sec h2 { margin-bottom: 3px; padding: 2.5px 8px; font-size: 8.9pt; }
    .compact-sign { margin-top: 8px; gap: 10px; }
    .compact-sign .sign-box { padding: 6px 8px 5px; font-size: 7.1pt; }
    .compact-sign .sign-line { margin: 16px 8px 3px; }
    .num { text-align: center; width: 24px; color: #57534e; }
    .nowrap { white-space: nowrap; }
    .strong { font-weight: 700; color: #1c1917; }
    .muted { color: #57534e; }
    .old-text { color: #78716c; text-decoration: line-through; font-size: 6.9pt; }
    .delta {
      margin-top: 2px;
      display: inline-block;
      padding: 1px 4px;
      border-radius: 4px;
      background: #fef3c7;
      color: #78350f;
      font-size: 6.9pt;
      font-weight: 700;
    }
    .pill {
      display: inline-block;
      margin-top: 2px;
      padding: 1px 5px;
      border-radius: 999px;
      background: #f5f5f4;
      border: 0.75px solid #d6d3d1;
      color: #44403c;
      font-size: 6.6pt;
      font-weight: 600;
    }
    .compact-list { margin: 0; padding-left: 12px; }
    .compact-list li { margin-bottom: 1.5px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      margin-top: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .kpi-card {
      border: 1px solid #d6d3d1;
      border-top: 3px solid #d97706;
      border-radius: 6px;
      padding: 5.5px 7px;
      background: #fafaf9;
    }
    .kpi-label { font-size: 7.1pt; font-weight: 700; color: #57534e; }
    .kpi-value { font-size: 11.8pt; font-weight: 800; color: #1c1917; line-height: 1.25; margin: 1px 0; }
    .kpi-sub { font-size: 6.7pt; color: #57534e; line-height: 1.28; }
    .height-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 5px;
      margin-top: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .height-card {
      border: 0.75px solid #e7e5e4;
      border-radius: 6px;
      padding: 4px 7px;
      background: #fefaf3;
    }
    .height-label { font-size: 7.2pt; font-weight: 700; color: #78350f; }
    .height-value { font-size: 7.3pt; color: #292524; }
    .page-break { break-before: page; page-break-before: always; }
    .sign-grid {
      margin-top: 14px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sign-box {
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      padding: 9px 9px 7px;
      text-align: center;
      font-size: 7.6pt;
    }
    .sign-line { margin: 22px 8px 4px; border-bottom: 1px dashed #78716c; }
    .doc-footer {
      margin-top: 9px;
      padding-top: 5px;
      border-top: 0.75px solid #e7e5e4;
      display: flex;
      justify-content: space-between;
      font-size: 7pt;
      color: #78716c;
    }
    @media print {
      body { background: #ffffff; }
      .toolbar { display: none !important; }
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
    <!-- PAGE 1: Header + Site/Floor Plan + Overview KPIs -->
    <header class="doc-header">
      <div>
        <h1>สรุปสเปคที่เปลี่ยนแปลงสำหรับผู้รับเหมา / ช่าง</h1>
        <p class="doc-subtitle">
          โครงการบ้านรัตนาภร เฟส 8 • เจ้าของบ้าน: คุณพีรยา ขจรพันธ์ • แบบอ้างอิง: ${escapeHtml(OFFICIAL_ELECTRICAL_META.documentName)}
        </p>
      </div>
      <div class="doc-meta">
        <div><strong>วันที่ออกเอกสาร:</strong> ${escapeHtml(thaiDate)}</div>
        <div><strong>ผู้ออกแบบเดิม:</strong> UD Architect Studio</div>
        <div><strong>สถานะ:</strong> ฉบับปรับแก้ส่งช่างหน้างาน</div>
      </div>
    </header>

    <section class="first">
      <h2>แผนผังที่ 1: ผังบริเวณและแปลนพื้นบ้านฉบับปรับปรุง (Mirror จากผังขออนุญาต A-101 / A-102)</h2>
      <div class="plan-frame">
        ${siteFloorPlanSvg}
        <div class="legend-row">
          <span class="leg-item"><span class="dot" style="background:#44403C;"></span>ผนังก่ออิฐทึบ / เสา ค.ส.ล.</span>
          <span class="leg-item"><span class="dot" style="background:#0284C7;"></span>ประตูกระจกบานเลื่อน (D-OF / D2)</span>
          <span class="leg-item"><span class="dot" style="background:#B45309;"></span>ประตูบานเปิด / ประตูรั้วเลื่อน 6.00 ม.</span>
          <span class="leg-item"><span class="dot" style="background:#0D9488;"></span>หน้าต่างอลูมิเนียม</span>
          <span class="leg-item"><span class="dot" style="background:#FEF3C7; border:1px solid #D97706;"></span>พื้นที่ขยายครัว +1.00 ม. (ขยับคาน B2 / พื้น S1)</span>
          <span class="leg-item"><span class="dot circle" style="background:#BAE6FD; border:1px solid #0284C7;"></span>ถังน้ำ 1,000L + ปั๊ม P. (มุมตะวันตกเฉียงใต้)</span>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">ปลั๊กไฟ 220V (รวม WP/CCTV)</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.outlets.oldTotal} → ${COMPARISON_GRAND_SUMMARY.outlets.newTotal} ชุด</div>
          <div class="kpi-sub">+4 ชุดสุทธิ • ยก H=0.30 → H=0.50 ม. ทั้งบ้าน • CCTV 5 จุด</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">สวิตช์ทางเดียว (S)</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.switches.oldTotalButtons} → ${COMPARISON_GRAND_SUMMARY.switches.newTotalButtons} ปุ่ม</div>
          <div class="kpi-sub">ลด 5 ปุ่ม • เปลี่ยนเป็นสวิตช์ทางเดียวทั้งบ้าน</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">โคมไฟแสงสว่าง</div>
          <div class="kpi-value">${COMPARISON_GRAND_SUMMARY.lights.oldTotal} → ${COMPARISON_GRAND_SUMMARY.lights.newTotal} ดวง</div>
          <div class="kpi-sub">+1 ดวง • เพิ่มโคมกลมกลางห้องทำงาน &amp; เปลี่ยนกลางโถง</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">TV Port / LAN / แอร์ / กล่อง H.</div>
          <div class="kpi-value" style="font-size: 9.0pt;">ตัด TV 4 → 0 • +LAN ×2</div>
          <div class="kpi-sub">ย้ายแอร์เฉพาะห้องนอนใหญ่ (AIR-4) • คงกล่อง H. เดิมตาม A-702</div>
        </div>
      </div>

      <div class="plan-caption">
        <span>หมายเหตุ: เอกสารนี้แสดงเฉพาะรายการที่ปรับแก้จากแบบก่อสร้างต้นฉบับ (A-101, A-102, A-601, A-602, A-701, A-702, A-705, A-707, A-807, S-06)</span>
        <span>มาตราส่วนผัง: ยึดตามระยะตัวเลขกำกับเป็นหลัก</span>
      </div>
    </section>

    <!-- PAGE 2: Zone-by-zone Summary (Outdoor → Indoor) -->
    <section class="page-break">
      <h2>1. สรุปการปรับแก้จากแบบต้นฉบับแยกทีละโซน (นอกบ้าน → ในบ้าน)</h2>
      ${zoneSectionsHtml}
    </section>

    <!-- PAGE 3: Electrical & LAN Floor Plan + Heights + Junction Boxes -->
    <section class="page-break">
      <h2>แผนผังที่ 2: ผังระบบไฟฟ้า 2D, ตำแหน่งแอร์ (AIR-2 ตำแหน่งเดิม), กล่องพักสาย &amp; สาย LAN</h2>
      <div class="plan-frame">
        ${electricalPlanSvg}
        <div class="legend-row">
          <span class="leg-item"><span class="dot" style="background:#C2410C;"></span>ปลั๊กไฟในบ้าน (H=0.5 / 1.2 ม.)</span>
          <span class="leg-item"><span class="dot" style="background:#047857;"></span>ปลั๊กกันน้ำ WP</span>
          <span class="leg-item"><span class="dot" style="background:#6D28D9;"></span>ปลั๊กกล้อง CCTV (H=2.7–2.8 ม.)</span>
          <span class="leg-item"><span class="dot" style="background:#4F46E5;"></span>Fiber/Modem (LAN0) &amp; สาย LAN CAT6</span>
          <span class="leg-item"><span class="dot circle" style="background:#0284C7;"></span>สวิตช์ทางเดียว S</span>
          <span class="leg-item"><span class="dot circle" style="background:#FDE047; border:1px solid #92400E;"></span>โคมไฟ &amp; เส้นวงจร</span>
          <span class="leg-item"><span class="dot" style="background:#0EA5E9;"></span>แอร์ AIR-1..4 (AIR-2 ตาม A-702)</span>
          <span class="leg-item"><span class="dot" style="background:#78716C;"></span>กล่อง J.1–J.4 / P. / H.</span>
        </div>
      </div>

      <div class="height-grid">${heightItemsHtml}</div>

      <section style="margin-top: 7px;">
        <h2 style="margin-bottom: 4px; padding: 3px 8px; font-size: 9.2pt;">2. กล่องพักสาย Junction (J.1–J.4), ปั๊มน้ำ (P.) และฮู้ดดูดควัน (H.)</h2>
        <table class="dense-table">
          <thead>
            <tr>
              <th>รหัส</th>
              <th>อุปกรณ์ / วัตถุประสงค์</th>
              <th>ตำแหน่งเดิม</th>
              <th>ตำแหน่งใหม่</th>
              <th>ความสูง</th>
              <th>สเปกสายและท่อ</th>
            </tr>
          </thead>
          <tbody>${junctionRowsHtml}</tbody>
        </table>
      </section>
    </section>

    <!-- PAGE 4: Door, Window, Room Schedules -->
    <section class="page-break dense-sec">
      <h2>3. ตารางประตูและช่องเปิด (Door Schedule — ฉบับปรับปรุง)</h2>
      <table class="dense-table">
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

    <section class="dense-sec">
      <h2>4. ตารางหน้าต่าง (Window Schedule — ฉบับปรับปรุง)</h2>
      <table class="dense-table">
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

    <section class="dense-sec">
      <h2>5. สรุปสัดส่วนห้องและระดับพื้น (Room Proportions &amp; Floor Levels)</h2>
      <table class="dense-table">
        <thead>
          <tr>
            <th>ห้อง / พื้นที่</th>
            <th>โซน / ทิศ</th>
            <th>ขนาด (ก×ล)</th>
            <th>พื้นที่</th>
            <th>ระดับ / วัสดุปูพื้น</th>
            <th>หมายเหตุปรับแบบ</th>
          </tr>
        </thead>
        <tbody>${roomRowsHtml}</tbody>
      </table>
    </section>

    <!-- PAGE 5: Electrical Comparison + CCTV & Mesh (NO UPS) + Sign-off -->
    <section class="page-break dense-sec">
      <h2>6. ตารางเปรียบเทียบงานระบบไฟฟ้า เดิม → ใหม่ รายโซน</h2>
      <table class="dense-table">
        <thead>
          <tr>
            <th style="width: 18%;">ห้อง / โซน</th>
            <th style="width: 16%;">ปลั๊กไฟ 220V</th>
            <th style="width: 14%;">สวิตช์ไฟ</th>
            <th style="width: 14%;">หลอดไฟ</th>
            <th style="width: 38%;">รายการแก้ไข / เพิ่ม / ย้ายตำแหน่ง</th>
          </tr>
        </thead>
        <tbody>${elecCompareRowsHtml}</tbody>
      </table>
    </section>

    <section class="dense-sec">
      <h2>7. รายการเตรียมจุดไฟ &amp; สาย LAN สำหรับกล้อง CCTV และ Mesh Wi-Fi 6</h2>
      <table class="dense-table">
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

    <div class="sign-grid compact-sign">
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
