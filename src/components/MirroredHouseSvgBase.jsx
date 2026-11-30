import React, { useId } from 'react';
import { SOLID_WALLS, GLASS_DOORS } from '../data/housePlanData';

const GRID_X = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26];
const GRID_Y = [0, 2, 4, 6, 8, 10, 12, 14];

export default function MirroredHouseSvgBase({
  svgRef,
  onPointerMove,
  onPointerUp,
  onClick,
  underWallsOverlay,
  children,
  gateOpenOffset = 0, // 0 = closed, up to 5.8 = slid open east
  className = 'w-full h-auto max-h-[620px] select-none touch-none rounded-2xl bg-[#F8F6F1] shadow-inner'
}) {
  const uid = useId().replace(/:/g, '');
  const gravelId = `gravel-${uid}`;
  const grassId = `grass-${uid}`;
  const tileId = `tile-${uid}`;
  const woodId = `wood-${uid}`;
  const meshGradId = `meshGrad-${uid}`;

  return (
    <svg
      ref={svgRef}
      viewBox="-1.2 -4.0 28.6 19.6"
      className={className}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onClick={onClick}
      data-no-tab-swipe="true"
    >
      <defs>
        <pattern id={gravelId} width="0.5" height="0.5" patternUnits="userSpaceOnUse">
          <circle cx="0.15" cy="0.15" r="0.04" fill="#B8B0A2" opacity="0.55" />
          <circle cx="0.38" cy="0.32" r="0.035" fill="#9E9587" opacity="0.45" />
          <circle cx="0.22" cy="0.42" r="0.03" fill="#C4BCB0" opacity="0.55" />
        </pattern>
        <pattern id={grassId} width="1.2" height="1.2" patternUnits="userSpaceOnUse">
          <rect width="1.2" height="1.2" fill="#DCE8D5" />
          <circle cx="0.3" cy="0.4" r="0.045" fill="#B5CCA8" />
          <circle cx="0.9" cy="0.85" r="0.05" fill="#B5CCA8" />
        </pattern>
        <pattern id={tileId} width="0.6" height="0.6" patternUnits="userSpaceOnUse">
          <path d="M 0.6 0 L 0 0 0 0.6" fill="none" stroke="#E5DFD3" strokeWidth="0.025" />
        </pattern>
        <pattern id={woodId} width="0.3" height="1.2" patternUnits="userSpaceOnUse">
          <rect width="0.3" height="1.2" fill="#EFE4D2" />
          <path d="M 0.3 0 L 0.3 1.2" fill="none" stroke="#DFD0B8" strokeWidth="0.025" />
        </pattern>
        <radialGradient id={meshGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
        </radialGradient>
      </defs>

      {/* Layer 1: North Road, Land Plot (26.22 x 14.45m) & East 10m Garden */}
      <g>
        <rect x="-1.2" y="-3.6" width="28.6" height="3.6" fill="#D5D2CC" />
        <line x1="-1.2" y1="-1.8" x2="27.4" y2="-1.8" stroke="#FFFFFF" strokeWidth="0.08" strokeDasharray="0.6 0.6" />
        <text x="13.11" y="-2.4" fontSize="0.54" fill="#4B4843" textAnchor="middle" fontWeight="600">
          ทิศเหนือ (NORTH) : ถนนโครงการกว้าง 8.00 ม.
        </text>

        {/* Land Plot */}
        <polygon points="0,0 26.22,0 26.22,14.45 0,14.52" fill={`url(#${gravelId})`} stroke="#787166" strokeWidth="0.12" />

        {/* East Garden (10.03m x 14.45m) */}
        <polygon points="16.0,0 26.22,0 26.22,14.45 16.0,14.47" fill={`url(#${grassId})`} />
        <circle cx="23.8" cy="2.5" r="1.1" fill="#9BB88C" opacity="0.65" />
        <circle cx="24.5" cy="7.2" r="1.35" fill="#8EAD7E" opacity="0.6" />
        <circle cx="23.5" cy="12.2" r="1.15" fill="#9BB88C" opacity="0.65" />
        <circle cx="18.2" cy="12.8" r="0.85" fill="#A6C297" opacity="0.6" />
        <text x="21.1" y="6.85" fontSize="0.62" fill="#3D5A35" textAnchor="middle" fontWeight="600">
          พื้นที่สวนฝั่งตะวันออก
        </text>
        <text x="21.1" y="7.55" fontSize="0.46" fill="#4E6E45" textAnchor="middle">
          10.03 ม. × 14.45 ม. (~140 ตร.ม.)
        </text>

        {/* Perimeter Fence */}
        <line x1="0" y1="0" x2="0" y2="14.52" stroke="#57534E" strokeWidth="0.18" />
        <line x1="0" y1="14.52" x2="26.22" y2="14.45" stroke="#57534E" strokeWidth="0.18" />
        <line x1="26.22" y1="0" x2="26.22" y2="14.45" stroke="#57534E" strokeWidth="0.18" />
        <line x1="0" y1="0" x2="10.0" y2="0" stroke="#57534E" strokeWidth="0.18" />
        <line x1="16.0" y1="0" x2="26.22" y2="0" stroke="#57534E" strokeWidth="0.18" />

        {/* Single Sliding Gate (6.00m) */}
        <line x1="10.0" y1="-0.15" x2="21.8" y2="-0.15" stroke="#A8A29E" strokeWidth="0.06" strokeDasharray="0.2 0.15" />
        <rect
          x={10.05 + gateOpenOffset}
          y="-0.22"
          width="5.9"
          height="0.16"
          fill="#8B6F4E"
          rx="0.04"
          style={{ transition: 'x 0.45s ease' }}
        />
        <text x="13.0" y="-0.42" fontSize="0.42" fill="#6E5A43" textAnchor="middle" fontWeight="600">
          ประตูเลื่อนบานเดี่ยว (6.00 ม.)
        </text>
      </g>

      {/* Layer 2: 2m Subtle Grid */}
      <g opacity="0.22" pointerEvents="none">
        {GRID_X.map((x) => (
          <line key={`gx-${x}`} x1={x} y1="0" x2={x} y2="14.5" stroke="#8C8375" strokeWidth="0.03" />
        ))}
        {GRID_Y.map((y) => (
          <line key={`gy-${y}`} x1="0" y1={y} x2="26.22" y2={y} stroke="#8C8375" strokeWidth="0.03" />
        ))}
      </g>

      {/* Layer 3: Optional Under-Walls Overlay (e.g. Mesh Wi-Fi Heatmap) */}
      {typeof underWallsOverlay === 'function' ? underWallsOverlay(meshGradId) : underWallsOverlay}

      {/* Layer 4: Mirrored House Architecture */}
      <g>
        {/* Eaves Overhang 0.85m (Height 3.60m) */}
        <rect x="1.15" y="1.15" width="15.70" height="11.90" fill="none" stroke="#B8AFA0" strokeWidth="0.07" strokeDasharray="0.25 0.15" rx="0.15" />

        {/* Rear Original Laundry Apron (4.0 x 1.3m) */}
        <rect x="6.0" y="12.2" width="4.0" height="1.3" fill="#E6E2DA" stroke="#BEB7AA" strokeWidth="0.06" />
        <text x="8.0" y="12.95" fontSize="0.32" fill="#6B645B" textAnchor="middle">
          พื้นตากผ้าเดิม (ไม่ต่อเติม)
        </text>

        {/* Water Tank 1,000L + Pump at South-West Corner of Land Plot */}
        <rect x="0.22" y="12.85" width="1.65" height="1.48" fill="#DCD7CD" stroke="#9E9689" strokeWidth="0.06" rx="0.08" />
        <circle cx="0.78" cy="13.62" r="0.44" fill="#38BDF8" stroke="#0284C7" strokeWidth="0.06" />
        <rect x="1.32" y="13.42" width="0.44" height="0.44" fill="#F59E0B" stroke="#B45309" strokeWidth="0.05" rx="0.05" />
        <text x="1.05" y="12.68" fontSize="0.28" fill="#4B463F" textAnchor="middle" fontWeight="600">
          ถังน้ำ+ปั๊ม (มุมที่ดิน)
        </text>

        {/* Room Floors */}
        <rect x="2.0" y="3.3" width="4.0" height="3.9" fill={`url(#${woodId})`} />
        <rect x="2.0" y="7.2" width="2.8" height="1.5" fill="#E3ECEB" />
        <rect x="4.8" y="7.2" width="1.2" height="1.5" fill="#FAF7F2" />
        <rect x="2.0" y="8.7" width="4.0" height="3.5" fill={`url(#${tileId})`} />
        <rect x="6.0" y="2.0" width="4.0" height="1.3" fill="#EBE3D5" />
        <rect x="6.0" y="3.3" width="4.0" height="6.9" fill="#FAF7F2" />
        <rect x="6.0" y="10.2" width="4.0" height="2.0" fill={`url(#${tileId})`} />
        <rect x="10.0" y="2.0" width="6.0" height="5.7" fill="#E7E3DC" />
        <rect x="10.0" y="7.7" width="4.3" height="4.5" fill={`url(#${woodId})`} />
        <rect x="14.3" y="7.7" width="1.7" height="1.5" fill={`url(#${woodId})`} />
        <rect x="14.3" y="9.2" width="1.7" height="3.0" fill="#E3ECEB" />

        {/* Open Porch & Garage Structural Columns */}
        <rect x="5.88" y="1.88" width="0.24" height="0.24" fill="#57534E" />
        <rect x="9.88" y="1.88" width="0.24" height="0.24" fill="#57534E" />
        <rect x="15.88" y="1.88" width="0.24" height="0.24" fill="#57534E" />
        <rect x="15.88" y="3.18" width="0.24" height="0.24" fill="#57534E" />
        <line x1="6.0" y1="2.0" x2="10.0" y2="2.0" stroke="#B8AFA0" strokeWidth="0.06" strokeDasharray="0.18 0.12" />
        <line x1="10.0" y1="2.0" x2="10.0" y2="3.3" stroke="#B8AFA0" strokeWidth="0.06" strokeDasharray="0.18 0.12" />

        {/* Interior Furniture */}
        {/* Home Office Bookshelf (West wall) & Desk */}
        <rect x="2.1" y="3.4" width="0.45" height="3.7" fill="#D5B895" stroke="#A68660" strokeWidth="0.04" />
        <rect x="3.4" y="4.7" width="1.5" height="0.75" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.05" />
        <circle cx="4.15" cy="4.35" r="0.24" fill="#A99E84" />

        {/* Living Sofa & TV Console (East wall against Garage) */}
        <rect x="6.85" y="4.3" width="0.85" height="2.3" fill="#DDD5C7" stroke="#A69B88" strokeWidth="0.04" rx="0.1" />
        <rect x="8.1" y="4.9" width="0.52" height="1.1" fill="#E6DEC8" stroke="#B5AA96" strokeWidth="0.04" rx="0.08" />
        <rect x="9.52" y="4.2" width="0.38" height="2.5" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" />

        {/* Dining Table */}
        <rect x="7.35" y="7.6" width="1.5" height="0.85" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.06" />

        {/* Closed Kitchen L-Shape Counter */}
        <polygon points="6.1,10.3 6.1,12.1 9.1,12.1 9.1,11.55 6.65,11.55 6.65,10.3" fill="#E5DFD3" stroke="#9E9587" strokeWidth="0.04" />

        {/* Storage Washer & Racks */}
        <rect x="5.1" y="11.2" width="0.75" height="0.75" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.05" rx="0.06" />
        <text x="5.48" y="11.65" fontSize="0.23" fill="#334155" textAnchor="middle" fontWeight="600">
          ซักผ้า
        </text>
        <rect x="2.15" y="9.0" width="0.5" height="2.8" fill="#D6CFC2" stroke="#9E9587" strokeWidth="0.04" />

        {/* Master Bed, TV Console & Parallel Wardrobe (0.70m x 2.85m along Bathroom 1 West Wall) */}
        <rect x="10.85" y="9.9" width="2.0" height="2.1" fill="#EAE3D5" stroke="#B5A893" strokeWidth="0.04" rx="0.08" />
        <rect x="10.95" y="7.82" width="2.0" height="0.34" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
        <rect x="13.55" y="9.25" width="0.70" height="2.85" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.05" rx="0.04" />
        <text x="13.90" y="10.75" fontSize="0.24" fill="#4A3826" textAnchor="middle" fontWeight="600" transform="rotate(-90 13.90 10.75)">
          ตู้เสื้อผ้า 2.8 ม.
        </text>

        {/* 2 Cars Outline */}
        <rect x="10.8" y="2.8" width="1.85" height="4.2" fill="none" stroke="#B5AFA4" strokeWidth="0.06" strokeDasharray="0.2 0.12" rx="0.35" />
        <rect x="13.35" y="2.8" width="1.85" height="4.2" fill="none" stroke="#B5AFA4" strokeWidth="0.06" strokeDasharray="0.2 0.12" rx="0.35" />

        {/* Red Brick Solid Walls */}
        <g>
          {SOLID_WALLS.map((w, idx) => (
            <line
              key={`sw-${idx}`}
              x1={w.x1}
              y1={w.y1}
              x2={w.x2}
              y2={w.y2}
              stroke="#44403C"
              strokeWidth="0.16"
              strokeLinecap="square"
            />
          ))}
        </g>

        {/* Solid Main Front Door & Interior Swinging Doors */}
        <g>
          <rect x="7.2" y="3.2" width="1.6" height="0.2" fill="#8B5A2B" stroke="#5C3A1B" strokeWidth="0.04" />
          <text x="8.0" y="3.62" fontSize="0.22" fill="#6E4720" textAnchor="middle" fontWeight="600">
            ประตูทึบหลัก
          </text>
          <line x1="4.8" y1="7.85" x2="4.2" y2="8.35" stroke="#8B6F4E" strokeWidth="0.07" />
          <path d="M 4.8 8.55 A 0.7 0.7 0 0 1 4.2 8.35" fill="none" stroke="#8B6F4E" strokeWidth="0.04" strokeDasharray="0.1 0.08" />
          <line x1="4.95" y1="8.7" x2="5.55" y2="9.25" stroke="#8B6F4E" strokeWidth="0.07" />
          <line x1="14.5" y1="9.2" x2="15.05" y2="9.75" stroke="#8B6F4E" strokeWidth="0.07" />
          <path d="M 15.25 9.2 A 0.75 0.75 0 0 1 15.05 9.75" fill="none" stroke="#8B6F4E" strokeWidth="0.04" strokeDasharray="0.1 0.08" />
          <line x1="10.0" y1="7.95" x2="10.6" y2="8.5" stroke="#8B6F4E" strokeWidth="0.07" />
        </g>

        {/* Glass Sliding Doors */}
        <g>
          {GLASS_DOORS.map((g, idx) => (
            <line
              key={`gd-${idx}`}
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
              stroke="#0284C7"
              strokeWidth="0.12"
              strokeDasharray="0.25 0.08"
            />
          ))}
        </g>

        {/* Room Labels */}
        <g pointerEvents="none">
          <text x="4.0" y="6.1" fontSize="0.44" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องทำงาน</text>
          <text x="4.0" y="6.52" fontSize="0.30" fill="#787166" textAnchor="middle">(4.00×3.90 ม.)</text>
          <text x="3.4" y="8.05" fontSize="0.36" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องน้ำ 2</text>
          <text x="5.4" y="8.05" fontSize="0.22" fill="#787166" textAnchor="middle">โถงโค้ง</text>
          <text x="3.8" y="10.3" fontSize="0.44" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องเก็บของ</text>
          <text x="3.8" y="10.72" fontSize="0.30" fill="#787166" textAnchor="middle">(+เครื่องซักผ้า)</text>
          <text x="8.0" y="2.75" fontSize="0.36" fill="#5C554C" textAnchor="middle" fontWeight="500">เฉลียง (เปิดโล่ง)</text>
          <text x="8.0" y="6.95" fontSize="0.46" fill="#4A443D" textAnchor="middle" fontWeight="600">โถงรับแขก & ทานอาหาร</text>
          <text x="8.0" y="11.15" fontSize="0.40" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องครัวปิด</text>
          <text x="13.0" y="4.95" fontSize="0.50" fill="#4A443D" textAnchor="middle" fontWeight="600">โรงจอดรถ 2 คัน</text>
          <text x="11.85" y="9.15" fontSize="0.44" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องนอนใหญ่</text>
          <text x="15.15" y="10.85" fontSize="0.35" fill="#4A443D" textAnchor="middle" fontWeight="600">ห้องน้ำ 1</text>
        </g>
      </g>

      {/* Layer 5+: Custom Overlays (FOV, Conduits, Outlets, Switches, Cameras, Room Hitboxes) */}
      {children}

      {/* Setback & Plot Dimension Callouts */}
      <g fontSize="0.36" fill="#6B645B" fontWeight="500" pointerEvents="none">
        <text x="1.0" y="7.5" textAnchor="middle" transform="rotate(-90 1.0 7.5)">
          ระยะร่นตะวันตก 2.00 ม. (ติดเพื่อนบ้าน)
        </text>
        <text x="9.0" y="14.15" textAnchor="middle">
          ระยะร่นหลังบ้าน 2.00 ม. • ตลอดแนว 14.00 ม.
        </text>
        <text x="13.11" y="15.1" textAnchor="middle" fontSize="0.43" fill="#4A443D">
          หน้ากว้างที่ดิน 26.22 ม. (ตะวันตก ← → ตะวันออก)
        </text>
      </g>
    </svg>
  );
}
