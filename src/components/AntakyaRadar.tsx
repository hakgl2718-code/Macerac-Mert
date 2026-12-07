import React from 'react';
import {
  BRIDGES,
  CIVIC_LANDMARKS,
  ENTERABLE_SHOPS,
  FOOD_STALLS,
  MOSQUES,
  OVERPASSES,
  RIVER_X_MAX,
  RIVER_X_MIN,
  ROADS,
  ROUNDABOUTS,
  SANAYI_ZONE,
  SEA_X_START,
  UNDERPASSES,
} from '../game/worldData';
import { HudSnapshot } from '../game/HatayGameEngine';

interface AntakyaRadarProps {
  hud: HudSnapshot;
}

export const AntakyaRadar: React.FC<AntakyaRadarProps> = ({ hud }) => {
  const size = 124;
  const center = size / 2;
  const scale = 0.52; // Expanded Hatay map scale (shows ~238m diameter around player)
  const toRadar = (wx: number, wz: number) => ({
    x: center + (wx - hud.playerPos.x) * scale,
    y: center + (wz - hud.playerPos.z) * scale,
  });

  const riverTopLeft = toRadar(RIVER_X_MIN, -200);
  const riverWidth = (RIVER_X_MAX - RIVER_X_MIN) * scale;
  const sanayiPt = toRadar(SANAYI_ZONE.pos.x, SANAYI_ZONE.pos.z);
  const targetPt = hud.missionTargetPos ? toRadar(hud.missionTargetPos.x, hud.missionTargetPos.z) : null;

  let clampedTarget: { x: number; y: number } | null = null;
  if (targetPt) {
    const dx = targetPt.x - center;
    const dy = targetPt.y - center;
    const dist = Math.hypot(dx, dy);
    const maxR = center - 9;
    if (dist > maxR && dist > 0.001) {
      clampedTarget = {
        x: center + (dx / dist) * maxR,
        y: center + (dy / dist) * maxR,
      };
    } else {
      clampedTarget = targetPt;
    }
  }

  const clampedHome = (() => {
    const pt = toRadar(hud.homePos.x, hud.homePos.z);
    const dx = pt.x - center;
    const dy = pt.y - center;
    const dist = Math.hypot(dx, dy);
    const maxR = center - 9;
    if (dist > maxR && dist > 0.001) {
      return { x: center + (dx / dist) * maxR, y: center + (dy / dist) * maxR };
    }
    return pt;
  })();

  const yawDeg = (-hud.playerPos.yaw * 180) / Math.PI + 180;

  return (
    <div className="flex flex-col items-start gap-1 select-none">
      <div
        className="relative w-[106px] h-[106px] sm:w-[124px] sm:h-[124px] rounded-full overflow-hidden border-[3px] border-[#1a140f] shadow-[0_6px_18px_rgba(0,0,0,0.75)]"
        style={{ backgroundColor: '#6d624d' }}
      >
        <svg className="w-full h-full" viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <clipPath id="radarClip">
              <circle cx={center} cy={center} r={center - 2} />
            </clipPath>
          </defs>

          <g clipPath="url(#radarClip)">
            {/* Akdeniz / Antakya Batı Kıyısı */}
            <rect
              x={toRadar(SEA_X_START - 400, -1000).x}
              y={0}
              width={400 * scale}
              height={size}
              fill="#195d75"
            />

            {/* Asi Nehri River */}
            <rect
              x={riverTopLeft.x}
              y={0}
              width={riverWidth}
              height={size}
              fill="#1b7a8c"
            />

            {/* Road Network */}
            {ROADS.map((r, i) => {
              if (r.axis === 'x') {
                const p1 = toRadar(r.min, r.coord);
                const p2 = toRadar(r.max, r.coord);
                return (
                  <line
                    key={`rx-${i}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#2a2d34"
                    strokeWidth={r.halfWidth * 2 * scale}
                  />
                );
              }
              const p1 = toRadar(r.coord, r.min);
              const p2 = toRadar(r.coord, r.max);
              return (
                <line
                  key={`rz-${i}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#2a2d34"
                  strokeWidth={r.halfWidth * 2 * scale}
                />
              );
            })}

            {/* Asi Bridges */}
            {BRIDGES.map((b) => {
              const p1 = toRadar(b.xMin, b.zCenter);
              const p2 = toRadar(b.xMax, b.zCenter);
              return (
                <line
                  key={b.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#d6c4ac"
                  strokeWidth={b.halfWidth * 1.8 * scale}
                />
              );
            })}

            {/* Overpasses (Üst Geçit) & Dal-Çık Underpasses (Alt Geçit) */}
            {OVERPASSES.map((op) => {
              const p1 = toRadar(op.axis === 'x' ? op.min : op.coord, op.axis === 'x' ? op.coord : op.min);
              const p2 = toRadar(op.axis === 'x' ? op.max : op.coord, op.axis === 'x' ? op.coord : op.max);
              return (
                <line
                  key={op.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#a8a29e"
                  strokeWidth={op.halfWidth * 1.7 * scale}
                />
              );
            })}
            {UNDERPASSES.map((up) => {
              const p1 = toRadar(up.axis === 'x' ? up.min : up.coord, up.axis === 'x' ? up.coord : up.min);
              const p2 = toRadar(up.axis === 'x' ? up.max : up.coord, up.axis === 'x' ? up.coord : up.max);
              return (
                <line
                  key={up.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#0284c7"
                  strokeDasharray="3 2"
                  strokeWidth={up.halfWidth * 1.5 * scale}
                />
              );
            })}

            {/* Roundabouts (Köprübaşı Atatürk Anıtı & Honda Kavşağı) */}
            {ROUNDABOUTS.map((rb) => {
              const pt = toRadar(rb.x, rb.z);
              return (
                <g key={rb.id} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r={rb.outerRadius * scale} fill="#2a2d34" />
                  <circle r={rb.islandRadius * scale} fill="#3f6212" stroke="#e2d7c5" strokeWidth={0.8} />
                  <circle r={1.8} fill="#facc15" />
                </g>
              );
            })}

            {/* Mosques (Camiler) */}
            {MOSQUES.map((m) => {
              const pt = toRadar(m.x, m.z);
              return (
                <g key={m.id} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r={4.4} fill="#15803d" stroke="#facc15" strokeWidth={1.3} />
                  <circle r={1.5} fill="#facc15" />
                </g>
              );
            })}

            {/* Sanayi Repair Garage Icon */}
            <circle cx={sanayiPt.x} cy={sanayiPt.y} r={5} fill="#f59e0b" stroke="#111" strokeWidth={1.5} />

            {/* Off-Road Civic Landmarks, Hastane, İtfaiye, Uzun Çarşı & Hal Pazar */}
            {CIVIC_LANDMARKS.map((lm) => {
              const pt = toRadar(lm.x, lm.z);
              const fill =
                lm.kind === 'hastane'
                  ? '#ef4444'
                  : lm.kind === 'itfaiye'
                  ? '#f97316'
                  : lm.kind === 'orman'
                  ? '#22c55e'
                  : lm.kind === 'ptt_merkez' || lm.kind === 'ptt_sube'
                  ? '#facc15'
                  : lm.kind === 'uzun_carsi_pazar' || lm.kind === 'hal_pazar'
                  ? '#a855f7'
                  : '#38bdf8';
              return (
                <g key={lm.id} transform={`translate(${pt.x}, ${pt.y})`}>
                  <rect x={-4.5} y={-4.5} width={9} height={9} rx={2} fill={fill} stroke="#111" strokeWidth={1.2} />
                </g>
              );
            })}

            {/* Enterable Turkish Shops, Chain Supermarkets (BİM/ŞOK/A101/Migros) & Ali Kasabı */}
            {ENTERABLE_SHOPS.filter((s) => s.kind !== 'home').map((shop) => {
              const pt = toRadar(shop.x, shop.z);
              const fill =
                shop.kind === 'kasap'
                  ? '#dc2626'
                  : shop.kind === 'bim' || shop.kind === 'sok' || shop.kind === 'a101' || shop.kind === 'migros'
                  ? '#38bdf8'
                  : '#fb923c';
              return (
                <rect
                  key={shop.id}
                  x={pt.x - 4}
                  y={pt.y - 3}
                  width={8}
                  height={6}
                  fill={fill}
                  stroke="#111"
                  strokeWidth={1}
                />
              );
            })}

            {/* Player Home ("Kadir'in Evi") always visible on radar rim */}
            <g transform={`translate(${clampedHome.x}, ${clampedHome.y})`}>
              <polygon
                points="0,-5 5,0 3.5,0 3.5,4.5 -3.5,4.5 -3.5,0 -5,0"
                fill="#facc15"
                stroke="#14100c"
                strokeWidth={1.2}
              />
            </g>

            {/* Food & Beverage Stalls */}
            {FOOD_STALLS.map((fs) => {
              const pt = toRadar(fs.pos.x, fs.pos.z);
              return (
                <rect
                  key={fs.id}
                  x={pt.x - 2.5}
                  y={pt.y - 2.5}
                  width={5}
                  height={5}
                  fill="#ef4444"
                  stroke="#fff"
                  strokeWidth={0.8}
                />
              );
            })}

            {/* Nearby Vehicles */}
            {hud.vehiclePositions.map((vp, idx) => {
              const pt = toRadar(vp.x, vp.z);
              return <circle key={`v-${idx}`} cx={pt.x} cy={pt.y} r={2.5} fill="#e2e8f0" />;
            })}

            {/* Patrol Cruisers */}
            {hud.policePositions.map((pp, idx) => {
              const pt = toRadar(pp.x, pp.z);
              return (
                <circle
                  key={`p-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={3.2}
                  fill="#60a5fa"
                  stroke="#f8fafc"
                  strokeWidth={1}
                />
              );
            })}

            {/* Mission Start Markers (when no active mission) */}
            {!hud.activeMission &&
              hud.missionStartMarkers.map((mm) => {
                const pt = toRadar(mm.x, mm.z);
                return (
                  <circle
                    key={mm.id}
                    cx={pt.x}
                    cy={pt.y}
                    r={4.5}
                    fill="#22c55e"
                    stroke="#052e16"
                    strokeWidth={1.5}
                  />
                );
              })}

            {/* Active Mission Target Marker */}
            {clampedTarget && (
              <g transform={`translate(${clampedTarget.x}, ${clampedTarget.y})`}>
                <circle r={6} fill="#facc15" stroke="#111" strokeWidth={1.8} />
                <circle r={2} fill="#111" />
              </g>
            )}

            {/* Player Arrow */}
            <g transform={`translate(${center}, ${center}) rotate(${yawDeg})`}>
              <polygon
                points="0,-7 5,6 0,3 -5,6"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth={1.5}
              />
            </g>
          </g>

          {/* Outer Brass Rim */}
          <circle
            cx={center}
            cy={center}
            r={center - 2}
            fill="none"
            stroke="#c59b47"
            strokeWidth={2.5}
          />
        </svg>
      </div>

      {/* District & Street Name Label */}
      <div
        data-testid="street-readout"
        className="px-2.5 py-0.5 rounded bg-[#14100c]/85 border border-[#c59b47]/50 text-[#f7e7c4] shadow leading-tight"
      >
        <div className="text-[11px] font-bold tracking-wide uppercase">{hud.districtName}</div>
        <div className="text-[10px] font-semibold text-[#93c5fd] tracking-wide">{hud.streetName}</div>
      </div>
    </div>
  );
};
