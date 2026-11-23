import React, { useState } from 'react';
import { Trees, Car, Shield, Waves, Sliders, CheckCircle2 } from 'lucide-react';
import BottomSheet from '../components/BottomSheet';

const OUTDOOR_ZONES = [
  {
    id: 'zone_garden',
    title: '🌿 สวนทิศตะวันออก 10 เมตร (~140 ตร.ม.)',
    subtitle: 'พื้นที่ว่างติดห้องนอนใหญ่ & โรงรถ (10.00 x 14.45 ม.)',
    badge: 'โซนธรรมชาติ',
    image: './images/perspective_nordic_bright.jpg',
    specs: [
      { label: 'ขนาดพื้นที่', value: 'หน้ากว้าง 10.00 ม. x ลึก 14.45 ม.' },
      { label: 'แดด & ลม', value: 'แดดเช้าอบอุ่น บ่ายร่มเงาจากตัวบ้าน' },
      { label: 'วิวจากห้องนอน', value: 'Master Bedroom เปิดรับวิวสวนเต็มตา' },
      { label: 'ฟังก์ชัน', value: 'สวนพักผ่อนสีเขียวและลานกิจกรรม' }
    ]
  },
  {
    id: 'zone_gate',
    title: '🚪 ประตูรั้วเลื่อนไฟฟ้าบานเดี่ยว (Electric Sliding Gate)',
    subtitle: 'ประตูเดี่ยวตรงแนวโรงรถ เตรียมติดตั้งมอเตอร์ไฟฟ้า',
    badge: 'ประตูหลักบานเดียว',
    image: './images/perspective_japandi_warm.jpg',
    specs: [
      { label: 'รูปแบบประตู', value: 'ประตูเลื่อนบานเดี่ยว (Single Sliding Gate)' },
      { label: 'ตำแหน่ง', value: 'ปิดตรงแนวโรงจอดรถ 2 คัน' },
      { label: 'ระบบมอเตอร์', value: 'เตรียมท่อร้อยสายไฟสำหรับมอเตอร์ไฟฟ้าในอนาคต' },
      { label: 'การใช้สวน', value: 'ไม่ทำที่จอดรถในสวนแล้ว (ประตูเดียว)' }
    ]
  },
  {
    id: 'zone_carport',
    title: '🚗 โรงจอดรถในร่ม 2 คัน (Carport)',
    subtitle: 'หน้าบ้านฝั่งทิศตะวันออก ติดพื้นที่สวน',
    badge: 'หน้าบ้านฝั่งตะวันออก',
    image: './images/perspective_japandi_warm.jpg',
    specs: [
      { label: 'ขนาดโรงรถ', value: 'กว้างเสา 5.55 ม. x ลึก 6.00 ม.' },
      { label: 'ระดับพื้น', value: '+0.10 ม. จากระดับดินเดิม' },
      { label: 'งานผิว', value: 'คอนกรีตขัดหยาบ ไม่ลื่น' },
      { label: 'แสงสว่าง', value: 'ไฟดาวน์ไลท์ Warm White ซ่อนฝ้า' }
    ]
  },
  {
    id: 'zone_washing',
    title: '🧺 ลานซักล้าง & ระบบน้ำหลังบ้าน',
    subtitle: 'หันหน้าทิศใต้ รับลมมรสุมเต็มๆ',
    badge: 'งานระบบ',
    image: './images/interior_kitchen.png',
    specs: [
      { label: 'ระดับพื้น', value: '+0.10 ม. เชื่อมต่อห้องครัว' },
      { label: 'ถังเก็บน้ำ', value: 'ถังสำรองน้ำ 1,500 ลิตร' },
      { label: 'ปั๊มน้ำ', value: 'ปั๊มน้ำอัตโนมัติแรงดันคงที่' },
      { label: 'การต่อเติม', value: 'เว้นรอยต่อ Expansion Joint ไม่ยึดคานทับหลัง' }
    ]
  }
];

export default function OutdoorPage({ notes, onAddNote, currentUser }) {
  const [activeZone, setActiveZone] = useState(null);
  
  // Interactive Gate Simulator state
  const [isSlidingOpen, setIsSlidingOpen] = useState(false);
  const [isSwingOpen, setIsSwingOpen] = useState(false);

  const currentZoneNotes = activeZone 
    ? notes.filter(n => n.zoneId === activeZone.id) 
    : [];

  return (
    <div className="space-y-4 pb-24 max-w-md mx-auto px-4 pt-3">
      
      {/* Site Masterplan Banner */}
      <div className="bg-stone-900 text-white p-4 rounded-3xl border border-stone-800 shadow-md space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">ผังพื้นที่ภายนอก 26.22 x 14.45 ม.</span>
            <h3 className="text-base font-bold">หน้าบ้านหันทิศเหนือ (ถนน 8 ม.)</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
            ~95 ตร.ว.
          </span>
        </div>
        <p className="text-[11px] text-stone-300 leading-relaxed">
          แบ่งพื้นที่เป็น: ตัวบ้านชิดฝั่งทิศตะวันตก (มีบ้านโครงการเฟส 8 เดิมบังแดดบ่าย) + โรงรถและ Master Bedroom ย้ายมาฝั่งตะวันออกติดสวน 10 เมตร
        </p>
      </div>

      {/* Interactive 2D Single Sliding Gate & Site Simulator */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
            <span>🚪</span> ทดสอบจำลองการเปิด-ปิดประตูเลื่อนไฟฟ้า
          </h4>
          <span className="text-[10px] text-stone-400">ระบบประตูเลื่อนเดี่ยว</span>
        </div>

        {/* Gate Graphic Representation */}
        <div className="bg-stone-100 dark:bg-stone-800/80 p-3 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-2 select-none">
          <div className="flex justify-between text-[10px] text-stone-400 font-mono">
            <span>ฝั่งตะวันตก (บ้าน & เฟส 8 บังแดด)</span>
            <span>โรงรถ (6m)</span>
            <span>ฝั่งตะวันออก (สวน 10m)</span>
          </div>

          <div className="grid grid-cols-12 gap-1.5 h-16 items-center">
            {/* West Wall (cols 1-4) */}
            <div className="col-span-4 h-full rounded-xl bg-stone-200 dark:bg-stone-700/60 border border-stone-300 dark:border-stone-600 flex flex-col items-center justify-center text-center p-1">
              <span className="text-[9px] text-stone-600 dark:text-stone-300 font-semibold">กำแพงรั้วหน้าบ้าน</span>
              <span className="text-[8px] text-stone-400">ฝั่งห้องทำงาน (ทิศตะวันตก)</span>
            </div>

            {/* Carport Sliding Gate (cols 5-8) */}
            <div 
              onClick={() => setIsSlidingOpen(!isSlidingOpen)}
              className={`col-span-5 h-full rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                isSlidingOpen 
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 translate-x-3' 
                  : 'border-amber-400 dark:border-amber-500 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200'
              }`}
            >
              <span className="text-[10px] font-bold">⚡ ประตูเลื่อนไฟฟ้า (บานเดี่ยว)</span>
              <span className="text-[9px] opacity-80">{isSlidingOpen ? '🟢 มอเตอร์เลื่อนเปิดไปขวา' : '🔴 ปิดล็อกอยู่'}</span>
            </div>

            {/* East Garden Fence & Gate Pocket (cols 9-12) */}
            <div className="col-span-3 h-full rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex flex-col items-center justify-center text-center p-1">
              <span className="text-[9px] text-emerald-700 dark:text-emerald-300 font-semibold">รั้วสวน 10m</span>
              <span className="text-[8px] text-emerald-600 dark:text-emerald-400">รางเก็บประตูเลื่อน</span>
            </div>
          </div>

          <div className="flex gap-2 pt-1 text-[11px]">
            <button
              onClick={() => setIsSlidingOpen(!isSlidingOpen)}
              className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>⚡ สั่งงานรีโมทมอเตอร์ไฟฟ้า:</span>
              <span>{isSlidingOpen ? 'กดเพื่อปิดประตู' : 'กดเพื่อเปิดประตูเลื่อน'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Outdoor Zones List */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
          🌳 รายละเอียดแต่ละโซนภายนอก (แตะเพื่อดูสเปก & ใส่โน้ต)
        </h4>

        <div className="space-y-2.5">
          {OUTDOOR_ZONES.map((zone) => (
            <div
              key={zone.id}
              onClick={() => setActiveZone(zone)}
              className="bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-200/80 dark:border-stone-800 hover:border-amber-500/50 cursor-pointer transition-all active:scale-98 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  {zone.badge}
                </span>
                <span className="text-[10px] text-stone-400 font-mono">{zone.subtitle}</span>
              </div>

              <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                {zone.title}
              </h4>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                {zone.specs.slice(0, 2).map((s, idx) => (
                  <div key={idx} className="bg-stone-50 dark:bg-stone-800 p-2 rounded-xl">
                    <span className="text-[9px] text-stone-400 block">{s.label}</span>
                    <span className="font-semibold text-stone-700 dark:text-stone-300">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Sheet Drawer for Zone Details */}
      <BottomSheet
        isOpen={!!activeZone}
        onClose={() => setActiveZone(null)}
        title={activeZone?.title}
        subtitle={activeZone?.subtitle}
        badge={activeZone?.badge}
        image={activeZone?.image}
        specs={activeZone?.specs}
        notes={currentZoneNotes}
        currentUser={currentUser}
        onAddNote={(newNote) => {
          onAddNote({
            ...newNote,
            pageId: 'page3',
            zoneId: activeZone.id
          });
        }}
      />

    </div>
  );
}
