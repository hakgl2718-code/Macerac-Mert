import { useEffect, useRef, useState } from 'react';
import { HatayGameEngine, HudSnapshot } from './game/HatayGameEngine';
import { MISSIONS, PLAYER_SPAWN, RADIO_STATIONS } from './game/worldData';
import { GameHud } from './components/GameHud';
import { DEFAULT_GAME_MUSIC_LABEL } from './game/audio';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  hp: 100,
  maxHp: 100,
  stamina: 100,
  cash: 250,
  respect: 0,
  rankTitle: 'Antakya Çırağı',
  wantedStars: 0,
  arrestProgress: 0,
  inVehicle: false,
  vehicleName: '',
  vehiclePlate: '',
  vehicleHp: 0,
  vehicleMaxHp: 100,
  speedKmh: 0,
  speedLimitKmh: 50,
  radioName: RADIO_STATIONS[0].name,
  radioGenre: RADIO_STATIONS[0].genre,
  currentMusicTitle: DEFAULT_GAME_MUSIC_LABEL,
  muted: false,
  districtName: 'Köprübaşı Meydanı',
  streetName: 'Atatürk Caddesi',
  clockText: '10:00',
  timePhaseLabel: 'Kuşluk Vakti',
  isNight: false,
  npcCount: 240,
  vehicleCount: 136,
  promptText: null,
  nearbyVehicle: null,
  nearbyInteractLabel: null,
  toastText: null,
  activeMission: null,
  completedMissionIds: [],
  outcome: null,
  playerPos: { x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, yaw: PLAYER_SPAWN.yaw },
  missionTargetPos: null,
  missionStartMarkers: MISSIONS.map((m) => ({
    id: m.id,
    x: m.startPos.x,
    z: m.startPos.z,
    title: m.title,
  })),
  vehiclePositions: [],
  policePositions: [],
  activeShop: null,
  shopModalOpen: false,
  shoppingCart: [],
  cartTotal: 0,
  inHome: false,
  homeTvOn: true,
  homePos: { x: 106, z: 44 },
  graphicsQuality: 'high',
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HatayGameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [bootRevealed, setBootRevealed] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    }
    return false;
  });

  useEffect(() => {
    const el = canvasMountRef.current;
    if (!el) return;

    const engine = new HatayGameEngine(el, (snap) => {
      setHud(snap);
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    let revealTimer: number | undefined;
    if (params.get('autostart') === '1') {
      engine.startGame(false);
      setBootRevealed(true);
    } else {
      document.body.dataset.state = 'title';
      // Brief warm sand-stone transition into the 3D scene with zero network wait
      revealTimer = window.setTimeout(() => {
        setBootRevealed(true);
      }, 240);
    }

    return () => {
      if (revealTimer !== undefined) {
        window.clearTimeout(revealTimer);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const showWarmPrepBackdrop = hud.phase === 'title' && !bootRevealed;

  return (
    <main className="relative w-screen h-screen overflow-hidden antakya-warm-backdrop">
      <div
        ref={canvasMountRef}
        data-testid="game-viewport"
        className="absolute inset-0 w-full h-full"
      />

      {/* Lightweight CSS warm sand/stone/earth preparation veil that cross-fades cleanly into the 3D world */}
      <div
        aria-hidden="true"
        data-testid="warm-prep-backdrop"
        className={`absolute inset-0 z-10 pointer-events-none antakya-warm-backdrop transition-opacity duration-500 ease-out ${
          showWarmPrepBackdrop ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <GameHud
        hud={hud}
        onStart={() => {
          setBootRevealed(true);
          engineRef.current?.startGame();
        }}
        onResume={() => engineRef.current?.togglePause()}
        onRestart={() => engineRef.current?.restartGame()}
        onReturnTitle={() => engineRef.current?.returnToTitle()}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onTogglePause={() => engineRef.current?.togglePause()}
        onCycleRadio={() => engineRef.current?.cycleRadio()}
        onMove={(mx, mz, sp) => engineRef.current?.setTouchMove(mx, mz, sp)}
        onJump={() => engineRef.current?.triggerTouchJump()}
        onVehicleToggle={() => engineRef.current?.triggerTouchVehicleToggle()}
        onInteract={() => engineRef.current?.triggerTouchInteract()}
        onDrive={(th, st, hb) => engineRef.current?.setTouchDrive(th, st, hb)}
        onCloseShop={() => engineRef.current?.closeShopModal()}
        onAddToCart={(pid) => engineRef.current?.addToCart(pid)}
        onRemoveFromCart={(pid) => engineRef.current?.removeFromCart(pid)}
        onCheckoutCart={() => engineRef.current?.checkoutCart()}
        onToggleHomeTv={() => engineRef.current?.toggleHomeTv()}
        onSleepAtHome={() => engineRef.current?.sleepAtHome()}
        onFastTravel={(pointId) => engineRef.current?.fastTravelTo(pointId)}
        onChangeGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
      />
    </main>
  );
}
