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
  viewMode = 'plot', // 'house' | 'plot'
  theme = 'default', // 'default' | 'blueprint'
  className = 'w-full h-auto max-h-[620px] select-none touch-none rounded-2xl bg-[#F8F6F1] shadow-inner'
}) {
  const uid = useId().replace(/:/g, '');
  const gravelId = `gravel-${uid}`;
  const grassId = `grass-${uid}`;
  const tileId = `tile-${uid}`;
  const wetTileId = `wetTile-${uid}`;
  const concreteId = `concrete-${uid}`;
  const woodId = `wood-${uid}`;
  const meshGradId = `meshGrad-${uid}`;

  const isHouseView = viewMode === 'house';
  const isBlueprint = theme === 'blueprint';
  const svgViewBox = isHouseView ? '-0.2 -0.2 17.8 14.9' : '-1.2 -4.0 28.6 19.6';

  return (
    <svg
      ref={svgRef}
      viewBox={svgViewBox}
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
          <rect width="0.6" height="0.6" fill={isBlueprint ? '#FAF8F3' : 'transparent'} />
          <path
            d="M 0.6 0 L 0 0 0 0.6"
            fill="none"
            stroke={isBlueprint ? '#E7E1D4' : '#E5DFD3'}
            strokeWidth={isBlueprint ? '0.02' : '0.025'}
          />
        </pattern>
        <pattern id={wetTileId} width="0.3" height="0.3" patternUnits="userSpaceOnUse">
          <rect width="0.3" height="0.3" fill="#E6F3F5" />
          <path d="M 0.3 0 L 0 0 0 0.3" fill="none" stroke="#C5E0E5" strokeWidth="0.015" />
        </pattern>
        <pattern id={concreteId} width="0.4" height="0.4" patternUnits="userSpaceOnUse">
          <rect width="0.4" height="0.4" fill="#EBE8E1" />
          <circle cx="0.10" cy="0.12" r="0.018" fill="#C7C1B5" />
          <circle cx="0.28" cy="0.30" r="0.015" fill="#C7C1B5" />
        </pattern>
        <pattern id={woodId} width={isBlueprint ? '1.2' : '0.3'} height={isBlueprint ? '0.24' : '1.2'} patternUnits="userSpaceOnUse">
          <rect width={isBlueprint ? '1.2' : '0.3'} height={isBlueprint ? '0.24' : '1.2'} fill={isBlueprint ? '#F5ECD9' : '#EFE4D2'} />
          {isBlueprint ? (
            <path d="M 0 0 L 1.2 0 M 0.6 0 L 0.6 0.24" fill="none" stroke="#E2D2B5" strokeWidth="0.02" />
          ) : (
            <path d="M 0.3 0 L 0.3 1.2" fill="none" stroke="#DFD0B8" strokeWidth="0.025" />
          )}
        </pattern>
        <radialGradient id={meshGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
        </radialGradient>
      </defs>

      {/* Layer 1: North Road, Land Plot (26.22 x 14.45m) & East 10m Garden (Plot View Only) */}
      {!isHouseView && (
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
      )}

      {/* Layer 2: Grid (2m Plot Grid or Structural Axis Grid in Blueprint Theme) */}
      {isBlueprint ? (
        <g stroke="#CBD5E1" strokeWidth="0.02" strokeDasharray="0.16 0.12" opacity="0.65" pointerEvents="none">
          {[2.0, 6.0, 10.0, 14.3, 16.0].map((x) => (
            <line key={`sgx-${x}`} x1={x} y1="1.1" x2={x} y2="13.5" />
          ))}
          {[2.0, 3.3, 7.7, 8.7, 12.2].map((y) => (
            <line key={`sgy-${y}`} x1="1.1" y1={y} x2="16.8" y2={y} />
          ))}
        </g>
      ) : (
        <g opacity="0.22" pointerEvents="none">
          {GRID_X.map((x) => (
            <line key={`gx-${x}`} x1={x} y1="0" x2={x} y2="14.5" stroke="#8C8375" strokeWidth="0.03" />
          ))}
          {GRID_Y.map((y) => (
            <line key={`gy-${y}`} x1="0" y1={y} x2="26.22" y2={y} stroke="#8C8375" strokeWidth="0.03" />
          ))}
        </g>
      )}

      {/* Layer 3: Optional Under-Walls Overlay (e.g. Mesh Wi-Fi Heatmap) */}
      {typeof underWallsOverlay === 'function' ? underWallsOverlay(meshGradId) : underWallsOverlay}

      {/* Layer 4: Mirrored House Architecture */}
      <g>
        {/* Eaves Overhang 0.85m (Height 3.60m) */}
        <rect x="1.15" y="1.15" width="15.70" height="11.90" fill="none" stroke="#B8AFA0" strokeWidth="0.07" strokeDasharray="0.25 0.15" rx="0.15" />

        {/* Rear Original Laundry Apron (4.0 x 1.3m) */}
        <rect
          x="6.0"
          y="12.2"
          width="4.0"
          height="1.3"
          fill={isBlueprint ? `url(#${concreteId})` : '#E6E2DA'}
          stroke="#BEB7AA"
          strokeWidth="0.06"
        />
        <text x="8.0" y="12.95" fontSize={isBlueprint ? '0.28' : '0.32'} fill="#6B645B" textAnchor="middle">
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
        <rect x="2.0" y="7.2" width="2.8" height="1.5" fill={isBlueprint ? `url(#${wetTileId})` : '#E3ECEB'} />
        <rect x="4.8" y="7.2" width="1.2" height="1.5" fill={isBlueprint ? `url(#${woodId})` : '#FAF7F2'} />
        <rect x="2.0" y="8.7" width="4.0" height="3.5" fill={isBlueprint ? `url(#${woodId})` : `url(#${tileId})`} />
        <rect x="6.0" y="2.0" width="4.0" height="1.3" fill={isBlueprint ? '#EFE6D5' : '#EBE3D5'} />
        <rect x="6.0" y="3.3" width="4.0" height="5.9" fill={isBlueprint ? `url(#${woodId})` : '#FAF7F2'} />
        <rect x="6.0" y="9.2" width="4.0" height="3.0" fill={`url(#${tileId})`} />
        <rect x="10.0" y="2.0" width="6.0" height="5.7" fill={isBlueprint ? `url(#${concreteId})` : '#E7E3DC'} />
        <rect x="10.0" y="7.7" width="4.3" height="4.5" fill={`url(#${woodId})`} />
        <rect x="14.3" y="7.7" width="1.7" height="1.5" fill={`url(#${woodId})`} />
        <rect x="14.3" y="9.2" width="1.7" height="3.0" fill={isBlueprint ? `url(#${wetTileId})` : '#E3ECEB'} />

        {/* Front Porch Steps (2 steps down) & Rear Step at Back Door D5 */}
        <rect x="6.90" y="1.52" width="2.20" height="0.48" fill="#E6DCCA" stroke="#9A8F7D" strokeWidth="0.04" />
        <line x1="6.90" y1="1.76" x2="9.10" y2="1.76" stroke="#9A8F7D" strokeWidth="0.04" />
        <rect x="8.90" y="12.20" width="1.10" height="0.40" fill="#DDD7CB" stroke="#8C857A" strokeWidth="0.04" />

        {/* Open Porch & Garage Overhead Beam Lines */}
        <line x1="6.0" y1="2.0" x2="16.0" y2="2.0" stroke="#B8AFA0" strokeWidth="0.05" strokeDasharray="0.18 0.12" />
        <line x1="10.0" y1="2.0" x2="10.0" y2="3.3" stroke="#B8AFA0" strokeWidth="0.05" strokeDasharray="0.18 0.12" />
        <line x1="16.0" y1="2.0" x2="16.0" y2="7.7" stroke="#B8AFA0" strokeWidth="0.05" strokeDasharray="0.18 0.12" />

        {/* Interior Furniture (Aligned with latest 2D floor plan) */}
        <g opacity={isBlueprint ? 0.55 : 1}>
          {/* Home Office Bookshelf (West wall) & 2 Parallel Back-to-Back Desks (Facing North-South) */}
          <rect x="2.12" y="3.42" width="0.46" height="3.66" fill="#D5B895" stroke="#A68660" strokeWidth="0.04" />
          <rect x="3.45" y="4.55" width="1.60" height="0.70" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <rect x="3.45" y="5.25" width="1.60" height="0.70" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <line x1="3.45" y1="5.25" x2="5.05" y2="5.25" stroke="#5C4426" strokeWidth="0.035" />
          <circle cx="4.25" cy="4.18" r="0.22" fill="#A99E84" />
          <circle cx="4.25" cy="6.32" r="0.22" fill="#A99E84" />

          {/* Bath 2 Fixtures + Tempered Glass Shower Partition */}
          <rect x="2.14" y="7.34" width="1.00" height="1.22" fill="none" stroke="#0284C7" strokeWidth="0.04" strokeDasharray="0.1 0.06" />
          <line x1="3.14" y1="7.20" x2="3.14" y2="8.70" stroke="#0284C7" strokeWidth="0.06" />
          <rect x="3.45" y="7.30" width="0.44" height="0.58" rx="0.14" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.04" />
          <rect x="4.08" y="7.28" width="0.58" height="0.40" rx="0.04" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.04" />

          {/* Living Sofa, Round Coffee Table & TV Console (East wall against Garage) */}
          <rect x="6.68" y="4.38" width="0.88" height="2.25" fill="#DDD5C7" stroke="#A69B88" strokeWidth="0.04" rx="0.1" />
          <circle cx="8.15" cy="5.50" r="0.46" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.04" />
          <rect x="9.52" y="4.50" width="0.38" height="2.00" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" />

          {/* Dining Table (shifted slightly North for moved kitchen wall y=9.2) */}
          <rect x="7.25" y="7.35" width="1.65" height="0.90" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.06" />

          {/* Closed Kitchen 4x3m: Fridge at head of counter (NW), L-Shape Counter (West+South), Sink under W7, Stove, Washer at old fridge spot beside D5 */}
          <rect x="6.10" y="9.30" width="0.72" height="0.72" rx="0.06" fill="#F8FAFC" stroke="#475569" strokeWidth="0.04" />
          <text x="6.46" y="9.73" fontSize="0.20" fill="#334155" textAnchor="middle" fontWeight="700">
            ตู้เย็น
          </text>
          <polygon points="6.10,10.12 6.10,12.10 8.00,12.10 8.00,11.52 6.68,11.52 6.68,10.12" fill="#E5DFD3" stroke="#9E9587" strokeWidth="0.04" />
          <rect x="6.82" y="11.60" width="1.06" height="0.42" rx="0.04" fill="#F8FAFC" stroke="#64748B" strokeWidth="0.04" />
          <rect x="6.18" y="10.62" width="0.42" height="0.64" rx="0.04" fill="#F1F5F9" stroke="#64748B" strokeWidth="0.035" />
          <rect x="8.12" y="11.40" width="0.76" height="0.70" fill="#FFFFFF" stroke="#0284C7" strokeWidth="0.045" rx="0.06" />
          <text x="8.50" y="11.81" fontSize="0.20" fill="#0369A1" textAnchor="middle" fontWeight="700">
            ซักผ้า
          </text>
          <rect x="9.48" y="10.05" width="0.44" height="1.20" fill="#E8D7BE" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <text x="9.70" y="10.55" fontSize="0.16" fill="#4A3826" textAnchor="middle" fontWeight="700" transform="rotate(-90 9.70 10.55)">
            ตู้กาแฟ
          </text>

          {/* Storage Room Racks (washer moved to kitchen) */}
          <rect x="2.14" y="9.90" width="0.48" height="1.70" fill="#D6CFC2" stroke="#9E9587" strokeWidth="0.04" />

          {/* Master Bed, TV Console, Wardrobe 1.00m + 2.00m (Bath 1 West Wall) & Dressing Table (Bath 1 Alcove East) */}
          <rect x="10.85" y="9.95" width="1.95" height="2.12" fill="#EAE3D5" stroke="#B5A893" strokeWidth="0.04" rx="0.08" />
          <rect x="10.95" y="7.82" width="1.85" height="0.38" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <rect x="13.58" y="9.22" width="0.66" height="0.96" fill="#DEC198" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <text x="13.91" y="9.70" fontSize="0.20" fill="#4A3826" textAnchor="middle" fontWeight="600" transform="rotate(-90 13.91 9.70)">
            ตู้ 1.0ม.
          </text>
          <rect x="13.58" y="10.20" width="0.66" height="1.96" fill="#C9A87C" stroke="#8B6F4E" strokeWidth="0.05" rx="0.04" />
          <text x="13.91" y="11.18" fontSize="0.22" fill="#4A3826" textAnchor="middle" fontWeight="600" transform="rotate(-90 13.91 11.18)">
            ตู้เสื้อผ้า 2.00 ม.
          </text>
          <rect x="15.44" y="7.86" width="0.52" height="0.92" fill="#EDE0C8" stroke="#8B6F4E" strokeWidth="0.04" rx="0.04" />
          <circle cx="15.16" cy="8.32" r="0.17" fill="#A99E84" />

          {/* Master Bath 1 Fixtures (A-501 Mirrored: Vanity & WC East wall, Shower at South) */}
          <rect x="14.40" y="11.08" width="1.48" height="1.00" fill="none" stroke="#0284C7" strokeWidth="0.04" strokeDasharray="0.1 0.06" />
          <line x1="14.30" y1="11.00" x2="16.00" y2="11.00" stroke="#0284C7" strokeWidth="0.06" />
          <rect x="15.34" y="9.28" width="0.56" height="0.82" rx="0.04" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.04" />
          <rect x="15.30" y="10.33" width="0.60" height="0.44" rx="0.08" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.04" />

          {/* 2 Cars Outline */}
          <rect x="10.65" y="2.85" width="1.90" height="4.30" fill="none" stroke="#B5AFA4" strokeWidth="0.06" strokeDasharray="0.2 0.12" rx="0.35" />
          <rect x="13.45" y="2.85" width="1.90" height="4.30" fill="none" stroke="#B5AFA4" strokeWidth="0.06" strokeDasharray="0.2 0.12" rx="0.35" />
        </g>

        {/* Red Brick Solid Walls */}
        <g>
          {SOLID_WALLS.map((w, idx) => (
            <line
              key={`sw-${idx}`}
              x1={w.x1}
              y1={w.y1}
              x2={w.x2}
              y2={w.y2}
              stroke={isBlueprint ? '#292524' : '#44403C'}
              strokeWidth={isBlueprint ? '0.15' : '0.16'}
              strokeLinecap="square"
            />
          ))}
        </g>

        {/* Structural Concrete Columns (22 x 22 cm) */}
        <g fill={isBlueprint ? '#1C1917' : '#292524'} pointerEvents="none">
          <rect x="5.89" y="1.89" width="0.22" height="0.22" />
          <rect x="9.89" y="1.89" width="0.22" height="0.22" />
          <rect x="15.89" y="1.89" width="0.22" height="0.22" />
          <rect x="1.89" y="3.19" width="0.22" height="0.22" />
          <rect x="5.89" y="3.19" width="0.22" height="0.22" />
          <rect x="9.89" y="3.19" width="0.22" height="0.22" />
          <rect x="9.89" y="7.59" width="0.22" height="0.22" />
          <rect x="15.89" y="7.59" width="0.22" height="0.22" />
          <rect x="1.89" y="8.59" width="0.22" height="0.22" />
          <rect x="5.89" y="8.59" width="0.22" height="0.22" />
          <rect x="9.89" y="8.59" width="0.22" height="0.22" />
          <rect x="1.89" y="12.09" width="0.22" height="0.22" />
          <rect x="5.89" y="12.09" width="0.22" height="0.22" />
          <rect x="9.89" y="12.09" width="0.22" height="0.22" />
          <rect x="14.19" y="12.09" width="0.22" height="0.22" />
          <rect x="15.89" y="12.09" width="0.22" height="0.22" />
        </g>

        {/* Doors, Open Archway & Back Door D5 */}
        <g>
          {/* Open Archway (1.50m) */}
          <line x1="5.95" y1="7.2" x2="5.95" y2="8.7" stroke="#A8A29E" strokeWidth="0.04" strokeDasharray="0.14 0.10" />
          <line x1="6.05" y1="7.2" x2="6.05" y2="8.7" stroke="#A8A29E" strokeWidth="0.04" strokeDasharray="0.14 0.10" />

          {/* D1: Double Main Solid Wood Door (1.60m) */}
          <rect x="7.20" y="3.22" width="1.60" height="0.16" fill="#FAF7F2" />
          <line x1="7.20" y1="3.30" x2="7.20" y2="4.10" stroke="#B45309" strokeWidth="0.08" />
          <line x1="8.80" y1="3.30" x2="8.80" y2="4.10" stroke="#B45309" strokeWidth="0.08" />
          <path d="M 7.20 4.10 A 0.80 0.80 0 0 0 8.00 3.30" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />
          <path d="M 8.80 4.10 A 0.80 0.80 0 0 1 8.00 3.30" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />

          {/* D3-MB: Master Bedroom Single Door (0.90m) */}
          <line x1="10.0" y1="7.90" x2="10.90" y2="7.90" stroke="#B45309" strokeWidth="0.07" />
          <path d="M 10.90 7.90 A 0.90 0.90 0 0 1 10.0 8.80" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />

          {/* D3-ST: Storage Room Single Door (0.90m, right-hinged at x=5.85) */}
          <line x1="5.85" y1="8.70" x2="5.85" y2="9.60" stroke="#B45309" strokeWidth="0.07" />
          <path d="M 5.85 9.60 A 0.90 0.90 0 0 1 4.95 8.70" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />

          {/* D4-B1: Master Bath 1 Door (0.80m, left-hinged at x=14.45) */}
          <line x1="14.45" y1="9.20" x2="14.45" y2="10.00" stroke="#B45309" strokeWidth="0.07" />
          <path d="M 14.45 10.00 A 0.80 0.80 0 0 0 15.25 9.20" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />

          {/* D4-B2: Common Bath 2 Door (0.80m, bottom-hinged at y=8.65) */}
          <line x1="4.80" y1="8.65" x2="4.00" y2="8.65" stroke="#B45309" strokeWidth="0.07" />
          <path d="M 4.00 8.65 A 0.80 0.80 0 0 1 4.80 7.85" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />

          {/* D5: Kitchen Back Exterior Door (0.90m, right-hinged at x=9.90, outward swing) */}
          <rect x="9.00" y="12.12" width="0.90" height="0.16" fill="#FAF7F2" />
          <line x1="9.90" y1="12.20" x2="9.90" y2="13.10" stroke="#B45309" strokeWidth="0.07" />
          <path d="M 9.90 13.10 A 0.90 0.90 0 0 1 9.00 12.20" fill="none" stroke="#B45309" strokeWidth="0.035" strokeDasharray="0.1 0.08" />
        </g>

        {/* Glass Sliding Doors (D-OF 3.10m & D2 1.85m) */}
        <g>
          {GLASS_DOORS.map((g, idx) => (
            <line
              key={`gd-${idx}`}
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
              stroke="#0284C7"
              strokeWidth="0.14"
              strokeDasharray="0.25 0.08"
            />
          ))}
        </g>

        {/* All 16 Windows (W1-W8) Aligned with 2D Plan */}
        <g>
          {/* W1-A & W1-B (Living TV wall <-> Carport) */}
          <rect x="9.92" y="3.85" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
          <rect x="9.92" y="6.65" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />

          {/* W2 (Master North Arched Window) */}
          <rect x="10.35" y="7.62" width="0.90" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
          <path d="M 10.35 7.62 A 0.45 0.22 0 0 1 11.25 7.62" fill="none" stroke="#0D9488" strokeWidth="0.04" />

          {/* W3 (Master Alcove Sliding Window) */}
          <rect x="14.15" y="7.62" width="1.45" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />

          {/* W4 x3 (Office North Arched Windows) */}
          {[2.65, 3.65, 4.65].map((wx) => (
            <g key={`w4-${wx}`}>
              <rect x={wx} y="3.22" width="0.70" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
              <path d={`M ${wx} 3.22 A 0.35 0.20 0 0 1 ${wx + 0.70} 3.22`} fill="none" stroke="#0D9488" strokeWidth="0.04" />
            </g>
          ))}

          {/* W5-3 (Storage West Exterior Wall; W5-1/W5-2 removed) */}
          <rect x="1.92" y="9.05" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />

          {/* W5-4, W5-5 (Master South Wall — W5-5 beside bed clear of wardrobe/vanity) */}
          <rect x="10.30" y="12.12" width="0.50" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
          <rect x="12.85" y="12.12" width="0.50" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />

          {/* W6 (Storage South) & W7 (Kitchen Sink) */}
          <rect x="3.10" y="12.12" width="1.60" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
          <rect x="6.75" y="12.12" width="1.20" height="0.16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />

          {/* W8-B2 (Bath 2 West) & W8-B1 (Bath 1 East) */}
          <rect x="1.92" y="7.70" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
          <rect x="15.92" y="10.30" width="0.16" height="0.50" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.04" />
        </g>

        {/* Room Labels */}
        <g pointerEvents="none" opacity={isBlueprint ? 0.72 : 1}>
          <text x="4.0" y="6.1" fontSize={isBlueprint ? '0.37' : '0.44'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องทำงาน</text>
          <text x="4.0" y="6.52" fontSize={isBlueprint ? '0.26' : '0.30'} fill="#787166" textAnchor="middle">(4.00×3.90 ม.)</text>
          <text x="3.4" y="8.05" fontSize={isBlueprint ? '0.31' : '0.36'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องน้ำ 2</text>
          <text x="5.4" y="8.05" fontSize={isBlueprint ? '0.19' : '0.22'} fill="#787166" textAnchor="middle">โถงโค้ง</text>
          <text x="3.8" y="10.3" fontSize={isBlueprint ? '0.37' : '0.44'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องเก็บของ</text>
          <text x="3.8" y="10.72" fontSize={isBlueprint ? '0.26' : '0.30'} fill="#787166" textAnchor="middle">(4.00×3.50 ม.)</text>
          <text x="8.0" y="2.75" fontSize={isBlueprint ? '0.31' : '0.36'} fill="#5C554C" textAnchor="middle" fontWeight="500">เฉลียง (เปิดโล่ง)</text>
          <text x="8.0" y="6.45" fontSize={isBlueprint ? '0.37' : '0.44'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">โถงรับแขก & ทานอาหาร</text>
          <text x="8.0" y="10.05" fontSize={isBlueprint ? '0.34' : '0.40'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องครัวปิด</text>
          <text x="8.0" y="10.38" fontSize={isBlueprint ? '0.24' : '0.28'} fill="#787166" textAnchor="middle">(4.00×3.00 ม.)</text>
          <text x="13.0" y="4.95" fontSize={isBlueprint ? '0.42' : '0.50'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">โรงจอดรถ 2 คัน</text>
          <text x="11.85" y="9.15" fontSize={isBlueprint ? '0.37' : '0.44'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องนอนใหญ่</text>
          <text x="15.15" y="10.85" fontSize={isBlueprint ? '0.30' : '0.35'} fill={isBlueprint ? '#78716C' : '#4A443D'} textAnchor="middle" fontWeight="600">ห้องน้ำ 1</text>
        </g>
      </g>

      {/* Layer 5+: Custom Overlays (FOV, Conduits, Outlets, Switches, Cameras, Room Hitboxes) */}
      {children}

      {/* Setback & Plot Dimension Callouts (Plot View Only) */}
      {!isHouseView && (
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
      )}
    </svg>
  );
}
