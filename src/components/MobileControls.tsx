import React, { useRef, useState } from 'react';
import { computeJoystickVector } from '../game/rules';
import { HudSnapshot } from '../game/HatayGameEngine';

interface MobileControlsProps {
  hud: HudSnapshot;
  onMove: (moveX: number, moveZ: number, sprint: boolean) => void;
  onJump: () => void;
  onVehicleToggle: () => void;
  onInteract: () => void;
  onDrive: (throttle: number, steer: number, handbrake: boolean) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  onMove,
  onJump,
  onVehicleToggle,
  onInteract,
  onDrive,
}) => {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [sprinting, setSprinting] = useState(false);

  // Driving multi-touch state tracked via refs so simultaneous steering + gas never overwrites each other
  const driveState = useRef({ left: false, right: false, gas: false, brake: false, handbrake: false });
  const [activePedals, setActivePedals] = useState({
    left: false,
    right: false,
    gas: false,
    brake: false,
    handbrake: false,
  });

  const maxRadius = 44;

  const updateJoystickFromEvent = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const res = computeJoystickVector(clientX - cx, clientY - cy, maxRadius);
    setKnobOffset({ x: res.normX * maxRadius, y: res.normY * maxRadius });
    setSprinting(res.sprint);
    onMove(res.moveX, res.moveZ, res.sprint);
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    setSprinting(false);
    onMove(0, 0, false);
  };

  const syncDrive = () => {
    const d = driveState.current;
    const throttle = (d.gas ? 1 : 0) - (d.brake ? 1 : 0);
    const steer = (d.left ? 1 : 0) - (d.right ? 1 : 0);
    onDrive(throttle, steer, d.handbrake);
    setActivePedals({ ...d });
  };

  const bindPedal = (key: keyof typeof driveState.current) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      driveState.current[key] = true;
      syncDrive();
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // Synthetic or unsupported pointer capture should not block pedal input
      }
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      driveState.current[key] = false;
      syncDrive();
    },
    onPointerCancel: () => {
      driveState.current[key] = false;
      syncDrive();
    },
    onLostPointerCapture: () => {
      driveState.current[key] = false;
      syncDrive();
    },
  });

  if (hud.inVehicle) {
    return (
      <div className="w-full flex items-end justify-between gap-2 pointer-events-none select-none">
        {/* Bottom-Left: Steering Touch Pads */}
        <div className="flex items-end gap-2.5 pointer-events-auto" data-testid="drive-steer-controls">
          <button
            type="button"
            data-testid="pedal-left"
            aria-label="Sola Dön"
            {...bindPedal('left')}
            className={`w-[68px] h-[64px] rounded-xl border-2 font-gta-display text-2xl flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.75)] cursor-pointer ${
              activePedals.left
                ? 'bg-[#f59e0b] text-[#14100c] border-[#fef08a]'
                : 'bg-[#14100c]/88 text-[#f8fafc] border-[#c59b47]/70'
            }`}
          >
            ◀
          </button>
          <button
            type="button"
            data-testid="pedal-right"
            aria-label="Sağa Dön"
            {...bindPedal('right')}
            className={`w-[68px] h-[64px] rounded-xl border-2 font-gta-display text-2xl flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.75)] cursor-pointer ${
              activePedals.right
                ? 'bg-[#f59e0b] text-[#14100c] border-[#fef08a]'
                : 'bg-[#14100c]/88 text-[#f8fafc] border-[#c59b47]/70'
            }`}
          >
            ▶
          </button>
        </div>

        {/* Bottom-Right: Exit, Drift, Brake & Gas Pedals */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto" data-testid="drive-pedal-controls">
          <div className="flex items-center gap-2">
            {hud.nearbyInteractLabel && (
              <button
                type="button"
                aria-label={hud.nearbyInteractLabel}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onInteract();
                }}
                className="px-3.5 h-[44px] rounded-lg bg-[#d97706] border-2 border-[#14100c] text-[#14100c] font-bold text-xs uppercase shadow-lg cursor-pointer"
              >
                {hud.nearbyInteractLabel}
              </button>
            )}
            <button
              type="button"
              aria-label="Araçtan İn"
              onPointerDown={(e) => {
                e.preventDefault();
                driveState.current = { left: false, right: false, gas: false, brake: false, handbrake: false };
                syncDrive();
                onVehicleToggle();
              }}
              className="px-4 h-[44px] rounded-lg bg-[#14100c]/90 border-2 border-[#c59b47]/80 text-[#f7e7c4] font-bold text-xs uppercase tracking-wide shadow-lg cursor-pointer"
            >
              ARAÇTAN İN
            </button>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              data-testid="pedal-drift"
              aria-label="El Freni Drift"
              {...bindPedal('handbrake')}
              className={`w-[58px] h-[56px] rounded-xl border-2 font-bold text-[11px] uppercase tracking-wide flex items-center justify-center shadow-lg cursor-pointer ${
                activePedals.handbrake
                  ? 'bg-[#f59e0b] text-[#14100c] border-[#fef08a]'
                  : 'bg-[#14100c]/88 text-[#facc15] border-[#f59e0b]/65'
              }`}
            >
              DRİFT
            </button>
            <button
              type="button"
              data-testid="pedal-brake"
              aria-label="Fren ve Geri"
              {...bindPedal('brake')}
              className={`w-[60px] h-[64px] rounded-xl border-2 font-bold text-xs uppercase flex flex-col items-center justify-center shadow-lg cursor-pointer ${
                activePedals.brake
                  ? 'bg-[#dc2626] text-[#ffffff] border-[#fca5a5]'
                  : 'bg-[#14100c]/88 text-[#f87171] border-[#dc2626]/70'
              }`}
            >
              <span>▼</span>
              <span className="text-[10px]">FREN</span>
            </button>
            <button
              type="button"
              data-testid="pedal-gas"
              aria-label="Gaz"
              {...bindPedal('gas')}
              className={`w-[68px] h-[82px] rounded-xl border-2 font-bold text-sm uppercase flex flex-col items-center justify-center shadow-lg cursor-pointer ${
                activePedals.gas
                  ? 'bg-[#22c55e] text-[#052e16] border-[#bbf7d0]'
                  : 'bg-[#14100c]/90 text-[#4ade80] border-[#22c55e]/80'
              }`}
            >
              <span className="text-lg">▲</span>
              <span className="text-xs tracking-wider">GAZ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ON-FOOT MOBILE CONTROLS
  return (
    <div className="w-full flex items-end justify-between gap-2 pointer-events-none select-none">
      {/* Bottom-Left: Virtual Analog Joystick */}
      <div
        ref={joyBaseRef}
        data-testid="mobile-joystick"
        aria-label="Hareket Analogu"
        onPointerDown={(e) => {
          e.preventDefault();
          joyPointerId.current = e.pointerId;
          updateJoystickFromEvent(e.clientX, e.clientY);
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore synthetic pointer capture failure
          }
        }}
        onPointerMove={(e) => {
          if (joyPointerId.current !== e.pointerId) return;
          e.preventDefault();
          updateJoystickFromEvent(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (joyPointerId.current === e.pointerId) resetJoystick();
        }}
        onPointerCancel={(e) => {
          if (joyPointerId.current === e.pointerId) resetJoystick();
        }}
        className="relative w-[116px] h-[116px] rounded-full bg-[#14100c]/75 border-2 border-[#c59b47]/70 flex items-center justify-center pointer-events-auto shadow-[0_6px_18px_rgba(0,0,0,0.7)]"
      >
        {/* Crosshair guides */}
        <div className="w-2 h-2 rounded-full bg-[#c59b47]/40" />
        {/* Movable Thumb Knob */}
        <div
          className={`absolute w-[48px] h-[48px] rounded-full border-2 shadow-lg transition-colors ${
            sprinting
              ? 'bg-[#f59e0b] border-[#fef08a]'
              : 'bg-[#d6c7b2]/90 border-[#14100c]'
          }`}
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Bottom-Right: Context Action Buttons + Jump */}
      <div className="flex flex-col items-end gap-2.5 pointer-events-auto">
        {hud.nearbyInteractLabel && (
          <button
            type="button"
            aria-label={hud.nearbyInteractLabel}
            onPointerDown={(e) => {
              e.preventDefault();
              onInteract();
            }}
            className="px-4 h-[48px] rounded-xl bg-[#16a34a] hover:bg-[#22c55e] border-2 border-[#14100c] text-[#ffffff] font-bold text-xs uppercase tracking-wider shadow-[0_4px_0_#14100c] cursor-pointer"
          >
            {hud.nearbyInteractLabel}
          </button>
        )}

        <div className="flex items-end gap-2.5">
          {hud.nearbyVehicle && (
            <button
              type="button"
              data-testid="enter-vehicle-btn"
              aria-label={`Araca Bin: ${hud.nearbyVehicle.name}`}
              onPointerDown={(e) => {
                e.preventDefault();
                onVehicleToggle();
              }}
              className="px-4 h-[56px] rounded-xl bg-[#d97706] hover:bg-[#f59e0b] border-2 border-[#14100c] text-[#14100c] font-gta-display text-lg tracking-wide uppercase shadow-[0_4px_0_#14100c] cursor-pointer"
            >
              ARACA BİN
            </button>
          )}

          <button
            type="button"
            data-testid="jump-btn"
            aria-label="Zıpla"
            onPointerDown={(e) => {
              e.preventDefault();
              onJump();
            }}
            className="w-[62px] h-[62px] rounded-full bg-[#14100c]/88 active:bg-[#f59e0b] active:text-[#14100c] border-2 border-[#c59b47]/80 text-[#f7e7c4] font-bold text-xs uppercase tracking-wide flex items-center justify-center shadow-[0_5px_14px_rgba(0,0,0,0.75)] cursor-pointer"
          >
            ZIPLA
          </button>
        </div>
      </div>
    </div>
  );
};
