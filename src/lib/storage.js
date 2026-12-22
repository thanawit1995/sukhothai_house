import { supabase, getSupabaseConfig } from './supabase';
import { idbGet, idbGetAll, idbSet } from './idb';
import { compressDataUrl } from '../utils/imageUpload';
import {
  uploadDataUrlToStorage,
  countInlineBase64Images,
  getStorageAvailabilityState,
  resetStorageAvailabilityCache
} from './imageStorage';

const CONTRACT_STAGES_MIGRATION_KEY = 'home_stages_contract_2569_v1';

// Default todo stages replaced by the 7 official contract payment milestones
const REPLACED_DEFAULT_STAGE_IDS = new Set(['3', '4', '5', '6', '7', '10']);

const CONTRACT_STAGES = [
  {
    id: 'stg_contract_1',
    title: 'งวดงาน 1: วันโอนที่ดินชำระค่าที่ดินเต็มจำนวน',
    status: 'todo',
    photo: null,
    notes: '100% ค่าที่ดิน • 1,316,000 บาท (สัญญาลงวันที่ 15 ธ.ค. 2569 • พื้นที่ 94 ตร.ว. • รวมทั้งสัญญา 3,500,000 บาท)'
  },
  {
    id: 'stg_contract_2',
    title: 'งวดงาน 2: เริ่มวางผัง, ลงเสาเข็ม, ขุดหลุม, งานโครงสร้างรากฐานตามแบบ',
    status: 'todo',
    photo: null,
    notes: '10% ค่าก่อสร้าง • 218,400 บาท • นัดวันที่ 5 ม.ค. 2570 (เริ่มก่อสร้าง ม.ค. 2570 • ระยะเวลารวม 240 วัน)'
  },
  {
    id: 'stg_contract_3',
    title: 'งวดงาน 3: ถมหลุม, ติดตั้ง/เทคานคอดิน, เสาชั้น 1 และเทพื้นชั้น 1',
    status: 'todo',
    photo: null,
    notes: '20% ค่าก่อสร้าง • 436,800 บาท • รายละเอียดตามสัญญา: เริ่มงาน, ถมหลุม, งานติดตั้งคานคอดิน, งานเทคานชั้น 1, งานติดตั้งเสาชั้น 1, เทเสาชั้น 1, เทพื้นชั้น 1'
  },
  {
    id: 'stg_contract_4',
    title: 'งวดงาน 4: เริ่มงานติดตั้งหลังคา, งานติดเชิงชาย, มุงหลังคา',
    status: 'todo',
    photo: null,
    notes: '20% ค่าก่อสร้าง • 436,800 บาท'
  },
  {
    id: 'stg_contract_5',
    title: 'งวดงาน 5: ก่ออิฐแดง, ติดตั้งวงกบ, ฝังท่อไฟในผนัง, ประปา, ฉาบผนังทั้งหมด',
    status: 'todo',
    photo: null,
    notes: '20% ค่าก่อสร้าง • 436,800 บาท • รายละเอียดตามสัญญา: เริ่มงานก่ออิฐแดง, งานติดตั้งวงกบ, งานฝังท่อไฟในผนัง, งานประปา, งานฉาบผนังภายนอก-ภายในทั้งหมด'
  },
  {
    id: 'stg_contract_6',
    title: 'งวดงาน 6: เดินระบบไฟฟ้า, ทำฝ้าเพดาน, ทาสีรองพื้น, สกิมโค้ทภายนอก-ภายใน',
    status: 'todo',
    photo: null,
    notes: '20% ค่าก่อสร้าง • 436,800 บาท'
  },
  {
    id: 'stg_contract_7',
    title: 'งวดงาน 7: ปูกระเบื้อง, อุปกรณ์ไฟฟ้า, ประตู-หน้าต่าง, สุขภัณฑ์, ทาสี, เก็บงาน & ส่งมอบ',
    status: 'todo',
    photo: null,
    notes: '10% ค่าก่อสร้าง • 218,400 บาท • รายละเอียดตามสัญญา: งานปูกระเบื้องทั้งหมด, ติดตั้งอุปกรณ์ไฟฟ้า, งานติดตั้งประตู-หน้าต่าง, งานติดตั้งสุขภัณฑ์, งานทาสีทั้งหมด, เก็บรายละเอียดของงานทั้งหมด, ส่งมอบงานตัวบ้าน'
  }
];

const OWNER_EXTRA_STAGES = [
  { id: '8', title: 'เดินท่อร้อยสาย LAN กล้องวงจรปิด (CCTV) & สายไฟมอเตอร์ประตู', status: 'todo', photo: null, notes: 'เตรียมท่อ PoE จุดกล้องรอบบ้านและโรงรถ' },
  { id: '9', title: 'ติดตั้งระบบประตูรั้วเลื่อนเดี่ยว (เตรียมมอเตอร์ไฟฟ้า)', status: 'todo', photo: null, notes: 'ประตูบานเดียวตรงโรงรถ ไม่จอดรถในสวน' },
  { id: '11', title: 'ต่อเติมลานซักล้างหลังบ้าน (เทคอนกรีตแยก Joint + กันสาด PU Foam)', status: 'todo', photo: null, notes: 'เว้นรอยต่อ Expansion Joint ไม่ยึดคานทับหลัง' },
  { id: '12', title: 'งานบิวท์อินห้องทำงาน/ตู้ Master & สวน 10 ม. ฝั่งตะวันออก', status: 'todo', photo: null, notes: 'ชั้นหนังสือ 0.60×3.00×2.00 ม. ผนังตะวันตก (เว้นด้านเหนือ) & ตู้เสื้อผ้าขนานห้องน้ำ' }
];

const INITIAL_STAGES = [
  { id: '1', title: 'รังวัดที่ดิน RTK GNSS (๒๖.๒๒ x ๑๔.๔๕ ม.)', status: 'done', photo: './images/cadastral_survey.jpg', notes: 'ช่างรังวัดปักหมุดครบแล้ว แปลงหน้ากว้าง 26.22 เมตร ได้พื้นที่ ~95 ตร.ว.' },
  { id: '2', title: 'ยื่นแบบขออนุญาตก่อสร้างเทศบาล & ไฟชั่วคราว', status: 'in_progress', photo: null, notes: 'เตรียมยื่นเอกสารแบบสถาปัตย์ (Flip แปลนสมมาตร)' },
  ...CONTRACT_STAGES,
  ...OWNER_EXTRA_STAGES
];

const INITIAL_EXPENSES = [
  {
    id: 'exp_1',
    title: 'ค่าธรรมเนียมรังวัดที่ดินชั้น 1 RTK GNSS',
    amount: 15000,
    paidBy: 'JOB',
    date: '2026-10-09',
    category: 'งานรังวัด & เอกสาร',
    slipImage: null,
    createdAt: '2026-10-09T10:00:00Z'
  },
  {
    id: 'exp_2',
    title: 'มัดจำออกแบบและปรับแก้แบบสถาปัตย์ (Flip แปลน & ปรับห้องทำงาน)',
    amount: 25000,
    paidBy: 'Pealpeal',
    date: '2026-10-18',
    category: 'งานออกแบบ',
    slipImage: null,
    createdAt: '2026-10-18T14:00:00Z'
  }
];

const INITIAL_NOTES = [
  {
    id: 'n1',
    pageId: 'notes',
    zoneId: 'general',
    title: 'สรุปการแบ่งแปลงที่ดิน, ทิศทางแดด-ลม และการ Flip แปลน',
    content: 'ที่ดินหน้ากว้าง 26.22 ม. ลึก 14.45 ม. หันหน้าทิศเหนือ ตัวบ้านอยู่ชิดฝั่งทิศตะวันตกติดบ้านโครงการเฟส 8 เดิมช่วยบังแดดบ่าย สวน 10 เมตรอยู่ฝั่งทิศตะวันออก (แดดเช้า บ่ายร่ม) แบบบ้านทำการ Flip ให้ Master Bedroom และโรงจอดรถมาอยู่ฝั่งตะวันออกติดสวน',
    attachments: [
      { type: 'image', url: './images/cadastral_survey.jpg', label: 'โฉนดแผนที่รังวัด' }
    ],
    tag: 'ไอเดีย',
    date: '2026-11-14',
    isDone: false,
    createdBy: 'JOB',
    createdAt: '2026-11-14T10:00:00Z',
    updatedAt: '2026-11-14T10:00:00Z'
  },
  {
    id: 'n2',
    pageId: 'notes',
    zoneId: 'general',
    title: 'แบบบ้าน Contemporary สไตล์โครงการ (Flip แบบ)',
    content: 'แบบบ้านสไตล์ร่วมสมัยตามโครงการ โทนสว่าง ซุ้มโค้งสวยงาม เข้ากับบริบทและสภาพแวดล้อมโครงการบ้านรัตนากร',
    attachments: [
      { type: 'image', url: './images/project_contemporary_house.png', label: 'แบบบ้านจริงของโครงการ' }
    ],
    tag: 'ไอเดีย',
    date: '2026-11-01',
    isDone: false,
    createdBy: 'Pealpeal',
    createdAt: '2026-11-01T08:30:00Z',
    updatedAt: '2026-11-01T08:30:00Z'
  },
  {
    id: 'n3',
    pageId: 'notes',
    zoneId: 'gate',
    title: 'สเปกประตูรั้วเลื่อนเดี่ยว (เตรียมมอเตอร์ไฟฟ้า)',
    content: 'ประตูหน้าบ้านใช้ประตูเลื่อนบานเดียวตรงแนวโรงรถ ยกเลิกประตูสวนและไม่ทำที่จอดรถในสวนแล้ว วางแผนเตรียมท่อร้อยสายไฟติดตั้งมอเตอร์ประตูเลื่อนไฟฟ้าในอนาคต',
    attachments: [
      { type: 'image', url: './images/perspective_japandi_warm.jpg', label: 'ภาพจำลองแนวโรงรถ' }
    ],
    tag: 'สเปก',
    date: '2026-11-14',
    isDone: true,
    createdBy: 'JOB',
    createdAt: '2026-11-14T10:00:00Z',
    updatedAt: '2026-11-14T10:00:00Z'
  },
  {
    id: 'n4',
    pageId: 'notes',
    zoneId: 'interior',
    title: 'การปรับฟังก์ชันห้องทำงาน (ห้อง 2) & Master Bedroom',
    content: '1. ห้องนอน 2 เป็นห้องทำงาน: ผนังตะวันตกไม่มีหน้าต่างทำชั้นหนังสือ 0.60 × 3.00 × 2.00 ม. (เว้นพื้นที่ด้านทิศเหนือ ~0.70 ม.), ผนังติดห้องรับแขกใส่ประตูกระจกบานเลื่อนเต็มบาน (เว้นเสา), ผนังติดทางเดินปิดทึบไม่มีประตู\n2. ห้องนอน 1 ปรับเป็นห้องเก็บของ\n3. Master Bedroom: พื้นที่ข้างห้องน้ำวางตู้เสื้อผ้า 70cm x 2-3m ขนานผนังห้องน้ำ ย้ายแอร์มาผนังฝั่งประตูเป่าลมเข้าข้างเตียง และขยับหน้าต่างมาด้านตะวันออก',
    attachments: [],
    tag: 'ไอเดีย',
    date: '2026-11-14',
    isDone: false,
    createdBy: 'JOB',
    createdAt: '2026-11-14T10:00:00Z',
    updatedAt: '2026-11-14T10:00:00Z'
  },
  {
    id: 'n5',
    pageId: 'notes',
    zoneId: 'washing',
    title: 'ต่อเติมลานซักล้างหลังบ้าน (เทคอนกรีตเต็มหน้ากว้าง + กันสาด PU Foam)',
    content: 'ต่อเติมลานซักล้างหลังบ้านเป็นคอนกรีตตลอดความกว้างตัวบ้าน และมุงกันสาดหลังคา PU Foam + Metal Sheet แบบมีเสารองรับ ข้อกำหนดวิศวกรรม: ต้องเว้นรอยต่อ Expansion Joint แยกโครงสร้างพื้นและเสากันสาดออกจากตัวบ้าน ไม่ยึดกับคานทับหลัง ป้องกันดินทรุดตัวดึงรั้งตัวบ้านแตกร้าว',
    attachments: [],
    tag: 'ไอเดีย',
    date: '2026-11-09',
    isDone: false,
    createdBy: 'JOB',
    createdAt: '2026-11-09T20:30:00Z',
    updatedAt: '2026-11-09T20:30:00Z'
  },
  {
    id: 'n6',
    pageId: 'notes',
    zoneId: 'security',
    title: 'การวางระบบกล้องวงจรปิด (CCTV) รอบตัวบ้าน',
    content: 'วางแผนติดตั้งกล้องวงจรปิด CCTV เพื่อความปลอดภัยรอบบ้าน: แนวหน้าบ้าน/ประตูรั้วเลื่อน, โรงจอดรถ, พื้นที่สวน 10 ม. และลานซักล้างหลังบ้าน เตรียมเดินท่อร้อยสาย LAN/PoE ฝังผนังและบนฝ้าตั้งแต่ช่วงงานก่ออิฐ เพื่อความสวยงามไม่เห็นสายไฟ',
    attachments: [],
    tag: 'สเปก',
    date: '2026-11-14',
    isDone: false,
    createdBy: 'JOB',
    createdAt: '2026-11-14T10:00:00Z',
    updatedAt: '2026-11-14T10:00:00Z'
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'noti_1',
    title: 'Pealpeal เพิ่มโน้ตใหม่',
    message: 'แบบบ้าน Contemporary สไตล์โครงการ',
    targetTab: 'notes',
    targetId: 'n2',
    user: 'Pealpeal',
    date: 'เมื่อเช้า 08:30',
    isRead: false
  },
  {
    id: 'noti_2',
    title: 'JOB เพิ่มโน้ตระบบประตู',
    message: 'สเปกประตูรั้ว 2 บาน (ไม่ติดเสาโรงรถ)',
    targetTab: 'notes',
    targetId: 'n3',
    user: 'JOB',
    date: 'เมื่อวาน 16:00',
    isRead: true
  }
];

const DATA_KEYS = [
  'home_notes',
  'home_stages',
  'home_expenses',
  'home_notifications',
  'home_house_image',
  'home_house_hotspots',
  'home_custom_tags',
  'home_deleted_ids'
];

const SAFETY_BACKUP_KEY = 'home_safety_backup_prev';
const LAST_SYNCED_UPDATED_AT_KEY = 'home_last_synced_updated_at';
const TOMBSTONE_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const EMPTY_DELETED_IDS = { notes: {}, stages: {}, expenses: {} };
const CLIENT_INSTANCE_ID = 'c_' + Math.random().toString(36).slice(2) + '_' + Date.now().toString(36);

// Keep only small values mirrored in localStorage so the ~5 MB localStorage quota
// stays free for settings/auth keys while IndexedDB stores large photo payloads.
const LOCAL_MIRROR_MAX_CHARS = 120_000;
const NOTE_IMAGE_COMPACT_THRESHOLD = 360_000;
const SLIP_IMAGE_COMPACT_THRESHOLD = 450_000;

const memoryCache = new Map();
let idbAvailable = true;
let initPromise = null;
let lastLocalMutationAt = 0;
let inFlightPushCount = 0;
let isCompacting = false;
let isOffloadingImages = false;
let lastSyncedUpdatedAt = null;
let inFlightPullPromise = null;
let inFlightPushPromise = null;
let pendingPushRequested = false;
let lastPullSucceeded = false;
let activeBroadcastChannel = null;
const dataChangeListeners = new Set();
const uncompactableImages = new Set();

function setLastSyncedUpdatedAt(ts) {
  const normalized = ts ? String(ts) : null;
  lastSyncedUpdatedAt = normalized;
  if (normalized) {
    safeSetStorageItem(LAST_SYNCED_UPDATED_AT_KEY, normalized);
  } else {
    safeRemoveLocalItem(LAST_SYNCED_UPDATED_AT_KEY);
  }
}

function hasAnyPersistedUserData() {
  return (
    hasPersistedKey('home_notes') ||
    hasPersistedKey('home_stages') ||
    hasPersistedKey('home_expenses')
  );
}

function notifyLocalDataChange(data) {
  for (const listener of dataChangeListeners) {
    try {
      listener(data);
    } catch (err) {
      console.warn('Local data change listener error:', err);
    }
  }
}

function normalizeDeletedIds(raw) {
  const now = Date.now();
  const src = raw && typeof raw === 'object' ? raw : {};
  const result = { notes: {}, stages: {}, expenses: {} };
  for (const cat of ['notes', 'stages', 'expenses']) {
    const map = src[cat] && typeof src[cat] === 'object' ? src[cat] : {};
    for (const [id, ts] of Object.entries(map)) {
      const num = Number(ts);
      if (Number.isFinite(num) && num > 0 && now - num <= TOMBSTONE_TTL_MS) {
        result[cat][String(id)] = num;
      }
    }
  }
  return result;
}

function getItemTimestamp(item) {
  if (!item || typeof item !== 'object') return 0;
  for (const field of ['updatedAt', 'createdAt']) {
    if (item[field]) {
      const parsed = Date.parse(item[field]);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  }
  if (item.date) {
    const parsed = Date.parse(item.date);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (typeof item.id === 'string') {
    const m = item.id.match(/(\d{12,15})$/);
    if (m) {
      const num = Number(m[1]);
      if (Number.isFinite(num) && num > 0) return num;
    }
  }
  return 0;
}

function hasPersistedKey(key) {
  if (memoryCache.has(key) && memoryCache.get(key) !== null && memoryCache.get(key) !== undefined) {
    return true;
  }
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function mergeDeletedMaps(localDel, serverDel) {
  const a = normalizeDeletedIds(localDel);
  const b = normalizeDeletedIds(serverDel);
  const merged = { notes: {}, stages: {}, expenses: {} };
  let localHadExtra = false;

  for (const cat of ['notes', 'stages', 'expenses']) {
    const allIds = new Set([...Object.keys(a[cat]), ...Object.keys(b[cat])]);
    for (const id of allIds) {
      const lTs = a[cat][id] || 0;
      const sTs = b[cat][id] || 0;
      const maxTs = Math.max(lTs, sTs);
      merged[cat][id] = maxTs;
      if (lTs > sTs) {
        localHadExtra = true;
      }
    }
  }
  return { merged, localHadExtra };
}

function mergeListById(
  localList,
  serverList,
  deletedMap,
  { hasLocalPersisted, preferLocalOrder = false, sortLocalOnlyNewest = false } = {}
) {
  const safeLocal = Array.isArray(localList) ? localList.filter((x) => x && x.id !== undefined) : [];
  const safeServer = Array.isArray(serverList) ? serverList.filter((x) => x && x.id !== undefined) : [];
  const del = deletedMap && typeof deletedMap === 'object' ? deletedMap : {};

  if (!hasLocalPersisted) {
    const filteredServer = safeServer.filter((item) => {
      const id = String(item.id);
      const dTs = del[id] || 0;
      return !(dTs && dTs >= getItemTimestamp(item));
    });
    return { merged: filteredServer, localHadExtra: false };
  }

  const localMap = new Map();
  for (const item of safeLocal) localMap.set(String(item.id), item);
  const serverMap = new Map();
  for (const item of safeServer) serverMap.set(String(item.id), item);

  const chosen = new Map();
  let localHadExtra = false;

  for (const [id, sItem] of serverMap.entries()) {
    const sTs = getItemTimestamp(sItem);
    const dTs = del[id] || 0;

    if (localMap.has(id)) {
      const lItem = localMap.get(id);
      const lTs = getItemTimestamp(lItem);
      if (lTs > sTs) {
        chosen.set(id, lItem);
        localHadExtra = true;
      } else {
        chosen.set(id, sItem);
      }
    } else if (dTs && dTs >= sTs) {
      // Deleted locally after server item was last updated -> omit & push tombstone
      localHadExtra = true;
    } else {
      chosen.set(id, sItem);
    }
  }

  const localOnlyItems = [];
  for (const [id, lItem] of localMap.entries()) {
    if (serverMap.has(id)) continue;
    const lTs = getItemTimestamp(lItem);
    const dTs = del[id] || 0;
    if (dTs && dTs >= lTs) {
      // Deleted on another device after local item was last updated -> omit
      continue;
    }
    chosen.set(id, lItem);
    localOnlyItems.push(lItem);
    localHadExtra = true;
  }

  if (sortLocalOnlyNewest && localOnlyItems.length > 1) {
    localOnlyItems.sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a));
  }

  const merged = [];
  const added = new Set();
  const pushItem = (id) => {
    if (!added.has(id) && chosen.has(id)) {
      merged.push(chosen.get(id));
      added.add(id);
    }
  };

  if (preferLocalOrder) {
    for (const item of safeLocal) pushItem(String(item.id));
    for (const item of safeServer) pushItem(String(item.id));
  } else {
    for (const item of localOnlyItems) pushItem(String(item.id));
    for (const item of safeServer) pushItem(String(item.id));
  }

  return { merged, localHadExtra };
}

function mergeNotifications(localNotis, serverNotis, hasLocalPersisted) {
  const safeServer = Array.isArray(serverNotis) ? serverNotis.filter((n) => n && n.id !== undefined) : [];
  if (!hasLocalPersisted) return safeServer.slice(0, 31);

  const safeLocal = Array.isArray(localNotis) ? localNotis.filter((n) => n && n.id !== undefined) : [];
  const byId = new Map();
  for (const n of safeServer) {
    byId.set(String(n.id), n);
  }
  for (const n of safeLocal) {
    const id = String(n.id);
    if (byId.has(id)) {
      const existing = byId.get(id);
      byId.set(id, { ...existing, isRead: Boolean(existing.isRead || n.isRead) });
    } else {
      byId.set(id, n);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a))
    .slice(0, 31);
}

async function saveSafetySnapshot(snapshot) {
  if (!idbAvailable) return;
  try {
    await idbSet(SAFETY_BACKUP_KEY, JSON.stringify({
      ...snapshot,
      savedAt: new Date().toISOString()
    }));
  } catch (err) {
    console.warn('Failed to save safety snapshot:', err);
  }
}

async function recordDeletedIds(category, ids) {
  if (!category || !Array.isArray(ids) || ids.length === 0) return;
  const current = StorageService.getDeletedIds();
  const now = Date.now();
  let changed = false;
  for (const rawId of ids) {
    const id = String(rawId);
    if (!id) continue;
    current[category][id] = now;
    changed = true;
  }
  if (!changed) return;
  try {
    await writeRaw('home_deleted_ids', JSON.stringify(current));
  } catch (err) {
    console.warn('Failed to record deletion tombstone:', err);
  }
}

async function clearDeletedIdsForData(data) {
  if (!data || typeof data !== 'object') return;
  const current = StorageService.getDeletedIds();
  for (const cat of ['notes', 'stages', 'expenses']) {
    if (!Array.isArray(data[cat])) continue;
    for (const item of data[cat]) {
      if (item && item.id !== undefined) {
        delete current[cat][String(item.id)];
      }
    }
  }
  try {
    await writeRaw('home_deleted_ids', JSON.stringify(current));
  } catch (err) {
    console.warn('Failed to update deletion tombstones during restore:', err);
  }
}

function isLocalSyncHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.DEV) return true;
  const host = window.location.hostname || '';
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true;
  if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return true;
  return false;
}

function isQuotaExceededError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

function safeSetStorageItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const isQuota = isQuotaExceededError(err);
    const message = isQuota
      ? 'พื้นที่จัดเก็บในเครื่องเต็ม ไม่สามารถบันทึกรูปภาพเพิ่มได้ กรุณาลบรูปหรือโน้ตเก่าที่ไม่ใช้แล้วลองใหม่อีกครั้ง'
      : 'ไม่สามารถบันทึกข้อมูลลงเครื่องได้ กรุณาลองใหม่อีกครั้ง';
    console.warn(`Failed to write localStorage key "${key}":`, err);
    const wrapped = new Error(message);
    wrapped.code = isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_ERROR';
    wrapped.cause = err;
    return { ok: false, error: wrapped, isQuota };
  }
}

function safeRemoveLocalItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage removal errors
  }
}

function readRaw(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readJson(key, fallback) {
  try {
    const saved = readRaw(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

async function writeRaw(key, rawValue) {
  const prevHad = memoryCache.has(key);
  const prevValue = memoryCache.get(key);
  memoryCache.set(key, rawValue);

  let savedToIdb = false;
  if (idbAvailable) {
    try {
      await idbSet(key, rawValue);
      savedToIdb = true;
    } catch (err) {
      console.warn(`IndexedDB write failed for "${key}", falling back to localStorage:`, err);
      if (typeof indexedDB === 'undefined' || err?.name === 'SecurityError' || err?.name === 'InvalidStateError') {
        idbAvailable = false;
      }
    }
  }

  if (savedToIdb) {
    if (rawValue.length <= LOCAL_MIRROR_MAX_CHARS) {
      try {
        localStorage.setItem(key, rawValue);
      } catch {
        // Mirror is strictly best-effort when IndexedDB succeeded
      }
    } else {
      // Remove stale oversized copy so localStorage stays free for app settings
      safeRemoveLocalItem(key);
    }
    return { ok: true, backend: 'idb' };
  }

  const lsRes = safeSetStorageItem(key, rawValue);
  if (!lsRes.ok) {
    if (prevHad) memoryCache.set(key, prevValue);
    else memoryCache.delete(key);
    throw lsRes.error;
  }
  return { ok: true, backend: 'localStorage' };
}

async function mergeServerDataWithLocal(serverData) {
  const hasLocalNotes = hasPersistedKey('home_notes');
  const hasLocalStages = hasPersistedKey('home_stages');
  const hasLocalExpenses = hasPersistedKey('home_expenses');
  const hasLocalNotis = hasPersistedKey('home_notifications');
  const hasLocalTags = hasPersistedKey('home_custom_tags');

  const localNotes = hasLocalNotes ? StorageService.getNotes() : [];
  const localStages = hasLocalStages ? StorageService.getStages() : [];
  const localExpenses = hasLocalExpenses ? StorageService.getExpenses() : [];
  const localNotis = hasLocalNotis ? StorageService.getNotifications() : [];
  const localTags = hasLocalTags ? StorageService.getCustomTags() : [];
  const localDeleted = StorageService.getDeletedIds();
  const localHouseImage = hasPersistedKey('home_house_image') ? StorageService.getHouseImage() : null;
  const localHouseHotspots = hasPersistedKey('home_house_hotspots') ? StorageService.getHouseHotspots(null) : null;

  const { merged: mergedDeleted, localHadExtra: delHadExtra } = mergeDeletedMaps(
    localDeleted,
    serverData.deletedIds
  );

  const notesRes = Array.isArray(serverData.notes)
    ? mergeListById(localNotes, serverData.notes, mergedDeleted.notes, {
        hasLocalPersisted: hasLocalNotes,
        sortLocalOnlyNewest: true
      })
    : { merged: hasLocalNotes ? localNotes : undefined, localHadExtra: hasLocalNotes && localNotes.length > 0 };

  const stagesRes = Array.isArray(serverData.stages)
    ? mergeListById(localStages, serverData.stages, mergedDeleted.stages, {
        hasLocalPersisted: hasLocalStages,
        preferLocalOrder: lastLocalMutationAt > 0
      })
    : { merged: hasLocalStages ? localStages : undefined, localHadExtra: hasLocalStages && localStages.length > 0 };

  const expensesRes = Array.isArray(serverData.expenses)
    ? mergeListById(localExpenses, serverData.expenses, mergedDeleted.expenses, {
        hasLocalPersisted: hasLocalExpenses,
        sortLocalOnlyNewest: true
      })
    : { merged: hasLocalExpenses ? localExpenses : undefined, localHadExtra: hasLocalExpenses && localExpenses.length > 0 };

  const mergedNotis = Array.isArray(serverData.notifications)
    ? mergeNotifications(localNotis, serverData.notifications, hasLocalNotis)
    : (hasLocalNotis ? localNotis : undefined);

  const serverTags = Array.isArray(serverData.customTags) ? serverData.customTags : [];
  const mergedTags = Array.from(new Set([...(hasLocalTags ? localTags : []), ...serverTags]));
  const tagsHadExtra = hasLocalTags && localTags.some((t) => !serverTags.includes(t));

  // Save a safety snapshot if any persisted local collection would lose items
  const wouldShrink =
    (hasLocalNotes && Array.isArray(notesRes.merged) && notesRes.merged.length < localNotes.length) ||
    (hasLocalStages && Array.isArray(stagesRes.merged) && stagesRes.merged.length < localStages.length) ||
    (hasLocalExpenses && Array.isArray(expensesRes.merged) && expensesRes.merged.length < localExpenses.length);

  if (wouldShrink) {
    await saveSafetySnapshot({
      notes: localNotes,
      stages: localStages,
      expenses: localExpenses,
      notifications: localNotis,
      customTags: localTags,
      houseImage: localHouseImage,
      houseHotspots: localHouseHotspots
    });
  }

  const mergedData = {
    notes: notesRes.merged,
    stages: stagesRes.merged,
    expenses: expensesRes.merged,
    notifications: mergedNotis,
    customTags: mergedTags,
    houseImage: serverData.houseImage || localHouseImage || undefined,
    houseHotspots: serverData.houseHotspots ?? localHouseHotspots ?? undefined,
    deletedIds: mergedDeleted,
    timestamp: Math.max(Number(serverData.timestamp || 0), lastLocalMutationAt || 0, Date.now())
  };

  const needsPushBack =
    delHadExtra ||
    notesRes.localHadExtra ||
    stagesRes.localHadExtra ||
    expensesRes.localHadExtra ||
    tagsHadExtra;

  return { mergedData, needsPushBack };
}

async function applySyncedDataToStorage(serverData) {
  if (!serverData) return;
  const tasks = [];
  if (serverData.notes) tasks.push(writeRaw('home_notes', JSON.stringify(serverData.notes)));
  if (serverData.stages) tasks.push(writeRaw('home_stages', JSON.stringify(serverData.stages)));
  if (serverData.expenses) tasks.push(writeRaw('home_expenses', JSON.stringify(serverData.expenses)));
  if (serverData.notifications) tasks.push(writeRaw('home_notifications', JSON.stringify(serverData.notifications)));
  if (serverData.houseImage) tasks.push(writeRaw('home_house_image', serverData.houseImage));
  if (serverData.houseHotspots) tasks.push(writeRaw('home_house_hotspots', JSON.stringify(serverData.houseHotspots)));
  if (serverData.customTags) tasks.push(writeRaw('home_custom_tags', JSON.stringify(serverData.customTags)));
  if (serverData.deletedIds) tasks.push(writeRaw('home_deleted_ids', JSON.stringify(normalizeDeletedIds(serverData.deletedIds))));
  await Promise.allSettled(tasks);
}

function shouldAcceptServerData(serverData) {
  if (!serverData) return false;
  if (inFlightPushCount > 0) return false;
  return true;
}

export const StorageService = {
  // Hydrate memory cache from IndexedDB and migrate any legacy localStorage payloads
  init: async () => {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const stored = await idbGetAll(DATA_KEYS);
        idbAvailable = true;

        for (const key of DATA_KEYS) {
          if (stored[key] !== undefined && stored[key] !== null) {
            memoryCache.set(key, stored[key]);
            if (typeof stored[key] === 'string' && stored[key].length > LOCAL_MIRROR_MAX_CHARS) {
              safeRemoveLocalItem(key);
            }
          } else {
            let lsVal = null;
            try {
              lsVal = localStorage.getItem(key);
            } catch {
              lsVal = null;
            }
            if (lsVal !== null && lsVal !== undefined) {
              memoryCache.set(key, lsVal);
              try {
                await idbSet(key, lsVal);
                if (lsVal.length > LOCAL_MIRROR_MAX_CHARS) {
                  safeRemoveLocalItem(key);
                }
              } catch (err) {
                console.warn(`Failed to migrate "${key}" to IndexedDB:`, err);
              }
            }
          }
        }
      } catch (err) {
        console.warn('IndexedDB unavailable or timed out, reading localStorage fallback:', err);
        if (typeof indexedDB === 'undefined' || err?.name === 'SecurityError' || err?.name === 'InvalidStateError') {
          idbAvailable = false;
        }
        for (const key of DATA_KEYS) {
          try {
            const lsVal = localStorage.getItem(key);
            if (lsVal !== null) memoryCache.set(key, lsVal);
          } catch {
            // ignore
          }
        }
      }

      if (hasAnyPersistedUserData()) {
        try {
          lastSyncedUpdatedAt = localStorage.getItem(LAST_SYNCED_UPDATED_AT_KEY) || null;
        } catch {
          lastSyncedUpdatedAt = null;
        }
      } else {
        lastSyncedUpdatedAt = null;
      }

      return {
        notes: StorageService.getNotes(),
        stages: StorageService.getStages(),
        expenses: StorageService.getExpenses(),
        notifications: StorageService.getNotifications(),
        customTags: StorageService.getCustomTags()
      };
    })();

    return initPromise;
  },

  onLocalDataChange: (listener) => {
    if (typeof listener !== 'function') return () => {};
    dataChangeListeners.add(listener);
    return () => {
      dataChangeListeners.delete(listener);
    };
  },

  getEgressOptimizationStatus: () => ({
    inlineBase64Count: countInlineBase64Images({
      notes: StorageService.getNotes(),
      stages: StorageService.getStages(),
      expenses: StorageService.getExpenses(),
      houseImage: StorageService.getHouseImage()
    }),
    storageState: getStorageAvailabilityState()
  }),

  // Upload any inline Base64 images to Supabase Storage (content-addressed, public URL verified).
  // Never deletes or replaces local Base64 until upload + public HEAD check succeed.
  offloadInlineImagesToStorage: async ({ saveSnapshot = false, maxImages = Infinity } = {}) => {
    if (!supabase || isOffloadingImages) {
      return {
        changed: false,
        migratedCount: 0,
        remainingBase64: countInlineBase64Images({
          notes: StorageService.getNotes(),
          stages: StorageService.getStages(),
          expenses: StorageService.getExpenses(),
          houseImage: StorageService.getHouseImage()
        }),
        storageState: getStorageAvailabilityState()
      };
    }

    isOffloadingImages = true;
    try {
      const pendingMap = new Map();

      const snapshotNotes = StorageService.getNotes();
      for (const n of snapshotNotes) {
        for (const att of n?.attachments || []) {
          if (att?.type === 'image' && typeof att.url === 'string' && att.url.startsWith('data:image/')) {
            if (!pendingMap.has(att.url)) {
              pendingMap.set(att.url, { kind: 'note', maxDim: 1280, maxBytes: 220 * 1024 });
            }
          }
        }
      }

      const snapshotStages = StorageService.getStages();
      for (const s of snapshotStages) {
        if (typeof s?.photo === 'string' && s.photo.startsWith('data:image/')) {
          if (!pendingMap.has(s.photo)) {
            pendingMap.set(s.photo, { kind: 'note', maxDim: 1280, maxBytes: 220 * 1024 });
          }
        }
      }

      const snapshotHouseImage = StorageService.getHouseImage();
      if (typeof snapshotHouseImage === 'string' && snapshotHouseImage.startsWith('data:image/')) {
        if (!pendingMap.has(snapshotHouseImage)) {
          pendingMap.set(snapshotHouseImage, { kind: 'note', maxDim: 1280, maxBytes: 220 * 1024 });
        }
      }

      const snapshotExpenses = StorageService.getExpenses();
      for (const exp of snapshotExpenses) {
        if (typeof exp?.slipImage === 'string' && exp.slipImage.startsWith('data:image/')) {
          if (!pendingMap.has(exp.slipImage)) {
            pendingMap.set(exp.slipImage, { kind: 'slip', maxDim: 1400, maxBytes: 280 * 1024 });
          }
        }
      }

      if (pendingMap.size === 0) {
        return {
          changed: false,
          migratedCount: 0,
          remainingBase64: 0,
          storageState: getStorageAvailabilityState()
        };
      }

      if (saveSnapshot && hasAnyPersistedUserData()) {
        await saveSafetySnapshot({
          notes: snapshotNotes,
          stages: snapshotStages,
          expenses: snapshotExpenses,
          notifications: StorageService.getNotifications(),
          customTags: StorageService.getCustomTags(),
          houseImage: snapshotHouseImage,
          houseHotspots: StorageService.getHouseHotspots(null)
        });
      }

      const replacementMap = new Map();
      let processed = 0;
      let abortedReason = null;

      for (const [original, opts] of pendingMap.entries()) {
        if (processed >= maxImages) break;
        processed += 1;

        const res = await uploadDataUrlToStorage(original, {
          compress: true,
          kind: opts.kind,
          maxDim: opts.maxDim,
          maxBytes: opts.maxBytes
        });

        if (res?.ok && res.url) {
          replacementMap.set(original, res.url);
        } else if (res?.abortBatch) {
          abortedReason = res.reason || 'aborted';
          break;
        }
      }

      if (replacementMap.size === 0) {
        return {
          changed: false,
          migratedCount: 0,
          abortedReason,
          remainingBase64: pendingMap.size,
          storageState: getStorageAvailabilityState()
        };
      }

      // Re-read latest state before replacing so concurrent user edits are never clobbered
      // and do NOT bump item updatedAt so concurrent text edits from another device win cleanly.
      let changed = false;

      const latestNotes = StorageService.getNotes();
      let notesChanged = false;
      const nextNotes = latestNotes.map((n) => {
        if (!Array.isArray(n?.attachments) || n.attachments.length === 0) return n;
        let attChanged = false;
        const nextAtts = n.attachments.map((att) => {
          if (att?.type === 'image' && replacementMap.has(att.url)) {
            attChanged = true;
            return { ...att, url: replacementMap.get(att.url) };
          }
          return att;
        });
        if (attChanged) {
          notesChanged = true;
          return { ...n, attachments: nextAtts };
        }
        return n;
      });
      if (notesChanged) {
        await writeRaw('home_notes', JSON.stringify(nextNotes));
        changed = true;
      }

      const latestStages = StorageService.getStages();
      let stagesChanged = false;
      const nextStages = latestStages.map((s) => {
        if (typeof s?.photo === 'string' && replacementMap.has(s.photo)) {
          stagesChanged = true;
          return { ...s, photo: replacementMap.get(s.photo) };
        }
        return s;
      });
      if (stagesChanged) {
        await writeRaw('home_stages', JSON.stringify(nextStages));
        changed = true;
      }

      const latestExpenses = StorageService.getExpenses();
      let expensesChanged = false;
      const nextExpenses = latestExpenses.map((exp) => {
        if (typeof exp?.slipImage === 'string' && replacementMap.has(exp.slipImage)) {
          expensesChanged = true;
          return { ...exp, slipImage: replacementMap.get(exp.slipImage) };
        }
        return exp;
      });
      if (expensesChanged) {
        await writeRaw('home_expenses', JSON.stringify(nextExpenses));
        changed = true;
      }

      const latestHouseImage = StorageService.getHouseImage();
      if (typeof latestHouseImage === 'string' && replacementMap.has(latestHouseImage)) {
        await writeRaw('home_house_image', replacementMap.get(latestHouseImage));
        changed = true;
      }

      const allData = StorageService.getAllLocalData();
      const remainingBase64 = countInlineBase64Images({
        notes: allData.notes,
        stages: allData.stages,
        expenses: allData.expenses,
        houseImage: StorageService.getHouseImage()
      });

      if (changed) {
        notifyLocalDataChange(allData);
      }

      return {
        changed,
        migratedCount: replacementMap.size,
        abortedReason,
        remainingBase64,
        data: allData,
        storageState: getStorageAvailabilityState()
      };
    } catch (err) {
      console.warn('Image storage offload skipped:', err);
      return {
        changed: false,
        migratedCount: 0,
        error: err?.message || 'ไม่สามารถย้ายรูปขึ้น Storage ได้',
        remainingBase64: countInlineBase64Images({
          notes: StorageService.getNotes(),
          stages: StorageService.getStages(),
          expenses: StorageService.getExpenses(),
          houseImage: StorageService.getHouseImage()
        }),
        storageState: getStorageAvailabilityState()
      };
    } finally {
      isOffloadingImages = false;
    }
  },

  migrateBase64ImagesToStorage: async ({ forceRetry = false } = {}) => {
    if (forceRetry) {
      resetStorageAvailabilityCache();
    }
    if (!supabase || !StorageService.canRunStartupMigrations()) {
      return {
        changed: false,
        migratedCount: 0,
        remainingBase64: countInlineBase64Images({
          notes: StorageService.getNotes(),
          stages: StorageService.getStages(),
          expenses: StorageService.getExpenses(),
          houseImage: StorageService.getHouseImage()
        }),
        storageState: getStorageAvailabilityState()
      };
    }
    const res = await StorageService.offloadInlineImagesToStorage({ saveSnapshot: true });
    if (res?.changed) {
      await StorageService.triggerAutoSync();
    }
    return res;
  },

  // Re-compress any legacy oversized base64 images without deleting user data.
  // Keeps both IndexedDB and Supabase sync payloads small and fast.
  compactOversizedImages: async () => {
    if (isCompacting) return { changed: false, savedBytes: 0 };
    isCompacting = true;

    try {
      const noteImages = new Map();
      const slipImages = new Map();

      const snapshotNotes = StorageService.getNotes();
      for (const n of snapshotNotes) {
        for (const att of n.attachments || []) {
          if (
            att?.type === 'image' &&
            typeof att.url === 'string' &&
            att.url.startsWith('data:image/') &&
            att.url.length > NOTE_IMAGE_COMPACT_THRESHOLD &&
            !uncompactableImages.has(att.url)
          ) {
            noteImages.set(att.url, null);
          }
        }
      }

      const snapshotStages = StorageService.getStages();
      for (const s of snapshotStages) {
        if (
          typeof s?.photo === 'string' &&
          s.photo.startsWith('data:image/') &&
          s.photo.length > NOTE_IMAGE_COMPACT_THRESHOLD &&
          !uncompactableImages.has(s.photo)
        ) {
          noteImages.set(s.photo, null);
        }
      }

      const snapshotHouseImage = StorageService.getHouseImage();
      if (
        typeof snapshotHouseImage === 'string' &&
        snapshotHouseImage.startsWith('data:image/') &&
        snapshotHouseImage.length > NOTE_IMAGE_COMPACT_THRESHOLD &&
        !uncompactableImages.has(snapshotHouseImage)
      ) {
        noteImages.set(snapshotHouseImage, null);
      }

      const snapshotExpenses = StorageService.getExpenses();
      for (const exp of snapshotExpenses) {
        if (
          typeof exp?.slipImage === 'string' &&
          exp.slipImage.startsWith('data:image/') &&
          exp.slipImage.length > SLIP_IMAGE_COMPACT_THRESHOLD &&
          !uncompactableImages.has(exp.slipImage)
        ) {
          slipImages.set(exp.slipImage, null);
        }
      }

      if (noteImages.size === 0 && slipImages.size === 0) {
        return { changed: false, savedBytes: 0 };
      }

      let savedBytes = 0;

      for (const original of Array.from(noteImages.keys())) {
        const compressed = await compressDataUrl(original, {
          maxDim: 1280,
          maxBytes: 220 * 1024
        });
        if (typeof compressed === 'string' && compressed.startsWith('data:image/') && compressed.length < original.length * 0.9) {
          noteImages.set(original, compressed);
          savedBytes += original.length - compressed.length;
        } else {
          uncompactableImages.add(original);
          noteImages.delete(original);
        }
      }

      for (const original of Array.from(slipImages.keys())) {
        const compressed = await compressDataUrl(original, {
          maxDim: 1400,
          maxBytes: 280 * 1024
        });
        if (typeof compressed === 'string' && compressed.startsWith('data:image/') && compressed.length < original.length * 0.9) {
          slipImages.set(original, compressed);
          savedBytes += original.length - compressed.length;
        } else {
          uncompactableImages.add(original);
          slipImages.delete(original);
        }
      }

      if (noteImages.size === 0 && slipImages.size === 0) {
        return { changed: false, savedBytes: 0 };
      }

      // Re-read latest state so concurrent user edits are never overwritten
      let changed = false;

      const latestNotes = StorageService.getNotes();
      let notesChanged = false;
      const nextNotes = latestNotes.map((n) => {
        if (!Array.isArray(n.attachments) || n.attachments.length === 0) return n;
        let attChanged = false;
        const nextAtts = n.attachments.map((att) => {
          if (att?.type === 'image' && noteImages.has(att.url)) {
            attChanged = true;
            return { ...att, url: noteImages.get(att.url) };
          }
          return att;
        });
        if (attChanged) {
          notesChanged = true;
          return { ...n, attachments: nextAtts };
        }
        return n;
      });
      if (notesChanged) {
        await StorageService.saveNotes(nextNotes, { skipSync: true });
        changed = true;
      }

      const latestStages = StorageService.getStages();
      let stagesChanged = false;
      const nextStages = latestStages.map((s) => {
        if (typeof s?.photo === 'string' && noteImages.has(s.photo)) {
          stagesChanged = true;
          return { ...s, photo: noteImages.get(s.photo) };
        }
        return s;
      });
      if (stagesChanged) {
        await StorageService.saveStages(nextStages, { skipSync: true });
        changed = true;
      }

      const latestExpenses = StorageService.getExpenses();
      let expensesChanged = false;
      const nextExpenses = latestExpenses.map((exp) => {
        if (typeof exp?.slipImage === 'string' && slipImages.has(exp.slipImage)) {
          expensesChanged = true;
          return { ...exp, slipImage: slipImages.get(exp.slipImage) };
        }
        return exp;
      });
      if (expensesChanged) {
        await StorageService.saveExpenses(nextExpenses, { skipSync: true });
        changed = true;
      }

      const latestHouseImage = StorageService.getHouseImage();
      if (typeof latestHouseImage === 'string' && noteImages.has(latestHouseImage)) {
        await StorageService.saveHouseImage(noteImages.get(latestHouseImage), { skipSync: true });
        changed = true;
      }

      if (changed) {
        lastLocalMutationAt = Date.now();
        StorageService.triggerAutoSync();
      }

      return {
        changed,
        savedBytes,
        data: {
          notes: StorageService.getNotes(),
          stages: StorageService.getStages(),
          expenses: StorageService.getExpenses()
        }
      };
    } catch (err) {
      console.warn('Auto image compaction skipped:', err);
      return { changed: false, savedBytes: 0 };
    } finally {
      isCompacting = false;
    }
  },

  // One-time idempotent migration: replace unstarted default construction stages with
  // the 7 official contract payment milestones while preserving all done/in_progress/photo/custom stages.
  applyContractStagesMigration: async () => {
    try {
      if (localStorage.getItem(CONTRACT_STAGES_MIGRATION_KEY) === 'done') {
        return { changed: false };
      }
    } catch {
      // continue checking stage IDs if localStorage is restricted
    }

    const stages = StorageService.getStages();
    if (stages.some((s) => String(s.id).startsWith('stg_contract_'))) {
      safeSetStorageItem(CONTRACT_STAGES_MIGRATION_KEY, 'done');
      return { changed: false };
    }

    const activeOrCompleted = stages.filter(
      (s) => s.status === 'done' || s.status === 'in_progress' || Boolean(s.photo)
    );
    const remainingTodos = stages.filter(
      (s) =>
        s.status !== 'done' &&
        s.status !== 'in_progress' &&
        !s.photo &&
        !REPLACED_DEFAULT_STAGE_IDS.has(String(s.id))
    );

    const migrated = [...activeOrCompleted, ...CONTRACT_STAGES, ...remainingTodos];
    await StorageService.saveStages(migrated);
    safeSetStorageItem(CONTRACT_STAGES_MIGRATION_KEY, 'done');
    return { changed: true, stages: migrated };
  },

  getDeletedIds: () => {
    return normalizeDeletedIds(readJson('home_deleted_ids', EMPTY_DELETED_IDS));
  },

  getAllLocalData: () => ({
    notes: StorageService.getNotes(),
    stages: StorageService.getStages(),
    expenses: StorageService.getExpenses(),
    notifications: StorageService.getNotifications(),
    customTags: StorageService.getCustomTags()
  }),

  didLastPullSucceed: () => lastPullSucceeded,

  canRunStartupMigrations: () => !supabase || lastPullSucceeded,

  getSafetyBackupInfo: async () => {
    if (!idbAvailable) return null;
    try {
      const raw = await idbGet(SAFETY_BACKUP_KEY);
      if (!raw) return null;
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        savedAt: parsed.savedAt || null,
        notesCount: Array.isArray(parsed.notes) ? parsed.notes.length : 0,
        stagesCount: Array.isArray(parsed.stages) ? parsed.stages.length : 0,
        expensesCount: Array.isArray(parsed.expenses) ? parsed.expenses.length : 0
      };
    } catch {
      return null;
    }
  },

  restoreSafetyBackup: async () => {
    if (!idbAvailable) {
      return { success: false, error: 'ไม่พบพื้นที่สำรองข้อมูลในเครื่อง (IndexedDB)' };
    }
    try {
      const raw = await idbGet(SAFETY_BACKUP_KEY);
      if (!raw) {
        return { success: false, error: 'ยังไม่มีข้อมูลสำรองอัตโนมัติในเครื่อง' };
      }
      return await StorageService.importBackup(raw);
    } catch (err) {
      return { success: false, error: err?.message || 'ไม่สามารถกู้คืนข้อมูลสำรองได้' };
    }
  },

  // CUSTOM TAGS (Req 2)
  getCustomTags: () => {
    return readJson('home_custom_tags', []);
  },

  addCustomTag: (newTag) => {
    if (!newTag || !newTag.trim()) return StorageService.getCustomTags();
    const tags = StorageService.getCustomTags();
    const cleanTag = newTag.trim();
    if (!tags.includes(cleanTag)) {
      const updated = [...tags, cleanTag];
      lastLocalMutationAt = Date.now();
      writeRaw('home_custom_tags', JSON.stringify(updated))
        .then(() => StorageService.triggerAutoSync())
        .catch((err) => console.warn('Failed to persist custom tag:', err));
      return updated;
    }
    return tags;
  },

  deleteCustomTag: (tagToDelete) => {
    const tags = StorageService.getCustomTags();
    const updated = tags.filter(t => t !== tagToDelete);
    lastLocalMutationAt = Date.now();
    writeRaw('home_custom_tags', JSON.stringify(updated))
      .then(() => StorageService.triggerAutoSync())
      .catch((err) => console.warn('Failed to delete custom tag:', err));
    return updated;
  },

  // NOTES
  getNotes: () => {
    return readJson('home_notes', INITIAL_NOTES);
  },

  saveNotes: async (notes, { skipSync = false } = {}) => {
    await writeRaw('home_notes', JSON.stringify(notes));
    lastLocalMutationAt = Date.now();
    if (!skipSync) StorageService.triggerAutoSync();
  },

  addNote: async (note) => {
    const notes = StorageService.getNotes();
    const newNote = {
      ...note,
      id: 'n_' + Date.now(),
      date: note.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [newNote, ...notes];
    await StorageService.saveNotes(updated, { skipSync: true });
    
    // Notification for addition (triggers auto-sync once)
    await StorageService.addNotification({
      title: `${newNote.createdBy} เพิ่มโน้ตใหม่`,
      message: newNote.title || 'โน้ตใหม่',
      targetTab: 'notes',
      targetId: newNote.id,
      user: newNote.createdBy
    });

    return updated;
  },

  updateNote: async (id, updates, currentUser) => {
    const notes = StorageService.getNotes();
    const target = notes.find(n => n.id === id);
    const updated = notes.map(n => n.id === id ? {
      ...n,
      ...updates,
      updatedAt: new Date().toISOString()
    } : n);
    await StorageService.saveNotes(updated, { skipSync: Boolean(currentUser) });

    // Notification for edit (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} แก้ไขโน้ต`,
        message: target ? target.title : 'โน้ต',
        targetTab: 'notes',
        targetId: id,
        user: currentUser
      });
    }

    return updated;
  },

  deleteNote: async (id, currentUser) => {
    const notes = StorageService.getNotes();
    const target = notes.find(n => n.id === id);
    const updated = notes.filter(n => n.id !== id);
    await recordDeletedIds('notes', [id]);
    await StorageService.saveNotes(updated, { skipSync: Boolean(currentUser) });

    // Notification for deletion (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} ลบโน้ต`,
        message: target ? target.title : 'โน้ต',
        targetTab: 'notes',
        targetId: null,
        user: currentUser
      });
    }

    return updated;
  },

  // STAGES (STATUS)
  getStages: () => {
    return readJson('home_stages', INITIAL_STAGES);
  },

  saveStages: async (stages, { skipSync = false, skipTombstone = false } = {}) => {
    if (!skipTombstone && hasPersistedKey('home_stages')) {
      const prevStages = StorageService.getStages();
      const nextIds = new Set((Array.isArray(stages) ? stages : []).map((s) => String(s.id)));
      const removedIds = prevStages
        .filter((s) => s && s.id !== undefined && !nextIds.has(String(s.id)))
        .map((s) => String(s.id));
      if (removedIds.length > 0) {
        await recordDeletedIds('stages', removedIds);
      }
    }
    await writeRaw('home_stages', JSON.stringify(stages));
    lastLocalMutationAt = Date.now();
    if (!skipSync) StorageService.triggerAutoSync();
  },

  updateStage: async (id, updates, currentUser) => {
    const stages = StorageService.getStages();
    const target = stages.find(s => s.id === id);
    const updated = stages.map(s => s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s);
    await StorageService.saveStages(updated, { skipSync: Boolean(currentUser), skipTombstone: true });

    // Notification for status update/edit (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} อัปเดตสถานะงาน`,
        message: target ? target.title : 'ขั้นตอนก่อสร้าง',
        targetTab: 'status',
        targetId: id,
        user: currentUser
      });
    }
    return updated;
  },

  deleteStage: async (id, currentUser) => {
    const stages = StorageService.getStages();
    const target = stages.find(s => s.id === id);
    const updated = stages.filter(s => s.id !== id);
    await recordDeletedIds('stages', [id]);
    await StorageService.saveStages(updated, { skipSync: Boolean(currentUser), skipTombstone: true });

    // Notification for deletion (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} ลบขั้นตอน`,
        message: target ? target.title : 'ขั้นตอนงาน',
        targetTab: 'status',
        targetId: null,
        user: currentUser
      });
    }
    return updated;
  },

  // FINANCES / EXPENSES
  getExpenses: () => {
    return readJson('home_expenses', INITIAL_EXPENSES);
  },

  saveExpenses: async (expenses, { skipSync = false } = {}) => {
    await writeRaw('home_expenses', JSON.stringify(expenses));
    lastLocalMutationAt = Date.now();
    if (!skipSync) StorageService.triggerAutoSync();
  },

  addExpense: async (expense) => {
    const expenses = StorageService.getExpenses();
    const newExpense = {
      ...expense,
      id: 'exp_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    const updated = [newExpense, ...expenses];
    await StorageService.saveExpenses(updated, { skipSync: true });

    await StorageService.addNotification({
      title: `${newExpense.paidBy} บันทึกรายจ่าย ฿${Number(newExpense.amount).toLocaleString()}`,
      message: newExpense.title,
      targetTab: 'finance',
      targetId: newExpense.id,
      user: newExpense.paidBy
    });

    return updated;
  },

  updateExpense: async (id, updates, currentUser) => {
    const expenses = StorageService.getExpenses();
    const target = expenses.find(e => e.id === id);
    const updated = expenses.map(e => e.id === id ? {
      ...e,
      ...updates,
      updatedAt: new Date().toISOString()
    } : e);
    await StorageService.saveExpenses(updated, { skipSync: Boolean(currentUser) });

    // Notification for edit (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} แก้ไขรายการจ่าย`,
        message: target ? target.title : 'รายการรายจ่าย',
        targetTab: 'finance',
        targetId: id,
        user: currentUser
      });
    }

    return updated;
  },

  deleteExpense: async (id, currentUser) => {
    const expenses = StorageService.getExpenses();
    const target = expenses.find(e => e.id === id);
    const updated = expenses.filter(e => e.id !== id);
    await recordDeletedIds('expenses', [id]);
    await StorageService.saveExpenses(updated, { skipSync: Boolean(currentUser) });

    // Notification for deletion (Req 2)
    if (currentUser) {
      await StorageService.addNotification({
        title: `${currentUser} ลบรายการจ่าย`,
        message: target ? target.title : 'รายการรายจ่าย',
        targetTab: 'finance',
        targetId: null,
        user: currentUser
      });
    }

    return updated;
  },

  // NOTIFICATIONS (Bell icon)
  getNotifications: () => {
    return readJson('home_notifications', INITIAL_NOTIFICATIONS);
  },

  addNotification: async ({ title, message, targetTab, targetId, user }) => {
    const notis = StorageService.getNotifications();
    const newNoti = {
      id: 'noti_' + Date.now(),
      title,
      message,
      targetTab,
      targetId,
      user,
      date: 'เพิ่งเมื่อสักครู่',
      isRead: false
    };
    const updated = [newNoti, ...notis.slice(0, 30)];
    try {
      await writeRaw('home_notifications', JSON.stringify(updated));
    } catch (err) {
      console.warn('Failed to persist notification:', err);
    }
    StorageService.triggerAutoSync();
    return updated;
  },

  markAllNotificationsRead: () => {
    const notis = StorageService.getNotifications();
    const updated = notis.map(n => ({ ...n, isRead: true }));
    // Keep read state local-only to avoid pushing the full sync payload on bell clicks
    writeRaw('home_notifications', JSON.stringify(updated))
      .catch((err) => console.warn('Failed to persist notification read state:', err));
    return updated;
  },

  // HOUSE CUSTOMIZATION (Req 4: Image change & custom hotspots)
  getHouseImage: () => {
    return readRaw('home_house_image') || './images/project_contemporary_house.png';
  },

  saveHouseImage: async (img, { skipSync = false } = {}) => {
    await writeRaw('home_house_image', img);
    lastLocalMutationAt = Date.now();
    if (!skipSync) StorageService.triggerAutoSync();
  },

  getHouseHotspots: (defaultHotspots) => {
    return readJson('home_house_hotspots', defaultHotspots);
  },

  saveHouseHotspots: async (hotspots, { skipSync = false } = {}) => {
    await writeRaw('home_house_hotspots', JSON.stringify(hotspots));
    lastLocalMutationAt = Date.now();
    if (!skipSync) StorageService.triggerAutoSync();
  },

  // SYNC DIAGNOSTICS & STATUS
  getLastSyncTime: () => {
    return localStorage.getItem('home_last_sync_time') || null;
  },

  setLastSyncTime: (isoString) => {
    safeSetStorageItem('home_last_sync_time', isoString || new Date().toISOString());
  },

  getLastSyncError: () => {
    return localStorage.getItem('home_last_sync_error') || null;
  },

  setLastSyncError: (err) => {
    if (err) {
      safeSetStorageItem('home_last_sync_error', typeof err === 'string' ? err : JSON.stringify(err));
    } else {
      try {
        localStorage.removeItem('home_last_sync_error');
      } catch {
        // ignore storage removal errors
      }
    }
  },

  getSyncStatus: () => {
    const config = getSupabaseConfig();
    const isConfigured = !!(config.url && config.key);
    const lastSyncTime = StorageService.getLastSyncTime();
    const lastError = StorageService.getLastSyncError();
    return {
      isConfigured,
      isConnected: isConfigured && !lastError,
      hasError: !!lastError,
      lastSyncTime,
      lastError
    };
  },

  // Test Supabase Connection & Permissions
  testConnection: async () => {
    if (!supabase) {
      return {
        success: false,
        error: 'ยังไม่ได้ระบุ Supabase Project URL หรือ Anon Key'
      };
    }

    try {
      // 1. Test reading from home_app_sync table
      const { error: readError } = await supabase
        .from('home_app_sync')
        .select('id, updated_at')
        .eq('id', 'rattanakorn_phase10')
        .maybeSingle();

      if (readError) {
        if (readError.message?.toLowerCase().includes('invalid path') || readError.message?.toLowerCase().includes('requested path')) {
          return {
            success: false,
            code: 'INVALID_PATH',
            error: 'URL หรือเส้นทางฐานข้อมูลไม่ถูกต้อง (ต้องเป็น https://<project-ref>.supabase.co เท่านั้น โดยไม่มี /rest/v1 หรือ / ต่อท้าย)'
          };
        }
        if (readError.code === '42P01') {
          return {
            success: false,
            code: 'TABLE_NOT_FOUND',
            error: 'ยังไม่พบตาราง home_app_sync ในฐานข้อมูล Supabase (กรุณากดปุ่ม "คัดลอก SQL" แล้วนำไปกด Run ใน Supabase SQL Editor)'
          };
        }
        if (readError.code === '42501' || readError.message?.toLowerCase().includes('policy') || readError.message?.toLowerCase().includes('permission')) {
          return {
            success: false,
            code: 'RLS_ERROR',
            error: 'ติดสิทธิ์ความปลอดภัย (Row Level Security) กรุณารันคำสั่ง SQL สร้าง Policy เพื่อเปิดสิทธิ์อ่าน/เขียน'
          };
        }
        return {
          success: false,
          code: readError.code || 'SUPABASE_ERROR',
          error: `Supabase ส่งคืนข้อผิดพลาด: ${readError.message || readError.code}`
        };
      }

      // 2. Pull & merge first so testing connection can never overwrite newer cloud data
      resetStorageAvailabilityCache();
      await StorageService.pullServerSync({ force: true });
      if (!lastPullSucceeded) {
        return {
          success: false,
          error: StorageService.getLastSyncError() || 'อ่านฐานข้อมูลสำเร็จ แต่ไม่สามารถรวมข้อมูลล่าสุดจากคลาวด์ได้'
        };
      }

      // 3. Push merged data
      const syncRes = await StorageService.triggerAutoSync();
      if (syncRes.error) {
        return {
          success: false,
          error: `อ่านฐานข้อมูลสำเร็จ แต่ไม่สามารถบันทึกข้อมูลได้: ${syncRes.error}`
        };
      }

      // 4. Best-effort migrate remaining inline Base64 images to Storage
      let migrationRes = null;
      const statusBefore = StorageService.getEgressOptimizationStatus();
      if (statusBefore.inlineBase64Count > 0) {
        migrationRes = await StorageService.migrateBase64ImagesToStorage();
      }

      return {
        success: true,
        message: 'เชื่อมต่อและซิงค์ข้อมูลกับ Supabase สำเร็จเรียบร้อยแล้ว!',
        storageState: migrationRes?.storageState || getStorageAvailabilityState(),
        remainingBase64: migrationRes?.remainingBase64 ?? statusBefore.inlineBase64Count
      };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'เกิดข้อผิดพลาดในการทดสอบเชื่อมต่อ'
      };
    }
  },

  // EXPORT & IMPORT BACKUP (JSON)
  exportBackup: () => {
    try {
      const data = {
        notes: StorageService.getNotes(),
        stages: StorageService.getStages(),
        expenses: StorageService.getExpenses(),
        notifications: StorageService.getNotifications(),
        houseImage: StorageService.getHouseImage(),
        houseHotspots: StorageService.getHouseHotspots(null),
        customTags: StorageService.getCustomTags(),
        deletedIds: StorageService.getDeletedIds(),
        exportedAt: new Date().toISOString(),
        version: '1.1'
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      const filename = `baan_rattanakorn_backup_${new Date().toISOString().slice(0, 10)}.json`;
      downloadAnchor.setAttribute('href', blobUrl);
      downloadAnchor.setAttribute('download', filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      return true;
    } catch (err) {
      console.error('Failed to export backup:', err);
      return false;
    }
  },

  importBackup: async (jsonContent) => {
    try {
      const parsed = typeof jsonContent === 'string' ? JSON.parse(jsonContent) : jsonContent;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('โครงสร้างไฟล์ไม่ถูกต้อง');
      }

      // Save current local state before overwriting so user can revert if needed
      if (hasPersistedKey('home_notes') || hasPersistedKey('home_stages') || hasPersistedKey('home_expenses')) {
        await saveSafetySnapshot({
          notes: StorageService.getNotes(),
          stages: StorageService.getStages(),
          expenses: StorageService.getExpenses(),
          notifications: StorageService.getNotifications(),
          customTags: StorageService.getCustomTags(),
          houseImage: StorageService.getHouseImage(),
          houseHotspots: StorageService.getHouseHotspots(null)
        });
      }

      if (parsed.notes) await writeRaw('home_notes', JSON.stringify(parsed.notes));
      if (parsed.stages) await writeRaw('home_stages', JSON.stringify(parsed.stages));
      if (parsed.expenses) await writeRaw('home_expenses', JSON.stringify(parsed.expenses));
      if (parsed.notifications) await writeRaw('home_notifications', JSON.stringify(parsed.notifications));
      if (parsed.houseImage) await writeRaw('home_house_image', parsed.houseImage);
      if (parsed.houseHotspots) await writeRaw('home_house_hotspots', JSON.stringify(parsed.houseHotspots));
      if (parsed.customTags) await writeRaw('home_custom_tags', JSON.stringify(parsed.customTags));

      // Clear tombstones for any ID present in the backup so restored items stay alive across syncs
      await clearDeletedIdsForData(parsed);

      lastLocalMutationAt = Date.now();
      setLastSyncedUpdatedAt(null);
      const syncRes = await StorageService.triggerAutoSync();

      return {
        success: true,
        cloudSynced: Boolean(syncRes.success && supabase),
        cloudError: syncRes.error || null,
        data: StorageService.getAllLocalData()
      };
    } catch (err) {
      return { success: false, error: err.message || 'ไม่สามารถนำเข้าข้อมูลได้' };
    }
  },

  // CLOUD & LOCAL SYNC (Supabase 24/7 Cloud + Local Network Fallback)
  // Serializes rapid concurrent pushes so older payloads can never overwrite newer ones.
  triggerAutoSync: async () => {
    if (inFlightPushPromise) {
      pendingPushRequested = true;
      return inFlightPushPromise;
    }

    const executeSinglePush = async () => {
      // Best-effort offload inline Base64 images to Supabase Storage before building payload
      if (supabase) {
        try {
          await StorageService.offloadInlineImagesToStorage({ saveSnapshot: false });
        } catch {
          // Never block data sync if Storage is unavailable or not configured yet
        }
      }

      const payload = {
        notes: StorageService.getNotes(),
        stages: StorageService.getStages(),
        expenses: StorageService.getExpenses(),
        notifications: StorageService.getNotifications(),
        houseImage: StorageService.getHouseImage(),
        houseHotspots: StorageService.getHouseHotspots(null),
        customTags: StorageService.getCustomTags(),
        deletedIds: StorageService.getDeletedIds(),
        timestamp: Date.now()
      };

      let cloudSuccess = false;
      let cloudError = null;

      inFlightPushCount += 1;
      try {
        // 1. Supabase Cloud Sync (24/7 across the globe)
        if (supabase) {
          try {
            const updatedAtIso = new Date().toISOString();
            const { data: upserted, error } = await supabase
              .from('home_app_sync')
              .upsert({
                id: 'rattanakorn_phase10',
                data: payload,
                updated_at: updatedAtIso
              })
              .select('updated_at')
              .maybeSingle();

            if (error) {
              console.warn('Supabase sync error:', error);
              cloudError = error.message || 'บันทึกข้อมูลไปยัง Supabase ไม่สำเร็จ';
              StorageService.setLastSyncError(cloudError);
            } else {
              cloudSuccess = true;
              const serverTs = upserted?.updated_at || updatedAtIso;
              setLastSyncedUpdatedAt(serverTs);
              StorageService.setLastSyncTime(serverTs);
              StorageService.setLastSyncError(null);

              // Notify sibling tabs/devices with a tiny broadcast signal (~100 bytes)
              if (activeBroadcastChannel) {
                activeBroadcastChannel.send({
                  type: 'broadcast',
                  event: 'sync_updated',
                  payload: {
                    updated_at: serverTs,
                    sender: CLIENT_INSTANCE_ID
                  }
                }).catch(() => {});
              }
            }
          } catch (err) {
            console.warn('Supabase sync exception:', err);
            cloudError = err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Supabase';
            StorageService.setLastSyncError(cloudError);
          }
        }

        // 2. Local network fallback (only when running locally or without Supabase)
        if (!supabase || isLocalSyncHost()) {
          try {
            await fetch('/api/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          } catch {
            // Offline fallback: IndexedDB / localStorage is already saved!
          }
        }
      } finally {
        inFlightPushCount = Math.max(0, inFlightPushCount - 1);
      }

      return {
        success: cloudSuccess || !supabase,
        error: cloudError,
        payload
      };
    };

    inFlightPushPromise = (async () => {
      let result = await executeSinglePush();
      while (pendingPushRequested) {
        pendingPushRequested = false;
        result = await executeSinglePush();
      }
      return result;
    })();

    try {
      return await inFlightPushPromise;
    } finally {
      inFlightPushPromise = null;
      pendingPushRequested = false;
    }
  },

  pullServerSync: async ({ force = false } = {}) => {
    if (inFlightPullPromise) return inFlightPullPromise;

    inFlightPullPromise = (async () => {
      // 1. Try Supabase Cloud Sync first
      if (supabase) {
        try {
          if (!force && lastSyncedUpdatedAt && hasAnyPersistedUserData()) {
            const { data: meta, error: metaError } = await supabase
              .from('home_app_sync')
              .select('updated_at')
              .eq('id', 'rattanakorn_phase10')
              .maybeSingle();

            if (metaError) {
              console.warn('Supabase metadata check error:', metaError);
              lastPullSucceeded = false;
              StorageService.setLastSyncError(metaError.message);
              return null;
            }

            if (meta && meta.updated_at && meta.updated_at === lastSyncedUpdatedAt) {
              lastPullSucceeded = true;
              StorageService.setLastSyncError(null);
              return null;
            }
          }

          const { data, error } = await supabase
            .from('home_app_sync')
            .select('data, updated_at')
            .eq('id', 'rattanakorn_phase10')
            .maybeSingle();

          if (error) {
            console.warn('Supabase pull error:', error);
            lastPullSucceeded = false;
            StorageService.setLastSyncError(error.message);
            return null;
          }

          lastPullSucceeded = true;

          if (data && data.data) {
            const serverData = data.data;
            if (!shouldAcceptServerData(serverData)) return null;

            const { mergedData, needsPushBack } = await mergeServerDataWithLocal(serverData);
            setLastSyncedUpdatedAt(data.updated_at || lastSyncedUpdatedAt);
            await applySyncedDataToStorage(mergedData);
            StorageService.setLastSyncTime(new Date().toISOString());
            StorageService.setLastSyncError(null);

            if (needsPushBack) {
              StorageService.triggerAutoSync().catch((err) => {
                console.warn('Background merge push-back failed:', err);
              });
            }

            return mergedData;
          }

          if (!data) {
            // Record doesn't exist yet in Supabase -> push initial local data!
            await StorageService.triggerAutoSync();
          }
          return null;
        } catch (err) {
          console.warn('Supabase pull exception:', err);
          lastPullSucceeded = false;
          StorageService.setLastSyncError(err.message);
          return null;
        }
      }

      // 2. Try Local Network Sync fallback (only when Supabase is not configured or on local host)
      if (!supabase || isLocalSyncHost()) {
        try {
          const res = await fetch('/api/sync');
          if (res.ok) {
            const data = await res.json();
            lastPullSucceeded = true;
            if (data && (data.timestamp || Array.isArray(data.notes)) && shouldAcceptServerData(data)) {
              const { mergedData, needsPushBack } = await mergeServerDataWithLocal(data);
              await applySyncedDataToStorage(mergedData);
              if (needsPushBack) {
                StorageService.triggerAutoSync().catch(() => {});
              }
              return mergedData;
            }
          }
        } catch {
          // Offline fallback
        }
      }
      return null;
    })();

    try {
      return await inFlightPullPromise;
    } finally {
      inFlightPullPromise = null;
    }
  },

  // Lightweight Realtime Broadcast Subscription (~100 B signal instead of multi-MB postgres_changes row)
  subscribeRealtimeSync: (callback) => {
    if (!supabase) return null;
    try {
      const channel = supabase
        .channel('home_sync_signal', {
          config: {
            broadcast: { self: false }
          }
        })
        .on(
          'broadcast',
          { event: 'sync_updated' },
          (msg) => {
            const payload = msg?.payload;
            if (payload?.sender === CLIENT_INSTANCE_ID) return;
            if (payload?.updated_at && payload.updated_at === lastSyncedUpdatedAt) return;
            StorageService.pullServerSync().then((mergedData) => {
              if (mergedData && callback) callback(mergedData);
            });
          }
        )
        .subscribe();

      activeBroadcastChannel = channel;

      return () => {
        if (activeBroadcastChannel === channel) {
          activeBroadcastChannel = null;
        }
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime subscription error:', err);
      return null;
    }
  }
};
