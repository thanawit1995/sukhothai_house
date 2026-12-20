// Shared Architectural Geometry, CCTV & Mesh Wi-Fi 6 Data (Modern Japandi Mirrored Layout)
// Land Plot: 26.22m x 14.45m (West 14.52m) | House: 14.00m x 10.20m | East Garden: 10.03m x 14.45m

export const MODEL_SPECS = {
  C520WS: { label: 'Tapo C520WS', short: 'C520WS', fov: 104, color: '#0284C7', desc: '4MP 2K Pan/Tilt 360°', zone: 'exterior', canPan: true, h500Channels: 1 },
  C320WS: { label: 'Tapo C320WS', short: 'C320WS', fov: 96, color: '#0F766E', desc: '4MP 2K Fixed Outdoor', zone: 'exterior', canPan: false, h500Channels: 1 },
  C545D: { label: 'Tapo C545D', short: 'C545D', fov: 165, ptzFov: 96, color: '#7C3AED', desc: 'Dual 2K 3MP (Wide 165° + PTZ 360°)', zone: 'exterior', canPan: true, h500Channels: 2 },
  C230: { label: 'Tapo C230', short: 'C230', fov: 108, color: '#D97706', desc: '3K 5MP Indoor 360°', zone: 'interior', canPan: true, h500Channels: 1 }
};

// Core Hub Location in Home Office (Near sliding door D-OF / EO1-EO2, clear of Bath 2 wall)
export const HUB_CORE_POS = { x: 5.32, y: 6.65 };

// ISP Main Modem/Router (Near D-OF in Home Office) + 1x Mesh Wi-Fi 6 Satellite Node (Master Bedroom TV Wall H=0.50m)
export const RECOMMENDED_MESH = [
  { id: 'R1', name: 'ISP Modem/Router หลัก (ใกล้ EO1/EO2 และประตู D-OF)', short: 'Modem หลัก', x: 5.32, y: 6.52, role: 'main', color: '#4F46E5' },
  { id: 'M1', name: 'Mesh 1 ตัวลูก (ห้องนอนใหญ่ H=0.50ม.)', short: 'Mesh ห้องนอน', x: 12.88, y: 8.05, role: 'satellite', color: '#7C3AED' }
];

// Recommended Tapo Wi-Fi Cameras (5 Devices = 6 Streams, C3-4 uses Dual-Lens C545D)
export const RECOMMENDED_CAMERAS = [
  {
    id: 'C1',
    name: 'C1: โรงจอดรถ & ประตูรั้ว',
    model: 'C320WS',
    x: 16.00,
    y: 7.30,
    angle: 234,
    baseAngle: 234,
    range: 14.5,
    recMode: '24/7',
    panSweep: false,
    mountHeight: '2.60–2.75 ม. (ใต้ฝ้าโรงรถ)'
  },
  {
    id: 'C2',
    name: 'C2: เฉลียง & ลานหน้าบ้าน',
    model: 'C320WS',
    x: 10.00,
    y: 3.00,
    angle: 225,
    baseAngle: 225,
    range: 11.5,
    recMode: '24/7',
    panSweep: false,
    mountHeight: '2.60–2.70 ม. (ใต้ฝ้าเฉลียง)'
  },
  {
    id: 'C3-4',
    name: 'C3-4: สวน 10 ม. + หลังบ้าน (Dual-Lens)',
    model: 'C545D',
    x: 16.25,
    y: 12.50,
    angle: 102,
    baseAngle: 102,
    ptzAngle: 320,
    basePtzAngle: 320,
    range: 16.5,
    recMode: '24/7',
    panSweep: false,
    mountHeight: '2.70–3.00 ม. (ยื่นออกมุมเสานอกสุด)'
  },
  {
    id: 'C5',
    name: 'C5: ทางเดินข้างบ้าน (ตะวันตก)',
    model: 'C320WS',
    x: 1.65,
    y: 2.95,
    angle: 88,
    baseAngle: 88,
    range: 13.5,
    recMode: 'motion',
    panSweep: false,
    mountHeight: '2.60–2.80 ม. (ผนัง/ใต้ชายคา)'
  },
  {
    id: 'C6',
    name: 'C6: มุมขวาบนประตูหน้า (โถง/ทำงาน/ครัว)',
    model: 'C230',
    x: 9.65,
    y: 3.65,
    angle: 132,
    baseAngle: 132,
    range: 11.0,
    recMode: 'motion',
    panSweep: false,
    mountHeight: '2.80–3.00 ม. (ติดกลับหัวบนขอบฝ้านอก พ้นแอร์ AIR-1)'
  }
];

// Solid Red Brick Walls & Solid Doors (Blocks Camera Line-of-Sight + Attenuates Wi-Fi ~8.5 dB/wall)
export const SOLID_WALLS = [
  // West Exterior Wall (x=2.0, y=3.3..12.2)
  { x1: 2.0, y1: 3.3, x2: 2.0, y2: 12.2 },
  // North Home Office Wall (y=3.3, x=2.0..6.0)
  { x1: 2.0, y1: 3.3, x2: 6.0, y2: 3.3 },
  // North Main Front Wall & Solid Main Entrance Door (y=3.3, x=6.0..10.0)
  { x1: 6.0, y1: 3.3, x2: 10.0, y2: 3.3 },
  // East Home Office Wall Pillars (leaving 4-panel glass sliding door y=3.7..6.8)
  { x1: 6.0, y1: 3.3, x2: 6.0, y2: 3.7 },
  { x1: 6.0, y1: 6.8, x2: 6.0, y2: 7.2 },
  // Home Office South Wall (100% solid, no door to hallway)
  { x1: 2.0, y1: 7.2, x2: 6.0, y2: 7.2 },
  // Bathroom 2 (x=2.0..4.8, y=7.2..8.7) — Door on East wall at x=4.8, y=7.85..8.55
  { x1: 2.0, y1: 8.7, x2: 4.95, y2: 8.7 },
  { x1: 4.8, y1: 7.2, x2: 4.8, y2: 7.85 },
  { x1: 4.8, y1: 8.55, x2: 4.8, y2: 8.7 },
  // Storage Room North jamb & East wall (Door at y=8.7, x=4.95..5.75; Open Archway at x=6.0, y=7.2..8.7)
  { x1: 5.75, y1: 8.7, x2: 6.0, y2: 8.7 },
  { x1: 6.0, y1: 8.7, x2: 6.0, y2: 12.2 },
  // South Rear Exterior Wall (y=12.2, x=2.0..16.0)
  { x1: 2.0, y1: 12.2, x2: 16.0, y2: 12.2 },
  // Kitchen North Partition (moved 1.00m North to y=9.2 for 4x3m kitchen; Glass sliding door D2 x=8.10..9.95)
  { x1: 6.0, y1: 9.2, x2: 8.10, y2: 9.2 },
  { x1: 9.95, y1: 9.2, x2: 10.0, y2: 9.2 },
  // Living / Garage Partition Wall (Starts at y=3.3 — Porch at y=2.0..3.3 is OPEN)
  { x1: 10.0, y1: 3.3, x2: 10.0, y2: 7.7 },
  // Master Bedroom North Wall (y=7.7, x=10.0..16.0)
  { x1: 10.0, y1: 7.7, x2: 16.0, y2: 7.7 },
  // Master Bedroom West Wall (Door at y=7.95..8.75)
  { x1: 10.0, y1: 7.7, x2: 10.0, y2: 7.95 },
  { x1: 10.0, y1: 8.75, x2: 10.0, y2: 12.2 },
  // East Exterior Wall (x=16.0, y=7.7..12.2)
  { x1: 16.0, y1: 7.7, x2: 16.0, y2: 12.2 },
  // Bathroom 1 (South-East x=14.3..16.0, y=9.2..12.2) — Door on North wall y=9.2, x=14.5..15.25
  { x1: 14.3, y1: 9.2, x2: 14.3, y2: 12.2 },
  { x1: 14.3, y1: 9.2, x2: 14.5, y2: 9.2 },
  { x1: 15.25, y1: 9.2, x2: 16.0, y2: 9.2 }
];

// Glass Sliding Doors (Transparent to Camera Vision + Low Wi-Fi Attenuation ~1.5 dB)
export const GLASS_DOORS = [
  { x1: 6.0, y1: 3.7, x2: 6.0, y2: 6.8 },   // Home Office 4-panel glass sliding door
  { x1: 8.10, y1: 9.2, x2: 9.95, y2: 9.2 }  // Kitchen Glass Sliding Door D2 (1.85m, moved 1.00m North)
];

// Default Simulated Patrol People (5 Key Security Zones)
export const DEFAULT_PEOPLE = [
  { id: 'P1', name: 'คนเดินหน้าประตูรั้ว (เหนือ)', mode: 'patrol', p1: { x: 10.8, y: -1.1 }, p2: { x: 15.6, y: -1.1 }, x: 13.0, y: -1.1, t: 0.4, speed: 0.22 },
  { id: 'P2', name: 'คนเดินเข้าโรงรถ / เฉลียง', mode: 'patrol', p1: { x: 12.8, y: 1.5 }, p2: { x: 8.0, y: 2.5 }, x: 10.5, y: 2.0, t: 0.2, speed: 0.25 },
  { id: 'P3', name: 'คนเดินในสวน 10 ม. (ตะวันออก)', mode: 'patrol', p1: { x: 18.5, y: 2.2 }, p2: { x: 24.5, y: 12.5 }, x: 21.0, y: 7.0, t: 0.5, speed: 0.18 },
  { id: 'P4', name: 'คนเดินหลังบ้าน / ถังน้ำมุมที่ดิน', mode: 'patrol', p1: { x: 2.2, y: 13.4 }, p2: { x: 14.5, y: 13.4 }, x: 8.8, y: 13.4, t: 0.6, speed: 0.20 },
  { id: 'P5', name: 'คนเดินโถงกลาง / ห้องทำงาน', mode: 'patrol', p1: { x: 4.5, y: 5.2 }, p2: { x: 8.4, y: 8.6 }, x: 6.8, y: 6.8, t: 0.3, speed: 0.24 }
];

// Interactive Rooms Metadata on the New Mirrored Floor Plan
export const NEW_PLAN_ROOMS = [
  {
    id: 'room_office',
    name: 'ห้องทำงาน (Home Office)',
    zone: 'ปีกตะวันตก (หน้าบ้าน)',
    dim: '4.00 × 3.90 ม. (15.6 ตร.ม.)',
    rect: { x: 2.0, y: 3.3, w: 4.0, h: 3.9 },
    badge: 'ศูนย์กลาง Router & H500',
    image: './images/room_office.jpg',
    highlights: [
      'ผนังตะวันตกก่อทึบ 100% ตัดหน้าต่าง W5-1/W5-2 เพื่อบิวท์อินชั้นหนังสือ 0.60 × 3.00 × 2.00 ม. (เว้นพื้นที่ด้านทิศเหนือ ~0.70 ม.) และกันแดดบ่าย',
      'วางโต๊ะทำงาน 2 ตัวชนกันขนานแนวยาว หันหน้าทางทิศเหนือ-ใต้',
      'ผนังตะวันออกใส่ประตูกระจกบานเลื่อน 4 บาน (3.10 ม.) เชื่อมโถงรับแขก และผนังใต้ทึบ 100%',
      'จุดตั้ง ISP Wi-Fi 6 Router + Tapo H500 (SSD 2TB) + UPS 800VA'
    ]
  },
  {
    id: 'room_bath2',
    name: 'ห้องน้ำ 2 + โถงโค้งเว้า',
    zone: 'ปีกตะวันตก (กลางบ้าน)',
    dim: '2.80 × 1.50 ม. (+โถงเว้า 1.20 ม.)',
    rect: { x: 2.0, y: 7.2, w: 4.0, h: 1.5 },
    badge: 'ห้องน้ำส่วนกลาง',
    image: './images/room_bath2.jpg',
    highlights: [
      'ห้องน้ำส่วนกลาง 2.80 × 1.50 ม. แยกเปียก-แห้ง กระจกนิรภัย 10 มม.',
      'เว้นโถงโค้งเว้าหน้าห้องน้ำ 1.20 × 1.50 ม. เดินเข้าห้องน้ำ 2 และห้องเก็บของได้คล่องตัว',
      'พื้นแกรนิตโต้กันลื่น +0.40 ม. ฝ้าทนชื้น +2.60 ม.'
    ]
  },
  {
    id: 'room_storage',
    name: 'ห้องเก็บของ',
    zone: 'ปีกตะวันตก (หลังบ้าน)',
    dim: '4.00 × 3.50 ม. (14.0 ตร.ม.)',
    rect: { x: 2.0, y: 8.7, w: 4.0, h: 3.5 },
    badge: 'เก็บของเต็มพื้นที่',
    image: './images/room_storage.jpg',
    highlights: [
      'ปรับจากห้องนอน 1 เป็นห้องเก็บของขนาดใหญ่ (ย้ายเครื่องซักผ้าและระบบน้ำดี/น้ำเสียไปไว้ในห้องครัวแล้ว)',
      'ประตูเปิดจากโถงโค้งหน้าห้องน้ำ 2 (ไม่เปิดเข้าโซนทานอาหาร)',
      'คงตำแหน่งปลั๊ก 5 จุดเดิมตามแบบขออนุญาต A-702 ทั้งหมด โดยยกปลั๊ก 30 ซม. ทั้ง 3 จุดขึ้นเป็นสูง 50 ซม.'
    ]
  },
  {
    id: 'room_porch',
    name: 'เฉลียงหน้าบ้าน (เปิดโล่ง)',
    zone: 'ตอนกลาง (หน้าบ้าน)',
    dim: '4.00 × 1.30 ม. (5.2 ตร.ม.)',
    rect: { x: 6.0, y: 2.0, w: 4.0, h: 1.3 },
    badge: 'หันทิศเหนือ ร่มตลอดวัน',
    image: './images/perspective_japandi_warm.jpg',
    highlights: [
      'เฉลียงเปิดโล่งเชื่อมกับโรงจอดรถ 2 คัน ไม่มีผนังทึบกั้นขวางลม',
      'เปลี่ยนประตูเข้าบ้านเป็น "ประตูไม้สักบานคู่" กว้าง 1.80 ม. สูง 2.20 ม. (บานละ 90 ซม.) เพิ่มความเป็นส่วนตัวและปลอดภัย'
    ]
  },
  {
    id: 'room_living_dining',
    name: 'โถงรับแขก & ทานอาหาร',
    zone: 'ตอนกลาง (Open-Plan)',
    dim: '4.00 × 5.90 ม. (23.6 ตร.ม.)',
    rect: { x: 6.0, y: 3.3, w: 4.0, h: 5.9 },
    badge: 'หัวใจของบ้าน ฝ้าสูง 3.00 ม.',
    image: './images/exterior_facade.png',
    highlights: [
      'ร่นผนังห้องครัวเข้ามา 1.00 ม. เหลือโถงรับแขกและทานอาหารลึก 5.90 ม. (23.6 ตร.ม.)',
      'ผนังฝั่งตะวันออก (ติดโรงรถ) เป็นผนังทีวีหลักพร้อมสาย LAN CAT6 ซ่อนในผนัง',
      'โซฟานั่งเล่นหันรับทีวีและเชื่อมสายตาไปห้องทำงานผ่านประตูกระจก 4 บาน',
      'ติดตั้งกล้องในบ้าน Tapo C230 (C6) บนฝ้าเพดานมุมทานอาหาร คุมครบทุกทางเข้า'
    ]
  },
  {
    id: 'room_kitchen',
    name: 'ห้องครัวปิด 4×3 ม. (+ซักผ้า)',
    zone: 'ตอนกลาง (หลังบ้านทิศใต้)',
    dim: '4.00 × 3.00 ม. (+ลานตากผ้า 4.0×1.3 ม.)',
    rect: { x: 6.0, y: 9.2, w: 4.0, h: 3.0 },
    badge: 'ครัวใหญ่ + ซักผ้าในร่ม',
    image: './images/room_kitchen.jpg',
    highlights: [
      'ขยับผนังห้องครัวร่นเข้าห้องโถง 1.00 ม. เพิ่มพื้นที่เป็น 4.00 × 3.00 ม. (12.0 ตร.ม.)',
      'วางตู้เย็นบริเวณพื้นที่ใหม่ที่หัวเคาน์เตอร์ครัว (มุมเหนือ-ตะวันตก) และขยับตู้ MDB พ้นแนวตู้เย็น',
      'เปลี่ยนตำแหน่งตู้เย็นเดิมข้างประตู D5 เป็นจุดเครื่องซักผ้า พร้อมย้ายระบบน้ำดี/น้ำเสียมาที่ครัวแทนห้องเก็บของ',
      'หมายเหตุโครงสร้าง (S-06): แจ้งวิศวกรขยับคาน B2 และขยายพื้น S1 (+0.40 ม.) เป็น 3.00 ม. ก่อนเทพื้น'
    ]
  },
  {
    id: 'room_garage',
    name: 'โรงจอดรถในร่ม 2 คัน',
    zone: 'ปีกตะวันออก (หน้าบ้าน)',
    dim: '6.00 × 5.70 ม. (34.2 ตร.ม.)',
    rect: { x: 10.0, y: 2.0, w: 6.0, h: 5.7 },
    badge: 'ตรงประตูเลื่อนเดี่ยว 6.0 ม.',
    image: './images/project_contemporary_house.png',
    highlights: [
      'จอดรถยนต์ 2 คันสบาย ตรงแนวประตูรั้วเลื่อนบานเดี่ยวกว้าง 6.00 ม.',
      'เตรียมท่อไฟมอเตอร์ประตูรั้วเลื่อนไฟฟ้าและปลั๊กกันน้ำ WP ในโรงจอดรถ',
      'กล้อง C1 และ C2 (Tapo C320WS) คุมรั้ว ท้ายรถ เฉลียง และประตูเข้าบ้านตลอด 24/7'
    ]
  },
  {
    id: 'room_master',
    name: 'ห้องนอนใหญ่ (Master Bedroom)',
    zone: 'ปีกตะวันออก (ติดสวน 10 ม.)',
    dim: '4.30 × 4.50 ม. (+โถงหน้าห้องน้ำ 1.7×1.5 ม.)',
    rect: { x: 10.0, y: 7.7, w: 4.3, h: 4.5 },
    badge: 'วิวสวนตะวันออก + Mesh Wi-Fi',
    image: './images/interior_master.png',
    highlights: [
      'ตู้เสื้อผ้าใหญ่บิวท์อิน 0.65 × 2.00 ม. + ตู้เสื้อผ้าเล็กยาว 1.00 ม. ขนานผนังห้องน้ำ 1 • ย้ายโต๊ะเครื่องแป้งไปโถงหน้าห้องน้ำ 1',
      'ย้ายหน้าต่าง W5-5 มาไว้ข้างเตียงฝั่งขวาพ้นตู้เสื้อผ้าและโต๊ะเครื่องแป้ง (สมมาตรกับ W5-4)',
      'ผนังทีวีทิศเหนือ (H=0.50 ม.) ติดเต้ารับสาย LAN CAT6 วางตัวลูก Mesh Wi-Fi 6 เต็มสปีด',
      'ย้ายแอร์ AIR-4 มาผนังฝั่งประตูห้อง เป่าลมเข้าข้างเตียง ไม่เป่าศีรษะ',
      'เปิดหน้าต่างรับวิวสวน 10 เมตรทางทิศตะวันออก แดดเช้าอบอุ่น บ่ายร่มเย็น'
    ]
  },
  {
    id: 'room_bath1',
    name: 'ห้องน้ำ 1 (Master Bathroom)',
    zone: 'มุมตะวันออกเฉียงใต้',
    dim: '1.70 × 3.00 ม. (5.1 ตร.ม.)',
    rect: { x: 14.3, y: 9.2, w: 1.7, h: 3.0 },
    badge: 'ห้องน้ำในตัว Master',
    image: './images/room_bath1.jpg',
    highlights: [
      'ประตูเปิดจากโถงเว้า 1.70 × 1.50 ม. ด้านทิศเหนือ ไม่ชนแนวตู้เสื้อผ้า',
      'แยกโซนเปียก-แห้งด้วยกระจกนิรภัยเทมเปอร์ 10 มม. พร้อมจุดน้ำอุ่น WH.'
    ]
  }
];

export const CCTV_EQUIPMENT_LIST = [
  { item: 'TP-Link Tapo C545D (Dual-Lens 2K 3MP+3MP)', qty: '1 ตัว', color: 'text-purple-700 dark:text-purple-400', role: 'C3-4 มุมห้องน้ำ 1 (สูง 2.7–3.0 ม.) เลนส์บน Wide 165° คุมหลังบ้าน+สวนล่าง + เลนส์ล่าง PTZ คุมสวนเหนือ (นับ 2 ช่องใน H500)' },
  { item: 'TP-Link Tapo C320WS (2K 4MP มุมคงที่)', qty: '3 ตัว', color: 'text-teal-700 dark:text-teal-400', role: 'C1 โรงรถ+ประตูรั้ว (24/7, สูง 2.6–2.75 ม.), C2 เฉลียง+หน้าบ้าน (24/7, สูง 2.6–2.7 ม.), C5 ข้างบ้านตะวันตก (Motion, สูง 2.6–2.8 ม.)' },
  { item: 'TP-Link Tapo C230 (3K 5MP ในบ้าน 360°)', qty: '1 ตัว', color: 'text-amber-700 dark:text-amber-400', role: 'C6 มุมขวาบนประตูหน้าบ้าน สูง 2.8–3.0 ม. ติดขอบฝ้านอกกลับหัว มองทะลุห้องทำงานและครัว (Motion)' },
  { item: 'ISP Wi-Fi 6 Router + Mesh Wi-Fi 6 (1 ตัว)', qty: '1 ชุด', color: 'text-indigo-700 dark:text-indigo-400', role: 'Router หลักในห้องทำงาน + ตัวลูก Mesh 1 ตัวในห้องนอนใหญ่ (เสียบสาย LAN ผนัง H=0.50 ม.)' },
  { item: 'Tapo H500 + Samsung 870 EVO 2TB 2.5" SATA', qty: '1 ชุด', color: 'text-stone-800 dark:text-stone-200', role: 'วางในห้องทำงาน ต่อสาย LAN สั้นเข้า Router หลัก เก็บวิดีโอย้อนหลังครบ ~30 วัน' },
  { item: 'CyberPower BU800E UPS (800VA/480W)', qty: '1 เครื่อง', color: 'text-stone-800 dark:text-stone-200', role: 'วางในห้องทำงาน สำรองไฟให้ ISP Router + Tapo H500 ตอนไฟดับ' },
  { item: 'กล่องกันน้ำ (Weatherproof Box) 4×4"', qty: '4 ใบ', color: 'text-amber-800 dark:text-amber-300', role: 'ติดใต้ฝ้าชายคา/โรงรถ/เฉลียงทั้ง 4 จุดนอกบ้าน (C1, C2, C3-4, C5) ซ่อนอะแดปเตอร์ไฟเลี้ยงกล้องเรียบร้อย' }
];

export const ISP_PACKAGES = [
  { provider: 'TrueOnline • MyPlan - Mesh WiFi', badge: 'คุ้มสุด', speed: '500/500 Mbps', price: '599 บ.', gear: 'Router Wi-Fi 6 (1 ตัว) + Mesh Wi-Fi 6 (1 ตัว)', highlight: true },
  { provider: 'TrueOnline • MyPlan - Mesh (1Gbps)', badge: '', speed: '1000/500 Mbps', price: '699 บ.', gear: 'Router Wi-Fi 6 (1 ตัว) + Mesh Wi-Fi 6 (1 ตัว) + TrueID TV', highlight: false },
  { provider: 'AIS 3BB Fibre3 • SuperMesh WiFi', badge: 'สเปกแรง', speed: '1000/500 Mbps', price: '699 บ.', gear: 'Router Wi-Fi 6 AX3000 (1 ตัว) + Mesh AX3000 (1 ตัว)', highlight: true },
  { provider: 'TrueOnline • Pro AI WiFi 7', badge: '', speed: '1000/1000 Mbps', price: '799 บ.', gear: 'Router Wi-Fi 7 (1 ตัว) + Mesh Wi-Fi 7 (1 ตัว)', highlight: false },
  { provider: 'AIS 3BB Fibre3 • Smart AI Symmetric', badge: '', speed: '1000/1000 Mbps', price: '799 บ.', gear: 'Smart AI Router Wi-Fi 6 (2 ตัว) อัปโหลดเต็ม 1 Gbps', highlight: false }
];

// =========================================================================
// Geometry, Wall Raycasting & Wi-Fi RSSI Helper Functions
// =========================================================================
export function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

export function countWallCrossings(x1, y1, x2, y2, wallList) {
  let count = 0;
  for (let i = 0; i < wallList.length; i++) {
    const w = wallList[i];
    if (segmentsIntersect(x1, y1, x2, y2, w.x1, w.y1, w.x2, w.y2)) count++;
  }
  return count;
}

export function normalizeAngle(deg) {
  return ((deg % 360) + 360) % 360;
}

export function angleDiff(a, b) {
  let d = normalizeAngle(a - b);
  if (d > 180) d -= 360;
  return Math.abs(d);
}

export function raySegmentDistance(ox, oy, dx, dy, seg) {
  const vx = seg.x2 - seg.x1;
  const vy = seg.y2 - seg.y1;
  const denom = dx * vy - dy * vx;
  if (Math.abs(denom) < 1e-8) return Infinity;
  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * vy - qpy * vx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  if (t >= 0.02 && u >= 0 && u <= 1) return t;
  return Infinity;
}

export function computeOccludedFOVPoints(cam, overrideAngle = null, overrideFov = null) {
  const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
  const targetFov = overrideFov ?? spec.fov;
  const centerAngle = overrideAngle ?? cam.angle;
  const halfFov = targetFov / 2;
  const relAngles = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    relAngles.push(-halfFov + (targetFov * i) / steps);
  }

  SOLID_WALLS.forEach((w) => {
    [[w.x1, w.y1], [w.x2, w.y2]].forEach(([wx, wy]) => {
      const dist = Math.hypot(wx - cam.x, wy - cam.y);
      if (dist > 0.05 && dist <= cam.range + 0.5) {
        const angDeg = (Math.atan2(wy - cam.y, wx - cam.x) * 180) / Math.PI;
        const rel = ((angDeg - centerAngle + 540) % 360) - 180;
        if (rel >= -halfFov && rel <= halfFov) {
          relAngles.push(rel - 0.05, rel, rel + 0.05);
        }
      }
    });
  });

  relAngles.sort((a, b) => a - b);

  const pts = [];
  for (let i = 0; i < relAngles.length; i++) {
    const clampedRel = Math.max(-halfFov, Math.min(halfFov, relAngles[i]));
    const rad = ((centerAngle + clampedRel) * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    let minDist = cam.range;
    for (let j = 0; j < SOLID_WALLS.length; j++) {
      const d = raySegmentDistance(cam.x, cam.y, dx, dy, SOLID_WALLS[j]);
      if (d < minDist) minDist = d;
    }
    pts.push({ x: cam.x + dx * minDist, y: cam.y + dy * minDist });
  }
  return pts;
}

export function isPersonDetectedByCam(person, cam) {
  const dx = person.x - cam.x;
  const dy = person.y - cam.y;
  const dist = Math.hypot(dx, dy);
  if (dist > cam.range) return false;
  if (countWallCrossings(cam.x, cam.y, person.x, person.y, SOLID_WALLS) > 0) return false;

  const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
  const targetAngle = normalizeAngle((Math.atan2(dy, dx) * 180) / Math.PI);
  const inPrimary = angleDiff(targetAngle, cam.angle) <= spec.fov / 2;
  if (inPrimary) return true;

  // Dual-lens C545D also checks its secondary PTZ lens
  if (cam.model === 'C545D' && spec.ptzFov) {
    const ptzAng = cam.ptzAngle ?? 320;
    if (angleDiff(targetAngle, ptzAng) <= spec.ptzFov / 2) return true;
  }
  return false;
}

export function getDetectingCameras(person, cameras) {
  return cameras.filter((cam) => isPersonDetectedByCam(person, cam));
}

export function calculateCameraWifi(cam, meshNodes) {
  let best = { rssi: -99, node: meshNodes[0], dist: 0, brickWalls: 0, glassWalls: 0 };
  meshNodes.forEach((node) => {
    const dist = Math.max(0.8, Math.hypot(cam.x - node.x, cam.y - node.y));
    const brickWalls = countWallCrossings(node.x, node.y, cam.x, cam.y, SOLID_WALLS);
    const glassWalls = countWallCrossings(node.x, node.y, cam.x, cam.y, GLASS_DOORS);
    const fspl = 40 + 20 * Math.log10(dist);
    const rssi = Math.round(-(fspl + brickWalls * 8.5 + glassWalls * 1.5));
    if (rssi > best.rssi) {
      best = { rssi, node, dist, brickWalls, glassWalls };
    }
  });

  let quality = 'ดีมาก';
  let badgeClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300';
  if (best.rssi < -75) {
    quality = 'อ่อน (เสี่ยงหลุด)';
    badgeClass = 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300';
  } else if (best.rssi < -68) {
    quality = 'ปานกลาง';
    badgeClass = 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300';
  }
  return { ...best, quality, badgeClass };
}
