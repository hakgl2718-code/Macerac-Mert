import React, { useState } from 'react';
import { GraphicsQuality, HudSnapshot } from '../game/HatayGameEngine';
import { FAST_TRAVEL_POINTS, MISSIONS } from '../game/worldData';
import { AntakyaRadar } from './AntakyaRadar';
import { MobileControls } from './MobileControls';

interface GameHudProps {
  hud: HudSnapshot;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onCycleRadio: () => void;
  onMove: (moveX: number, moveZ: number, sprint: boolean) => void;
  onJump: () => void;
  onVehicleToggle: () => void;
  onInteract: () => void;
  onDrive: (throttle: number, steer: number, handbrake: boolean) => void;
  onCloseShop: () => void;
  onAddToCart: (productId: string) => void;
  onRemoveFromCart: (productId: string) => void;
  onCheckoutCart: () => void;
  onToggleHomeTv: () => void;
  onSleepAtHome: () => void;
  onFastTravel: (pointId: string) => void;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
}

const PhoneIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current" strokeWidth="2.1">
    <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
    <line x1="10" y1="5.5" x2="14" y2="5.5" strokeLinecap="round" />
    <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const VolumeIcon: React.FC<{ muted: boolean }> = ({ muted }) => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2.2">
    <path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" />
    {muted ? (
      <path d="M22 9l-6 6M16 9l6 6" strokeLinecap="round" />
    ) : (
      <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" strokeLinecap="round" />
    )}
  </svg>
);

const PauseIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

const QUALITY_OPTIONS: { id: GraphicsQuality; label: string }[] = [
  { id: 'medium', label: 'Orta' },
  { id: 'high', label: 'Yüksek' },
  { id: 'ultra', label: '1080p–4K' },
];

const GraphicsQualitySelector: React.FC<{
  value: GraphicsQuality;
  onChange: (q: GraphicsQuality) => void;
  compact?: boolean;
}> = ({ value, onChange, compact = false }) => (
  <div
    data-testid="graphics-quality-selector"
    className={`pointer-events-auto flex items-center justify-between gap-2 rounded-lg bg-[#14100c]/92 border border-[#c59b47]/60 ${
      compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
    }`}
  >
    <span className="text-[11px] font-bold uppercase tracking-wider text-[#e7dcc8] shrink-0">
      Grafik
    </span>
    <div className="flex items-center gap-1">
      {QUALITY_OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            data-testid={`quality-${opt.id}`}
            onClick={(e) => {
              e.currentTarget.blur();
              onChange(opt.id);
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-extrabold transition-colors cursor-pointer ${
              active
                ? 'bg-[#d97706] text-[#14100c]'
                : 'bg-[#2a2118] hover:bg-[#3a2e22] text-[#e7dcc8]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  </div>
);

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  onStart,
  onResume,
  onRestart,
  onReturnTitle,
  onToggleMute,
  onTogglePause,
  onCycleRadio,
  onMove,
  onJump,
  onVehicleToggle,
  onInteract,
  onDrive,
  onCloseShop,
  onAddToCart,
  onRemoveFromCart,
  onCheckoutCart,
  onToggleHomeTv,
  onSleepAtHome,
  onFastTravel,
  onChangeGraphicsQuality,
}) => {
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneTab, setPhoneTab] = useState<'all' | 'landmark' | 'market' | 'street'>('all');
  // 1. TITLE SCREEN (Mobile-First Touch Entry + Live World Flyover)
  if (hud.phase === 'title') {
    return (
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-5 sm:p-8">
        <div className="max-w-lg mt-2 sm:mt-5 flex flex-col items-start gap-3.5">
          <svg
            viewBox="0 0 640 228"
            className="w-full max-w-[340px] sm:max-w-[500px] drop-shadow-[0_6px_16px_rgba(0,0,0,0.82)]"
            aria-label="Kadim Şehir Antakya Sokaklarında Maceracı Mert"
          >
            <rect x="4" y="8" width="112" height="32" rx="4" fill="#f8fafc" stroke="#14100c" strokeWidth="4" />
            <rect x="4" y="8" width="24" height="32" rx="3" fill="#1d4ed8" />
            <text x="16" y="29" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="sans-serif">
              TR
            </text>
            <text x="70" y="30" textAnchor="middle" fill="#111827" fontSize="18" fontWeight="900" fontFamily="monospace">
              31 HTY
            </text>
            <text
              x="128"
              y="30"
              fill="#fef08a"
              stroke="#14100c"
              strokeWidth="4"
              paintOrder="stroke fill"
              fontSize="16"
              fontWeight="900"
              fontFamily="'Segoe UI', sans-serif"
              letterSpacing="1.5"
            >
              KEŞİF VE YAŞAM MACERASI
            </text>

            <text
              x="4"
              y="88"
              fill="#f8fafc"
              stroke="#14100c"
              strokeWidth="9"
              paintOrder="stroke fill"
              fontSize="44"
              fontWeight="900"
              fontFamily="Impact, 'Arial Black', sans-serif"
              letterSpacing="1.4"
            >
              KADİM ŞEHİR ANTAKYA
            </text>
            <text
              x="4"
              y="136"
              fill="#fef08a"
              stroke="#14100c"
              strokeWidth="8"
              paintOrder="stroke fill"
              fontSize="38"
              fontWeight="900"
              fontFamily="Impact, 'Arial Black', sans-serif"
              letterSpacing="1.4"
            >
              SOKAKLARINDA
            </text>
            <text
              x="4"
              y="198"
              fill="#f59e0b"
              stroke="#14100c"
              strokeWidth="10"
              paintOrder="stroke fill"
              fontSize="60"
              fontWeight="900"
              fontFamily="Impact, 'Arial Black', sans-serif"
              letterSpacing="2"
            >
              MACERACI MERT
            </text>
            <line x1="6" y1="214" x2="420" y2="214" stroke="#d91e2a" strokeWidth="5" strokeLinecap="round" />
          </svg>

          <p className="text-[#f8fafc] text-xs sm:text-sm font-semibold max-w-md gta-text-stroke-sm leading-relaxed">
            Maceracı Mert ile tarihi Antakya sokaklarını, mahallelerini, çarşı esnafını ve günlük şehir hayatını özgürce keşfet.
          </p>

          <div className="flex items-center gap-3 pointer-events-auto">
            <button
              type="button"
              data-start="true"
              data-testid="start-game-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="px-7 py-3.5 min-h-[52px] rounded-lg bg-[#d97706] hover:bg-[#f59e0b] active:translate-y-0.5 text-[#14100c] font-gta-display text-2xl tracking-wider uppercase border-2 border-[#14100c] shadow-[0_5px_0_#14100c] transition-colors cursor-pointer"
            >
              MACERAYA BAŞLA
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? 'Sesi Aç' : 'Sesi Kapat'}
              className="w-[52px] h-[52px] rounded-lg bg-[#1a140f]/90 text-[#f7e7c4] border-2 border-[#c59b47]/60 shadow-lg flex items-center justify-center cursor-pointer"
            >
              <VolumeIcon muted={hud.muted} />
            </button>
          </div>
        </div>

        {/* Single flat mobile touch control-hint line + graphics preset selector */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="text-[#f8fafc] text-xs sm:text-sm font-semibold tracking-wide gta-text-stroke-sm">
            Dokunmatik Analog · Ekranı Kaydırarak Kamera · Gaz & Fren Pedalları · Sağ Üst Telefon ile Hızlı Işınlanma
          </div>
          <div className="flex flex-col items-end gap-2">
            <GraphicsQualitySelector
              value={hud.graphicsQuality}
              onChange={onChangeGraphicsQuality}
              compact
            />
          </div>
        </div>
      </div>
    );
  }

  // 2. PLAYING HUD (Mobile-First Perimeter Layout: Top Radar/Stats + Bottom Touch Controls)
  if (hud.phase === 'playing') {
    const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
    const stamPct = Math.max(0, Math.min(100, hud.stamina));
    const carHpPct = Math.max(0, Math.min(100, (hud.vehicleHp / Math.max(1, hud.vehicleMaxHp)) * 100));

    const marketPoints = FAST_TRAVEL_POINTS.filter((p) => p.category === 'market');
    const landmarkPoints = FAST_TRAVEL_POINTS.filter((p) => p.category === 'landmark');
    const streetPoints = FAST_TRAVEL_POINTS.filter((p) => p.category === 'street');

    return (
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
        {/* TOP ROW: Top-Left Radar & Music | Top-Right Peaceful Stats, Phone & Utility */}
        <div className="flex items-start justify-between gap-2">
          {/* Top-Left: Compact Antakya Radar + 24h Clock + Regional Music */}
          <div className="flex flex-col items-start gap-1.5">
            <AntakyaRadar hud={hud} />

            <div
              data-testid="clock-readout"
              className="px-2.5 py-0.5 rounded bg-[#14100c]/88 border border-[#c59b47]/50 text-[11px] font-bold text-[#fef08a] tabular-nums shadow flex items-center gap-1.5"
            >
              <span>{hud.isNight ? '☾' : '☀'}</span>
              <span>{hud.clockText}</span>
              <span className="text-[#d6c7b2] font-semibold">· {hud.timePhaseLabel}</span>
            </div>

            {hud.currentMusicTitle && !hud.muted && (
              <div
                data-testid="music-readout"
                className="max-w-[205px] px-2.5 py-0.5 rounded bg-[#14100c]/88 border border-[#c59b47]/45 text-[10px] font-bold text-[#fde68a] truncate shadow"
              >
                ♪ {hud.currentMusicTitle}
              </div>
            )}

            {hud.inVehicle && (
              <button
                type="button"
                aria-label="Radyo Değiştir"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onCycleRadio();
                }}
                className="pointer-events-auto px-2.5 py-1.5 rounded bg-[#14100c]/90 border border-[#c59b47]/60 text-[11px] text-[#f7e7c4] font-bold shadow cursor-pointer"
              >
                ♪ {hud.radioName}
              </button>
            )}
          </div>

          {/* Top-Right: Phone Toggle + Utility Buttons + Health/Energy Bars */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
              <button
                type="button"
                tabIndex={-1}
                data-testid="phone-toggle-btn"
                aria-label="Telefon Ekranı"
                aria-expanded={phoneOpen}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPhoneOpen((prev) => !prev);
                }}
                className={`h-11 px-2.5 sm:px-3 rounded-lg border text-xs font-bold tracking-wide flex items-center gap-1.5 shadow cursor-pointer transition-colors ${
                  phoneOpen
                    ? 'bg-[#0284c7] border-[#bae6fd] text-[#ffffff]'
                    : 'bg-[#14100c]/90 border-[#38bdf8]/65 text-[#e0f2fe] hover:bg-[#1e293b]'
                }`}
              >
                <PhoneIcon />
                <span>TELEFON</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label={hud.muted ? 'Sesi Aç' : 'Sesi Kapat'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                className="w-11 h-11 rounded-lg bg-[#14100c]/90 border border-[#c59b47]/60 text-[#f7e7c4] flex items-center justify-center cursor-pointer"
              >
                <VolumeIcon muted={hud.muted} />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Oyunu Duraklat"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPhoneOpen(false);
                  onTogglePause();
                }}
                className="w-11 h-11 rounded-lg bg-[#14100c]/90 border border-[#c59b47]/60 text-[#f7e7c4] flex items-center justify-center cursor-pointer"
              >
                <PauseIcon />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black tracking-wider uppercase text-[#f8fafc] gta-text-stroke-sm">
                CAN
              </span>
              <div className="w-24 sm:w-32 h-3 bg-[#14100c] border-2 border-[#14100c] rounded-sm overflow-hidden shadow">
                <div
                  className="h-full bg-[#22c55e] transition-[width] duration-150"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black tracking-wider uppercase text-[#f8fafc] gta-text-stroke-sm">
                ENERJİ
              </span>
              <div className="w-24 sm:w-32 h-2.5 bg-[#14100c] border-2 border-[#14100c] rounded-sm overflow-hidden shadow">
                <div
                  className="h-full bg-[#38bdf8] transition-[width] duration-100"
                  style={{ width: `${stamPct}%` }}
                />
              </div>
            </div>

            <div className="text-[10px] font-bold text-[#fef08a] uppercase tracking-wide gta-text-stroke-sm tabular-nums text-right">
              {hud.rankTitle} · {hud.completedMissionIds.length}/{MISSIONS.length} Görev
            </div>

            {hud.inVehicle && (
              <div className="mt-0.5 px-2.5 py-1.5 rounded bg-[#14100c]/90 border border-[#c59b47]/60 text-right shadow flex items-center gap-2.5">
                <div
                  title={`Hız Limiti: ${hud.speedLimitKmh} km/s`}
                  className={`w-9 h-9 rounded-full bg-[#f8fafc] border-[3px] flex items-center justify-center font-black text-sm tabular-nums shadow ${
                    hud.speedKmh > hud.speedLimitKmh + 5 ? 'border-[#dc2626] text-[#dc2626]' : 'border-[#b91c1c] text-[#111827]'
                  }`}
                >
                  {hud.speedLimitKmh}
                </div>
                <div>
                  <div
                    data-testid="speed-readout"
                    className={`font-gta-display text-xl tabular-nums leading-none ${
                      hud.speedKmh > hud.speedLimitKmh + 5 ? 'text-[#f87171]' : 'text-[#f8fafc]'
                    }`}
                  >
                    {hud.speedKmh} <span className="text-xs text-[#f59e0b]">KM/S</span>
                  </div>
                  <div className="text-[10px] font-bold text-[#93c5fd] font-mono mt-0.5">
                    {hud.vehiclePlate}
                  </div>
                  <div className="w-24 h-1.5 bg-[#292018] rounded-full overflow-hidden mt-1 ml-auto">
                    <div className="h-full bg-[#22c55e]" style={{ width: `${carHpPct}%` }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT-CORNER PHONE MENU ("TELEFON EKRANI") FOR ONE-TAP FAST TRAVEL */}
        {phoneOpen && (
          <div
            data-testid="phone-menu"
            className="fixed right-3 top-[64px] sm:right-4 sm:top-[68px] z-20 pointer-events-auto w-[238px] sm:w-[264px] max-h-[58vh] flex flex-col rounded-2xl bg-[#0f172a] border-2 border-[#38bdf8]/80 shadow-[0_18px_42px_rgba(0,0,0,0.75)] text-[#f8fafc] overflow-hidden"
          >
            {/* Smartphone Top Bezel */}
            <div className="px-3 py-2 bg-[#0b1120] border-b border-[#1e293b] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#bae6fd]">
                  TELEFON · {hud.clockText}
                </span>
              </div>
              <button
                type="button"
                aria-label="Telefonu Kapat"
                onClick={() => setPhoneOpen(false)}
                className="w-6 h-6 rounded-md bg-[#1e293b] hover:bg-[#334155] text-xs font-bold text-[#cbd5e1] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="px-3 py-2 bg-[#162033] border-b border-[#1e293b]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                Hatay Hızlı Ulaşım · Konum Seç
              </div>
              <div className="text-xs font-semibold text-[#e2e8f0] truncate mt-0.5">
                Şu an: {hud.districtName}
              </div>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {(
                  [
                    { id: 'all', label: 'Tümü' },
                    { id: 'landmark', label: 'Kurum' },
                    { id: 'market', label: 'Market' },
                    { id: 'street', label: 'Cadde' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPhoneTab(tab.id)}
                    className={`py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                      phoneTab === tab.id
                        ? 'bg-[#0284c7] text-[#ffffff]'
                        : 'bg-[#0f172a] text-[#94a3b8] hover:text-[#e2e8f0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2.5">
              {(phoneTab === 'all' || phoneTab === 'landmark') && (
                <div>
                  <div className="px-1.5 pb-1 text-[10px] font-black uppercase tracking-wider text-[#4ade80]">
                    Kurumlar, Çarşı & Pazar
                  </div>
                  <div className="flex flex-col gap-1">
                    {landmarkPoints.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        data-testid={`fast-travel-${pt.id}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setPhoneOpen(false);
                          onFastTravel(pt.id);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-xl bg-[#1e293b] hover:bg-[#0284c7] border border-[#334155] hover:border-[#7dd3fc] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#f8fafc] truncate">{pt.label}</div>
                          <div className="text-[10px] text-[#94a3b8] truncate">{pt.subtitle}</div>
                        </div>
                        <span className="text-[11px] font-bold text-[#4ade80] shrink-0">GİT →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(phoneTab === 'all' || phoneTab === 'market') && (
                <div>
                  <div className="px-1.5 pb-1 text-[10px] font-black uppercase tracking-wider text-[#fbbf24]">
                    Marketler
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {marketPoints.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        data-testid={`fast-travel-${pt.id}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setPhoneOpen(false);
                          onFastTravel(pt.id);
                        }}
                        className="text-left px-2.5 py-2 rounded-xl bg-[#1e293b] hover:bg-[#0284c7] border border-[#334155] hover:border-[#7dd3fc] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-black text-[#ffffff] leading-tight">{pt.label}</div>
                        <div className="text-[10px] text-[#94a3b8] truncate mt-0.5">{pt.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(phoneTab === 'all' || phoneTab === 'street') && (
                <div>
                  <div className="px-1.5 pb-1 text-[10px] font-black uppercase tracking-wider text-[#38bdf8]">
                    Caddeler & Asi Nehri
                  </div>
                  <div className="flex flex-col gap-1">
                    {streetPoints.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        data-testid={`fast-travel-${pt.id}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setPhoneOpen(false);
                          onFastTravel(pt.id);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-xl bg-[#1e293b] hover:bg-[#0284c7] border border-[#334155] hover:border-[#7dd3fc] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#f8fafc] truncate">{pt.label}</div>
                          <div className="text-[10px] text-[#94a3b8] truncate">{pt.subtitle}</div>
                        </div>
                        <span className="text-[11px] font-bold text-[#7dd3fc] shrink-0">GİT →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOTTOM: MISSION/TOAST STRIP (on mobile) + CONTEXT PROMPT + TOUCH CONTROLS */}
        <div className="flex flex-col items-center gap-2">
          <div className="sm:fixed sm:top-3 sm:left-1/2 sm:-translate-x-1/2 flex flex-col items-center gap-1.5 w-full max-w-[300px] sm:max-w-xs pointer-events-none">
            {hud.activeMission && (
              <div className="w-full px-3 py-1.5 rounded bg-[#14100c]/90 border-l-4 border-[#f59e0b] shadow">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-[#f59e0b]">
                  <span>GÖREV</span>
                  <span className="tabular-nums text-[#fef08a]">{hud.activeMission.timeRemaining} sn</span>
                </div>
                <div className="text-xs font-bold text-[#f8fafc] truncate">{hud.activeMission.title}</div>
                <div className="text-[10px] text-[#d6c7b2]">{hud.activeMission.progressText}</div>
              </div>
            )}

            {hud.toastText && (
              <div
                data-testid="location-toast"
                className="px-3 py-1 rounded bg-[#14100c]/92 border border-[#f59e0b]/70 text-[#fef08a] text-xs font-bold shadow text-center"
              >
                {hud.toastText}
              </div>
            )}
          </div>

          {hud.inHome && !hud.inVehicle && (
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                data-testid="home-tv-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleHomeTv();
                }}
                className="px-3.5 py-2 rounded-lg bg-[#1e3a5f] hover:bg-[#2563eb] border-2 border-[#93c5fd]/70 text-[#f8fafc] text-xs font-bold shadow-lg cursor-pointer"
              >
                {hud.homeTvOn ? 'TV KAPAT' : 'TV İZLE'}
              </button>
              <button
                type="button"
                data-testid="home-sleep-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSleepAtHome();
                }}
                className="px-3.5 py-2 rounded-lg bg-[#d97706] hover:bg-[#f59e0b] border-2 border-[#14100c] text-[#14100c] text-xs font-black shadow-lg cursor-pointer"
              >
                YAT & UYU (+7 SAAT)
              </button>
            </div>
          )}

          {hud.promptText && (
            <div className="px-3 py-1 rounded bg-[#14100c]/88 border border-[#f59e0b]/80 text-[#f8fafc] text-xs font-bold shadow">
              {hud.promptText}
            </div>
          )}

          <MobileControls
            hud={hud}
            onMove={onMove}
            onJump={onJump}
            onVehicleToggle={onVehicleToggle}
            onInteract={onInteract}
            onDrive={onDrive}
          />
        </div>

        {/* INTERACTIVE MARKET REYONLARI & POS KASA MODAL */}
        {hud.shopModalOpen && hud.activeShop && (
          <div className="fixed inset-0 z-30 bg-[#0d0a07]/75 flex items-center justify-center p-3 sm:p-4 pointer-events-auto">
            <div
              data-testid="shop-checkout-modal"
              className="w-full max-w-md max-h-[88vh] flex flex-col rounded-xl bg-[#1a140f] border-2 border-[#c59b47] shadow-[0_20px_50px_rgba(0,0,0,0.9)] text-[#f8fafc] overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 bg-[#120d09] border-b border-[#3a2e22]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#f59e0b]">
                    REYONLAR & BARKOD KASA
                  </div>
                  <h3 className="font-gta-display text-xl tracking-wide text-[#f8fafc]">
                    {hud.activeShop.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCloseShop}
                  className="px-2.5 py-1.5 rounded bg-[#2a2118] border border-[#c59b47]/50 text-xs font-bold text-[#f7e7c4] cursor-pointer"
                >
                  KAPAT
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {hud.activeShop.products.map((prod) => {
                  const inCart = hud.shoppingCart.find((c) => c.product.id === prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#120d09] border border-[#3a2e22]"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-[#93c5fd]">
                          {prod.category} · {prod.brand}
                        </div>
                        <div className="text-sm font-bold text-[#f8fafc] truncate">{prod.name}</div>
                        <div className="text-[11px] text-[#d6c7b2]">
                          +{prod.healAmount} Can · +{prod.staminaAmount} Enerji
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {inCart && (
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(prod.id)}
                            className="w-7 h-7 rounded bg-[#291717] border border-[#ef4444]/60 text-xs font-bold text-[#fca5a5] cursor-pointer"
                          >
                            -
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`add-cart-${prod.id}`}
                          onClick={() => onAddToCart(prod.id)}
                          className="px-2.5 py-1.5 rounded bg-[#d97706] hover:bg-[#f59e0b] text-[#14100c] text-xs font-black cursor-pointer"
                        >
                          {inCart ? `Sepet (${inCart.qty}) +` : 'Sepete Ekle'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-[#120d09] border-t border-[#3a2e22] flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase text-[#a89882]">KASA SEPETİ</div>
                  <div className="text-sm font-black text-[#f8fafc] tabular-nums">
                    {hud.shoppingCart.reduce((acc, c) => acc + c.qty, 0)} Ürün Seçildi
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="checkout-pos-btn"
                  disabled={hud.shoppingCart.length === 0}
                  onClick={onCheckoutCart}
                  className="px-4 py-2.5 rounded-lg bg-[#16a34a] hover:bg-[#22c55e] disabled:opacity-45 text-[#ffffff] font-black text-xs uppercase tracking-wider border border-[#bbf7d0]/40 shadow cursor-pointer"
                >
                  SEPETİ ONAYLA & AL
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. PAUSE OR VICTORY / RECOVERY MODAL
  const isPause = hud.phase === 'paused';
  const isVictory = hud.outcome === 'victory';

  return (
    <div className="fixed inset-0 z-30 bg-[#0d0a07]/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg bg-[#1a140f] border-2 border-[#c59b47] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-[#f8fafc]">
        <div className="text-xs font-bold uppercase tracking-widest text-[#f59e0b]">
          {isPause
            ? 'MACERACI MERT · MOLA'
            : isVictory
            ? 'KADİM ANTAKYA GEZGİNİ'
            : 'DİNLENME MOLASI'}
        </div>
        <h2 className="font-gta-display text-2xl sm:text-3xl mt-1 tracking-wide text-[#f8fafc]">
          {isPause
            ? 'ANTAKYA MOLASI'
            : isVictory
            ? 'MACERACI MERT EFSANESİ!'
            : 'DİNLENME NOKTASI'}
        </h2>
        <p className="text-sm text-[#d6c7b2] mt-1.5">
          {isPause
            ? 'Kadim Antakya sokaklarında çayını yudumla, hazır olduğunda keşfe devam et.'
            : isVictory
            ? 'Maceracı Mert ile tüm Antakya keşif görevlerini başarıyla tamamladın!'
            : 'Enerjini topladın, Maceracı Mert ile yeniden Antakya sokaklarına çıkabilirsin.'}
        </p>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="p-2.5 rounded bg-[#120d09] border border-[#3a2e22]">
            <div className="text-[10px] uppercase tracking-wider text-[#a89882]">Saat</div>
            <div className="text-lg font-black text-[#38bdf8] tabular-nums mt-0.5">{hud.clockText}</div>
          </div>
          <div className="p-2.5 rounded bg-[#120d09] border border-[#3a2e22]">
            <div className="text-[10px] uppercase tracking-wider text-[#a89882]">Saygınlık</div>
            <div className="text-lg font-black text-[#facc15] tabular-nums mt-0.5">{hud.respect}</div>
          </div>
          <div className="p-2.5 rounded bg-[#120d09] border border-[#3a2e22]">
            <div className="text-[10px] uppercase tracking-wider text-[#a89882]">Görev</div>
            <div className="text-lg font-black text-[#f8fafc] tabular-nums mt-0.5">
              {hud.completedMissionIds.length}/{MISSIONS.length}
            </div>
          </div>
        </div>

        {isPause && (
          <div className="mt-4">
            <GraphicsQualitySelector
              value={hud.graphicsQuality}
              onChange={onChangeGraphicsQuality}
            />
          </div>
        )}

        <div className="flex flex-col gap-2.5 mt-5">
          {isPause ? (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onResume();
              }}
              className="w-full py-3 min-h-[48px] rounded bg-[#d97706] hover:bg-[#f59e0b] text-[#14100c] font-gta-display text-xl tracking-wider uppercase cursor-pointer"
            >
              DEVAM ET
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="w-full py-3 min-h-[48px] rounded bg-[#d97706] hover:bg-[#f59e0b] text-[#14100c] font-gta-display text-xl tracking-wider uppercase cursor-pointer"
            >
              TEKRAR OYNA
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {isPause && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRestart();
                }}
                className="py-2.5 min-h-[44px] rounded bg-[#2a2118] border border-[#c59b47]/50 text-sm font-bold text-[#f7e7c4] cursor-pointer"
              >
                Yeniden Başlat
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onReturnTitle();
              }}
              className={`${isPause ? '' : 'col-span-2'} py-2.5 min-h-[44px] rounded bg-[#2a2118] border border-[#c59b47]/50 text-sm font-bold text-[#f7e7c4] cursor-pointer`}
            >
              Ana Menü
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
