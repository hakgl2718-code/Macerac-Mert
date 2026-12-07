import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAFE_SEATS,
  EMERGENCY_PARKED_SPOTS,
  ENTERABLE_SHOPS,
  EnterableShopDef,
  EnterableShopKind,
  FAST_TRAVEL_POINTS,
  FOOD_STALLS,
  KARAKOL_SPAWN,
  MISSIONS,
  MOSQUES,
  PARK_BENCHES,
  PLAYER_SPAWN,
  RADIO_STATIONS,
  SANAYI_ZONE,
  SHOP_CATALOG,
  ShopProduct,
  TRAFFIC_POLICE_POSTS,
  VEHICLE_SPECS,
  VehicleSpec,
  getDistrictName,
  getGroundHeight,
  getRoadSpeedLimitKmh,
  getStreetName,
  getSurfaceHeightAt,
  isInRiverChannel,
  isPointOnAsphaltRoad,
  resolveCircleBuildingCollisions,
  resolveGradePassSideWalls,
  resolveVehicleHullBuildingCollisions,
} from './worldData';
import {
  ActiveMissionState,
  ForwardSensorPedLike,
  ForwardSensorResult,
  GamePhase,
  TimeOfDayProfile,
  VehicleControlInput,
  VehiclePhysicsState,
  WantedState,
  chooseNpcBehavior,
  clampAiToRoadCorridor,
  clampPedestrianToSidewalk,
  clearWantedState,
  computeCameraRelativeMove,
  evaluateForwardVehicleSensor,
  getRankForRespect,
  getTimeOfDayProfile,
  getTrafficLightState,
  resolveVehiclePairCollisions,
  shouldPoliceDisembark,
  startMission,
  stepAngleSmooth,
  stepVehiclePhysics,
  updateMissionProgress,
} from './rules';
import {
  PlayerRig,
  VehicleRig,
  WorldDynamicElements,
  buildHatayWorld,
  createPlayerModel,
  createVehicleModel,
  resetModelCaches,
  setPedestrianDetail,
  setVehicleDriverMode,
} from './models';
import { CharacterVariant, createContactShadowTexture, preloadExternalTextures } from './textures';
import { HatayAudioEngine, MOSQUE_ADHAN_RADIUS, isVibrantInterludeDistrict } from './audio';

// Module-scope scratch math helpers & pooled buffers (zero per-frame GC allocations)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _colDay = new THREE.Color();
const _colDusk = new THREE.Color();
const _colNight = new THREE.Color();
const _frustum = new THREE.Frustum();
const _projScreenMat = new THREE.Matrix4();
const _cullSphere = new THREE.Sphere();
const _tmpPos2 = { x: 0, z: 0 };
const _pedClampOut = { x: 0, z: 0, corrected: false };
const _playerFootPos = { x: 0, z: 0 };
const _sensorOut: ForwardSensorResult = {
  targetSpeedMps: 0,
  shouldBrake: false,
  throttle: 0,
  hazardReason: 'none',
};
const _sensorPeds: ForwardSensorPedLike[] = [];
const _aiStateIn: VehiclePhysicsState = {
  x: 0,
  z: 0,
  yaw: 0,
  vx: 0,
  vz: 0,
  speed: 0,
  steerAngle: 0,
  hp: 100,
  maxHp: 100,
};
const _aiCtrlIn: VehicleControlInput = {
  throttle: 0,
  brake: false,
  steer: 0,
  handbrake: false,
};

interface CollisionWrapSlot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  speed: number;
  length: number;
  width: number;
}
const _collisionPool: CollisionWrapSlot[] = [];
const _activeWrapList: CollisionWrapSlot[] = [];
const _activeWrapIndices: number[] = [];

const _pedGrid = new Map<number, number[]>();
const _pedGridBuckets: number[][] = [];
const _pedActiveKeys: number[] = [];

const _vehGrid = new Map<number, number[]>();
const _vehGridBuckets: number[][] = [];
const _vehActiveKeys: number[] = [];
const _nearbyVehBuf: WorldVehicle[] = [];

const _pedSensorGrid = new Map<number, number[]>();
const _pedSensorBuckets: number[][] = [];
const _pedSensorActiveKeys: number[] = [];
const _nearbyPedBuf: ForwardSensorPedLike[] = [];

export type GameOutcome = 'victory' | 'defeat' | 'arrested' | null;
export type GraphicsQuality = 'medium' | 'high' | 'ultra';

const GRAPHICS_QUALITY_KEY = 'hatay_graphics_quality';

function loadSavedGraphicsQuality(): GraphicsQuality {
  try {
    const saved = localStorage.getItem(GRAPHICS_QUALITY_KEY);
    if (saved === 'medium' || saved === 'high' || saved === 'ultra') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  // First launch on phones/tablets defaults to the lighter preset
  if (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent)) {
    return 'medium';
  }
  return 'high';
}

export interface CartItem {
  product: ShopProduct;
  qty: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  hp: number;
  maxHp: number;
  stamina: number;
  cash: number;
  respect: number;
  rankTitle: string;
  wantedStars: number;
  arrestProgress: number;
  inVehicle: boolean;
  vehicleName: string;
  vehiclePlate: string;
  vehicleHp: number;
  vehicleMaxHp: number;
  speedKmh: number;
  speedLimitKmh: number;
  radioName: string;
  radioGenre: string;
  muted: boolean;
  districtName: string;
  streetName: string;
  clockText: string;
  timePhaseLabel: string;
  isNight: boolean;
  npcCount: number;
  vehicleCount: number;
  promptText: string | null;
  nearbyVehicle: { name: string; plate: string } | null;
  nearbyInteractLabel: string | null;
  toastText: string | null;
  activeMission: {
    title: string;
    subtitle: string;
    timeRemaining: number;
    progressText: string;
  } | null;
  completedMissionIds: string[];
  outcome: GameOutcome;
  playerPos: { x: number; z: number; yaw: number };
  missionTargetPos: { x: number; z: number } | null;
  missionStartMarkers: { id: string; x: number; z: number; title: string }[];
  vehiclePositions: { x: number; z: number; kind: string }[];
  policePositions: { x: number; z: number }[];
  activeShop: {
    id: string;
    name: string;
    kind: EnterableShopKind;
    products: ShopProduct[];
  } | null;
  shopModalOpen: boolean;
  shoppingCart: CartItem[];
  cartTotal: number;
  inHome: boolean;
  homeTvOn: boolean;
  homePos: { x: number; z: number };
  currentMusicTitle: string;
  graphicsQuality: GraphicsQuality;
}

interface WorldVehicle {
  id: string;
  spec: VehicleSpec;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  vx: number;
  vz: number;
  speed: number;
  steerAngle: number;
  hp: number;
  aiRole?: 'civilian_cruiser' | 'police_pursuer';
  routeIdx: number;
  aiWaypointIdx: number;
  aiRamTimer: number;
  hasDisembarked: boolean;
  hitFlash: number;
  activeInTraffic: boolean;
  sirenPhaseOffset: number;
  stuckTimer?: number;
  waitTimer?: number;
  patienceTimer?: number;
}

let cachedSoftwareGl: boolean | null = null;
function detectSoftwareGlOnce(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const gl = probe.getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedSoftwareGl = true;
  }
  return cachedSoftwareGl;
}

type PedKind = 'street_vendor' | 'citizen' | 'cafe_patron' | 'foot_police' | 'traffic_police' | 'disembarked_police' | 'crosswalk_citizen';
type PedSocialState = 'walking' | 'chatting' | 'to_cafe' | 'seated_eating' | 'leaving_cafe' | 'to_bench' | 'seated_bench' | 'post_duty' | 'waiting_crosswalk' | 'praying';

interface WorldPedestrian {
  id: string;
  rig: PlayerRig;
  kind: PedKind;
  isFemale: boolean;
  socialState: PedSocialState;
  x: number;
  y: number;
  z: number;
  yaw: number;
  waypoints: { x: number; z: number }[];
  wpIdx: number;
  walkDist: number;
  pauseTimer: number;
  stateTimer: number;
  chatCooldown: number;
  chatPartnerId?: string;
  seatIdx: number;
  benchIdx: number;
  turnCooldown: number;
  sourceCarId?: string;
  crosswalkAxis?: 'ns' | 'ew';
  crosswalkInter?: { x: number; z: number };
  activeInCrowd: boolean;
  blockedTimer?: number;
  stuckClock?: number;
  stuckStrikes?: number;
  lastCheckX?: number;
  lastCheckZ?: number;
}

interface WorldPickup {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  value: number;
  cooldown: number;
}

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

const LANE = 2.65;

function buildSmoothLaneRoute(corners: { x: number; z: number }[]): { x: number; z: number }[] {
  const pts: { x: number; z: number }[] = [];
  const n = corners.length;
  const radius = 3.2;

  for (let i = 0; i < n; i++) {
    const prev = corners[(i + n - 1) % n];
    const curr = corners[i];
    const next = corners[(i + 1) % n];

    const inDx = curr.x - prev.x;
    const inDz = curr.z - prev.z;
    const inLen = Math.hypot(inDx, inDz) || 1;
    const uxIn = inDx / inLen;
    const uzIn = inDz / inLen;

    const outDx = next.x - curr.x;
    const outDz = next.z - curr.z;
    const outLen = Math.hypot(outDx, outDz) || 1;
    const uxOut = outDx / outLen;
    const uzOut = outDz / outLen;

    const r = Math.min(radius, inLen * 0.28, outLen * 0.28);
    const arcCx = curr.x - uxIn * r + uxOut * r;
    const arcCz = curr.z - uzIn * r + uzOut * r;

    // 5-point rounded quarter-circle corner arc for natural steering
    for (let s = 0; s <= 4; s++) {
      const theta = (s / 4) * (Math.PI * 0.5);
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      pts.push({
        x: Math.round((arcCx - cosT * r * uxOut + sinT * r * uxIn) * 100) / 100,
        z: Math.round((arcCz - cosT * r * uzOut + sinT * r * uzIn) * 100) / 100,
      });
    }

    // Intermediate straightway anchor points on long segments (~40m spacing)
    const segLen = outLen - r * 2;
    if (segLen > 38) {
      const steps = Math.floor(segLen / 40);
      for (let k = 1; k <= steps; k++) {
        const d = r + (segLen * k) / (steps + 1);
        pts.push({
          x: Math.round((curr.x + uxOut * d) * 100) / 100,
          z: Math.round((curr.z + uzOut * d) * 100) / 100,
        });
      }
    }
  }

  return pts;
}

function makeCcwLaneLoop(xL: number, xR: number, zT: number, zB: number): { x: number; z: number }[] {
  // Southbound (+Z): xL - LANE | Eastbound (+X): zB + LANE | Northbound (-Z): xR + LANE | Westbound (-X): zT - LANE
  return buildSmoothLaneRoute([
    { x: xL - LANE, z: zT - LANE },
    { x: xL - LANE, z: zB + LANE },
    { x: xR + LANE, z: zB + LANE },
    { x: xR + LANE, z: zT - LANE },
  ]);
}

function makeCwLaneLoop(xL: number, xR: number, zT: number, zB: number): { x: number; z: number }[] {
  // Eastbound (+X): zT + LANE | Southbound (+Z): xR - LANE | Westbound (-X): zB - LANE | Northbound (-Z): xL + LANE
  return buildSmoothLaneRoute([
    { x: xL + LANE, z: zT + LANE },
    { x: xR - LANE, z: zT + LANE },
    { x: xR - LANE, z: zB - LANE },
    { x: xL + LANE, z: zB - LANE },
  ]);
}

function makeRoundaboutLoop(cx: number, cz: number, radius: number): { x: number; z: number }[] {
  const pts: { x: number; z: number }[] = [];
  const count = 16;
  // Counter-clockwise Turkish roundabout circulation (keep monument on left)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    pts.push({
      x: Math.round((cx + Math.cos(a) * radius) * 100) / 100,
      z: Math.round((cz - Math.sin(a) * radius) * 100) / 100,
    });
  }
  return pts;
}

// 32 Distinct Citywide Right-Hand-Lane, Roundabout & Overpass/Underpass Routes spanning ALL Antakya & Hatay (~2 km)
export const ROAD_LANE_ROUTES: { x: number; z: number }[][] = [
  makeCcwLaneLoop(20, 82, -60, 0),       // 0: Köprübaşı - Uzun Çarşı
  makeCwLaneLoop(20, 82, 0, 60),         // 1: Köprübaşı - Harbiye Kuzey
  makeCcwLaneLoop(20, 82, 60, 120),      // 2: Harbiye - Defne Bulvarı
  makeCwLaneLoop(20, 82, -120, -60),     // 3: Kuzey 31 Sanayi - Çarşı
  makeCcwLaneLoop(82, 138, -120, 0),     // 4: Doğu - Habibi Neccar Kuzey
  makeCwLaneLoop(82, 138, 0, 120),       // 5: Doğu - Habibi Neccar Güney
  makeCcwLaneLoop(-36, 20, -60, 60),     // 6: Asi Köprüleri Ring
  makeCwLaneLoop(-36, 20, -120, 0),      // 7: Asi Batı Kordonu - Kuzey Köprü
  makeCcwLaneLoop(-92, -36, -120, 0),    // 8: Armutlu - Hatay Otogar
  makeCwLaneLoop(-92, -36, 0, 120),      // 9: Armutlu - Sümerler Güney
  makeCcwLaneLoop(-146, -92, -120, 0),   // 10: Kurtuluş & Otogar Kuzey
  makeCwLaneLoop(-146, -92, 0, 120),     // 11: Hürriyet Caddesi - Güney
  makeCcwLaneLoop(138, 240, -120, 0),    // 12: Kışlasaray Kuzey & Migros Bulvarı
  makeCwLaneLoop(138, 240, 0, 120),      // 13: Kışlasaray Güney
  makeCcwLaneLoop(240, 360, -120, 120),  // 14: Akasya Mahallesi Ring
  makeCwLaneLoop(360, 500, -210, 0),     // 15: Esentepe & Narlıca Kuzey
  makeCcwLaneLoop(82, 240, -320, -120),  // 16: Güzelburç & Küçükdalyan
  makeCwLaneLoop(20, 240, -620, -320),   // 17: Serinyol & Odabaşı Bulvarı
  makeCcwLaneLoop(-240, -92, -320, -120),// 18: Aksaray Mahallesi Ring
  makeCwLaneLoop(-240, -146, 0, 210),    // 19: Sümerler Dış Bulvar
  makeCcwLaneLoop(-500, -240, 0, 210),   // 20: Çekmece & Turunçlu Bulvarı
  makeCcwLaneLoop(-360, -146, 210, 460),  // 21: Subaşı Güney Ring
  makeCcwLaneLoop(-660, -360, -120, 120),// 22: Kurtuluş & Saraykent Ring
  makeCwLaneLoop(20, 240, 120, 460),     // 23: Defne & Yayladağı Yolu
  makeRoundaboutLoop(20, 0, 7.1),        // 24: Köprübaşı Atatürk Anıtı Kavşağı
  makeRoundaboutLoop(240, 0, 10.6),      // 25: Antakya Honda Kavşağı
  // 26: Armutlu - Otogar Üst Geçidi (x = -134..-50 along z = 0)
  buildSmoothLaneRoute([
    { x: -146 + LANE, z: LANE },
    { x: -36 - LANE, z: LANE },
    { x: -36 - LANE, z: 60 - LANE },
    { x: -146 + LANE, z: 60 - LANE },
  ]),
  // 27: Deniz - Harbiye Üst Geçidi (z = 18..102 along x = 138)
  buildSmoothLaneRoute([
    { x: 138 - LANE, z: 2 },
    { x: 138 - LANE, z: 118 },
    { x: 82 + LANE, z: 118 },
    { x: 82 + LANE, z: 2 },
  ]),
  // 28: Kuzey Çevreyolu Üst Geçidi (x = 96..180 along z = -120)
  buildSmoothLaneRoute([
    { x: 82 + LANE, z: -120 + LANE },
    { x: 240 - LANE, z: -120 + LANE },
    { x: 240 - LANE, z: -60 - LANE },
    { x: 82 + LANE, z: -60 - LANE },
  ]),
  // 29: Kışlasaray Dal-Çık Alt Geçidi (x = 96..180 along z = 0)
  buildSmoothLaneRoute([
    { x: 82 + LANE, z: 0 },
    { x: 222, z: 0 },
    { x: 222, z: -60 + LANE },
    { x: 82 + LANE, z: -60 + LANE },
  ]),
  // 30: Volkan - Harbiye Dal-Çık Alt Geçidi (z = 18..102 along x = 20)
  buildSmoothLaneRoute([
    { x: 20, z: 14 },
    { x: 20, z: 120 - LANE },
    { x: 82 - LANE, z: 120 - LANE },
    { x: 82 - LANE, z: 14 },
  ]),
  // 31: Otogar - Cumhuriyet Dal-Çık Alt Geçidi (z = -102..-18 along x = -92)
  buildSmoothLaneRoute([
    { x: -92, z: -120 + LANE },
    { x: -92, z: -4 },
    { x: -36 - LANE, z: -4 },
    { x: -36 - LANE, z: -120 + LANE },
  ]),
  // 32-37: Outer Boulevards around Hastane, İtfaiye, Orman, Karayolları & Çekmece (zero overlap with car-free plazas)
  makeCcwLaneLoop(360, 500, 0, 120),      // 32: İtfaiye çevresi dış bulvarlar
  makeCwLaneLoop(-360, -240, 0, 120),     // 33: Hastane çevresi dış bulvarlar
  makeCcwLaneLoop(500, 660, -460, -320),  // 34: Karayolları Kuzey-Doğu bulvarı
  makeCwLaneLoop(660, 800, -120, 0),      // 35: Orman batı çevreyolu
  makeCcwLaneLoop(-660, -500, 120, 320),  // 36: Samandağ & Çekmece bulvarı
  makeCwLaneLoop(240, 500, -320, -210),   // 37: Kuzey Çarşı üst bulvarı
];

// 40 Distinct Sidewalk Loops across inner & outer 2.3km neighborhoods + Car-Free Uzun Çarşı, Hal Pazar & Plazas
const SIDEWALK_LOOPS: { x: number; z: number }[][] = [
  [{ x: 28, z: -8 }, { x: 64, z: -8 }, { x: 64, z: -26 }, { x: 28, z: -26 }],        // Ahmet Bakkal / Mehmet Manav önü
  [{ x: 28, z: 10 }, { x: 56, z: 10 }, { x: 56, z: 48 }, { x: 28, z: 48 }],          // Köprübaşı / Künefe / Fırın
  [{ x: 38.5, z: -30 }, { x: 75.2, z: -30 }, { x: 75.2, z: -52.5 }, { x: 38.5, z: -52.5 }], // Karakol & Uzun Çarşı çevresi
  [{ x: 92, z: -10 }, { x: 126, z: -10 }, { x: 126, z: -51 }, { x: 92, z: -51 }],    // Zahter & Öztürk Market
  [{ x: 92, z: 10 }, { x: 126, z: 10 }, { x: 126, z: 52 }, { x: 92, z: 52 }],        // Kadir'in Evi & Deniz Apt. önü
  [{ x: 92, z: -70 }, { x: 126, z: -70 }, { x: 126, z: -106 }, { x: 92, z: -106 }],  // Volkan Apt. çevresi
  [{ x: 30, z: -128 }, { x: 75.5, z: -128 }, { x: 75.5, z: -152 }, { x: 30, z: -152 }], // 31 Sanayi Tamir
  [{ x: 92, z: -129 }, { x: 126, z: -129 }, { x: 126, z: -152 }, { x: 92, z: -152 }],// Oto Galeri önü
  [{ x: 29, z: 68.5 }, { x: 75.5, z: 68.5 }, { x: 75.5, z: 108 }, { x: 29, z: 108 }], // Harbiye Şelale
  [{ x: 30, z: 130 }, { x: 72, z: 130 }, { x: 72, z: 152 }, { x: 30, z: 152 }],      // Defne Apt.
  [{ x: 92, z: 79 }, { x: 126, z: 79 }, { x: 126, z: 108 }, { x: 92, z: 108 }],      // ŞOK Market & Defne Büfe
  [{ x: 92, z: 130 }, { x: 126, z: 130 }, { x: 126, z: 152 }, { x: 92, z: 152 }],    // Çınar Apt.
  [{ x: -45, z: -9 }, { x: -82, z: -9 }, { x: -82, z: -48 }, { x: -45, z: -48 }],    // Armutlu Çarşısı
  [{ x: -45, z: 10 }, { x: -82, z: 10 }, { x: -82, z: 52 }, { x: -45, z: 52 }],      // BİM Market & Yılmaz Apt.
  [{ x: -45, z: -70 }, { x: -82, z: -70 }, { x: -82, z: -108 }, { x: -45, z: -108 }],// Barış Apt.
  [{ x: -45, z: 72 }, { x: -82, z: 72 }, { x: -82, z: 108 }, { x: -45, z: 108 }],    // Emek Apt.
  [{ x: -102, z: -70 }, { x: -134, z: -70 }, { x: -134, z: -108 }, { x: -102, z: -108 }], // Otogar
  [{ x: -102, z: -10 }, { x: -134, z: -10 }, { x: -134, z: -48 }, { x: -102, z: -48 }],  // Akdeniz Apt.
  [{ x: -102, z: 10 }, { x: -134, z: 10 }, { x: -134, z: 48 }, { x: -102, z: 48 }],     // Sümerler Manav
  [{ x: -102, z: 72 }, { x: -134, z: 72 }, { x: -134, z: 108 }, { x: -102, z: 108 }],   // Sevgi Apt.
  [{ x: -153.2, z: -10 }, { x: -164, z: -10 }, { x: -164, z: -48 }, { x: -153.2, z: -48 }], // Kurtuluş Batı Kuzey
  [{ x: -153.2, z: 10 }, { x: -164, z: 10 }, { x: -164, z: 42 }, { x: -153.2, z: 42 }],    // Hürriyet Caddesi Batı
  [{ x: 28, z: -68 }, { x: 74, z: -68 }, { x: 74, z: -110 }, { x: 28, z: -110 }],          // A101 Kemalpaşa önü
  [{ x: 146.5, z: -8 }, { x: 184, z: -8 }, { x: 184, z: -52 }, { x: 146.5, z: -52 }],      // Migros Kışlasaray önü
  [{ x: 156, z: 8.2 }, { x: 231.5, z: 8.2 }, { x: 231.5, z: 51.5 }, { x: 156, z: 51.5 }],  // Kışlasaray Güney
  [{ x: 248.2, z: -51.5 }, { x: 351.8, z: -51.5 }, { x: 351.8, z: -8.2 }, { x: 248.2, z: -8.2 }], // Akasya Kuzey
  [{ x: 248.2, z: 8.2 }, { x: 351.8, z: 8.2 }, { x: 351.8, z: 51.5 }, { x: 248.2, z: 51.5 }],     // Akasya Güney
  [{ x: 368.2, z: -111.5 }, { x: 491.8, z: -111.5 }, { x: 491.8, z: -68.2 }, { x: 368.2, z: -68.2 }], // Esentepe
  [{ x: 146.2, z: -311.5 }, { x: 231.8, z: -311.5 }, { x: 231.8, z: -218.2 }, { x: 146.2, z: -218.2 }], // Güzelburç
  [{ x: -231.8, z: -201.5 }, { x: -154.2, z: -201.5 }, { x: -154.2, z: -128.2 }, { x: -231.8, z: -128.2 }], // Aksaray
  [{ x: -231.8, z: 8.2 }, { x: -154.2, z: 8.2 }, { x: -154.2, z: 51.5 }, { x: -231.8, z: 51.5 }],     // Sümerler Dış
  [{ x: -351.8, z: 68.2 }, { x: -248.2, z: 68.2 }, { x: -248.2, z: 111.5 }, { x: -351.8, z: 111.5 }], // Çekmece
  [{ x: -491.8, z: -51.5 }, { x: -368.2, z: -51.5 }, { x: -368.2, z: -8.2 }, { x: -491.8, z: -8.2 }], // Turunçlu
  [{ x: 28.2, z: -451.5 }, { x: 73.8, z: -451.5 }, { x: 73.8, z: -328.2 }, { x: 28.2, z: -328.2 }],   // Odabaşı
  // Car-free Uzun Çarşı, Hal Pazar, Civic Courtyards & Asi Nehri Kordonu pedestrian walks
  [{ x: 266, z: -171 }, { x: 334, z: -171 }, { x: 334, z: -159 }, { x: 266, z: -159 }],               // Uzun Çarşı Yaya Arastası
  [{ x: -332, z: -164 }, { x: -268, z: -164 }, { x: -268, z: -154 }, { x: -332, z: -154 }],           // Hatay Hal Pazar Koridoru
  [{ x: -326, z: 71 }, { x: -286, z: 71 }, { x: -286, z: 77 }, { x: -326, z: 77 }],                   // Hastane Ön Meydanı
  [{ x: 282, z: 71 }, { x: 322, z: 71 }, { x: 322, z: 85 }, { x: 282, z: 85 }],                       // Belediye Avlusu
  [{ x: 278, z: -85 }, { x: 322, z: -85 }, { x: 322, z: -71 }, { x: 278, z: -71 }],                   // Tarihi Meclis Meydanı
  [{ x: -28, z: -48 }, { x: -18, z: -48 }, { x: -18, z: 48 }, { x: -28, z: 48 }],                     // Asi Nehri Kordonu
];

// Signalized zebra-crossing pedestrian shuttles across major avenues
const CROSSWALK_PATHS: {
  interX: number;
  interZ: number;
  axis: 'ns' | 'ew';
  a: { x: number; z: number };
  b: { x: number; z: number };
}[] = [
  { interX: 20, interZ: 0, axis: 'ew', a: { x: 13.0, z: 11.4 }, b: { x: 27.0, z: 11.4 } },
  { interX: 20, interZ: 0, axis: 'ns', a: { x: 31.2, z: -7.6 }, b: { x: 31.2, z: 7.6 } },
  { interX: 20, interZ: -60, axis: 'ew', a: { x: 13.0, z: -52.6 }, b: { x: 27.0, z: -52.6 } },
  { interX: 20, interZ: 60, axis: 'ns', a: { x: 27.2, z: 52.6 }, b: { x: 27.2, z: 67.4 } },
  { interX: -36, interZ: 0, axis: 'ew', a: { x: -43.0, z: 7.4 }, b: { x: -29.0, z: 7.4 } },
  { interX: 82, interZ: 0, axis: 'ew', a: { x: 75.0, z: 7.4 }, b: { x: 89.0, z: 7.4 } },
  { interX: -92, interZ: -60, axis: 'ns', a: { x: -85.0, z: -67.2 }, b: { x: -85.0, z: -52.8 } },
  { interX: -146, interZ: 0, axis: 'ew', a: { x: -152.8, z: 7.4 }, b: { x: -139.0, z: 7.4 } },
  { interX: 240, interZ: 0, axis: 'ew', a: { x: 233.0, z: 16.2 }, b: { x: 247.0, z: 16.2 } },
  { interX: -240, interZ: 0, axis: 'ew', a: { x: -247.0, z: 7.4 }, b: { x: -233.0, z: 7.4 } },
];

export class HatayGameEngine {
  private mountEl: HTMLElement;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private audio = new HatayAudioEngine();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private fillLight!: THREE.DirectionalLight;
  private streetPoolLights: THREE.PointLight[] = [];
  private isSoftwareGl = false;
  private isMobileDevice = false;
  private contextLost = false;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private worldDyn!: WorldDynamicElements;
  private shadowTex!: THREE.Texture;
  private maxAniso = 1;

  // Graphics Quality Preset State
  private graphicsQuality: GraphicsQuality = loadSavedGraphicsQuality();
  private qualityDprCap = 1.75;
  private envIntensityBase = 0.8;
  private fogNearBase = 62;
  private fogFarBase = 195;
  private cullShort = 205;
  private cullTall = 260;
  private cullProp = 128;
  private cullCar = 148;
  private cullPed = 118;

  private playerRig!: PlayerRig;
  private vehicles: WorldVehicle[] = [];
  private pedestrians: WorldPedestrian[] = [];
  private seatOccupants = new Map<number, string>(); // seatIdx -> pedId
  private benchOccupants = new Map<number, string>(); // benchIdx -> pedId
  private pickups: WorldPickup[] = [];
  private missionMarkers: { id: string; mesh: THREE.Mesh; x: number; z: number }[] = [];
  private animTick = 0;

  // Pooled particle ring buffer
  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Game state
  private phase: GamePhase = 'title';
  private outcome: GameOutcome = null;
  private playerX = PLAYER_SPAWN.x;
  private playerZ = PLAYER_SPAWN.z;
  private playerY = getSurfaceHeightAt(PLAYER_SPAWN.x, PLAYER_SPAWN.z, 0);
  private playerVisualY = getSurfaceHeightAt(PLAYER_SPAWN.x, PLAYER_SPAWN.z, 0);
  private playerVy = 0;
  private playerYaw = PLAYER_SPAWN.yaw;
  private playerWalkDist = 0;
  private playerSquash = 1;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;

  private hp = 100;
  private maxHp = 100;
  private stamina = 100;
  private cash = 250;
  private respect = 0;
  private wanted: WantedState = { stars: 0, heat: 0, cooldownTimer: 0 };
  private arrestProgress = 0;
  private redLightCooldown = 0;
  private activeVehicle: WorldVehicle | null = null;
  private playerEmergencyLightsOn = false;
  private activeMission: ActiveMissionState | null = null;
  private completedMissionIds = new Set<string>();
  private radioIndex = 0; // Index into RADIO_STATIONS
  private toastText: string | null = null;
  private toastTimer = 0;

  // 24-Hour Clock, Shopping Basket & Home State
  private gameMinutes = 10 * 60; // Starts at 10:00 AM
  private timeProfile: TimeOfDayProfile = getTimeOfDayProfile(10 * 60);
  private totalCivCruisers = 110;
  private totalCrowdActors = 0;
  private shopModalOpen = false;
  private activeShopId: string | null = null;
  private shoppingCart: CartItem[] = [];
  private homeTvOn = true;

  // Camera & Juice (decoupled camOrbitYaw prevents turning spin/jitter!)
  private camOrbitYaw = PLAYER_SPAWN.yaw;
  private camOrbitPitch = 0.24;
  private camCurrentPos = new THREE.Vector3(24, 10, 22);
  private camCurrentLook = new THREE.Vector3(0, 1.5, 0);
  private trauma = 0;
  private hitstopTimer = 0;
  private elapsed = 0;
  private lastHudPush = 0;
  private sceneAudioCheckTimer = 0;
  private lastGreetedShopId: string | null = null;
  private lastHistoricVoiceDistrict: string | null = null;
  private streetGreetingIndex = 0;
  private trafficQueueTimer = 0;
  private activeAdhanMosqueId: string | null = null;

  // Inputs (Mobile-First Touch + Multi-touch Camera Swipe)
  private keysHeld = new Set<string>();
  private keysJustPressed = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;
  private touchSprint = false;
  private touchDriveThrottle = 0;
  private touchDriveSteer = 0;
  private touchHandbrake = false;
  private camPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Loop handles
  private frameId = 0;
  private lastTimeMs = 0;
  private disposed = false;
  private resizeObs?: ResizeObserver;

  constructor(mountEl: HTMLElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.mountEl = mountEl;
    this.onHudUpdate = onHudUpdate;
    this.initThree();
    this.populateActors();
    if (!this.isSoftwareGl) {
      void this.renderer.compileAsync?.(this.scene, this.camera);
    }
    this.bindInputs();
    this.updateDayNightAtmosphere(0);
    this.updateTitleCamera(0.016);
    this.renderScene();
    this.pushHud(true);

    this.lastTimeMs = performance.now();
    this.scheduleNextTick();
  }

  private renderScene() {
    if (this.disposed || this.contextLost) return;
    const gl = this.renderer.getContext();
    if (gl.isContextLost()) return;
    this.renderer.render(this.scene, this.camera);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private onContextRestored = () => {
    this.contextLost = false;
    this.initEnvironment();
    this.renderScene();
  };

  private initEnvironment() {
    if (this.disposed || this.contextLost) return;
    const gl = this.renderer.getContext();
    if (gl.isContextLost()) return;
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      const target = pmrem.fromScene(roomEnv, 0.04);
      roomEnv.dispose();
      pmrem.dispose();
      if (!gl.isContextLost()) {
        this.envTarget?.dispose();
        this.envTarget = target;
        this.scene.environment = target.texture;
      } else {
        target.dispose();
      }
    } catch {
      // Fallback gracefully to Hemisphere + Directional lighting if PMREM setup fails
    }
  }

  private getBaseFov(aspect: number): number {
    if (aspect < 0.85) return 66;
    if (aspect > 1.35) return this.isMobileDevice ? 46 : 50;
    return 56;
  }

  private initThree() {
    this.isSoftwareGl = detectSoftwareGlOnce();
    this.isMobileDevice =
      typeof navigator !== 'undefined' &&
      (/Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent) ||
        Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()));
    const width = Math.max(1, this.mountEl.clientWidth || window.innerWidth);
    const height = Math.max(1, this.mountEl.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !this.isMobileDevice,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored, false);
    this.mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const horizonHex = 0xc9c2b2;
    this.scene.background = new THREE.Color(horizonHex);
    this.scene.fog = new THREE.Fog(horizonHex, this.fogNearBase, this.fogFarBase);

    if (!this.isSoftwareGl) {
      this.initEnvironment();
    }

    const aspect = width / height;
    this.camera = new THREE.PerspectiveCamera(this.getBaseFov(aspect), aspect, 0.7, 320);
    this.camera.position.copy(this.camCurrentPos);

    // 3-Point Mediterranean Lighting: Sky/Limestone Hemisphere + Key Sun/Moon + Cool Bounce Fill
    this.hemiLight = new THREE.HemisphereLight(0x8bd3ff, 0xc49c6e, 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2d6, 2.25);
    this.sunLight.position.set(55, 72, 42);
    this.sunLight.castShadow = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      this.sunLight.shadow.camera.near = 10;
      this.sunLight.shadow.radius = this.isMobileDevice ? 1.4 : 2.2;
      this.sunLight.shadow.bias = -0.0004;
      this.sunLight.shadow.normalBias = 0.025;
    }
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0xb7dcff, 0.42);
    this.fillLight.castShadow = false;
    this.fillLight.position.set(-40, 34, -36);
    this.scene.add(this.fillLight);
    this.scene.add(this.fillLight.target);

    this.applyGraphicsQuality(false);

    // 3 pooled dynamic PointLights that snap to the closest streetlamps around the player at night
    // (skipped on phones: 3 always-on point lights cost every pixel of every lit material)
    for (let i = 0; i < (this.isMobileDevice ? 0 : 3); i++) {
      const pl = new THREE.PointLight(0xffcf70, 0, 38, 1.35);
      pl.position.set(0, 5.4, 0);
      this.scene.add(pl);
      this.streetPoolLights.push(pl);
    }

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), this.isMobileDevice ? 4 : 8);
    preloadExternalTextures(maxAniso);
    this.worldDyn = buildHatayWorld(this.scene, maxAniso, this.isMobileDevice);

    // Pooled InstancedMesh particles (64 slots)
    const pGeo = new THREE.IcosahedronGeometry(0.085, 1);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, 64);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < 64; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        color: new THREE.Color(0xffffff),
      });
      _mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, this.particles[i].color);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particleMesh);

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.mountEl);
  }

  private populateActors() {
    this.shadowTex = createContactShadowTexture();
    this.maxAniso = Math.min(
      this.renderer.capabilities.getMaxAnisotropy(),
      this.isMobileDevice ? 4 : 8
    );

    // Protagonist "Maceracı Mert" (3D sculpted + explorer outfit & expressive face)
    this.playerRig = createPlayerModel(this.shadowTex, 'player', this.maxAniso, !this.isSoftwareGl);
    this.playerY = getSurfaceHeightAt(this.playerX, this.playerZ, 0);
    this.playerVisualY = this.playerY;
    this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.group);

    // =========================================================================
    // VEHICLES DISTRIBUTED ACROSS 2 KM CITY (12 Parked + Cruisers + Police)
    // =========================================================================
    const parkedSpecs: { id: string; kind: VehicleSpec['kind']; x: number; z: number; yaw: number }[] = [
      { id: 'sahin_meydan', kind: 'sahin', x: 23.2, z: 11.2, yaw: Math.PI },
      { id: 'taksi_manav', kind: 'taksi', x: 64.0, z: -3.2, yaw: -Math.PI / 2 },
      { id: 'dolmus_harbiye', kind: 'dolmus', x: 23.2, z: 72.0, yaw: Math.PI },
      { id: 'turbo_hurriyet', kind: 'turbo', x: -143.0, z: 14.0, yaw: Math.PI },
      { id: 'sahin_otogar', kind: 'sahin', x: -102.0, z: -63.0, yaw: Math.PI / 2 },
      { id: 'trafik_karakol', kind: 'trafik_polisi', x: 26.8, z: -34.0, yaw: Math.PI / 2 },
      { id: 'polis_karakol', kind: 'polis', x: 36.2, z: -34.0, yaw: Math.PI / 2 },
      { id: 'sahin_sanayi', kind: 'sahin', x: 56.0, z: -123.0, yaw: -Math.PI / 2 },
      { id: 'taksi_armutlu', kind: 'taksi', x: -50.0, z: -3.2, yaw: Math.PI / 2 },
      { id: 'turbo_defne', kind: 'turbo', x: 74.0, z: 123.0, yaw: Math.PI / 2 },
      { id: 'dolmus_otogar', kind: 'dolmus', x: -89.0, z: -40.0, yaw: Math.PI },
      { id: 'taksi_dogu', kind: 'taksi', x: 168.0, z: -3.2, yaw: -Math.PI / 2 },
      { id: 'karayollari_merkez', kind: 'karayollari', x: 586.0, z: -254.0, yaw: Math.PI / 2 },
      ...EMERGENCY_PARKED_SPOTS.map((em, idx) => ({
        id: `parked_${em.kind}_${idx}`,
        kind: em.kind,
        x: em.x,
        z: em.z,
        yaw: em.yaw,
      })),
    ];

    let sahinVariantCounter = 0;
    for (let pIdx = 0; pIdx < parkedSpecs.length; pIdx++) {
      const sp = parkedSpecs[pIdx];
      const spec = VEHICLE_SPECS[sp.kind];
      const liveryVariant = sp.kind === 'sahin' ? sahinVariantCounter++ % 2 : 0;
      const rig = createVehicleModel(spec, this.maxAniso, this.shadowTex, this.isSoftwareGl, this.isMobileDevice, liveryVariant);
      setVehicleDriverMode(rig, 'none');
      const sy = getSurfaceHeightAt(sp.x, sp.z, 0);
      rig.group.position.set(sp.x, sy, sp.z);
      rig.group.rotation.y = sp.yaw;
      this.scene.add(rig.group);
      this.vehicles.push({
        id: sp.id,
        spec,
        rig,
        x: sp.x,
        y: sy,
        z: sp.z,
        yaw: sp.yaw,
        pitch: 0,
        roll: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        steerAngle: 0,
        hp: spec.maxHp,
        routeIdx: 0,
        aiWaypointIdx: 0,
        aiRamTimer: 0,
        hasDisembarked: false,
        hitFlash: 0,
        activeInTraffic: true,
        sirenPhaseOffset: pIdx * 4.3,
      });
    }

    // Moving Vehicles evenly spaced along right-hand-lane routes across all neighborhoods
    const civKinds: VehicleSpec['kind'][] = ['sahin', 'taksi', 'dolmus', 'turbo', 'sahin', 'taksi', 'sahin'];
    this.totalCivCruisers = this.isMobileDevice ? 40 : 68;
    const emergencyPatrolCount = this.isMobileDevice ? 8 : 14;
    const totalMoving = this.totalCivCruisers + emergencyPatrolCount;
    const carsPerRoute: number[] = ROAD_LANE_ROUTES.map(() => 0);

    for (let i = 0; i < totalMoving; i++) {
      const routeIdx = i % ROAD_LANE_ROUTES.length;
      const slotInRoute = carsPerRoute[routeIdx];
      carsPerRoute[routeIdx]++;

      const route = ROAD_LANE_ROUTES[routeIdx];
      const segIdx = Math.floor((slotInRoute * route.length) / 5.5) % route.length;
      const p0 = route[segIdx];
      const p1 = route[(segIdx + 1) % route.length];
      const sx = p0.x + (p1.x - p0.x) * 0.25;
      const sz = p0.z + (p1.z - p0.z) * 0.25;
      const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);

      const isEmergencySlot = i >= this.totalCivCruisers;
      const emergencyIdx = i - this.totalCivCruisers;
      const kind: VehicleSpec['kind'] = isEmergencySlot
        ? emergencyIdx === 1 || emergencyIdx === 7
          ? 'ambulans'
          : emergencyIdx === 3 || emergencyIdx === 11
          ? 'itfaiye'
          : emergencyIdx % 2 === 0
          ? 'polis'
          : 'trafik_polisi'
        : civKinds[(i + routeIdx) % civKinds.length];

      const isPoliceSlot = kind === 'polis' || kind === 'trafik_polisi';
      const spec = VEHICLE_SPECS[kind];
      const liveryVariant = kind === 'sahin' ? sahinVariantCounter++ % 2 : 0;
      const rig = createVehicleModel(spec, this.maxAniso, this.shadowTex, this.isSoftwareGl, this.isMobileDevice, liveryVariant);
      setVehicleDriverMode(rig, isPoliceSlot ? 'police' : 'civilian');
      const sy = getSurfaceHeightAt(sx, sz, routeIdx >= 26 && routeIdx <= 28 ? 5.0 : routeIdx >= 29 && routeIdx <= 31 ? -4.0 : 0);
      rig.group.position.set(sx, sy, sz);
      rig.group.rotation.y = yaw;
      this.scene.add(rig.group);

      this.vehicles.push({
        id: isPoliceSlot
          ? `police_car_${emergencyIdx}`
          : isEmergencySlot
          ? `${kind}_patrol_${emergencyIdx}`
          : `civ_car_${i}`,
        spec,
        rig,
        x: sx,
        y: sy,
        z: sz,
        yaw,
        pitch: 0,
        roll: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        steerAngle: 0,
        hp: spec.maxHp,
        aiRole: isPoliceSlot ? 'police_pursuer' : 'civilian_cruiser',
        routeIdx,
        aiWaypointIdx: (segIdx + 1) % route.length,
        aiRamTimer: 0,
        hasDisembarked: false,
        hitFlash: 0,
        activeInTraffic: true,
        sirenPhaseOffset: i * 3.7,
      });
    }

    // =========================================================================
    // 268 NPCs DISTRIBUTED CITYWIDE (Shopkeepers, Cashiers, Police, Cafe, Crosswalk & Sidewalk Citizens)
    // =========================================================================
    const addPed = (
      id: string,
      x: number,
      z: number,
      yaw: number,
      variant: CharacterVariant,
      kind: PedKind,
      socialState: PedSocialState,
      waypoints: { x: number; z: number }[],
      seatIdx = -1,
      stateTimer = 0,
      crosswalkAxis?: 'ns' | 'ew',
      crosswalkInter?: { x: number; z: number },
      benchIdx = -1,
      uniformVariant = 0
    ) => {
      const pedCastShadow =
        !this.isSoftwareGl &&
        !this.isMobileDevice &&
        (kind === 'street_vendor' || kind === 'traffic_police' || kind === 'foot_police');
      const rig = createPlayerModel(
        this.shadowTex,
        variant,
        this.maxAniso,
        pedCastShadow,
        uniformVariant
      );
      const py = getSurfaceHeightAt(x, z, 0);
      rig.group.position.set(x, py, z);
      rig.group.rotation.y = yaw;
      if (socialState === 'seated_eating' || socialState === 'seated_bench') {
        rig.leftLeg.rotation.x = -Math.PI * 0.48;
        rig.rightLeg.rotation.x = -Math.PI * 0.48;
        rig.leftShin.rotation.x = Math.PI * 0.46;
        rig.rightShin.rotation.x = Math.PI * 0.46;
        rig.bodyGroup.position.y = -0.34;
      }
      this.scene.add(rig.group);
      const isFemale = variant === 'citizen_woman_1' || variant === 'citizen_woman_2';
      this.pedestrians.push({
        id,
        rig,
        kind,
        isFemale,
        socialState,
        x,
        y: py,
        z,
        yaw,
        waypoints: waypoints.length > 0 ? waypoints : [{ x, z }],
        wpIdx: 0,
        walkDist: (this.pedestrians.length * 1.7) % 10,
        pauseTimer: 0,
        stateTimer,
        chatCooldown: (this.pedestrians.length * 1.3) % 8,
        seatIdx,
        benchIdx,
        turnCooldown: 0,
        crosswalkAxis,
        crosswalkInter,
        activeInCrowd: true,
      });
    };

    // 1. Shopkeepers, Butcher & Chain Supermarket Cashiers (BİM, ŞOK, A101, Migros)
    const vendorSpecs: [string, number, number, number, CharacterVariant][] = [
      ['vendor_bakkal', 39.2, -16.5, 0, 'bakkal'],
      ['vendor_manav', 56.0, -18.2, 0, 'manav'],
      ['vendor_kasap', 68.0, -17.2, 0, 'kunefeci'],
      ['vendor_kunefe', 46.0, 18.8, Math.PI, 'kunefeci'],
      ['vendor_tamirci', 50.0, -138.0, 0, 'tamirci'],
      ['vendor_harbiye', 48.0, 79.5, Math.PI, 'manav'],
      ['vendor_hurriyet', -152.0, 17.0, Math.PI / 2, 'bakkal'],
      ['cashier_bim', -64 + 5.4, 44 + 2.5, 0, 'citizen_woman_1'],
      ['cashier_sok', 108 + 4.9, 72 - 2.0, Math.PI, 'citizen_warm'],
      ['cashier_a101', 52 + 5.4, -72 - 2.0, Math.PI, 'citizen_woman_2'],
      ['cashier_migros', 168 + 7.4, -16 + 3.4, 0, 'citizen_burgundy'],
    ];
    for (const [vid, vx, vz, vyaw, vv] of vendorSpecs) {
      addPed(vid, vx, vz, vyaw, vv, 'street_vendor', 'post_duty', [{ x: vx, z: vz }]);
    }

    // 2. 14 Intersection Traffic Police
    for (const tp of TRAFFIC_POLICE_POSTS) {
      addPed(tp.id, tp.x, tp.z, tp.yaw, 'trafik_polisi', 'traffic_police', 'post_duty', [{ x: tp.x, z: tp.z }]);
    }

    // 3. 19 Foot Patrol Police Officers across all districts
    for (let i = 0; i < 19; i++) {
      const loop = SIDEWALK_LOOPS[(i * 2) % SIDEWALK_LOOPS.length];
      const wpIdx = i % loop.length;
      const p0 = loop[wpIdx];
      addPed(
        `foot_police_${i}`,
        p0.x,
        p0.z,
        (i * 0.9) % (Math.PI * 2),
        'polis',
        'foot_police',
        'walking',
        loop,
        -1,
        0,
        undefined,
        undefined,
        -1,
        i % 4
      );
    }

    // 4. Interactive Cafe Patrons (mix of male and female patrons)
    const maleVariants: CharacterVariant[] = ['citizen_warm', 'citizen_cool', 'citizen_olive', 'citizen_burgundy'];
    const femaleVariants: CharacterVariant[] = ['citizen_woman_1', 'citizen_woman_2'];
    const pickCrowdVariant = (idx: number): CharacterVariant =>
      idx % 3 === 1 ? femaleVariants[idx % femaleVariants.length] : maleVariants[idx % maleVariants.length];

    const cafePatronCount = this.isMobileDevice ? 40 : 56;
    for (let i = 0; i < cafePatronCount; i++) {
      const seatIdx = i % CAFE_SEATS.length;
      const seat = CAFE_SEATS[seatIdx];
      const loop = SIDEWALK_LOOPS[i % SIDEWALK_LOOPS.length];
      const variant = pickCrowdVariant(i);
      const startSeated = i < Math.round(cafePatronCount * 0.75);
      if (startSeated) {
        this.seatOccupants.set(seatIdx, `cafe_patron_${i}`);
        addPed(
          `cafe_patron_${i}`,
          seat.seatPos.x,
          seat.seatPos.z,
          seat.faceYaw,
          variant,
          'cafe_patron',
          'seated_eating',
          loop,
          seatIdx,
          6 + (i % 10) * 1.1
        );
      } else {
        this.seatOccupants.set(seatIdx, `cafe_patron_${i}`);
        const sx = seat.seatPos.x + (i % 2 === 0 ? 3.5 : -3.5);
        const sz = seat.seatPos.z + 2.2;
        const col = resolveCircleBuildingCollisions({ x: sx, z: sz }, 0.55);
        addPed(
          `cafe_patron_${i}`,
          col.x,
          col.z,
          seat.faceYaw,
          variant,
          'cafe_patron',
          'to_cafe',
          loop,
          seatIdx,
          0
        );
      }
    }

    // 4b. Hatice Abla (dedicated friendly female neighbor near Mert'in Evi mahallesi)
    const homeLoop = SIDEWALK_LOOPS[4];
    addPed(
      'citizen_hatice_abla',
      homeLoop[0].x + 2.0,
      homeLoop[0].z + 1.5,
      Math.PI,
      'citizen_woman_1',
      'citizen',
      'walking',
      homeLoop
    );

    // 5. Sidewalk Citizens spread evenly across all 34 citywide neighborhood loops + park bench visitors
    const citizenCount = this.isMobileDevice ? 110 : 148;
    for (let i = 0; i < citizenCount; i++) {
      if (i % 7 === 0 && PARK_BENCHES.length > 0) {
        const bIdx = Math.floor(i / 7) % PARK_BENCHES.length;
        if (!this.benchOccupants.has(bIdx)) {
          const bench = PARK_BENCHES[bIdx];
          const loop = SIDEWALK_LOOPS[i % SIDEWALK_LOOPS.length];
          this.benchOccupants.set(bIdx, `citizen_${i}`);
          addPed(
            `citizen_${i}`,
            bench.seatPos.x,
            bench.seatPos.z,
            bench.rotY,
            pickCrowdVariant(i),
            'citizen',
            'seated_bench',
            loop,
            -1,
            7 + (i % 7) * 1.2,
            undefined,
            undefined,
            bIdx
          );
          continue;
        }
      }
      const loopIdx = i % SIDEWALK_LOOPS.length;
      const loop = SIDEWALK_LOOPS[loopIdx];
      const segIdx = Math.floor(i / SIDEWALK_LOOPS.length) % loop.length;
      const t = 0.15 + ((i * 0.23) % 0.72);
      const p0 = loop[segIdx];
      const p1 = loop[(segIdx + 1) % loop.length];
      const sx = p0.x + (p1.x - p0.x) * t;
      const sz = p0.z + (p1.z - p0.z) * t;
      const clamped = clampPedestrianToSidewalk(sx, sz, 0.52);
      const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      addPed(
        `citizen_${i}`,
        clamped.x,
        clamped.z,
        yaw,
        pickCrowdVariant(i),
        'citizen',
        'walking',
        loop
      );
    }

    for (let i = 0; i < 24; i++) {
      const cw = CROSSWALK_PATHS[i % CROSSWALK_PATHS.length];
      const slotOnPath = Math.floor(i / CROSSWALK_PATHS.length);
      const nearPlayerSpawn = cw.interX === 20 && cw.interZ === 0;
      const reverse = nearPlayerSpawn ? slotOnPath % 2 === 1 : i % 2 === 1;
      const startPt = reverse ? cw.b : cw.a;
      const endPt = reverse ? cw.a : cw.b;
      const staggerT = Math.min(0.42, slotOnPath * 0.16);
      const sx = startPt.x + (endPt.x - startPt.x) * staggerT;
      const sz = startPt.z + (endPt.z - startPt.z) * staggerT;
      const yaw = Math.atan2(endPt.x - startPt.x, endPt.z - startPt.z);
      addPed(
        `crosswalk_citizen_${i}`,
        sx,
        sz,
        yaw,
        pickCrowdVariant(i + 1),
        'crosswalk_citizen',
        'walking',
        reverse ? [cw.b, cw.a] : [cw.a, cw.b],
        -1,
        0,
        cw.axis,
        { x: cw.interX, z: cw.interZ }
      );
    }

    // 7. Mosque Worshippers (Namaz Kılanlar) inside all 3 city mosques
    for (let mi = 0; mi < MOSQUES.length; mi++) {
      const m = MOSQUES[mi];
      for (let si = 0; si < m.prayerSpots.length; si++) {
        const spot = m.prayerSpots[si];
        const px = m.x + spot.dx;
        const pz = m.z + spot.dz;
        const variant = maleVariants[(mi * 5 + si) % maleVariants.length];
        addPed(
          `mosque_pray_${m.id}_${si}`,
          px,
          pz,
          spot.yaw,
          variant,
          'citizen',
          'praying',
          [{ x: px, z: pz }]
        );
      }
    }

    // Initial pairwise spawn separation so no two NPCs or player spawn overlapped
    this.separateCharactersAndNpcs(0.05, true);

    this.totalCrowdActors = this.pedestrians.filter(
      (p) => p.kind === 'citizen' || p.kind === 'cafe_patron' || p.kind === 'crosswalk_citizen'
    ).length;

    // Collectible TL / Olive Pickups across districts (including inside shops!)
    const pickupCoords: [number, number, number][] = [
      [37, -14, 100],   // Ahmet Bakkal doorway bonus
      [56, -14, 100],   // Mehmet Manav doorway bonus
      [70.5, -14, 110], // Ali Kasabı doorway bonus
      [106, 44, 125],   // Mert'in Evi home bonus
      [-64, 44, 120],   // BİM Market Armutlu
      [168, -16, 150],  // Migros Kışlasaray
      [-36, 4, 120],    // Batı Kordonu
      [58, 80, 150],    // Harbiye Şelale
      [146, 16, 250],   // Habibi Neccar Viewpoint bonus!
      [-146, -24, 175], // Hürriyet Caddesi
    ];
    const pGeo = new THREE.OctahedronGeometry(0.55, 0);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      metalness: 0.85,
      roughness: 0.2,
    });
    for (const [px, pz, val] of pickupCoords) {
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.position.set(px, getSurfaceHeightAt(px, pz, 0) + 1.1, pz);
      this.scene.add(mesh);
      this.pickups.push({ mesh, x: px, z: pz, value: val, cooldown: 0 });
    }

    // Mission Starter Rings
    const markerGeo = new THREE.TorusGeometry(1.4, 0.14, 10, 24);
    markerGeo.rotateX(Math.PI / 2);
    for (const m of MISSIONS) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 1.2,
      });
      const mesh = new THREE.Mesh(markerGeo, mat);
      mesh.position.set(m.startPos.x, getSurfaceHeightAt(m.startPos.x, m.startPos.z, 0) + 0.25, m.startPos.z);
      this.scene.add(mesh);
      this.missionMarkers.push({ id: m.id, mesh, x: m.startPos.x, z: m.startPos.z });
    }
  }

  public setGraphicsQuality(quality: GraphicsQuality) {
    this.graphicsQuality = quality;
    try {
      localStorage.setItem(GRAPHICS_QUALITY_KEY, quality);
    } catch {
      // Ignore storage access errors
    }
    this.applyGraphicsQuality(true);
    this.updateDayNightAtmosphere(0);
    this.renderScene();
    const label = quality === 'medium' ? 'Orta' : quality === 'high' ? 'Yüksek' : '1080p–4K Ultra';
    this.showToast(`Grafik Kalitesi: ${label}`);
    this.pushHud(true);
  }

  private applyGraphicsQuality(refreshShadowMap = true) {
    const q = this.graphicsQuality;
    let dprCap = 1.75;
    let shadowRes = 2048;
    let shadowSpan = 52;
    let shadowFar = 195;
    let useSoftShadow = true;

    if (q === 'medium') {
      dprCap = this.isMobileDevice ? 1.0 : 1.25;
      shadowRes = this.isMobileDevice ? 768 : 1024;
      shadowSpan = this.isMobileDevice ? 36 : 40;
      shadowFar = this.isMobileDevice ? 135 : 155;
      useSoftShadow = false;
      this.fogNearBase = 48;
      this.fogFarBase = this.isMobileDevice ? 142 : 158;
      this.cullShort = this.isMobileDevice ? 135 : 165;
      this.cullTall = this.isMobileDevice ? 175 : 210;
      this.cullProp = this.isMobileDevice ? 78 : 95;
      this.cullCar = this.isMobileDevice ? 92 : 115;
      this.cullPed = this.isMobileDevice ? 72 : 88;
      this.envIntensityBase = 0.62;
    } else if (q === 'ultra') {
      dprCap = this.isMobileDevice ? 1.25 : 2.5;
      const maxTex = this.renderer?.capabilities?.maxTextureSize || 2048;
      shadowRes = this.isMobileDevice ? 1024 : Math.min(maxTex, 3072);
      shadowSpan = this.isMobileDevice ? 46 : 64;
      shadowFar = this.isMobileDevice ? 175 : 230;
      useSoftShadow = !this.isMobileDevice;
      this.fogNearBase = 74;
      this.fogFarBase = this.isMobileDevice ? 195 : 235;
      this.cullShort = this.isMobileDevice ? 180 : 240;
      this.cullTall = this.isMobileDevice ? 235 : 290;
      this.cullProp = this.isMobileDevice ? 115 : 155;
      this.cullCar = this.isMobileDevice ? 135 : 175;
      this.cullPed = this.isMobileDevice ? 108 : 140;
      this.envIntensityBase = 0.9;
    } else {
      dprCap = this.isMobileDevice ? 1.15 : 1.5;
      shadowRes = this.isMobileDevice ? 768 : 1024;
      shadowSpan = this.isMobileDevice ? 38 : 44;
      shadowFar = this.isMobileDevice ? 140 : 170;
      useSoftShadow = false;
      this.fogNearBase = 60;
      this.fogFarBase = this.isMobileDevice ? 160 : 188;
      this.cullShort = this.isMobileDevice ? 140 : 175;
      this.cullTall = this.isMobileDevice ? 185 : 230;
      this.cullProp = this.isMobileDevice ? 85 : 108;
      this.cullCar = this.isMobileDevice ? 105 : 128;
      this.cullPed = this.isMobileDevice ? 80 : 98;
      this.envIntensityBase = 0.78;
    }

    this.qualityDprCap = this.isSoftwareGl ? 1 : this.isMobileDevice ? Math.min(dprCap, 1.25) : dprCap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.qualityDprCap));
    const width = Math.max(1, this.mountEl.clientWidth || window.innerWidth);
    const height = Math.max(1, this.mountEl.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);

    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.type = useSoftShadow ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
      this.sunLight.shadow.camera.left = -shadowSpan;
      this.sunLight.shadow.camera.right = shadowSpan;
      this.sunLight.shadow.camera.top = shadowSpan;
      this.sunLight.shadow.camera.bottom = -shadowSpan;
      this.sunLight.shadow.camera.far = shadowFar;
      this.sunLight.shadow.camera.updateProjectionMatrix();
      if (refreshShadowMap) {
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.mountEl.clientWidth || window.innerWidth);
    const height = Math.max(1, this.mountEl.clientHeight || window.innerHeight);
    const aspect = width / height;
    this.camera.fov = this.getBaseFov(aspect);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const dprLimit = this.isMobileDevice ? Math.min(this.qualityDprCap, 1.25) : this.qualityDprCap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprLimit));
    this.renderer.setSize(width, height);
    this.renderScene();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (this.phase === 'playing') {
      this.audio.init();
    }
    if (!this.keysHeld.has(code)) {
      this.keysJustPressed.add(code);
    }
    this.keysHeld.add(code);

    if (
      this.phase === 'playing' &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)
    ) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysHeld.delete(e.code);
  };

  private onBlur = () => {
    this.keysHeld.clear();
    this.keysJustPressed.clear();
    this.camPointerId = null;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing') return;
    this.audio.init();
    if (this.camPointerId === null) {
      this.camPointerId = e.pointerId;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.camPointerId !== e.pointerId || this.phase !== 'playing') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camOrbitYaw -= dx * 0.0055;
    this.camOrbitPitch = Math.max(-0.58, Math.min(0.74, this.camOrbitPitch + dy * 0.0038));
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.camPointerId === e.pointerId) {
      this.camPointerId = null;
    }
  };

  private onWindowUnlockAudio = () => {
    if (this.phase === 'playing') {
      this.audio.init();
    }
  };

  private bindInputs() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onBlur);
    window.addEventListener('pointerdown', this.onWindowUnlockAudio, { passive: true });
    window.addEventListener('touchstart', this.onWindowUnlockAudio, { passive: true });
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  public startGame(fromUserGesture = true) {
    if (fromUserGesture) {
      this.audio.init();
    }
    this.keysHeld.clear();
    this.keysJustPressed.clear();
    if (this.phase === 'gameover') {
      this.resetRun();
    }
    this.phase = 'playing';
    document.body.dataset.state = 'playing';
    this.camOrbitYaw = this.playerYaw;
    this.camOrbitPitch = 0.24;
    // Snap camera immediately behind player so frame 0 of gameplay is crisp
    const horizDist = Math.cos(this.camOrbitPitch) * 6.2;
    const vertHeight = 1.6 + Math.sin(this.camOrbitPitch) * 6.2;
    const desiredX = this.playerX - Math.sin(this.camOrbitYaw) * horizDist;
    const desiredZ = this.playerZ - Math.cos(this.camOrbitYaw) * horizDist;
    this.camCurrentPos.set(desiredX, Math.max(getGroundHeight(desiredX, desiredZ) + 1.2, this.playerY + vertHeight), desiredZ);
    this.camCurrentLook.set(this.playerX, this.playerY + 1.5, this.playerZ);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
    this.renderScene();
    this.audio.setMusicEnabled(true);
    this.showToast('Kadim Şehir Antakya Sokaklarında Maceracı Mert başlıyor! Dükkan ve mahalleleri keşfet.');
    this.pushHud(true);
  }

  public setTouchMove(moveX: number, moveZ: number, sprint: boolean) {
    if (Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05) {
      this.audio.init();
    }
    this.touchMoveX = moveX;
    this.touchMoveZ = moveZ;
    this.touchSprint = sprint;
  }

  public setTouchDrive(throttle: number, steer: number, handbrake: boolean) {
    if (Math.abs(throttle) > 0.05 || Math.abs(steer) > 0.05 || handbrake) {
      this.audio.init();
    }
    this.touchDriveThrottle = throttle;
    this.touchDriveSteer = steer;
    this.touchHandbrake = handbrake;
  }

  public triggerTouchJump() {
    this.audio.init();
    if (this.phase === 'playing' && !this.activeVehicle) {
      this.jumpBufferTimer = 0.14;
    }
  }

  public triggerTouchVehicleToggle() {
    this.audio.init();
    if (this.phase !== 'playing') return;
    this.handleVehicleToggle();
  }

  public triggerTouchInteract() {
    this.audio.init();
    if (this.phase !== 'playing') return;
    this.handleInteractAction();
  }

  public togglePause() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.audio.silenceLoops();
      this.keysHeld.clear();
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.touchDriveThrottle = 0;
      this.touchDriveSteer = 0;
      this.touchHandbrake = false;
      document.body.dataset.state = 'paused';
      this.pushHud(true);
    } else if (this.phase === 'paused') {
      this.audio.init();
      this.phase = 'playing';
      this.audio.setMusicEnabled(true);
      this.keysHeld.clear();
      document.body.dataset.state = 'playing';
      this.pushHud(true);
    }
  }

  public returnToTitle() {
    this.phase = 'title';
    this.activeAdhanMosqueId = null;
    this.audio.silenceLoops();
    this.keysHeld.clear();
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchDriveThrottle = 0;
    this.touchDriveSteer = 0;
    this.touchHandbrake = false;
    document.body.dataset.state = 'title';
    this.pushHud(true);
  }

  public restartGame() {
    this.audio.init();
    this.resetRun();
    this.phase = 'playing';
    document.body.dataset.state = 'playing';
    this.audio.setMusicEnabled(true);
    this.showToast('Yeni keşif başladı! İyi yolculuklar Mert.');
    this.pushHud(true);
  }

  public releaseFromCustody() {
    this.audio.init();
    this.playerX = KARAKOL_SPAWN.x;
    this.playerZ = KARAKOL_SPAWN.z;
    this.playerY = getSurfaceHeightAt(this.playerX, this.playerZ, 0);
    this.playerVisualY = this.playerY;
    this.playerVy = 0;
    this.playerYaw = KARAKOL_SPAWN.yaw;
    this.hp = this.maxHp;
    this.stamina = 100;
    this.wanted = clearWantedState();
    this.arrestProgress = 0;
    this.redLightCooldown = 0;
    this.activeVehicle = null;
    this.outcome = null;
    this.phase = 'playing';
    this.cleanupDisembarkedOfficers();
    this.playerRig.group.visible = true;
    this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;
    this.camOrbitYaw = KARAKOL_SPAWN.yaw;
    this.camOrbitPitch = 0.24;
    document.body.dataset.state = 'playing';
    this.audio.setMusicEnabled(true);
    this.showToast('Antakya Merkez Karakolu’ndan kefaletle serbest bırakıldın.');
    this.pushHud(true);
  }

  public toggleMute() {
    this.audio.init();
    this.audio.setMuted(!this.audio.isMuted());
    this.pushHud(true);
  }

  public cycleRadio() {
    this.audio.init();
    this.radioIndex = (this.radioIndex + 1) % RADIO_STATIONS.length;
    const st = RADIO_STATIONS[this.radioIndex];
    this.audio.setRadioStation(st.id);
    this.showToast(`Radyo: ${st.name}`);
    this.pushHud(true);
  }

  public resetRun() {
    this.playerX = PLAYER_SPAWN.x;
    this.playerZ = PLAYER_SPAWN.z;
    this.playerY = getSurfaceHeightAt(this.playerX, this.playerZ, 0);
    this.playerVisualY = this.playerY;
    this.playerVy = 0;
    this.playerYaw = PLAYER_SPAWN.yaw;
    this.hp = this.maxHp;
    this.stamina = 100;
    this.cash = 250;
    this.respect = 0;
    this.wanted = clearWantedState();
    this.arrestProgress = 0;
    this.redLightCooldown = 0;
    this.cleanupDisembarkedOfficers();
    this.activeVehicle = null;
    this.activeMission = null;
    this.completedMissionIds.clear();
    this.outcome = null;
    this.shopModalOpen = false;
    this.activeShopId = null;
    this.shoppingCart = [];
    this.gameMinutes = 10 * 60;
    this.timeProfile = getTimeOfDayProfile(this.gameMinutes);
    this.homeTvOn = true;
    this.playerRig.group.visible = true;
    this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
    this.camOrbitYaw = PLAYER_SPAWN.yaw;
    this.camOrbitPitch = 0.24;
    this.lastGreetedShopId = null;
    this.lastHistoricVoiceDistrict = null;
    this.streetGreetingIndex = 0;
    this.trafficQueueTimer = 0;
    this.worldDyn.beaconGroup.visible = false;

    // Reset hero vehicle near spawn
    if (this.vehicles.length > 0) {
      const heroCar = this.vehicles[0];
      heroCar.x = 23.2;
      heroCar.z = 11.2;
      heroCar.y = getSurfaceHeightAt(23.2, 11.2, 0);
      heroCar.yaw = Math.PI;
      heroCar.pitch = 0;
      heroCar.roll = 0;
      heroCar.vx = 0;
      heroCar.vz = 0;
      heroCar.speed = 0;
      heroCar.hp = heroCar.spec.maxHp;
    }
  }

  private showToast(msg: string) {
    this.toastText = msg;
    this.toastTimer = 4.2;
  }

  private spawnParticles(x: number, y: number, z: number, count: number, hexColor: number, speed = 4.5) {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.5;
      slot.y = y + Math.random() * 0.4;
      slot.z = z + (Math.random() - 0.5) * 0.5;
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.8);
      slot.vx = Math.cos(a) * sp;
      slot.vy = 1.5 + Math.random() * speed * 0.65;
      slot.vz = Math.sin(a) * sp;
      slot.maxLife = 0.28 + Math.random() * 0.25;
      slot.life = slot.maxLife;
      slot.size = 0.55 + Math.random() * 0.5;
      slot.color.setHex(hexColor);
    }
  }

  private getCurrentShop(): EnterableShopDef | null {
    for (const s of ENTERABLE_SHOPS) {
      if (
        Math.abs(this.playerX - s.x) <= s.w * 0.54 &&
        Math.abs(this.playerZ - s.z) <= s.d * 0.58
      ) {
        return s;
      }
    }
    return null;
  }

  private getNearbyMarketOrHome(): EnterableShopDef | null {
    const inside = this.getCurrentShop();
    if (inside) return inside;
    for (const s of ENTERABLE_SHOPS) {
      if (Math.hypot(s.x - this.playerX, s.z - this.playerZ) <= Math.max(s.w, s.d) * 0.65) {
        return s;
      }
    }
    return null;
  }

  public openShopModal() {
    const shop = this.getNearbyMarketOrHome();
    if (!shop || shop.kind === 'home' || shop.kind === 'tamirhane') return;
    if (this.activeShopId !== shop.id) {
      this.shoppingCart = [];
    }
    this.activeShopId = shop.id;
    this.shopModalOpen = true;
    this.keysHeld.clear();
    this.pushHud(true);
  }

  public closeShopModal() {
    this.shopModalOpen = false;
    this.pushHud(true);
  }

  public addToCart(productId: string) {
    const shop = this.getNearbyMarketOrHome();
    if (!shop || shop.kind === 'home' || shop.kind === 'tamirhane') return;
    const products = SHOP_CATALOG[shop.kind] ?? [];
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const existing = this.shoppingCart.find((c) => c.product.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      this.shoppingCart.push({ product: prod, qty: 1 });
    }
    this.audio.playFootstep();
    this.pushHud(true);
  }

  public removeFromCart(productId: string) {
    const idx = this.shoppingCart.findIndex((c) => c.product.id === productId);
    if (idx === -1) return;
    if (this.shoppingCart[idx].qty > 1) {
      this.shoppingCart[idx].qty -= 1;
    } else {
      this.shoppingCart.splice(idx, 1);
    }
    this.pushHud(true);
  }

  public checkoutCart() {
    if (this.shoppingCart.length === 0) {
      this.showToast('Sepet boş! Önce reyonlardan ürün ekle.');
      this.pushHud(true);
      return;
    }
    let totalHeal = 0;
    let totalStam = 0;
    for (const item of this.shoppingCart) {
      totalHeal += item.product.healAmount * item.qty;
      totalStam += item.product.staminaAmount * item.qty;
    }
    this.hp = Math.min(this.maxHp, this.hp + totalHeal);
    this.stamina = Math.min(100, this.stamina + totalStam);
    this.shoppingCart = [];
    this.shopModalOpen = false;
    this.audio.playCashPickup();
    this.spawnParticles(this.playerX, this.playerY + 1.5, this.playerZ, 14, 0x22c55e, 3.6);
    this.showToast('Sepet onaylandı! Afiyet olsun.');
    this.pushHud(true);
  }

  public fastTravelTo(pointId: string) {
    const pt = FAST_TRAVEL_POINTS.find((p) => p.id === pointId);
    if (!pt) return;

    this.audio.init();
    this.shopModalOpen = false;
    this.activeShopId = null;

    if (this.activeVehicle) {
      setVehicleDriverMode(this.activeVehicle.rig, 'none');
      this.activeVehicle.vx = 0;
      this.activeVehicle.vz = 0;
      this.activeVehicle.speed = 0;
      this.activeVehicle = null;
      this.playerEmergencyLightsOn = false;
      this.touchDriveThrottle = 0;
      this.touchDriveSteer = 0;
      this.touchHandbrake = false;
      this.playerRig.group.visible = true;
    }

    const clamped = clampPedestrianToSidewalk(pt.x, pt.z, 0.52, _pedClampOut);
    _tmpPos2.x = clamped.x;
    _tmpPos2.z = clamped.z;
    const resolved = resolveCircleBuildingCollisions(_tmpPos2, 0.55);

    this.playerX = resolved.x;
    this.playerZ = resolved.z;
    this.playerY = getSurfaceHeightAt(this.playerX, this.playerZ, 0);
    this.playerVisualY = this.playerY;
    this.playerVy = 0;
    this.playerYaw = pt.yaw;
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchSprint = false;
    this.keysHeld.clear();

    this.playerRig.group.visible = true;
    this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;

    // Snap camera immediately behind player so there is zero camera swoop lag
    this.camOrbitYaw = pt.yaw;
    this.camOrbitPitch = 0.24;
    const followDist = 6.2;
    const horizDist = Math.cos(this.camOrbitPitch) * followDist;
    const vertHeight = 1.55 + Math.sin(this.camOrbitPitch) * followDist;
    const camX = this.playerX - Math.sin(this.camOrbitYaw) * horizDist;
    const camZ = this.playerZ - Math.cos(this.camOrbitYaw) * horizDist;
    const camY = Math.max(getGroundHeight(camX, camZ) + 1.1, this.playerY + vertHeight);

    this.camCurrentPos.set(camX, camY, camZ);
    this.camCurrentLook.set(this.playerX, this.playerY + 1.5, this.playerZ);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    this.updateDayNightAtmosphere(0);
    this.animateWorld(0);
    this.updateWorldCulling();
    const destDistrict = getDistrictName(this.playerX, this.playerZ);
    let nearestMosqueDist = Infinity;
    let nearestMosqueId: string | null = null;
    for (let i = 0; i < MOSQUES.length; i++) {
      const m = MOSQUES[i];
      const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
      if (d < nearestMosqueDist) {
        nearestMosqueDist = d;
        nearestMosqueId = m.id;
      }
    }
    if (nearestMosqueDist < MOSQUE_ADHAN_RADIUS && nearestMosqueId) {
      this.activeAdhanMosqueId = nearestMosqueId;
      this.audio.updateMosqueAdhan(nearestMosqueDist, this.phase === 'playing', 0.18);
    } else {
      this.activeAdhanMosqueId = null;
      this.audio.setRegionalMusicForDistrict(
        destDistrict,
        this.elapsed,
        isVibrantInterludeDistrict(destDistrict)
      );
    }
    this.audio.playFootstep();
    this.spawnParticles(this.playerX, this.playerY + 1.2, this.playerZ, 12, 0x38bdf8, 3.2);
    this.showToast(
      nearestMosqueDist < MOSQUE_ADHAN_RADIUS
        ? `🕌 ${pt.toastLabel} · Ezan okunuyor`
        : pt.toastLabel
    );
    this.pushHud(true);
    this.renderScene();
  }

  public toggleHomeTv() {
    this.homeTvOn = !this.homeTvOn;
    if (this.worldDyn.homeTvScreen) {
      const mat = this.worldDyn.homeTvScreen.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = this.homeTvOn ? 0.9 : 0.04;
    }
    this.audio.playCarDoor();
    this.showToast(this.homeTvOn ? 'Televizyon açıldı — Hatay TV yayında.' : 'Televizyon kapatıldı.');
    this.pushHud(true);
  }

  public sleepAtHome() {
    this.gameMinutes = (this.gameMinutes + 420) % 1440; // +7 hours
    this.hp = this.maxHp;
    this.stamina = 100;
    this.updateDayNightAtmosphere(0);
    this.audio.playHealKunefe();
    this.spawnParticles(this.playerX, this.playerY + 1.5, this.playerZ, 14, 0x38bdf8, 3.5);
    this.showToast(`Güzel bir uyku çektin (+7 saat). Saat: ${this.timeProfile.clockText}`);
    this.pushHud(true);
  }

  private findNearestVehicle(): WorldVehicle | null {
    let nearestCar: WorldVehicle | null = null;
    let minCarDist = 5.6;
    for (const v of this.vehicles) {
      if (!v.activeInTraffic) continue;
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < minCarDist) {
        minCarDist = d;
        nearestCar = v;
      }
    }
    return nearestCar;
  }

  private getInteractLabel(): string | null {
    if (this.phase !== 'playing') return null;
    if (this.activeVehicle) {
      const distSanayi = Math.hypot(this.playerX - SANAYI_ZONE.pos.x, this.playerZ - SANAYI_ZONE.pos.z);
      if (distSanayi < SANAYI_ZONE.radius) {
        return 'BOYA & TAMİR';
      }
      return null;
    }
    if (!this.activeMission) {
      for (const m of MISSIONS) {
        if (Math.hypot(m.startPos.x - this.playerX, m.startPos.z - this.playerZ) < 4.8) {
          return `GÖREV ${m.number}`;
        }
      }
    }
    const shop = this.getNearbyMarketOrHome();
    if (shop) {
      if (shop.kind === 'home') {
        return 'UYU (+7 SAAT)';
      }
      if (shop.kind !== 'tamirhane') {
        return 'REYON & KASA';
      }
    }
    for (const fs of FOOD_STALLS) {
      if (Math.hypot(fs.pos.x - this.playerX, fs.pos.z - this.playerZ) < 4.4) {
        if (fs.brandTag === 'sariyer') return 'SARIYER COLA AL';
        if (fs.brandTag === 'uludag') return 'ULUDAĞ GAZOZ AL';
        if (fs.brandTag === 'manav') return 'TAZE MEYVE AL';
        if (fs.brandTag === 'kunefe') return 'KÜNEFE YE';
        return `${fs.itemName.split(' ')[0].toUpperCase()} AL`;
      }
    }
    for (const mosque of MOSQUES) {
      if (Math.hypot(mosque.x - this.playerX, mosque.z - this.playerZ) < 24) {
        return 'EZAN DİNLE';
      }
    }
    return null;
  }

  private getContextPrompt(): string | null {
    if (this.phase !== 'playing') return null;

    if (this.activeVehicle) {
      const distSanayi = Math.hypot(this.playerX - SANAYI_ZONE.pos.x, this.playerZ - SANAYI_ZONE.pos.z);
      if (distSanayi < SANAYI_ZONE.radius) {
        return '31 Sanayi: Boya & Tamir İçin Dokun';
      }
      return null;
    }

    const nearestCar = this.findNearestVehicle();
    if (nearestCar) {
      return `${nearestCar.spec.name} (${nearestCar.spec.plate})`;
    }

    if (!this.activeMission) {
      for (const m of MISSIONS) {
        const d = Math.hypot(m.startPos.x - this.playerX, m.startPos.z - this.playerZ);
        if (d < 4.8) {
          return `Görev ${m.number}: ${m.title}`;
        }
      }
    }

    const shop = this.getNearbyMarketOrHome();
    if (shop) {
      if (shop.kind === 'home') {
        return 'Mert’in Evi · TV İzle veya Yatıp Uyu (+7 Saat)';
      }
      if (shop.kind !== 'tamirhane') {
        return `${shop.name} · Reyon & Kasa İçin [E] / Dokun`;
      }
    }

    for (const fs of FOOD_STALLS) {
      const d = Math.hypot(fs.pos.x - this.playerX, fs.pos.z - this.playerZ);
      if (d < 4.4) {
        const bonus = fs.staminaAmount
          ? `+${fs.healAmount} Can · +${fs.staminaAmount} Enerji`
          : `+${fs.healAmount} Can`;
        return `${fs.itemName} (${bonus})`;
      }
    }

    for (const mosque of MOSQUES) {
      const dm = Math.hypot(mosque.x - this.playerX, mosque.z - this.playerZ);
      if (dm < 24) {
        return `${mosque.name} · Abdesthane & WC · Ezan Dinle`;
      }
    }

    return null;
  }

  private handleVehicleToggle() {
    if (this.activeVehicle) {
      const exitedCar = this.activeVehicle;
      setVehicleDriverMode(exitedCar.rig, 'none');
      const exitX = exitedCar.x - Math.cos(exitedCar.yaw) * 2.1;
      const exitZ = exitedCar.z + Math.sin(exitedCar.yaw) * 2.1;
      const resolved = resolveCircleBuildingCollisions({ x: exitX, z: exitZ }, 0.65);
      const wallCol = resolveGradePassSideWalls(resolved.x, resolved.z, exitedCar.y, 0.56);
      this.playerX = wallCol.x;
      this.playerZ = wallCol.z;
      if (isInRiverChannel(this.playerX, this.playerZ)) {
        this.playerX = Math.abs(this.playerX - -14) < Math.abs(this.playerX - 2) ? -14.1 : 2.1;
      }
      this.playerY = getSurfaceHeightAt(this.playerX, this.playerZ, exitedCar.y);
      this.playerVisualY = this.playerY;
      this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
      this.camOrbitYaw = exitedCar.yaw;
      this.activeVehicle = null;
      this.playerEmergencyLightsOn = false;
      this.touchDriveThrottle = 0;
      this.touchDriveSteer = 0;
      this.touchHandbrake = false;
      this.playerRig.group.visible = true;
      this.audio.playCarDoor();
      this.pushHud(true);
    } else {
      const best = this.findNearestVehicle();
      if (best) {
        this.shopModalOpen = false;
        this.activeVehicle = best;
        this.activeVehicle.aiRole = undefined;
        const isEmergency =
          best.spec.kind === 'polis' ||
          best.spec.kind === 'trafik_polisi' ||
          best.spec.kind === 'ambulans' ||
          best.spec.kind === 'itfaiye';
        this.playerEmergencyLightsOn = isEmergency;
        setVehicleDriverMode(best.rig, 'player');
        this.camOrbitYaw = best.yaw;
        this.touchMoveX = 0;
        this.touchMoveZ = 0;
        this.touchSprint = false;
        this.showToast(
          isEmergency
            ? `${best.spec.name} kullanılıyor · Çakar & Siren için [H]`
            : `${best.spec.name} kullanılıyor`
        );
        this.playerRig.group.visible = false;
        this.audio.playCarDoor();
        this.pushHud(true);
      }
    }
  }

  private handleInteractAction() {
    const distSanayi = Math.hypot(this.playerX - SANAYI_ZONE.pos.x, this.playerZ - SANAYI_ZONE.pos.z);
    if (this.activeVehicle && distSanayi < SANAYI_ZONE.radius) {
      this.triggerSanayiRepair();
      return;
    }

    if (!this.activeMission) {
      for (const m of MISSIONS) {
        if (Math.hypot(m.startPos.x - this.playerX, m.startPos.z - this.playerZ) < 4.8) {
          const started = startMission(m.id);
          if (started) {
            this.activeMission = started;
            this.audio.playMissionStart();
            this.showToast(`GÖREV BAŞLADI: ${m.title}`);
            this.pushHud(true);
          }
          return;
        }
      }
    }

    const shop = this.getNearbyMarketOrHome();
    if (shop) {
      if (shop.kind === 'home') {
        this.sleepAtHome();
        return;
      }
      if (shop.kind !== 'tamirhane') {
        if (this.shopModalOpen) {
          this.closeShopModal();
        } else {
          if (shop.id === 'mehmet_manav') {
            this.audio.triggerVoiceCue('mehmet_amca', this.elapsed, (line) => this.showToast(`Mert: "${line}"`));
          } else if (shop.kind === 'bakkal' || shop.kind === 'kasap' || shop.kind === 'kunefeci') {
            this.audio.triggerVoiceCue('hayirli_isler', this.elapsed, (line) => this.showToast(`Mert: "${line}"`));
          }
          this.openShopModal();
        }
        return;
      }
    }

    for (const fs of FOOD_STALLS) {
      if (Math.hypot(fs.pos.x - this.playerX, fs.pos.z - this.playerZ) < 4.4) {
        if (this.hp >= this.maxHp && this.stamina >= 98) {
          this.showToast('Can ve enerjin zaten tam! Afiyet olsun.');
          return;
        }
        this.hp = Math.min(this.maxHp, this.hp + fs.healAmount);
        this.stamina = Math.min(100, this.stamina + fs.staminaAmount);
        this.audio.playHealKunefe();
        this.spawnParticles(this.playerX, this.playerY + 1.4, this.playerZ, 10, 0xfbbf24, 3);
        this.showToast(`${fs.itemName} aldın! +${fs.healAmount} Can · +Enerji`);
        this.pushHud(true);
        return;
      }
    }

    for (const mosque of MOSQUES) {
      const dm = Math.hypot(mosque.x - this.playerX, mosque.z - this.playerZ);
      if (dm < 26) {
        this.audio.init();
        if (this.audio.isMuted()) {
          this.audio.setMuted(false);
        }
        this.audio.updateMosqueAdhan(dm, this.phase === 'playing', 0.2);
        this.showToast(`🕌 ${mosque.name} · Ezan okunuyor`);
        this.pushHud(true);
        return;
      }
    }
  }

  private handleOneShotActions() {
    if (this.keysJustPressed.has('Escape')) {
      if (this.shopModalOpen) {
        this.closeShopModal();
        return;
      }
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
        return;
      }
    }

    if (this.phase === 'title') {
      if (this.keysJustPressed.has('Enter') || this.keysJustPressed.has('Space')) {
        this.startGame();
      }
      return;
    }

    if (this.phase === 'playing') {
      if (this.keysJustPressed.has('KeyF')) {
        this.handleVehicleToggle();
      } else if (this.keysJustPressed.has('KeyE')) {
        this.handleInteractAction();
      } else if (this.keysJustPressed.has('KeyR') && this.activeVehicle) {
        this.cycleRadio();
      } else if (this.keysJustPressed.has('KeyH') && this.activeVehicle) {
        const k = this.activeVehicle.spec.kind;
        if (k === 'polis' || k === 'trafik_polisi' || k === 'ambulans' || k === 'itfaiye') {
          this.playerEmergencyLightsOn = !this.playerEmergencyLightsOn;
          this.showToast(this.playerEmergencyLightsOn ? 'Çakar & Siren Açık' : 'Çakar & Siren Kapalı');
        }
      } else if (this.keysJustPressed.has('Space') && !this.activeVehicle) {
        this.jumpBufferTimer = 0.14;
      }
    }
  }

  private triggerSanayiRepair() {
    if (!this.activeVehicle) return;
    this.activeVehicle.hp = this.activeVehicle.spec.maxHp;
    this.wanted = clearWantedState();
    this.audio.playHealKunefe();
    this.spawnParticles(this.activeVehicle.x, 1.5, this.activeVehicle.z, 18, 0x38bdf8, 5);
    this.showToast('31 Sanayi: Araç boyandı ve bakımı tamamlandı!');
    this.pushHud(true);
  }

  private updateDayNightAtmosphere(dt: number) {
    if (this.phase === 'playing') {
      this.gameMinutes = (this.gameMinutes + dt * 6.0) % 1440; // ~4 real min per full 24h Hatay cycle
    }
    const p = getTimeOfDayProfile(this.gameMinutes);
    this.timeProfile = p;

    const dayArc = ((this.gameMinutes / 60 - 6) / 13) * Math.PI;
    const sx = Math.cos(dayArc);
    const sy = Math.sin(dayArc);
    const sunDir = (this.worldDyn.skyMat.uniforms.sunDir.value as THREE.Vector3)
      .set(sx, Math.max(-0.22, sy), 0.35)
      .normalize();
    const moonDir = (this.worldDyn.skyMat.uniforms.moonDir.value as THREE.Vector3)
      .set(-sx * 0.65, 0.42 + p.nightMix * 0.28, -0.45)
      .normalize();

    this.worldDyn.skyMat.uniforms.nightMix.value = p.nightMix;
    this.worldDyn.skyMat.uniforms.sunsetMix.value = p.sunsetMix;
    this.worldDyn.skyMat.uniforms.timeSec.value = this.elapsed;
    this.worldDyn.skyDome.position.set(this.playerX, 0, this.playerZ);

    // Sky-matched horizon fog & balanced 3-point lighting (crisp near-field, atmospheric distance)
    _colDay.setHex(0xc9c2b2);
    _colDusk.setHex(0xe89c68);
    _colNight.setHex(0x1a2844);
    _colDay.lerp(_colDusk, p.sunsetMix * (1 - p.nightMix * 0.7));
    _colDay.lerp(_colNight, p.nightMix);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_colDay);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(_colDay);
      this.scene.fog.near = Math.max(24, this.fogNearBase - p.nightMix * 10);
      this.scene.fog.far = Math.max(100, this.fogFarBase - p.nightMix * 24);
    }

    this.scene.environmentIntensity = this.envIntensityBase * (1 - p.nightMix * 0.58);

    _colDay.setHex(0x8bd3ff);
    _colNight.setHex(0x5c7fc2);
    this.hemiLight.color.copy(_colDay).lerp(_colNight, p.nightMix);

    _colDay.setHex(0xc49c6e);
    _colNight.setHex(0x484e66);
    this.hemiLight.groundColor.copy(_colDay).lerp(_colNight, p.nightMix);
    this.hemiLight.intensity = 0.9 - p.nightMix * 0.36;

    // Directional Sun vs Bright Full Moonlight
    _colDay.setHex(0xfff2d6);
    _colDusk.setHex(0xff9e58);
    _colNight.setHex(0x9cbfff);
    _colDay.lerp(_colDusk, p.sunsetMix);
    _colDay.lerp(_colNight, p.nightMix);
    this.sunLight.color.copy(_colDay);
    this.sunLight.intensity = 2.25 * (1 - p.nightMix) + 0.98 * p.nightMix;

    const lightDir = p.nightMix > 0.5 ? moonDir : sunDir;
    // Texel-snap shadow target to 1m increments so directional shadows stay razor-sharp without shimmer
    const snapX = Math.round(this.playerX);
    const snapZ = Math.round(this.playerZ);
    this.sunLight.position.set(
      snapX + lightDir.x * 65,
      Math.max(28, Math.abs(lightDir.y) * 78),
      snapZ + lightDir.z * 65
    );
    this.sunLight.target.position.set(snapX, 0, snapZ);
    this.sunLight.target.updateMatrixWorld();

    // Cool sky bounce fill opposite key light for crisp shadowed vehicle/character edges
    this.fillLight.position.set(snapX - lightDir.x * 45, 34, snapZ - lightDir.z * 45);
    this.fillLight.target.position.set(snapX, 0, snapZ);
    this.fillLight.target.updateMatrixWorld();
    this.fillLight.intensity = 0.42 * (1 - p.nightMix) + 0.24 * p.nightMix;

    // Streetlamps, Building Windows & Entertainment Neon Signs glow warmly in evening/night
    const lampGlow = 0.18 + Math.max(p.nightMix, p.sunsetMix * 0.7) * 2.45;
    this.worldDyn.streetLampBulbMat.emissiveIntensity = lampGlow;
    const winGlow = 0.14 + Math.max(p.nightMix, p.sunsetMix * 0.6) * 1.15;
    for (let i = 0; i < this.worldDyn.windowMats.length; i++) {
      this.worldDyn.windowMats[i].emissiveIntensity = winGlow;
    }
    const neonGlow = 0.2 + Math.max(p.nightMix, p.sunsetMix * 0.75) * 1.95;
    for (let i = 0; i < this.worldDyn.neonMats.length; i++) {
      this.worldDyn.neonMats[i].emissiveIntensity = neonGlow;
    }

    // Snap 3 dynamic PointLights to the nearest 3 streetlamps around the player at dusk/night
    const nightStreetStrength = Math.max(p.nightMix, p.sunsetMix * 0.5);
    if (nightStreetStrength > 0.15 && this.streetPoolLights.length >= 3 && this.worldDyn.streetLampPositions.length >= 3) {
      let b0 = 0;
      let b1 = 1;
      let b2 = 2;
      let d0 = Infinity;
      let d1 = Infinity;
      let d2 = Infinity;
      const lamps = this.worldDyn.streetLampPositions;
      for (let i = 0; i < lamps.length; i++) {
        const dx = lamps[i].x - this.playerX;
        const dz = lamps[i].z - this.playerZ;
        const dSq = dx * dx + dz * dz;
        if (dSq < d0) {
          d2 = d1;
          b2 = b1;
          d1 = d0;
          b1 = b0;
          d0 = dSq;
          b0 = i;
        } else if (dSq < d1) {
          d2 = d1;
          b2 = b1;
          d1 = dSq;
          b1 = i;
        } else if (dSq < d2) {
          d2 = dSq;
          b2 = i;
        }
      }
      const indices = [b0, b1, b2];
      for (let k = 0; k < 3; k++) {
        const lp = lamps[indices[k]];
        this.streetPoolLights[k].position.set(lp.x, getSurfaceHeightAt(lp.x, lp.z, 0) + 5.2, lp.z);
        this.streetPoolLights[k].intensity = 15 * nightStreetStrength;
      }
    } else {
      for (const pl of this.streetPoolLights) pl.intensity = 0;
    }
  }

  private tick(rawDt: number) {
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;
    this.animTick = (this.animTick + 1) & 0x7fffffff;

    this.handleOneShotActions();
    this.keysJustPressed.clear();

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    this.trauma = Math.max(0, this.trauma - dt * 1.9);

    // 24-hour Sky, Moonlight, Streetlights & Animated World Props
    this.updateDayNightAtmosphere(dt);

    if (this.phase === 'title') {
      this.audio.updateEmergencySiren(0, dt);
      this.updateTitleCamera(dt);
      this.updateWorldCulling();
      this.animateWorld(dt);
      this.renderScene();
      return;
    }

    if (this.phase === 'paused' || this.phase === 'gameover') {
      this.audio.updateEmergencySiren(0, dt);
      this.renderScene();
      return;
    }

    // Hitstop pauses sim physics briefly on heavy crashes while camera shake continues
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateCamera(dt);
      this.updateWorldCulling();
      this.animateWorld(dt);
      this.updateParticles(dt);
      this.renderScene();
      return;
    }

    // 1. Update Player or Driven Vehicle
    if (this.activeVehicle) {
      this.updatePlayerDriving(dt);
    } else {
      this.updatePlayerOnFoot(dt);
    }

    // 2. Update AI Vehicles & Police Pursuers
    this.updateAiVehicles(dt);

    // 2b. Solid Bumper-to-Bumper Collision Pass across ALL vehicles (prevents any phase-through!)
    this.resolveAllVehicleCollisions(dt);

    // 3. Update Pedestrians & Enforce Character/NPC Separation
    this.updatePedestrians(dt);
    this.separateCharactersAndNpcs(dt);

    // 4. Update Pickups
    this.updatePickups(dt);

    // 5. Update Sanayi auto-repair zone when driving into it
    if (this.activeVehicle) {
      const dSanayi = Math.hypot(this.playerX - SANAYI_ZONE.pos.x, this.playerZ - SANAYI_ZONE.pos.z);
      if (dSanayi < 4.0 && (this.wanted.stars > 0 || this.activeVehicle.hp < this.activeVehicle.spec.maxHp * 0.8)) {
        this.triggerSanayiRepair();
      }
    }

    // 6. Peaceful exploration mode (keep wanted & arrest meters at zero)
    this.wanted = clearWantedState();
    this.arrestProgress = 0;
    this.redLightCooldown = 0;
    this.updateMission(dt);

    // 7. Update Particles, Camera, Culling, Animated World, Music, Mosque Adhan & Audio Loops
    this.updateParticles(dt);
    this.updateCamera(dt);
    this.updateWorldCulling();
    this.animateWorld(dt);
    this.updateSceneAudioAndMusic(dt);

    let nearestMosqueDist = Infinity;
    let nearestMosqueIndex = -1;
    for (let i = 0; i < MOSQUES.length; i++) {
      const m = MOSQUES[i];
      const frontSign = m.facing === 'south' ? 1 : -1;
      const courtZ = m.z + frontSign * (m.d * 0.5 + m.courtyardDepth * 0.45);
      const dCenter = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
      const dCourt = Math.hypot(m.x - this.playerX, courtZ - this.playerZ);
      const d = Math.min(dCenter, dCourt);
      if (d < nearestMosqueDist) {
        nearestMosqueDist = d;
        nearestMosqueIndex = i;
      }
    }
    this.audio.updateMosqueAdhan(nearestMosqueDist, this.phase === 'playing', dt);
    if (nearestMosqueIndex >= 0 && nearestMosqueDist < MOSQUE_ADHAN_RADIUS) {
      const m = MOSQUES[nearestMosqueIndex];
      if (this.activeAdhanMosqueId !== m.id) {
        this.activeAdhanMosqueId = m.id;
        if (!this.audio.isMuted() && !this.toastText) {
          this.showToast(`🕌 ${m.name} · Ezan okunuyor`);
        }
      }
    } else if (nearestMosqueDist >= MOSQUE_ADHAN_RADIUS + 4) {
      this.activeAdhanMosqueId = null;
    }

    const speedAbs = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;
    this.audio.updateLoops(dt, Boolean(this.activeVehicle), speedAbs, 0, this.elapsed);

    // Distance-attenuated Turkish dual-tone police/emergency siren for active flashing units
    let maxSirenStrength = 0;
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (!v.activeInTraffic || !this.isVehicleFlashing(v)) continue;
      if (v === this.activeVehicle) {
        maxSirenStrength = Math.max(maxSirenStrength, 0.85);
        continue;
      }
      const dist = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (dist < 95) {
        const s = Math.pow(Math.max(0, 1 - dist / 95), 1.8);
        if (s > maxSirenStrength) maxSirenStrength = s;
      }
    }
    this.audio.updateEmergencySiren(maxSirenStrength, dt);

    // Check defeat condition
    if (this.hp <= 0 && this.phase === 'playing') {
      this.hp = 0;
      this.phase = 'gameover';
      this.outcome = 'defeat';
      this.audio.silenceLoops();
      this.audio.playFailSting();
      document.body.dataset.state = 'gameover';
      this.pushHud(true);
    } else if (this.elapsed - this.lastHudPush >= 0.1) {
      this.pushHud(false);
    }

    this.renderScene();
  }

  private updateWorldCulling() {
    // Distance + Frustum Culling synced with current-frame camera (0 allocations)
    this.camera.updateMatrixWorld();
    _projScreenMat.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMat);

    const bMaxShort = this.cullShort;
    const bMaxTall = this.cullTall;
    for (let i = 0; i < this.worldDyn.buildingRefs.length; i++) {
      const bRef = this.worldDyn.buildingRefs[i];
      const dx = bRef.x - this.playerX;
      const dz = bRef.z - this.playerZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < 900) {
        bRef.group.visible = true;
      } else {
        const maxD = bRef.isTall ? bMaxTall : bMaxShort;
        if (distSq >= maxD * maxD) {
          bRef.group.visible = false;
        } else {
          _cullSphere.set(_vec3A.set(bRef.x, bRef.isTall ? 15 : 6, bRef.z), bRef.isTall ? 32 : 22);
          bRef.group.visible = _frustum.intersectsSphere(_cullSphere);
        }
      }
    }

    const propMaxSq = this.cullProp * this.cullProp;
    for (let i = 0; i < this.worldDyn.cullableProps.length; i++) {
      const prop = this.worldDyn.cullableProps[i];
      const dx = prop.x - this.playerX;
      const dz = prop.z - this.playerZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < 576) {
        prop.group.visible = true;
      } else if (distSq >= propMaxSq) {
        prop.group.visible = false;
      } else {
        _cullSphere.set(_vec3A.set(prop.x, 1.6, prop.z), 6.5);
        prop.group.visible = _frustum.intersectsSphere(_cullSphere);
      }
    }
  }

  private animateWorld(dt: number) {

    // Gentle Orontes River & Mediterranean Sea surface ripple scroll (zero GC)
    const waterOff = this.worldDyn.waterRippleTex.offset;
    waterOff.x = (waterOff.x + dt * 0.022) % 1;
    waterOff.y = (waterOff.y - dt * 0.055) % 1;

    // Wave nearby Turkish Flags continuously in the Mediterranean breeze (cull distant vertex writes)
    const tWave = this.elapsed * 4.8;
    for (let fi = 0; fi < this.worldDyn.turkishFlagMeshes.length; fi++) {
      const flagRef = this.worldDyn.turkishFlagMeshes[fi];
      flagRef.mesh.getWorldPosition(_vec3A);
      if (Math.abs(_vec3A.x - this.playerX) > 135 || Math.abs(_vec3A.z - this.playerZ) > 135) {
        continue;
      }
      const pos = flagRef.mesh.geometry.attributes.position;
      const w = Math.max(0.5, flagRef.width);
      const phase = fi * 0.7;
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i);
        const u = Math.max(0, Math.min(1, lx / w));
        const wave =
          Math.sin(tWave + phase - lx * 2.1) * 0.3 * u +
          Math.sin(tWave * 1.7 + phase - lx * 3.4) * 0.08 * u;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    }

    // Gentle waterfall & beacon pulse
    this.worldDyn.beaconGroup.rotation.y += dt * 1.8;
    const pulse = 1 + Math.sin(this.elapsed * 5) * 0.08;
    this.worldDyn.beaconGroup.scale.set(pulse, 1, pulse);

    // Mission starter marker bob
    for (const m of this.missionMarkers) {
      m.mesh.visible = !this.activeMission;
      const s = 1 + Math.sin(this.elapsed * 3.5) * 0.1;
      m.mesh.scale.set(s, 1, s);
    }

    // Traffic Lights (Red/Yellow/Green cycle) & MOBESE Camera Status LEDs
    const sig = getTrafficLightState(this.elapsed);
    for (const head of this.worldDyn.nsSignals) {
      (head.red.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ns === 'red' ? 2.4 : 0.1;
      (head.yellow.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ns === 'yellow' ? 2.4 : 0.1;
      (head.green.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ns === 'green' ? 2.4 : 0.1;
    }
    for (const head of this.worldDyn.ewSignals) {
      (head.red.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ew === 'red' ? 2.4 : 0.1;
      (head.yellow.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ew === 'yellow' ? 2.4 : 0.1;
      (head.green.material as THREE.MeshStandardMaterial).emissiveIntensity = sig.ew === 'green' ? 2.4 : 0.1;
    }
    const ledGlow = Math.sin(this.elapsed * 4.2) > 0 ? 1.8 : 0.25;
    for (const led of this.worldDyn.mobeseLeds) {
      (led.material as THREE.MeshStandardMaterial).emissiveIntensity = ledGlow;
    }
  }

  private updateTitleCamera(dt: number) {
    const t = this.elapsed * 0.22;
    const focusX = -2;
    const focusZ = 2;
    const targetPosX = focusX + Math.cos(t) * 34;
    const targetPosZ = focusZ + Math.sin(t) * 28;
    const targetPosY = 12.5 + Math.sin(t * 1.5) * 2.0;

    const alpha = 1 - Math.exp(-3.5 * dt);
    this.camCurrentPos.lerp(_vec3A.set(targetPosX, targetPosY, targetPosZ), alpha);
    this.camCurrentLook.lerp(_vec3B.set(focusX, 2.2, focusZ), alpha);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
  }

  private animateHumanRig(
    rig: PlayerRig,
    mode: 'idle' | 'walk' | 'sprint' | 'jump' | 'seated' | 'seated_bench' | 'chat' | 'traffic_signal' | 'praying',
    walkDist: number,
    phaseSeed: number,
    dt: number,
    squashY = 1
  ) {
    const damp = 1 - Math.exp(-13 * dt);
    const invXZ = 1 / Math.sqrt(Math.max(0.6, squashY));

    let targetBodyY = 0;
    let targetTorsoX = 0;
    let targetTorsoY = 0;
    let targetTorsoZ = 0;
    let targetHeadY = 0;
    let targetHeadX = 0;
    let targetLLegX = 0;
    let targetRLegX = 0;
    let targetLShinX = 0.05;
    let targetRShinX = 0.05;
    let targetLArmX = 0;
    let targetRArmX = 0;
    let targetLArmZ = -0.07;
    let targetRArmZ = 0.07;
    let targetLForearmX = -0.18;
    let targetRForearmX = -0.18;

    if (mode === 'walk' || mode === 'sprint') {
      const isSprint = mode === 'sprint';
      const phi = walkDist * (isSprint ? 1.65 : 1.85);
      const phiR = phi + Math.PI;
      const legAmp = isSprint ? 0.85 : 0.62;
      const kneeAmp = isSprint ? 1.02 : 0.74;
      const armAmp = isSprint ? 0.78 : 0.58;
      const elbowAmp = isSprint ? 0.70 : 0.45;
      const bobAmp = isSprint ? 0.056 : 0.036;

      const sL = Math.sin(phi);
      const sR = Math.sin(phiR);
      targetLLegX = -sL * legAmp;
      targetRLegX = -sR * legAmp;
      targetLShinX = 0.09 + Math.max(0, Math.cos(phi)) * kneeAmp;
      targetRShinX = 0.09 + Math.max(0, Math.cos(phiR)) * kneeAmp;

      // Energetic opposite arm swing + articulated elbow flex
      targetLArmX = sL * armAmp;
      targetRArmX = sR * armAmp;
      targetLArmZ = -0.105;
      targetRArmZ = 0.105;
      targetLForearmX = -0.28 - Math.max(0, -sL) * elbowAmp;
      targetRForearmX = -0.28 - Math.max(0, -sR) * elbowAmp;

      // Natural two-beat stride vertical bounce with clean sole ground clearance
      targetBodyY = 0.012 + (Math.cos(phi * 2) * 0.5 + 0.5) * bobAmp;
      targetTorsoY = sL * (isSprint ? 0.16 : 0.11);
      targetTorsoZ = sL * (isSprint ? 0.044 : 0.028);
      targetTorsoX = isSprint ? 0.14 : 0.06;
      targetHeadY = -targetTorsoY * 0.72;
      targetHeadX = -targetTorsoX * 0.55;
    } else if (mode === 'jump') {
      targetLLegX = -0.34;
      targetLShinX = 0.7;
      targetRLegX = 0.16;
      targetRShinX = 0.46;
      targetLArmX = -0.55;
      targetRArmX = 0.3;
      targetLArmZ = -0.28;
      targetRArmZ = 0.28;
      targetLForearmX = -0.6;
      targetRForearmX = -0.45;
      targetTorsoX = 0.08;
    } else if (mode === 'seated') {
      targetBodyY = -0.34;
      targetLLegX = -Math.PI * 0.48;
      targetRLegX = -Math.PI * 0.48;
      targetLShinX = Math.PI * 0.46;
      targetRShinX = Math.PI * 0.46;
      targetLArmX = -0.35;
      targetLForearmX = -0.62;
      const sip = Math.max(0, Math.sin(this.elapsed * 1.9 + phaseSeed));
      targetRArmX = -0.42 - sip * 0.42;
      targetRForearmX = -0.75 - sip * 0.55;
      targetHeadY = Math.sin(this.elapsed * 1.1 + phaseSeed) * 0.22;
    } else if (mode === 'seated_bench') {
      targetBodyY = -0.34;
      targetLLegX = -Math.PI * 0.47;
      targetRLegX = -Math.PI * 0.47;
      targetLShinX = Math.PI * 0.45;
      targetRShinX = Math.PI * 0.45;
      const breath = Math.sin(this.elapsed * 1.8 + phaseSeed);
      targetTorsoX = -0.04 + breath * 0.015;
      targetLArmX = -0.26;
      targetRArmX = -0.26;
      targetLForearmX = -0.48;
      targetRForearmX = -0.48;
      targetHeadY = Math.sin(this.elapsed * 0.85 + phaseSeed) * 0.34;
    } else if (mode === 'chat') {
      const talkA = Math.sin(this.elapsed * 4.6 + phaseSeed);
      const talkB = Math.cos(this.elapsed * 5.2 + phaseSeed);
      targetBodyY = 0.008 + Math.sin(this.elapsed * 2.5 + phaseSeed) * 0.012;
      targetTorsoX = 0.04 + Math.sin(this.elapsed * 2.1 + phaseSeed) * 0.03;
      targetTorsoY = talkA * 0.14;
      targetLArmX = -0.34 + talkA * 0.28;
      targetRArmX = -0.42 + talkB * 0.32;
      targetLArmZ = -0.16 - Math.max(0, talkA) * 0.14;
      targetRArmZ = 0.16 + Math.max(0, talkB) * 0.14;
      targetLForearmX = -0.78 + talkA * 0.32;
      targetRForearmX = -0.86 + talkB * 0.36;
      targetHeadX = Math.sin(this.elapsed * 3.8 + phaseSeed) * 0.09;
      targetHeadY = Math.sin(this.elapsed * 2.2 + phaseSeed) * 0.20;
    } else if (mode === 'traffic_signal') {
      targetBodyY = 0.008 + Math.sin(this.elapsed * 2.0 + phaseSeed) * 0.008;
      targetLArmX = 0.06;
      targetLForearmX = -0.22;
      targetRArmX = -0.75 + Math.sin(this.elapsed * 3.1 + phaseSeed) * 0.35;
      targetRForearmX = -0.55 + Math.cos(this.elapsed * 3.1 + phaseSeed) * 0.25;
      targetHeadY = Math.sin(this.elapsed * 1.6 + phaseSeed) * 0.28;
    } else if (mode === 'praying') {
      // Smooth congregational namaz cycle: Kıyam -> Rükû -> İtidal -> Secde -> Celse -> Secde
      const t = (this.elapsed * 0.52 + phaseSeed * 0.12) % 10;
      if (t < 2.2) {
        // Kıyam (standing hands folded)
        targetBodyY = 0.008;
        targetTorsoX = 0.04;
        targetHeadX = 0.14;
        targetLArmX = -0.45;
        targetRArmX = -0.48;
        targetLArmZ = 0.24;
        targetRArmZ = -0.24;
        targetLForearmX = -0.95;
        targetRForearmX = -0.95;
      } else if (t < 4.0) {
        // Rükû (bowing 90 degrees hands to knees)
        targetBodyY = -0.12;
        targetTorsoX = 1.25;
        targetHeadX = -0.22;
        targetLArmX = -0.95;
        targetRArmX = -0.95;
        targetLForearmX = -0.25;
        targetRForearmX = -0.25;
      } else if (t < 4.9) {
        // İtidal (standing upright briefly)
        targetBodyY = 0.008;
        targetTorsoX = 0.02;
        targetHeadX = 0.08;
      } else if (t < 6.8 || (t >= 8.0 && t < 9.6)) {
        // Secde (full prostration with knees & shins cleanly on top of carpet!)
        targetBodyY = -0.62;
        targetTorsoX = 1.44;
        targetHeadX = 0.12;
        targetLLegX = -Math.PI * 0.45;
        targetRLegX = -Math.PI * 0.45;
        targetLShinX = Math.PI * 0.95;
        targetRShinX = Math.PI * 0.95;
        targetLArmX = -1.28;
        targetRArmX = -1.28;
        targetLArmZ = -0.24;
        targetRArmZ = 0.24;
        targetLForearmX = -0.7;
        targetRForearmX = -0.7;
      } else {
        // Celse / Tahiyyat (kneeling upright cleanly above prayer rug)
        targetBodyY = -0.56;
        targetTorsoX = 0.06;
        targetHeadX = 0.16;
        targetLLegX = -Math.PI * 0.43;
        targetRLegX = -Math.PI * 0.43;
        targetLShinX = Math.PI * 0.92;
        targetRShinX = Math.PI * 0.92;
        targetLArmX = -0.35;
        targetRArmX = -0.35;
        targetLForearmX = -0.58;
        targetRForearmX = -0.58;
      }
    } else {
      // Natural living idle breathing, weight shift & looking around
      const breath = Math.sin(this.elapsed * 2.2 + phaseSeed);
      const sway = Math.sin(this.elapsed * 1.25 + phaseSeed);
      targetBodyY = 0.008 + breath * 0.012;
      targetTorsoZ = sway * 0.015;
      targetLArmX = sway * 0.055;
      targetRArmX = -sway * 0.055;
      targetLForearmX = -0.22 + breath * 0.035;
      targetRForearmX = -0.22 - breath * 0.035;
      targetHeadY = Math.sin(this.elapsed * 0.8 + phaseSeed) * 0.26;
      targetHeadX = Math.sin(this.elapsed * 0.55 + phaseSeed) * 0.04;
    }

    rig.bodyGroup.scale.set(invXZ, squashY, invXZ);
    rig.bodyGroup.position.y += (targetBodyY - rig.bodyGroup.position.y) * damp;
    rig.torso.rotation.x += (targetTorsoX - rig.torso.rotation.x) * damp;
    rig.torso.rotation.y += (targetTorsoY - rig.torso.rotation.y) * damp;
    rig.torso.rotation.z += (targetTorsoZ - rig.torso.rotation.z) * damp;
    rig.head.rotation.x += (targetHeadX - rig.head.rotation.x) * damp;
    rig.head.rotation.y += (targetHeadY - rig.head.rotation.y) * damp;

    rig.leftLeg.rotation.x += (targetLLegX - rig.leftLeg.rotation.x) * damp;
    rig.rightLeg.rotation.x += (targetRLegX - rig.rightLeg.rotation.x) * damp;
    rig.leftShin.rotation.x += (targetLShinX - rig.leftShin.rotation.x) * damp;
    rig.rightShin.rotation.x += (targetRShinX - rig.rightShin.rotation.x) * damp;

    rig.leftArm.rotation.x += (targetLArmX - rig.leftArm.rotation.x) * damp;
    rig.rightArm.rotation.x += (targetRArmX - rig.rightArm.rotation.x) * damp;
    rig.leftArm.rotation.z += (targetLArmZ - rig.leftArm.rotation.z) * damp;
    rig.rightArm.rotation.z += (targetRArmZ - rig.rightArm.rotation.z) * damp;
    rig.leftForearm.rotation.x += (targetLForearmX - rig.leftForearm.rotation.x) * damp;
    rig.rightForearm.rotation.x += (targetRForearmX - rig.rightForearm.rotation.x) * damp;
  }

  private updatePlayerOnFoot(dt: number) {
    const keyX =
      (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight') ? 1 : 0) -
      (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft') ? 1 : 0);
    const keyZ =
      (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp') ? 1 : 0) -
      (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown') ? 1 : 0);
    const moveInX = Math.abs(this.touchMoveX) > 0.01 ? this.touchMoveX : keyX;
    const moveInZ = Math.abs(this.touchMoveZ) > 0.01 ? this.touchMoveZ : keyZ;

    // Decoupled camera-relative walk direction (turning playerYaw NEVER rotates camOrbitYaw!)
    const { dirX, dirZ, mag } = computeCameraRelativeMove(
      moveInX,
      moveInZ,
      this.camOrbitYaw
    );

    const keySprint = this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight');
    const sprinting = (this.touchSprint || keySprint) && this.stamina > 4 && mag > 0.1;
    if (sprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 15);
    } else {
      this.stamina = Math.min(100, this.stamina + dt * 18);
    }

    const walkSpeed = sprinting ? 11.4 : 6.8 * mag;
    if (mag > 0.05) {
      const totalDist = walkSpeed * dt;
      const subSteps = Math.min(5, Math.max(1, Math.ceil(totalDist / 0.16)));
      const subDist = totalDist / subSteps;
      for (let s = 0; s < subSteps; s++) {
        _tmpPos2.x = this.playerX + dirX * subDist;
        _tmpPos2.z = this.playerZ + dirZ * subDist;
        const col = resolveCircleBuildingCollisions(_tmpPos2, 0.56);
        const wallCol = resolveGradePassSideWalls(col.x, col.z, this.playerY, 0.56);
        this.playerX = wallCol.x;
        this.playerZ = wallCol.z;

        if (isInRiverChannel(this.playerX, this.playerZ)) {
          this.playerX = Math.abs(this.playerX - -14) < Math.abs(this.playerX - 2) ? -14.1 : 2.1;
        }
      }

      // Smoothly face movement direction without disturbing camera
      this.playerYaw = stepAngleSmooth(this.playerYaw, Math.atan2(dirX, dirZ), 13.5, dt);

      const stepDist = walkSpeed * dt;
      const prevStep = Math.floor(this.playerWalkDist * 0.42);
      this.playerWalkDist += stepDist;
      if (Math.floor(this.playerWalkDist * 0.42) > prevStep && this.coyoteTimer > 0) {
        this.audio.playFootstep();
      }
    }

    // Ground, Bridges, Overpasses & Underpasses + Jump with coyote time
    const groundY = getSurfaceHeightAt(this.playerX, this.playerZ, this.playerY);
    const onGround = this.playerY <= groundY + 0.05 && this.playerVy <= 0.1;
    if (onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      if (this.coyoteTimer > 0) {
        this.playerVy = 5.9;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.playerSquash = 1.12;
        this.audio.playJump();
        this.spawnParticles(this.playerX, this.playerY + 0.06, this.playerZ, 3, 0xd6c7b2, 1.5);
      }
    }

    this.playerVy -= 24.5 * dt;
    this.playerY += this.playerVy * dt;
    if (this.playerY <= groundY) {
      if (this.playerVy < -5.5) {
        this.playerSquash = 0.84;
        this.spawnParticles(this.playerX, groundY + 0.06, this.playerZ, 3, 0xd6c7b2, 1.5);
      }
      this.playerY = groundY;
      this.playerVy = 0;
    }

    // Smooth visual height transition across steps, curbs, thresholds & ramps
    const yDelta = this.playerY - this.playerVisualY;
    if (onGround && Math.abs(yDelta) < 0.45) {
      this.playerVisualY += yDelta * Math.min(1, 16 * dt);
    } else {
      this.playerVisualY = this.playerY;
    }

    // Articulated human kinematics (natural knee & elbow bend + breathing idle + stride bob)
    this.playerSquash += (1 - this.playerSquash) * Math.min(1, dt * 14);
    const animMode = !onGround
      ? 'jump'
      : mag > 0.05
      ? sprinting
        ? 'sprint'
        : 'walk'
      : 'idle';
    this.animateHumanRig(this.playerRig, animMode, this.playerWalkDist, 0, dt, this.playerSquash);

    this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;
  }

  private resolveVehicleEnvironment(
    x: number,
    z: number,
    y: number,
    yaw: number,
    vx: number,
    vz: number,
    speed: number,
    spec: VehicleSpec,
    restrictToRoadCorridor: boolean
  ): { x: number; z: number; y: number; vx: number; vz: number; speed: number; collided: boolean } {
    let nx = x;
    let nz = z;
    let nvx = vx;
    let nvz = vz;
    let nSpeed = speed;
    let collided = false;

    const hullCol = resolveVehicleHullBuildingCollisions({ x: nx, z: nz }, yaw, spec.length, spec.width);
    if (hullCol.collided) {
      nx = hullCol.x;
      nz = hullCol.z;
      collided = true;
      const vn = nvx * hullCol.nx + nvz * hullCol.nz;
      if (vn < 0) {
        nvx -= hullCol.nx * vn * 1.05;
        nvz -= hullCol.nz * vn * 1.05;
      }
      nvx *= 0.86;
      nvz *= 0.86;
      nSpeed = nvx * Math.sin(yaw) + nvz * Math.cos(yaw);
    }

    // Multi-point grade-pass, bridge parapet & barrier wall containment (center, front bumper, rear bumper)
    const wallRad = spec.width * 0.52;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const axleOff = spec.length * 0.32;
    for (const off of [0, axleOff, -axleOff]) {
      const px = nx + fwdX * off;
      const pz = nz + fwdZ * off;
      const wCol = resolveGradePassSideWalls(px, pz, y, wallRad);
      if (wCol.collided) {
        const dx = wCol.x - px;
        const dz = wCol.z - pz;
        nx += dx;
        nz += dz;
        collided = true;
        const wLen = Math.hypot(dx, dz);
        if (wLen > 0.0001) {
          const wnx = dx / wLen;
          const wnz = dz / wLen;
          const vn = nvx * wnx + nvz * wnz;
          if (vn < 0) {
            nvx -= wnx * vn * 1.05;
            nvz -= wnz * vn * 1.05;
          }
        }
        nvx *= 0.78;
        nvz *= 0.78;
        nSpeed = nvx * fwdX + nvz * fwdZ;
      }
    }

    if (restrictToRoadCorridor) {
      const clamped = clampAiToRoadCorridor(nx, nz, nvx, nvz, spec.width * 0.52);
      if (clamped.corrected) {
        nx = clamped.x;
        nz = clamped.z;
        nvx = clamped.vx;
        nvz = clamped.vz;
        nSpeed *= 0.85;
      }
    }

    if (y >= -0.45 && isInRiverChannel(nx, nz)) {
      nx = Math.abs(nx - -14) < Math.abs(nx - 2) ? -14.2 : 2.2;
      nvx *= -0.15;
      nvz *= 0.4;
      nSpeed = nvx * fwdX + nvz * fwdZ;
      collided = true;
    }

    // Anti-launch elevation guard: reject discontinuous vertical jumps caused by barrier/curb grazing
    const targetY = getSurfaceHeightAt(nx, nz, y);
    const nextY = Math.abs(targetY - y) <= 0.72 ? targetY : y;

    return { x: nx, z: nz, y: nextY, vx: nvx, vz: nvz, speed: nSpeed, collided };
  }

  private updatePlayerDriving(dt: number) {
    const car = this.activeVehicle!;
    const keyThrottle =
      (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp') ? 1 : 0) -
      (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown') ? 1 : 0);
    const keySteer =
      (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft') ? 1 : 0) -
      (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight') ? 1 : 0);
    const throttle = Math.abs(this.touchDriveThrottle) > 0.01 ? this.touchDriveThrottle : keyThrottle;
    const steer = Math.abs(this.touchDriveSteer) > 0.01 ? this.touchDriveSteer : keySteer;
    const handbrake = this.touchHandbrake || this.keysHeld.has('Space');

    const { next, impactForce, drifting } = stepVehiclePhysics(
      {
        x: car.x,
        z: car.z,
        yaw: car.yaw,
        vx: car.vx,
        vz: car.vz,
        speed: car.speed,
        steerAngle: car.steerAngle,
        hp: car.hp,
        maxHp: car.spec.maxHp,
      },
      car.spec,
      { throttle, steer, handbrake },
      dt
    );

    const env = this.resolveVehicleEnvironment(
      next.x,
      next.z,
      car.y,
      next.yaw,
      next.vx,
      next.vz,
      next.speed,
      car.spec,
      false
    );
    car.x = env.x;
    car.z = env.z;
    car.y = env.y;
    car.yaw = next.yaw;
    car.vx = env.vx;
    car.vz = env.vz;
    car.speed = env.speed;
    car.steerAngle = next.steerAngle;
    car.hp = next.hp;

    if (impactForce > 10) {
      this.trauma = Math.min(1, this.trauma + impactForce * 0.025);
      this.hitstopTimer = impactForce > 18 ? 0.045 : 0;
      this.audio.playImpact(impactForce);
      this.spawnParticles(car.x, car.y + 0.8, car.z, 12, 0xfbbf24, 5.5);
      if (impactForce > 20) {
        this.hp = Math.max(0, this.hp - 6);
      }
    }

    if (drifting && Math.random() < 0.6) {
      this.spawnParticles(car.x, car.y + 0.25, car.z, 2, 0xd6d3d1, 2.2);
    }

    this.playerX = car.x;
    this.playerZ = car.z;
    this.playerY = car.y;
    this.playerVisualY = car.y;
    this.playerYaw = car.yaw;
    this.syncVehicleMesh(car, dt);
  }

  private resolveAllVehicleCollisions(dt: number) {
    while (_collisionPool.length < this.vehicles.length) {
      _collisionPool.push({ x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, speed: 0, length: 4.3, width: 1.9 });
    }
    _activeWrapList.length = 0;
    _activeWrapIndices.length = 0;

    const activeRange = Math.max(165, this.cullCar + 25);
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (!v.activeInTraffic) continue;
      if (
        v !== this.activeVehicle &&
        Math.abs(v.x - this.playerX) > activeRange &&
        Math.abs(v.z - this.playerZ) > activeRange &&
        Math.abs(v.vx) < 0.05 &&
        Math.abs(v.vz) < 0.05
      ) {
        continue;
      }
      const slot = _collisionPool[i];
      slot.x = v.x;
      slot.y = v.y;
      slot.z = v.z;
      slot.yaw = v.yaw;
      slot.vx = v.vx;
      slot.vz = v.vz;
      slot.speed = v.speed;
      slot.length = v.spec.length;
      slot.width = v.spec.width;
      _activeWrapList.push(slot);
      _activeWrapIndices.push(i);
    }

    const events = resolveVehiclePairCollisions(_activeWrapList);
    for (let k = 0; k < _activeWrapList.length; k++) {
      const v = this.vehicles[_activeWrapIndices[k]];
      const w = _activeWrapList[k];
      if (v.x !== w.x || v.z !== w.z || v.vx !== w.vx || v.vz !== w.vz) {
        const restrictCorridor =
          v !== this.activeVehicle &&
          Boolean(v.aiRole) &&
          !(v.aiRole === 'police_pursuer' && this.wanted.stars > 0);
        const env = this.resolveVehicleEnvironment(
          w.x,
          w.z,
          v.y,
          v.yaw,
          w.vx,
          w.vz,
          w.speed,
          v.spec,
          restrictCorridor
        );
        v.x = env.x;
        v.z = env.z;
        v.y = env.y;
        v.vx = env.vx;
        v.vz = env.vz;
        v.speed = env.speed;
        this.syncVehicleMesh(v, dt);
      }
    }

    if (this.activeVehicle) {
      this.playerX = this.activeVehicle.x;
      this.playerZ = this.activeVehicle.z;
      this.playerY = this.activeVehicle.y;
      this.playerVisualY = this.activeVehicle.y;
    }

    for (let eIdx = 0; eIdx < events.length; eIdx++) {
      const ev = events[eIdx];
      if (ev.relSpeed > 6.5) {
        const a = this.vehicles[_activeWrapIndices[ev.indexA]];
        const b = this.vehicles[_activeWrapIndices[ev.indexB]];
        if (a === this.activeVehicle || b === this.activeVehicle) {
          this.trauma = Math.min(1, this.trauma + 0.42);
          this.hitstopTimer = ev.relSpeed > 14 ? 0.04 : 0;
          this.audio.playImpact(ev.relSpeed);
          this.spawnParticles(ev.contactX, this.playerY + 0.9, ev.contactZ, 12, 0xf97316, 5.5);
        }
      }
    }
  }

  private syncVehicleMesh(v: WorldVehicle, dt: number) {
    const distToPlayer = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
    const maxCarVis = this.cullCar;
    let visible = v.activeInTraffic && distToPlayer < maxCarVis;
    if (visible && distToPlayer >= 22) {
      _cullSphere.set(_vec3A.set(v.x, v.y + 1.0, v.z), 3.6);
      visible = _frustum.intersectsSphere(_cullSphere);
    }
    v.rig.group.visible = visible;
    if (!visible) return;

    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.set(0, v.yaw, 0);

    const headlightsActive =
      this.timeProfile.nightMix > 0.25 || this.timeProfile.sunsetMix > 0.55;
    v.rig.headlightBeams.visible =
      headlightsActive && (v === this.activeVehicle || Boolean(v.aiRole));

    if (distToPlayer < 65) {
      const wheelSpin = v.speed * dt * 2.8;
      const wheels = v.rig.wheels;
      for (let wi = 0; wi < wheels.length; wi++) {
        const w = wheels[wi];
        if (w.children.length >= 2) {
          w.children[0].rotation.x += wheelSpin;
          w.children[1].rotation.x += wheelSpin;
        }
        if (wi < 2) {
          w.rotation.y = v.steerAngle;
        }
      }
      if (distToPlayer < 45 && (distToPlayer < 18 || v === this.activeVehicle || (this.animTick & 1) === 0)) {
        // Road-slope pitch tracking + strictly clamped lateral body roll
        const fwdX = Math.sin(v.yaw);
        const fwdZ = Math.cos(v.yaw);
        const halfSpan = Math.max(1.2, v.spec.length * 0.45);
        const yFront = getSurfaceHeightAt(v.x + fwdX * halfSpan, v.z + fwdZ * halfSpan, v.y);
        const yRear = getSurfaceHeightAt(v.x - fwdX * halfSpan, v.z - fwdZ * halfSpan, v.y);
        const slopeDiff = Math.abs(yFront - yRear) < 1.2 ? yFront - yRear : 0;
        const targetPitch = Math.max(-0.18, Math.min(0.18, -Math.atan2(slopeDiff, halfSpan * 2)));
        const targetRoll = Math.max(
          -0.065,
          Math.min(0.065, -v.steerAngle * Math.min(1, Math.abs(v.speed) / 22) * 0.08)
        );
        const tiltAlpha = Math.min(1, Math.max(0.12, dt * 14));
        v.pitch += (targetPitch - v.pitch) * tiltAlpha;
        v.roll += (targetRoll - v.roll) * tiltAlpha;
        v.rig.chassisGroup.rotation.x = v.pitch;
        v.rig.chassisGroup.rotation.z = v.roll;
      }
    }

    if (v.rig.redBeacon && v.rig.blueBeacon) {
      const flashing = this.isVehicleFlashing(v);
      const sub = (this.elapsed * 9.5 + v.sirenPhaseOffset) % 2;
      const pulseA = sub < 0.22 || (sub > 0.34 && sub < 0.56);
      const pulseB = (sub > 1.0 && sub < 1.22) || (sub > 1.34 && sub < 1.56);
      const pulseW = (sub > 0.56 && sub < 0.76) || (sub > 1.56 && sub < 1.76);

      const rMat = v.rig.redBeacon.material as THREE.MeshStandardMaterial;
      const bMat = v.rig.blueBeacon.material as THREE.MeshStandardMaterial;
      rMat.emissiveIntensity = flashing ? (pulseA ? 4.4 : 0.15) : 0.22;
      bMat.emissiveIntensity = flashing ? (pulseB ? 4.4 : 0.15) : 0.22;

      if (v.rig.whiteBeacon) {
        const wMat = v.rig.whiteBeacon.material as THREE.MeshStandardMaterial;
        wMat.emissiveIntensity = flashing ? (pulseW ? 4.2 : 0.15) : 0.15;
      }
      if (v.rig.redGlow) {
        v.rig.redGlow.visible = flashing && pulseA;
      }
      if (v.rig.blueGlow) {
        v.rig.blueGlow.visible = flashing && pulseB;
      }
      if (v.rig.whiteGlow) {
        v.rig.whiteGlow.visible = flashing && pulseW;
      }
    }
  }

  private isVehicleFlashing(v: WorldVehicle): boolean {
    const k = v.spec.kind;
    const isEmergency = k === 'polis' || k === 'trafik_polisi' || k === 'ambulans' || k === 'itfaiye';
    if (!isEmergency) return false;
    if (v === this.activeVehicle) {
      return this.playerEmergencyLightsOn;
    }
    if (v.aiRole === 'police_pursuer' && this.wanted.stars > 0) {
      return true;
    }
    // Periodic patrol çakar strobe burst (~6.5s every 20s, staggered across vehicles)
    if (v.aiRole !== undefined) {
      return (this.elapsed + v.sirenPhaseOffset) % 20 < 6.5;
    }
    return false;
  }

  private spawnDisembarkedOfficer(car: WorldVehicle) {
    car.hasDisembarked = true;
    setVehicleDriverMode(car.rig, 'none');
    const spawnX = car.x - Math.cos(car.yaw) * 1.9;
    const spawnZ = car.z + Math.sin(car.yaw) * 1.9;
    _tmpPos2.x = spawnX;
    _tmpPos2.z = spawnZ;
    const col = resolveCircleBuildingCollisions(_tmpPos2, 0.55);
    const wallCol = resolveGradePassSideWalls(col.x, col.z, car.y, 0.55);
    const variant: CharacterVariant = car.spec.kind === 'trafik_polisi' ? 'trafik_polisi' : 'polis';
    const rig = createPlayerModel(
      this.shadowTex,
      variant,
      this.maxAniso,
      !this.isSoftwareGl && !this.isMobileDevice,
      Math.floor(this.elapsed) % 4
    );
    const py = getSurfaceHeightAt(wallCol.x, wallCol.z, car.y);
    rig.group.position.set(wallCol.x, py, wallCol.z);
    rig.group.rotation.y = Math.atan2(this.playerX - wallCol.x, this.playerZ - wallCol.z);
    this.scene.add(rig.group);
    this.pedestrians.push({
      id: `disembarked_${car.id}_${Math.round(this.elapsed * 10)}`,
      rig,
      kind: 'disembarked_police',
      isFemale: false,
      socialState: 'walking',
      x: wallCol.x,
      y: py,
      z: wallCol.z,
      yaw: Math.atan2(this.playerX - wallCol.x, this.playerZ - wallCol.z),
      waypoints: [{ x: wallCol.x, z: wallCol.z }],
      wpIdx: 0,
      walkDist: 0,
      pauseTimer: 0,
      stateTimer: 0,
      chatCooldown: 0,
      seatIdx: -1,
      benchIdx: -1,
      turnCooldown: 0,
      sourceCarId: car.id,
      activeInCrowd: true,
    });
    this.showToast('Polis araçtan indi! Suç mahalline müdahale ediliyor!');
  }

  private cleanupDisembarkedOfficers() {
    for (let i = this.pedestrians.length - 1; i >= 0; i--) {
      if (this.pedestrians[i].kind === 'disembarked_police') {
        this.scene.remove(this.pedestrians[i].rig.group);
        this.pedestrians.splice(i, 1);
      }
    }
    for (const v of this.vehicles) {
      v.hasDisembarked = false;
      if (v.aiRole === 'police_pursuer') {
        setVehicleDriverMode(v.rig, 'police');
      }
    }
  }

  private rebuildVehicleGrid() {
    for (let k = 0; k < _vehActiveKeys.length; k++) {
      const bucket = _vehGrid.get(_vehActiveKeys[k]);
      if (bucket) {
        bucket.length = 0;
        _vehGridBuckets.push(bucket);
        _vehGrid.delete(_vehActiveKeys[k]);
      }
    }
    _vehActiveKeys.length = 0;

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (!v.activeInTraffic) continue;
      const cx = Math.floor(v.x / 28) + 2048;
      const cz = Math.floor(v.z / 28) + 2048;
      const key = cx * 4096 + cz;
      let bucket = _vehGrid.get(key);
      if (!bucket) {
        bucket = _vehGridBuckets.pop() ?? [];
        _vehGrid.set(key, bucket);
        _vehActiveKeys.push(key);
      }
      bucket.push(i);
    }
  }

  private queryNearbyVehicles(x: number, z: number, out: WorldVehicle[]) {
    out.length = 0;
    const cx = Math.floor(x / 28) + 2048;
    const cz = Math.floor(z / 28) + 2048;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const bucket = _vehGrid.get((cx + ox) * 4096 + (cz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          out.push(this.vehicles[bucket[bi]]);
        }
      }
    }
  }

  private queryNearbySensorPeds(x: number, z: number, out: ForwardSensorPedLike[]) {
    out.length = 0;
    const cx = Math.floor(x / 16) + 2048;
    const cz = Math.floor(z / 16) + 2048;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const bucket = _pedSensorGrid.get((cx + ox) * 4096 + (cz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          out.push(_sensorPeds[bucket[bi]]);
        }
      }
    }
  }

  private updateAiVehicles(dt: number) {
    const sig = getTrafficLightState(this.elapsed);
    const playerSpeed = this.activeVehicle ? this.activeVehicle.speed : 0;
    const activeCivLimit = Math.max(24, Math.round(this.totalCivCruisers * this.timeProfile.trafficRatio));
    let civIdx = 0;

    // Build zero-GC 28m vehicle spatial hash & 16m pedestrian sensor grid
    this.rebuildVehicleGrid();

    while (_sensorPeds.length < this.pedestrians.length) {
      _sensorPeds.push({ x: 0, z: 0, ignore: false });
    }
    _sensorPeds.length = this.pedestrians.length;
    for (let k = 0; k < _pedSensorActiveKeys.length; k++) {
      const bucket = _pedSensorGrid.get(_pedSensorActiveKeys[k]);
      if (bucket) {
        bucket.length = 0;
        _pedSensorBuckets.push(bucket);
        _pedSensorGrid.delete(_pedSensorActiveKeys[k]);
      }
    }
    _pedSensorActiveKeys.length = 0;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      const sp = _sensorPeds[i];
      sp.x = p.x;
      sp.z = p.z;
      const ignore =
        !p.activeInCrowd ||
        p.socialState === 'seated_eating' ||
        p.socialState === 'seated_bench' ||
        p.socialState === 'post_duty';
      sp.ignore = ignore;
      if (!ignore) {
        const cx = Math.floor(p.x / 16) + 2048;
        const cz = Math.floor(p.z / 16) + 2048;
        const key = cx * 4096 + cz;
        let bucket = _pedSensorGrid.get(key);
        if (!bucket) {
          bucket = _pedSensorBuckets.pop() ?? [];
          _pedSensorGrid.set(key, bucket);
          _pedSensorActiveKeys.push(key);
        }
        bucket.push(i);
      }
    }
    _playerFootPos.x = this.playerX;
    _playerFootPos.z = this.playerZ;
    const playerFootRef = this.activeVehicle ? null : _playerFootPos;
    const farLodDist = Math.max(155, this.cullCar + 8);

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (v === this.activeVehicle) continue;

      if (v.aiRole === 'civilian_cruiser') {
        const shouldBeActive = civIdx < activeCivLimit;
        civIdx++;
        const distNow = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
        if (!shouldBeActive && v.activeInTraffic && distNow > 120) {
          v.activeInTraffic = false;
          v.rig.group.visible = false;
          continue;
        }
        if (shouldBeActive && !v.activeInTraffic && distNow > 105) {
          v.activeInTraffic = true;
        }
        if (!v.activeInTraffic) {
          v.rig.group.visible = false;
          continue;
        }
      }

      if (!v.aiRole) {
        if (Math.abs(v.vx) < 0.02 && Math.abs(v.vz) < 0.02 && Math.abs(v.speed) < 0.02) {
          v.vx = 0;
          v.vz = 0;
          v.speed = 0;
          this.syncVehicleMesh(v, dt);
          continue;
        }
        v.vx *= Math.exp(-4.5 * dt);
        v.vz *= Math.exp(-4.5 * dt);
        v.speed *= Math.exp(-4.5 * dt);
        const env = this.resolveVehicleEnvironment(
          v.x + v.vx * dt,
          v.z + v.vz * dt,
          v.y,
          v.yaw,
          v.vx,
          v.vz,
          v.speed,
          v.spec,
          false
        );
        v.x = env.x;
        v.z = env.z;
        v.y = env.y;
        v.vx = env.vx;
        v.vz = env.vz;
        v.speed = env.speed;
        this.syncVehicleMesh(v, dt);
        continue;
      }

      const route = ROAD_LANE_ROUTES[v.routeIdx % ROAD_LANE_ROUTES.length];
      const distPlayer = Math.hypot(v.x - this.playerX, v.z - this.playerZ);

      // Far off-screen traffic LOD: advance along waypoints smoothly every 6th frame with zero sensor/collision overhead
      if (distPlayer >= farLodDist && !(v.aiRole === 'police_pursuer' && this.wanted.stars > 0)) {
        v.rig.group.visible = false;
        if ((i + this.animTick) % 6 !== 0) continue;
        const stepDt = Math.min(0.18, dt * 6);
        // Follow the lane polyline exactly (no free steering) so hidden cars can never cut through buildings
        const nR = route.length;
        const wpI = v.aiWaypointIdx % nR;
        const wp = route[wpI];
        const prevWp = route[(wpI + nR - 1) % nR];
        const sdx = wp.x - prevWp.x;
        const sdz = wp.z - prevWp.z;
        const segLen = Math.hypot(sdx, sdz);
        if (segLen < 0.4) {
          v.aiWaypointIdx = (wpI + 1) % nR;
          continue;
        }
        const ux = sdx / segLen;
        const uz = sdz / segLen;
        const cruise = v.spec.kind === 'dolmus' ? 9.5 : 12.2;
        const proj = Math.max(0, (v.x - prevWp.x) * ux + (v.z - prevWp.z) * uz);
        const along = Math.min(segLen, proj + cruise * stepDt);
        v.x = prevWp.x + ux * along;
        v.z = prevWp.z + uz * along;
        v.yaw = Math.atan2(ux, uz);
        v.speed = cruise;
        v.vx = ux * cruise;
        v.vz = uz * cruise;
        if (along >= segLen - 0.4) {
          v.aiWaypointIdx = (wpI + 1) % nR;
        }
        v.stuckTimer = 0;
        v.waitTimer = 0;
        continue;
      }

      // Only closest police units actively pursue when wanted; others obey traffic cleanly
      const behavior =
        v.aiRole === 'police_pursuer' && this.wanted.stars > 0 && distPlayer < 95
          ? chooseNpcBehavior({
              role: v.aiRole,
              npcPos: (_tmpPos2.x = v.x, _tmpPos2.z = v.z, _tmpPos2),
              playerPos: _playerFootPos,
              wantedStars: this.wanted.stars,
              hp: v.hp,
            })
          : 'patrol';

      if (v.hasDisembarked && this.wanted.stars > 0 && distPlayer < 26) {
        v.vx *= Math.exp(-6 * dt);
        v.vz *= Math.exp(-6 * dt);
        v.speed *= Math.exp(-6 * dt);
        this.syncVehicleMesh(v, dt);
        continue;
      }

      if (
        v.aiRole === 'police_pursuer' &&
        shouldPoliceDisembark(
          (_tmpPos2.x = v.x, _tmpPos2.z = v.z, _tmpPos2),
          v.speed,
          _playerFootPos,
          playerSpeed,
          Boolean(this.activeVehicle),
          this.wanted.stars,
          v.hasDisembarked
        )
      ) {
        this.spawnDisembarkedOfficer(v);
        v.vx *= 0.2;
        v.vz *= 0.2;
        v.speed *= 0.2;
        this.syncVehicleMesh(v, dt);
        continue;
      }

      // Mid-distance traffic (85..farLodDist): integrate velocity on odd frames, full sensor+physics on even frames
      const midDist = distPlayer > 85 && behavior === 'patrol';
      if (midDist && ((i + this.animTick) & 1) === 1) {
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        this.syncVehicleMesh(v, dt);
        continue;
      }
      const stepDt = midDist ? Math.min(0.06, dt * 2) : dt;

      const wp = route[v.aiWaypointIdx % route.length];
      let targetX = wp.x;
      let targetZ = wp.z;

      const roadLimitKmh = getRoadSpeedLimitKmh(v.x, v.z);
      const maxCruiseMps = Math.min(roadLimitKmh / 3.6, v.spec.kind === 'dolmus' ? 11.2 : 16.5);

      if (behavior === 'pursue' || behavior === 'ram_telegraph') {
        targetX = this.playerX;
        targetZ = this.playerZ;
      } else {
        const distWp = Math.hypot(targetX - v.x, targetZ - v.z);
        const prevWpP = route[(v.aiWaypointIdx + route.length - 1) % route.length];
        const passedWp =
          distWp < 12 && (wp.x - v.x) * (wp.x - prevWpP.x) + (wp.z - v.z) * (wp.z - prevWpP.z) < 0;
        if (distWp < 3.6 || passedWp) {
          v.aiWaypointIdx = (v.aiWaypointIdx + 1) % route.length;
          const nextWp = route[v.aiWaypointIdx % route.length];
          targetX = nextWp.x;
          targetZ = nextWp.z;
        }
      }

      const desiredYaw = Math.atan2(targetX - v.x, targetZ - v.z);
      let yawErr = desiredYaw - v.yaw;
      while (yawErr > Math.PI) yawErr -= Math.PI * 2;
      while (yawErr < -Math.PI) yawErr += Math.PI * 2;

      this.queryNearbyVehicles(v.x, v.z, _nearbyVehBuf);
      this.queryNearbySensorPeds(v.x, v.z, _nearbyPedBuf);
      const sensor = evaluateForwardVehicleSensor({
        ego: v,
        maxCruiseMps,
        isPatrol: behavior === 'patrol',
        vehicles: _nearbyVehBuf,
        pedestrians: _nearbyPedBuf,
        nearbyVehicles: _nearbyVehBuf,
        nearbyPedestrians: _nearbyPedBuf,
        playerOnFoot: playerFootRef,
        signals: sig,
        yawErr,
        out: _sensorOut,
      });

      let throttle = sensor.throttle;
      let shouldBrake = sensor.shouldBrake;

      // Deadlock breaker: two cars (or a car + a waiting pedestrian) politely blocking each other forever
      const yieldHazard = sensor.hazardReason === 'crossing' || sensor.hazardReason === 'pedestrian';
      const isWaiting = shouldBrake && Math.abs(v.speed) < 0.6 && yieldHazard;
      v.waitTimer = isWaiting ? (v.waitTimer ?? 0) + stepDt : 0;
      if ((v.patienceTimer ?? 0) > 0) {
        v.patienceTimer = (v.patienceTimer ?? 0) - stepDt;
        if (yieldHazard) {
          throttle = 0.32;
          shouldBrake = false;
        }
      } else if ((v.waitTimer ?? 0) > 5) {
        v.patienceTimer = 3;
        v.waitTimer = 0;
      }

      // Wedge watchdog: pushing the throttle (no hazard) yet not moving = stuck against a wall/curb
      const wedged = behavior === 'patrol' && sensor.hazardReason === 'none' && !shouldBrake && Math.abs(v.speed) < 0.35;
      const hardDeadlock = behavior === 'patrol' && sensor.hazardReason !== 'signal' && Math.abs(v.speed) < 0.35;
      v.stuckTimer = wedged ? (v.stuckTimer ?? 0) + stepDt : hardDeadlock ? (v.stuckTimer ?? 0) + stepDt * 0.2 : 0;
      if ((v.stuckTimer ?? 0) > 4 && (distPlayer > 28 || (v.stuckTimer ?? 0) > 9)) {
        this.recoverVehicleToRoute(v);
        continue;
      }

      if (behavior === 'ram_telegraph') {
        throttle = 0.72;
        shouldBrake = false;
      } else if (behavior === 'pursue') {
        throttle = 0.58 + this.wanted.stars * 0.04;
        shouldBrake = false;
      }

      const rawSteer = Math.max(-0.88, Math.min(0.88, yawErr * 1.65));
      const smoothSteer = v.steerAngle + (rawSteer - v.steerAngle) * Math.min(1, stepDt * 10);

      _aiStateIn.x = v.x;
      _aiStateIn.z = v.z;
      _aiStateIn.yaw = v.yaw;
      _aiStateIn.vx = v.vx;
      _aiStateIn.vz = v.vz;
      _aiStateIn.speed = v.speed;
      _aiStateIn.steerAngle = v.steerAngle;
      _aiStateIn.hp = v.hp;
      _aiStateIn.maxHp = v.spec.maxHp;

      _aiCtrlIn.throttle = shouldBrake ? 0 : throttle;
      _aiCtrlIn.brake = shouldBrake;
      _aiCtrlIn.steer = smoothSteer;
      _aiCtrlIn.handbrake = false;

      const res = stepVehiclePhysics(_aiStateIn, v.spec, _aiCtrlIn, stepDt);

      // Strict road-corridor containment + multi-point grade-pass/bridge parapet & hull safety
      const env = this.resolveVehicleEnvironment(
        res.next.x,
        res.next.z,
        v.y,
        res.next.yaw,
        res.next.vx,
        res.next.vz,
        res.next.speed,
        v.spec,
        behavior === 'patrol'
      );

      v.x = env.x;
      v.z = env.z;
      v.y = env.y;
      v.yaw = res.next.yaw;
      v.vx = env.vx;
      v.vz = env.vz;
      v.speed = env.speed;
      v.steerAngle = res.next.steerAngle;

      this.syncVehicleMesh(v, dt);
    }
  }

  /** Puts a wedged/deadlocked AI car back onto the nearest free spot of its own lane route. */
  private recoverVehicleToRoute(v: WorldVehicle) {
    const route = ROAD_LANE_ROUTES[v.routeIdx % ROAD_LANE_ROUTES.length];
    const n = route.length;
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k < n; k++) {
      const d = (route[k].x - v.x) * (route[k].x - v.x) + (route[k].z - v.z) * (route[k].z - v.z);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    const baseY = v.routeIdx >= 26 && v.routeIdx <= 28 ? 5.0 : v.routeIdx >= 29 && v.routeIdx <= 31 ? -4.0 : 0;
    for (let attempt = 0; attempt < 10; attempt++) {
      const i0 = (best + attempt * 2) % n;
      const p0 = route[i0];
      const p1 = route[(i0 + 1) % n];
      const nx = p0.x + (p1.x - p0.x) * 0.3;
      const nz = p0.z + (p1.z - p0.z) * 0.3;
      if (this.isNearVehicleObstacle(nx, nz)) continue;
      v.x = nx;
      v.z = nz;
      v.y = getSurfaceHeightAt(nx, nz, baseY);
      v.yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      v.aiWaypointIdx = (i0 + 1) % n;
      break;
    }
    v.vx = 0;
    v.vz = 0;
    v.speed = 0;
    v.steerAngle = 0;
    v.stuckTimer = 0;
    v.waitTimer = 0;
    v.patienceTimer = 0;
    this.syncVehicleMesh(v, 0.016);
  }

  /** Hidden pedestrians glide along their sidewalk polyline (never straight through walls). */
  private advancePedAlongPath(p: WorldPedestrian, speed: number, stepDt: number, reach: number) {
    const n = p.waypoints.length;
    const idx = p.wpIdx % n;
    const wp = p.waypoints[idx];
    const prev = p.waypoints[(idx + n - 1) % n];
    const sdx = wp.x - prev.x;
    const sdz = wp.z - prev.z;
    const segLen = Math.hypot(sdx, sdz);
    if (segLen < 0.5) {
      p.wpIdx = (idx + 1) % n;
      return;
    }
    const ux = sdx / segLen;
    const uz = sdz / segLen;
    const proj = Math.max(0, (p.x - prev.x) * ux + (p.z - prev.z) * uz);
    const along = Math.min(segLen, proj + speed * stepDt);
    p.x = prev.x + ux * along;
    p.z = prev.z + uz * along;
    p.yaw = Math.atan2(ux, uz);
    p.walkDist += speed * stepDt;
    if (along >= segLen - reach) p.wpIdx = (idx + 1) % n;
  }

  private isNearVehicleObstacle(x: number, z: number): boolean {
    const cx = Math.floor(x / 28) + 2048;
    const cz = Math.floor(z / 28) + 2048;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const bucket = _vehGrid.get((cx + ox) * 4096 + (cz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          const v = this.vehicles[bucket[bi]];
          const dx = v.x - x;
          const dz = v.z - z;
          if (Math.abs(dx) < 3.4 && Math.abs(dz) < 3.4 && dx * dx + dz * dz < 9.5) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private syncPedGroundY(p: WorldPedestrian, dt: number) {
    const targetY = getSurfaceHeightAt(p.x, p.z, p.y);
    const dy = targetY - p.y;
    if (Math.abs(dy) < 0.45) {
      p.y += dy * Math.min(1, 16 * dt);
    } else {
      p.y = targetY;
    }
    p.rig.group.position.set(p.x, p.y, p.z);
    p.rig.group.rotation.y = p.yaw;
  }

  private separateCharactersAndNpcs(dt: number, allWorld = false) {
    // Rebuild fast 3m spatial hash grid using post-movement positions (zero GC)
    for (let k = 0; k < _pedActiveKeys.length; k++) {
      const bucket = _pedGrid.get(_pedActiveKeys[k]);
      if (bucket) {
        bucket.length = 0;
        _pedGridBuckets.push(bucket);
        _pedGrid.delete(_pedActiveKeys[k]);
      }
    }
    _pedActiveKeys.length = 0;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      if (!p.activeInCrowd) continue;
      if (!allWorld && (Math.abs(p.x - this.playerX) > 64 || Math.abs(p.z - this.playerZ) > 64)) continue;
      const cx = Math.floor(p.x / 3) + 2048;
      const cz = Math.floor(p.z / 3) + 2048;
      const key = cx * 4096 + cz;
      let bucket = _pedGrid.get(key);
      if (!bucket) {
        bucket = _pedGridBuckets.pop() ?? [];
        _pedGrid.set(key, bucket);
        _pedActiveKeys.push(key);
      }
      bucket.push(i);
    }

    const minNpcDist = 0.88;
    const minNpcDistSq = minNpcDist * minNpcDist;

    // 1. Pairwise NPC-vs-NPC separation (scoped near player after spawn for speed)
    for (let i = 0; i < this.pedestrians.length; i++) {
      const a = this.pedestrians[i];
      if (!a.activeInCrowd) continue;
      if (!allWorld && (Math.abs(a.x - this.playerX) > 58 || Math.abs(a.z - this.playerZ) > 58)) continue;
      const aAnchored =
        a.socialState === 'seated_eating' ||
        a.socialState === 'seated_bench' ||
        a.socialState === 'post_duty' ||
        a.socialState === 'praying';
      const cx = Math.floor(a.x / 3) + 2048;
      const cz = Math.floor(a.z / 3) + 2048;

      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const bucket = _pedGrid.get((cx + ox) * 4096 + (cz + oz));
          if (!bucket) continue;
          for (let bi = 0; bi < bucket.length; bi++) {
            const j = bucket[bi];
            if (j <= i) continue;
            const b = this.pedestrians[j];
            if (!b.activeInCrowd) continue;
            if (Math.abs(a.y - b.y) > 1.8) continue;

            const bAnchored =
              b.socialState === 'seated_eating' ||
              b.socialState === 'seated_bench' ||
              b.socialState === 'post_duty' ||
              b.socialState === 'praying';
            if (aAnchored && bAnchored) continue;

            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const dSq = dx * dx + dz * dz;
            if (dSq >= minNpcDistSq) continue;

            let nx = 1;
            let nz = 0;
            let dist = 0;
            if (dSq > 0.00001) {
              dist = Math.sqrt(dSq);
              nx = dx / dist;
              nz = dz / dist;
            } else {
              const ang = (i * 1.7 + j * 2.3) % (Math.PI * 2);
              nx = Math.cos(ang);
              nz = Math.sin(ang);
            }

            const push = minNpcDist - dist + 0.005;
            if (aAnchored) {
              this.applyPedSeparationStep(b, nx * push, nz * push, dt);
            } else if (bAnchored) {
              this.applyPedSeparationStep(a, -nx * push, -nz * push, dt);
            } else {
              this.applyPedSeparationStep(a, -nx * push * 0.5, -nz * push * 0.5, dt);
              this.applyPedSeparationStep(b, nx * push * 0.5, nz * push * 0.5, dt);
            }
          }
        }
      }
    }

    // 2. Player (on foot) vs nearby NPCs separation
    if (!this.activeVehicle) {
      const minPlayerDist = 0.92;
      const minPlayerDistSq = minPlayerDist * minPlayerDist;
      const pcx = Math.floor(this.playerX / 3) + 2048;
      const pcz = Math.floor(this.playerZ / 3) + 2048;
      let playerMoved = false;

      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const bucket = _pedGrid.get((pcx + ox) * 4096 + (pcz + oz));
          if (!bucket) continue;
          for (let bi = 0; bi < bucket.length; bi++) {
            const p = this.pedestrians[bucket[bi]];
            if (!p.activeInCrowd) continue;
            if (Math.abs(this.playerY - p.y) > 1.8) continue;

            const dx = this.playerX - p.x;
            const dz = this.playerZ - p.z;
            const dSq = dx * dx + dz * dz;
            if (dSq >= minPlayerDistSq) continue;

            let nx = 1;
            let nz = 0;
            let dist = 0;
            if (dSq > 0.00001) {
              dist = Math.sqrt(dSq);
              nx = dx / dist;
              nz = dz / dist;
            } else {
              nx = -Math.sin(this.playerYaw);
              nz = -Math.cos(this.playerYaw);
            }

            const pAnchored =
              p.socialState === 'seated_eating' ||
              p.socialState === 'seated_bench' ||
              p.socialState === 'post_duty' ||
              p.socialState === 'praying';
            const push = minPlayerDist - dist + 0.005;

            if (pAnchored) {
              this.playerX += nx * push;
              this.playerZ += nz * push;
            } else {
              this.playerX += nx * push * 0.45;
              this.playerZ += nz * push * 0.45;
              this.applyPedSeparationStep(p, -nx * push * 0.55, -nz * push * 0.55, dt);
            }
            playerMoved = true;
          }
        }
      }

      if (playerMoved) {
        _tmpPos2.x = this.playerX;
        _tmpPos2.z = this.playerZ;
        const bCol = resolveCircleBuildingCollisions(_tmpPos2, 0.56);
        const wCol = resolveGradePassSideWalls(bCol.x, bCol.z, this.playerY, 0.56);
        this.playerX = wCol.x;
        this.playerZ = wCol.z;
        if (isInRiverChannel(this.playerX, this.playerZ)) {
          this.playerX = Math.abs(this.playerX - -14) < Math.abs(this.playerX - 2) ? -14.1 : 2.1;
        }
        const groundY = getSurfaceHeightAt(this.playerX, this.playerZ, this.playerY);
        if (this.playerY <= groundY + 0.05) {
          this.playerY = groundY;
          if (Math.abs(this.playerY - this.playerVisualY) < 0.45) {
            this.playerVisualY += (this.playerY - this.playerVisualY) * Math.min(1, 16 * dt);
          } else {
            this.playerVisualY = this.playerY;
          }
        }
        this.playerRig.group.position.set(this.playerX, this.playerVisualY, this.playerZ);
      }
    }
  }

  private applyPedSeparationStep(p: WorldPedestrian, dx: number, dz: number, dt: number) {
    let nx = p.x + dx;
    let nz = p.z + dz;
    if (p.kind !== 'crosswalk_citizen' && p.kind !== 'disembarked_police') {
      const clamped = clampPedestrianToSidewalk(nx, nz, 0.48, _pedClampOut);
      nx = clamped.x;
      nz = clamped.z;
    } else {
      _tmpPos2.x = nx;
      _tmpPos2.z = nz;
      const bCol = resolveCircleBuildingCollisions(_tmpPos2, 0.48);
      nx = bCol.x;
      nz = bCol.z;
    }
    const wCol = resolveGradePassSideWalls(nx, nz, p.y, 0.48);
    p.x = wCol.x;
    p.z = wCol.z;
    if (isInRiverChannel(p.x, p.z)) {
      p.x = Math.abs(p.x - -14) < Math.abs(p.x - 2) ? -14.1 : 2.1;
    }
    this.syncPedGroundY(p, dt);
  }

  private updatePedestrians(dt: number) {
    const crimeActive = this.wanted.stars > 0;
    const sig = getTrafficLightState(this.elapsed);
    if (!crimeActive) {
      for (let i = this.pedestrians.length - 1; i >= 0; i--) {
        if (this.pedestrians[i].kind === 'disembarked_police') {
          this.scene.remove(this.pedestrians[i].rig.group);
          this.pedestrians.splice(i, 1);
        }
      }
      for (const v of this.vehicles) {
        v.hasDisembarked = false;
        if (v.aiRole === 'police_pursuer' && v !== this.activeVehicle) {
          setVehicleDriverMode(v.rig, 'police');
        }
      }
    }

    // Build fast reusable 3m spatial hash grid for pedestrian chatting/avoidance (zero GC)
    for (let k = 0; k < _pedActiveKeys.length; k++) {
      const bucket = _pedGrid.get(_pedActiveKeys[k]);
      if (bucket) {
        bucket.length = 0;
        _pedGridBuckets.push(bucket);
        _pedGrid.delete(_pedActiveKeys[k]);
      }
    }
    _pedActiveKeys.length = 0;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      if (!p.activeInCrowd) continue;
      const cx = Math.floor(p.x / 3) + 2048;
      const cz = Math.floor(p.z / 3) + 2048;
      const key = cx * 4096 + cz;
      let bucket = _pedGrid.get(key);
      if (!bucket) {
        bucket = _pedGridBuckets.pop() ?? [];
        _pedGrid.set(key, bucket);
        _pedActiveKeys.push(key);
      }
      bucket.push(i);
    }

    const rawCrowdLimit = Math.max(32, Math.round(this.totalCrowdActors * this.timeProfile.crowdRatio));
    const activeCrowdLimit = this.isMobileDevice ? Math.min(rawCrowdLimit, 96) : rawCrowdLimit;
    let crowdCursor = 0;
    const pedVisDist = this.cullPed;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      const distPlayer = Math.hypot(p.x - this.playerX, p.z - this.playerZ);

      const isCrowdActor =
        p.kind === 'citizen' || p.kind === 'cafe_patron' || p.kind === 'crosswalk_citizen';
      if (isCrowdActor) {
        const allowNow = crowdCursor < activeCrowdLimit;
        crowdCursor++;
        if (!allowNow && p.activeInCrowd && distPlayer > 95) {
          p.activeInCrowd = false;
          p.rig.group.visible = false;
          continue;
        }
        if (allowNow && !p.activeInCrowd && distPlayer > 85) {
          p.activeInCrowd = true;
        }
        if (!p.activeInCrowd) {
          p.rig.group.visible = false;
          continue;
        }
      }

      let isVisible = distPlayer < pedVisDist;
      if (isVisible && distPlayer >= 22) {
        _cullSphere.set(_vec3A.set(p.x, p.y + 1.0, p.z), 2.2);
        isVisible = _frustum.intersectsSphere(_cullSphere);
      }
      p.rig.group.visible = isVisible;
      p.rig.shadowDisc.visible = isVisible && distPlayer < 46;
      if (isVisible) setPedestrianDetail(p.rig, distPlayer < (this.isMobileDevice ? 16 : 28));
      p.turnCooldown = Math.max(0, p.turnCooldown - dt);
      p.chatCooldown = Math.max(0, p.chatCooldown - dt);
      const nearOrEvenFrame = distPlayer <= 44 || ((i + this.animTick) & 1) === 0;
      const animLOD = isVisible && distPlayer < 64 && nearOrEvenFrame;
      const animDt = distPlayer > 44 ? dt * 2 : dt;

      // A. Active Crime Scene Response: Police chase & arrest
      const isPolice =
        p.kind === 'foot_police' || p.kind === 'traffic_police' || p.kind === 'disembarked_police';
      if (isPolice && crimeActive && (p.kind === 'disembarked_police' || distPlayer < 44)) {
        if (p.socialState !== 'walking') {
          p.socialState = 'walking';
        }
        const chaseSpeed = p.kind === 'disembarked_police' ? 6.5 : 5.8;
        const targetYaw = Math.atan2(this.playerX - p.x, this.playerZ - p.z);
        p.yaw = stepAngleSmooth(p.yaw, targetYaw, 7.5, dt);

        const moving = distPlayer > 1.35;
        if (moving) {
          _tmpPos2.x = p.x + Math.sin(p.yaw) * chaseSpeed * dt;
          _tmpPos2.z = p.z + Math.cos(p.yaw) * chaseSpeed * dt;
          const col = resolveCircleBuildingCollisions(_tmpPos2, 0.52);
          const wCol = resolveGradePassSideWalls(col.x, col.z, p.y, 0.52);
          p.x = wCol.x;
          p.z = wCol.z;
          p.walkDist += chaseSpeed * dt;
        }

        if (isVisible) {
          if (animLOD) {
            this.animateHumanRig(p.rig, moving ? 'sprint' : 'idle', p.walkDist, i * 0.7, animDt);
          }
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      // B. Stationary Shopkeepers & Intersection Traffic Police
      if (p.kind === 'street_vendor') {
        if (animLOD) {
          const vendorMode = distPlayer < 3.4 ? 'chat' : 'idle';
          this.animateHumanRig(p.rig, vendorMode, p.walkDist, i * 0.9, animDt);
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      if (p.kind === 'traffic_police') {
        if (animLOD) {
          this.animateHumanRig(p.rig, 'traffic_signal', p.walkDist, i * 1.1, animDt);
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      // B2. Mosque Worshippers (Namaz Kılanlar)
      if (p.socialState === 'praying') {
        if (isVisible && distPlayer < 58) {
          if (animLOD) {
            this.animateHumanRig(p.rig, 'praying', 0, i * 1.37, animDt);
          }
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      // C. Seated Cafe Patrons & Seated Park Bench Citizens
      if (p.socialState === 'seated_eating') {
        p.stateTimer -= dt;
        if (animLOD) {
          this.animateHumanRig(p.rig, 'seated', p.walkDist, i * 1.3, animDt);
          this.syncPedGroundY(p, dt);
        }

        if (p.stateTimer <= 0) {
          if (p.seatIdx >= 0) {
            this.seatOccupants.delete(p.seatIdx);
            p.seatIdx = -1;
          }
          p.socialState = 'leaving_cafe';
          p.stateTimer = 8 + (i % 6) * 1.5;
        }
        continue;
      }

      if (p.socialState === 'seated_bench') {
        p.stateTimer -= dt;
        if (animLOD) {
          this.animateHumanRig(p.rig, 'seated_bench', p.walkDist, i * 1.1, animDt);
          this.syncPedGroundY(p, dt);
        }
        if (p.stateTimer <= 0) {
          if (p.benchIdx >= 0) {
            const bench = PARK_BENCHES[p.benchIdx];
            this.benchOccupants.delete(p.benchIdx);
            if (bench) {
              p.x = bench.seatPos.x + Math.sin(bench.rotY) * 0.95;
              p.z = bench.seatPos.z + Math.cos(bench.rotY) * 0.95;
              const clamped = clampPedestrianToSidewalk(p.x, p.z, 0.5, _pedClampOut);
              p.x = clamped.x;
              p.z = clamped.z;
            }
            p.benchIdx = -1;
          }
          p.socialState = 'walking';
          p.chatCooldown = 16 + (i % 8);
        }
        continue;
      }

      // D. Sidewalk Chatting Pairs (continuously face partner smoothly!)
      if (p.socialState === 'chatting') {
        p.stateTimer -= dt;
        if (isVisible && p.chatPartnerId) {
          for (let k = 0; k < this.pedestrians.length; k++) {
            const partner = this.pedestrians[k];
            if (partner.id === p.chatPartnerId) {
              const targetYaw = Math.atan2(partner.x - p.x, partner.z - p.z);
              p.yaw = stepAngleSmooth(p.yaw, targetYaw, 6.5, dt);
              break;
            }
          }
        }
        if (animLOD) {
          this.animateHumanRig(p.rig, 'chat', p.walkDist, i * 0.8, animDt);
          this.syncPedGroundY(p, dt);
        }
        if (p.stateTimer <= 0) {
          p.socialState = 'walking';
          p.chatCooldown = 14 + (i % 7);
          p.chatPartnerId = undefined;
        }
        continue;
      }

      // E. Walking to Cafe Seat or Park Bench
      if (p.socialState === 'to_cafe' && p.seatIdx >= 0) {
        const seat = CAFE_SEATS[p.seatIdx];
        const dx = seat.seatPos.x - p.x;
        const dz = seat.seatPos.z - p.z;
        const distSeat = Math.hypot(dx, dz);
        if (distSeat < 0.75) {
          p.x = seat.seatPos.x;
          p.z = seat.seatPos.z;
          p.yaw = seat.faceYaw;
          p.socialState = 'seated_eating';
          p.stateTimer = 9 + (i % 8) * 1.1;
          this.syncPedGroundY(p, dt);
          continue;
        }
        const targetYaw = Math.atan2(dx, dz);
        p.yaw = stepAngleSmooth(p.yaw, targetYaw, 7.2, dt);
        const speed = 3.45;
        const nx = p.x + Math.sin(p.yaw) * speed * dt;
        const nz = p.z + Math.cos(p.yaw) * speed * dt;
        const blockedByCar = distPlayer < 95 && this.isNearVehicleObstacle(nx, nz);
        if (!blockedByCar) {
          const clamped = clampPedestrianToSidewalk(nx, nz, 0.48, _pedClampOut);
          p.x = clamped.x;
          p.z = clamped.z;
          p.walkDist += speed * dt;
        }
        if (isVisible) {
          if (animLOD) {
            this.animateHumanRig(p.rig, blockedByCar ? 'idle' : 'walk', p.walkDist, i * 0.6, animDt);
          }
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      if (p.socialState === 'to_bench' && p.benchIdx >= 0) {
        const bench = PARK_BENCHES[p.benchIdx];
        if (!bench) {
          p.benchIdx = -1;
          p.socialState = 'walking';
        } else {
          const apX = bench.seatPos.x + Math.sin(bench.rotY) * 0.75;
          const apZ = bench.seatPos.z + Math.cos(bench.rotY) * 0.75;
          const dx = apX - p.x;
          const dz = apZ - p.z;
          const distBench = Math.hypot(dx, dz);
          if (distBench < 0.75) {
            p.x = bench.seatPos.x;
            p.z = bench.seatPos.z;
            p.yaw = bench.rotY;
            p.socialState = 'seated_bench';
            p.stateTimer = 8 + (i % 6) * 1.1;
            this.syncPedGroundY(p, dt);
            continue;
          }
          const targetYaw = Math.atan2(dx, dz);
          p.yaw = stepAngleSmooth(p.yaw, targetYaw, 7.2, dt);
          const speed = 3.35;
          const nx = p.x + Math.sin(p.yaw) * speed * dt;
          const nz = p.z + Math.cos(p.yaw) * speed * dt;
          const blockedByCar = distPlayer < 95 && this.isNearVehicleObstacle(nx, nz);
          if (!blockedByCar) {
            const clamped = clampPedestrianToSidewalk(nx, nz, 0.48, _pedClampOut);
            p.x = clamped.x;
            p.z = clamped.z;
            p.walkDist += speed * dt;
          }
          if (isVisible) {
            if (animLOD) {
              this.animateHumanRig(p.rig, blockedByCar ? 'idle' : 'walk', p.walkDist, i * 0.6, animDt);
            }
            this.syncPedGroundY(p, dt);
          }
          continue;
        }
      }

      // F. Crosswalk Signalized Pedestrians (Wait at red crosswalk, cross briskly on green!)
      if (p.kind === 'crosswalk_citizen' && p.crosswalkAxis) {
        if (!isVisible && distPlayer > pedVisDist) {
          if ((i + this.animTick) % 6 !== 0) continue;
          const stepDt = Math.min(0.18, dt * 6);
          this.advancePedAlongPath(p, 3.4, stepDt, 1.1);
          continue;
        }
        const wp = p.waypoints[p.wpIdx % p.waypoints.length];
        const dx = wp.x - p.x;
        const dz = wp.z - p.z;
        const distWp = Math.hypot(dx, dz);
        if (distWp < 0.85) {
          p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
          p.pauseTimer = 0.75;
        }
        const targetWp = p.waypoints[p.wpIdx % p.waypoints.length];
        const targetYaw = Math.atan2(targetWp.x - p.x, targetWp.z - p.z);
        p.yaw = stepAngleSmooth(p.yaw, targetYaw, 7.5, dt);

        const onAsphalt = isPointOnAsphaltRoad(p.x, p.z, 0.1);
        const walkSignal = p.crosswalkAxis === 'ew' ? sig.ew : sig.ns;
        const cwSpeed = 3.65;
        const nextStepX = p.x + Math.sin(p.yaw) * cwSpeed * dt;
        const nextStepZ = p.z + Math.cos(p.yaw) * cwSpeed * dt;
        const aboutToEnterRoad = !onAsphalt && isPointOnAsphaltRoad(nextStepX, nextStepZ, -0.3);
        const carTooClose = this.isNearVehicleObstacle(nextStepX, nextStepZ);

        if (aboutToEnterRoad && carTooClose && walkSignal === 'green') {
          p.blockedTimer = (p.blockedTimer ?? 0) + dt;
        } else {
          p.blockedTimer = 0;
        }

        let moved = false;
        if (p.pauseTimer > 0) {
          p.pauseTimer -= dt;
        } else if (aboutToEnterRoad && (walkSignal !== 'green' || (carTooClose && (p.blockedTimer ?? 0) < 3))) {
          p.socialState = 'waiting_crosswalk';
        } else {
          p.socialState = 'walking';
          _tmpPos2.x = nextStepX;
          _tmpPos2.z = nextStepZ;
          const col = resolveCircleBuildingCollisions(_tmpPos2, 0.48);
          p.x = col.x;
          p.z = col.z;
          p.walkDist += cwSpeed * dt;
          moved = true;
        }

        if (isVisible) {
          if (animLOD) {
            this.animateHumanRig(p.rig, moved ? 'walk' : 'idle', p.walkDist, i * 0.5, animDt);
          }
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      // G. Regular Sidewalk Walking (including Leaving Cafe -> picking next open seat or bench)
      if (p.socialState === 'leaving_cafe') {
        p.stateTimer -= dt;
        if (p.stateTimer <= 0 && p.kind === 'cafe_patron') {
          const candidateIdx = (i + Math.floor(this.elapsed * 3)) % CAFE_SEATS.length;
          if (!this.seatOccupants.has(candidateIdx)) {
            this.seatOccupants.set(candidateIdx, p.id);
            p.seatIdx = candidateIdx;
            p.socialState = 'to_cafe';
            continue;
          }
          p.stateTimer = 4;
        }
      }

      // Far off-screen walking citizen LOD: step along sidewalk loop every 6th frame with zero collision/ray queries
      if (!isVisible && distPlayer > pedVisDist) {
        if ((i + this.animTick) % 6 !== 0) continue;
        const stepDt = Math.min(0.18, dt * 6);
        this.advancePedAlongPath(p, 3.45 + (i % 5) * 0.22, stepDt, 1.8);
        continue;
      }

      // Occasional bench sit & sidewalk chatting for nearby walking citizens
      if (p.kind === 'citizen' && p.socialState === 'walking' && p.chatCooldown <= 0 && distPlayer < 65) {
        if (i % 5 === 0 && PARK_BENCHES.length > 0) {
          const bCand = (i + Math.floor(this.elapsed)) % PARK_BENCHES.length;
          if (!this.benchOccupants.has(bCand)) {
            const bench = PARK_BENCHES[bCand];
            if (Math.hypot(bench.seatPos.x - p.x, bench.seatPos.z - p.z) < 28) {
              this.benchOccupants.set(bCand, p.id);
              p.benchIdx = bCand;
              p.socialState = 'to_bench';
              continue;
            }
          }
        }

        const cx = Math.floor(p.x / 3) + 2048;
        const cz = Math.floor(p.z / 3) + 2048;
        const cellBucket = _pedGrid.get(cx * 4096 + cz);
        if (cellBucket) {
          for (let bi = 0; bi < cellBucket.length; bi++) {
            const j = cellBucket[bi];
            if (j <= i) continue;
            const other = this.pedestrians[j];
            if (other.kind !== 'citizen' || other.socialState !== 'walking' || other.chatCooldown > 0) continue;
            const dPair = Math.hypot(other.x - p.x, other.z - p.z);
            if (dPair < 2.2 && dPair > 0.35) {
              p.socialState = 'chatting';
              other.socialState = 'chatting';
              p.stateTimer = 4.2;
              other.stateTimer = 4.2;
              p.chatPartnerId = other.id;
              other.chatPartnerId = p.id;
              p.yaw = Math.atan2(other.x - p.x, other.z - p.z);
              other.yaw = Math.atan2(p.x - other.x, p.z - other.z);
              break;
            }
          }
        }
        if (p.socialState === 'chatting') continue;
      }

      // Reactive NPC behavior when Mert approaches on foot (glances/pauses to greet) or drives fast nearby (steps aside)
      if (!this.activeVehicle && distPlayer < 2.65 && p.kind === 'citizen' && p.turnCooldown <= 0) {
        const greetYaw = Math.atan2(this.playerX - p.x, this.playerZ - p.z);
        p.yaw = stepAngleSmooth(p.yaw, greetYaw, 8.5, dt);
        if (animLOD) {
          this.animateHumanRig(p.rig, 'chat', p.walkDist, i * 0.65, animDt);
        }
        this.syncPedGroundY(p, dt);
        continue;
      }

      // Keep idle pose updating smoothly even when paused (NEVER freeze mid-stride!)
      if (p.pauseTimer > 0) {
        p.pauseTimer -= dt;
        if (isVisible) {
          if (animLOD) {
            this.animateHumanRig(p.rig, 'idle', p.walkDist, i * 0.65, animDt);
          }
          this.syncPedGroundY(p, dt);
        }
        continue;
      }

      const dodgeFastCar = Boolean(this.activeVehicle && Math.abs(this.activeVehicle.speed) > 4.5 && distPlayer < 7.2);
      const speed = (dodgeFastCar ? 4.4 : 3.45) + (i % 5) * 0.22;
      const wp = p.waypoints[p.wpIdx % p.waypoints.length];
      if (Math.hypot(wp.x - p.x, wp.z - p.z) < 1.3) {
        p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
        p.pauseTimer = 0.25;
      }
      const nextWp = p.waypoints[p.wpIdx % p.waypoints.length];
      const targetYaw = dodgeFastCar
        ? Math.atan2(p.x - this.playerX, p.z - this.playerZ)
        : Math.atan2(nextWp.x - p.x, nextWp.z - p.z);
      p.yaw = stepAngleSmooth(p.yaw, targetYaw, dodgeFastCar ? 9.5 : 6.4, dt);

      const nx = p.x + Math.sin(p.yaw) * speed * dt;
      const nz = p.z + Math.cos(p.yaw) * speed * dt;
      const blockedByCar = !dodgeFastCar && this.isNearVehicleObstacle(nx, nz);

      if (!blockedByCar) {
        let sepX = 0;
        let sepZ = 0;
        const cx = Math.floor(nx / 3) + 2048;
        const cz = Math.floor(nz / 3) + 2048;
        for (let ox = -1; ox <= 1; ox++) {
          for (let oz = -1; oz <= 1; oz++) {
            const bucket = _pedGrid.get((cx + ox) * 4096 + (cz + oz));
            if (!bucket) continue;
            for (let bi = 0; bi < bucket.length; bi++) {
              const j = bucket[bi];
              if (j === i) continue;
              const other = this.pedestrians[j];
              const sdx = nx - other.x;
              const sdz = nz - other.z;
              const distSq = sdx * sdx + sdz * sdz;
              if (distSq > 0.0001 && distSq < 1.1) {
                const dist = Math.sqrt(distSq);
                const push = (1.05 - dist) * 0.85;
                sepX += (sdx / dist) * push;
                sepZ += (sdz / dist) * push;
              }
            }
          }
        }

        const clamped = clampPedestrianToSidewalk(nx + sepX, nz + sepZ, 0.5, _pedClampOut);
        const gpCol = resolveGradePassSideWalls(clamped.x, clamped.z, p.y, 0.48);
        p.x = gpCol.x;
        p.z = gpCol.z;

        if ((clamped.corrected || gpCol.collided) && p.turnCooldown <= 0) {
          p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
          p.turnCooldown = 0.85;
        }
        p.walkDist += speed * dt;
      }

      if (blockedByCar) {
        p.blockedTimer = (p.blockedTimer ?? 0) + dt;
        if (p.blockedTimer > 2) {
          p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
          p.blockedTimer = 0;
        }
      } else {
        p.blockedTimer = 0;
      }

      // Wedge watchdog: walking but barely moving for 2.5 s -> skip waypoint, then re-seat on the path
      p.stuckClock = (p.stuckClock ?? 0) + dt;
      if (p.stuckClock > 2.5) {
        const moved2 = Math.hypot(p.x - (p.lastCheckX ?? p.x - 9), p.z - (p.lastCheckZ ?? p.z - 9));
        if (moved2 < 0.35 && !blockedByCar) {
          p.stuckStrikes = (p.stuckStrikes ?? 0) + 1;
          p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
          if (p.stuckStrikes >= 2) {
            const n = p.waypoints.length;
            const back = p.waypoints[(p.wpIdx + n - 1) % n];
            p.x = back.x;
            p.z = back.z;
            p.stuckStrikes = 0;
          }
        } else {
          p.stuckStrikes = 0;
        }
        p.lastCheckX = p.x;
        p.lastCheckZ = p.z;
        p.stuckClock = 0;
      }

      if (isVisible) {
        if (animLOD) {
          this.animateHumanRig(
            p.rig,
            blockedByCar ? 'idle' : dodgeFastCar ? 'sprint' : 'walk',
            p.walkDist,
            i * 0.65,
            animDt
          );
        }
        this.syncPedGroundY(p, dt);
      }
    }
  }

  private updateSceneAudioAndMusic(dt: number) {
    this.sceneAudioCheckTimer -= dt;
    if (this.sceneAudioCheckTimer > 0) return;
    this.sceneAudioCheckTimer = 0.4;

    const district = getDistrictName(this.playerX, this.playerZ);
    if (this.elapsed >= 12 && !this.activeAdhanMosqueId && this.audio.getMosqueAdhanLevel() <= 0.12) {
      const musicState = this.audio.setRegionalMusicForDistrict(district, this.elapsed);
      if (musicState.startedInterlude && !this.toastText) {
        this.showToast(`♪ ${musicState.label}`);
      }
    }

    // 1. Real driving traffic jam trigger ("Yahu kardeşim şu Antakya'nın çilesi...") — ONLY while driving in slow traffic!
    if (this.activeVehicle) {
      let slowNearbyCars = 0;
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if (!v.activeInTraffic || v === this.activeVehicle) continue;
        const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
        if (d < 22 && Math.abs(v.speed) < 3.6) {
          slowNearbyCars++;
        }
      }
      if (Math.abs(this.activeVehicle.speed) < 4.8 && slowNearbyCars >= 2) {
        this.trafficQueueTimer += 0.4;
        if (this.trafficQueueTimer >= 2.4 && !this.audio.isVoiceBlockingMusic()) {
          this.trafficQueueTimer = 0;
          this.audio.triggerVoiceCue('antakya_trafigi', this.elapsed, (line) =>
            this.showToast(`Mert: "${line}"`)
          );
        }
      } else {
        this.trafficQueueTimer = 0;
      }
      return;
    }
    this.trafficQueueTimer = 0;

    // Quiet reverence near/inside mosques while Ezan is audible
    if (this.audio.getMosqueAdhanLevel() > 0.25) return;

    // 2. Approaching Mehmet Manav or Artisan Shops ("Mehmet amca kolay gelsin." / "Hayırlı işler usta!")
    let nearShop: EnterableShopDef | null = null;
    for (const s of ENTERABLE_SHOPS) {
      const d = Math.hypot(s.x - this.playerX, s.z - this.playerZ);
      if (d < Math.max(s.w, s.d) * 0.72) {
        nearShop = s;
        break;
      }
    }

    if (nearShop) {
      if (this.lastGreetedShopId !== nearShop.id) {
        this.lastGreetedShopId = nearShop.id;
        if (nearShop.id === 'mehmet_manav') {
          this.audio.triggerVoiceCue('mehmet_amca', this.elapsed, (line) =>
            this.showToast(`Mert: "${line}"`)
          );
        } else if (
          nearShop.kind === 'bakkal' ||
          nearShop.kind === 'kasap' ||
          nearShop.kind === 'kunefeci' ||
          nearShop.kind === 'tamirhane'
        ) {
          this.audio.triggerVoiceCue('hayirli_isler', this.elapsed, (line) =>
            this.showToast(`Mert: "${line}"`)
          );
        }
      }
      return;
    } else if (this.lastGreetedShopId) {
      const prev = ENTERABLE_SHOPS.find((s) => s.id === this.lastGreetedShopId);
      if (!prev || Math.hypot(prev.x - this.playerX, prev.z - this.playerZ) > 12) {
        this.lastGreetedShopId = null;
      }
    }

    // 3. Historic Antakya heritage reflection when walking through iconic districts or Habibi Neccar lookout
    const nearHistoricMonument = Math.hypot(this.playerX - 150, this.playerZ - 16) < 18;
    const isHistoricDistrict =
      nearHistoricMonument ||
      district === 'Kemalpaşa · Tarihi Uzun Çarşı' ||
      district === 'Asi Nehri Köprüsü' ||
      district === 'Habibi Neccar & Narlıca' ||
      district === 'Köprübaşı Meydanı';
    if (
      isHistoricDistrict &&
      this.elapsed > 5 &&
      !this.audio.isVoiceBlockingMusic() &&
      this.lastHistoricVoiceDistrict !== district
    ) {
      const triggeredHistoric = this.audio.triggerVoiceCue(
        'antakya_tarihi_guzellik',
        this.elapsed,
        (line) => this.showToast(`Mert: "${line}"`)
      );
      if (triggeredHistoric) {
        this.lastHistoricVoiceDistrict = district;
      }
    }

    // 4. Strictly gender-matched & proximity-matched NPC voiceover encounters
    const isNearHomeMahalle =
      Math.hypot(this.playerX - 106, this.playerZ - 44) < 38 ||
      district === 'Mert’in Evi' ||
      district === 'Kışlasaray Mahallesi';

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      if (!p.activeInCrowd) continue;
      if (p.kind !== 'citizen' && p.kind !== 'cafe_patron') continue;
      if (p.socialState === 'praying') continue;

      const d = Math.hypot(p.x - this.playerX, p.z - this.playerZ);
      if (d < 2.85 && !this.audio.isVoiceBlockingMusic()) {
        if (p.isFemale) {
          // Female voices ONLY trigger right next to genuine female neighbor/citizen NPCs!
          if (isNearHomeMahalle || p.id === 'citizen_hatice_abla') {
            if (
              this.audio.triggerVoiceCue('hatice_abla_sohbet', this.elapsed, (line) =>
                this.showToast(line)
              )
            ) {
              break;
            }
          }
          if (
            this.audio.triggerConversationSequence(['nasilsin_mert', 'iyidir_senden'], this.elapsed, 2050, (line) =>
              this.showToast(line)
            )
          ) {
            break;
          }
        } else {
          // Male banter ("O! Naber kardeşim?") ONLY triggers right beside male citizens
          const seq: ('naber_kardesim' | 'iyidir_senden' | 'iyi_iste_takiliyoruz')[] =
            this.streetGreetingIndex % 2 === 0
              ? ['naber_kardesim', 'iyidir_senden']
              : ['naber_kardesim', 'iyi_iste_takiliyoruz'];

          if (
            this.audio.triggerConversationSequence(seq, this.elapsed, 2050, (line) =>
              this.showToast(line)
            )
          ) {
            this.streetGreetingIndex++;
          }
        }
        break;
      }
    }
  }

  private updatePickups(dt: number) {
    for (let i = 0; i < this.pickups.length; i++) {
      const pk = this.pickups[i];
      if (pk.cooldown > 0) {
        pk.cooldown -= dt;
        pk.mesh.visible = false;
        continue;
      }
      const dist = Math.hypot(pk.x - this.playerX, pk.z - this.playerZ);
      const visible = dist < 90;
      pk.mesh.visible = visible;
      if (!visible) continue;
      pk.mesh.rotation.y += dt * 2.4;
      pk.mesh.position.y = getSurfaceHeightAt(pk.x, pk.z, 0) + 1.05 + Math.sin(this.elapsed * 3) * 0.18;

      if (dist < 2.6) {
        this.respect += 25;
        pk.cooldown = 30;
        this.audio.playCashPickup();
        this.spawnParticles(pk.x, pk.mesh.position.y, pk.z, 12, 0xfacc15, 4.5);
        this.showToast('+25 Saygınlık kazandın!');
        this.pushHud(true);
      }
    }
  }

  private updateMission(dt: number) {
    if (!this.activeMission) {
      this.worldDyn.beaconGroup.visible = false;
      return;
    }

    const res = updateMissionProgress(
      this.activeMission,
      { x: this.playerX, z: this.playerZ },
      dt
    );

    if (res.status === 'checkpoint_hit') {
      this.audio.playCashPickup();
      this.spawnParticles(this.playerX, this.playerY + 1.2, this.playerZ, 12, 0x22c55e, 5);
      this.showToast('Kontrol noktası geçildi! Devam et!');
      this.activeMission = res.next;
      this.pushHud(true);
    } else if (res.status === 'completed') {
      const m = this.activeMission.mission;
      this.respect += m.rewardRespect;
      this.completedMissionIds.add(m.id);
      this.wanted = clearWantedState();
      this.activeMission = null;
      this.worldDyn.beaconGroup.visible = false;
      this.audio.playMissionSuccess();
      this.spawnParticles(this.playerX, this.playerY + 2, this.playerZ, 24, 0xfacc15, 7);
      this.showToast(`GÖREV TAMAMLANDI! +${m.rewardRespect} Saygınlık`);

      if (this.completedMissionIds.size >= MISSIONS.length) {
        this.phase = 'gameover';
        this.outcome = 'victory';
        this.audio.silenceLoops();
        document.body.dataset.state = 'gameover';
      }
      this.pushHud(true);
    } else if (res.status === 'failed_timeout') {
      this.activeMission = null;
      this.worldDyn.beaconGroup.visible = false;
      this.audio.playFailSting();
      this.showToast('Süre doldu! Görev başarısız.');
      this.pushHud(true);
    } else {
      this.activeMission = res.next;
    }

    // Position glowing beacon at active target
    if (this.activeMission) {
      const target = this.getMissionTargetPos();
      if (target) {
        this.worldDyn.beaconGroup.visible = true;
        this.worldDyn.beaconGroup.position.set(target.x, getSurfaceHeightAt(target.x, target.z, 0), target.z);
      }
    }
  }

  private getMissionTargetPos(): { x: number; z: number } | null {
    if (!this.activeMission) return null;
    const m = this.activeMission.mission;
    if (m.checkpoints && this.activeMission.stage === 'active') {
      if (m.type === 'race') {
        const nextCp = m.checkpoints[this.activeMission.collectedIndices.length];
        if (nextCp) return nextCp;
      } else {
        for (let i = 0; i < m.checkpoints.length; i++) {
          if (!this.activeMission.collectedIndices.includes(i)) {
            return m.checkpoints[i];
          }
        }
      }
    }
    return m.targetPos;
  }

  private updateParticles(dt: number) {
    let anyActive = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyActive = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const s = p.size * (p.life / p.maxLife);
      _vec3A.set(p.x, p.y, p.z);
      _quat.identity();
      _scale.set(s, s, s);
      _mat4.compose(_vec3A, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyActive) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateCamera(dt: number) {
    const inCar = Boolean(this.activeVehicle);
    const insideShop = !inCar && Boolean(this.getCurrentShop());

    // Gentle auto-trail ONLY while driving forward and not swiping camera
    if (inCar && this.camPointerId === null && this.activeVehicle) {
      const followRate = Math.abs(this.activeVehicle.speed) > 2.2 ? 2.8 : 0.45;
      this.camOrbitYaw = stepAngleSmooth(this.camOrbitYaw, this.activeVehicle.yaw, followRate, dt);
    }

    const inUnderpass = this.playerY < -0.9;
    const followDist = inUnderpass
      ? inCar
        ? 7.2
        : 4.8
      : inCar
        ? 10.2
        : insideShop
          ? 4.1
          : 6.2;
    const pitch = insideShop
      ? Math.max(-0.22, Math.min(0.45, this.camOrbitPitch))
      : inUnderpass
        ? Math.max(-0.22, Math.min(0.28, this.camOrbitPitch))
        : this.camOrbitPitch;
    const horizDist = Math.cos(pitch) * followDist;
    const vertHeight = (inUnderpass ? 1.15 : inCar ? 1.7 : 1.55) + Math.sin(pitch) * followDist;

    const desiredX = this.playerX - Math.sin(this.camOrbitYaw) * horizDist;
    const desiredZ = this.playerZ - Math.cos(this.camOrbitYaw) * horizDist;
    const groundAtCam = getSurfaceHeightAt(desiredX, desiredZ, this.playerY);
    let desiredY = Math.max(groundAtCam + 0.48, this.playerY + vertHeight);
    if (inUnderpass) {
      desiredY = Math.min(-0.65, desiredY);
    }

    const posAlpha = 1 - Math.exp(-18 * dt);
    this.camCurrentPos.lerp(_vec3A.set(desiredX, desiredY, desiredZ), posAlpha);

    const lookAhead = inCar ? 2.2 : 0.0;
    const lookUpOffset = Math.max(0, -pitch) * (inCar ? 10.5 : 14.2);
    this.camCurrentLook.lerp(
      _vec3B.set(
        this.playerX + Math.sin(this.playerYaw) * lookAhead,
        this.playerY + (inCar ? 1.35 : 1.5) + lookUpOffset,
        this.playerZ + Math.cos(this.playerYaw) * lookAhead
      ),
      1 - Math.exp(-26 * dt)
    );

    const shakeAmt = this.trauma * this.trauma * 0.42;
    const sx = (Math.random() - 0.5) * shakeAmt;
    const sy = (Math.random() - 0.5) * shakeAmt;

    this.camera.position.set(
      this.camCurrentPos.x + sx,
      this.camCurrentPos.y + sy,
      this.camCurrentPos.z
    );
    this.camera.lookAt(this.camCurrentLook);

    const baseFov = this.getBaseFov(this.camera.aspect || 1.6);
    const targetFov = inCar ? baseFov + Math.min(10, Math.abs(this.activeVehicle!.speed) * 0.25) : baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }
    void _euler;
  }

  private pushHud(force: boolean) {
    if (!force && this.elapsed - this.lastHudPush < 0.1) return;
    this.lastHudPush = this.elapsed;

    const radio = RADIO_STATIONS[this.radioIndex];
    const rank = getRankForRespect(this.respect);
    const targetPos = this.getMissionTargetPos();
    let progressText = '';
    if (this.activeMission) {
      const m = this.activeMission.mission;
      if (m.checkpoints && this.activeMission.stage === 'active') {
        progressText = `${this.activeMission.collectedIndices.length}/${m.checkpoints.length} Nokta`;
      } else if (this.activeMission.stage === 'returning') {
        progressText = 'Teslim Noktasına Dön';
      } else {
        progressText = 'Hedefe Ulaş';
      }
    }

    const nearCar = !this.activeVehicle ? this.findNearestVehicle() : null;
    const nearbyShop = !this.activeVehicle ? this.getNearbyMarketOrHome() : null;
    const activeShopData =
      nearbyShop && nearbyShop.kind !== 'home' && nearbyShop.kind !== 'tamirhane'
        ? {
            id: nearbyShop.id,
            name: nearbyShop.name,
            kind: nearbyShop.kind,
            products: SHOP_CATALOG[nearbyShop.kind] ?? [],
          }
        : null;
    const cartTotal = this.shoppingCart.reduce((acc, c) => acc + c.product.price * c.qty, 0);

    this.onHudUpdate({
      phase: this.phase,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      cash: Math.round(this.cash),
      respect: Math.round(this.respect),
      rankTitle: rank.title,
      wantedStars: this.wanted.stars,
      arrestProgress: this.arrestProgress,
      inVehicle: Boolean(this.activeVehicle),
      vehicleName: this.activeVehicle?.spec.name ?? '',
      vehiclePlate: this.activeVehicle?.spec.plate ?? '',
      vehicleHp: Math.round(this.activeVehicle?.hp ?? 0),
      vehicleMaxHp: this.activeVehicle?.spec.maxHp ?? 100,
      speedKmh: this.activeVehicle ? Math.round(Math.abs(this.activeVehicle.speed) * 3.4) : 0,
      speedLimitKmh: getRoadSpeedLimitKmh(this.playerX, this.playerZ),
      radioName: radio.name,
      radioGenre: radio.genre,
      muted: this.audio.isMuted(),
      districtName: getDistrictName(this.playerX, this.playerZ),
      streetName: getStreetName(this.playerX, this.playerZ),
      clockText: this.timeProfile.clockText,
      timePhaseLabel: this.timeProfile.phaseLabel,
      isNight: this.timeProfile.isNight,
      npcCount: this.pedestrians.filter((p) => p.kind !== 'disembarked_police' && p.activeInCrowd).length,
      vehicleCount: this.vehicles.filter((v) => v.activeInTraffic).length,
      promptText: this.getContextPrompt(),
      nearbyVehicle: nearCar ? { name: nearCar.spec.name, plate: nearCar.spec.plate } : null,
      nearbyInteractLabel: this.getInteractLabel(),
      toastText: this.toastText,
      activeMission: this.activeMission
        ? {
            title: this.activeMission.mission.title,
            subtitle: this.activeMission.mission.subtitle,
            timeRemaining: Math.ceil(this.activeMission.timeRemaining),
            progressText,
          }
        : null,
      completedMissionIds: Array.from(this.completedMissionIds),
      outcome: this.outcome,
      playerPos: { x: this.playerX, z: this.playerZ, yaw: this.playerYaw },
      missionTargetPos: targetPos,
      missionStartMarkers: MISSIONS.map((m) => ({
        id: m.id,
        x: m.startPos.x,
        z: m.startPos.z,
        title: m.title,
      })),
      vehiclePositions: this.vehicles
        .filter((v) => v.activeInTraffic && v !== this.activeVehicle && v.aiRole !== 'police_pursuer' && Math.hypot(v.x - this.playerX, v.z - this.playerZ) < 130)
        .map((v) => ({ x: v.x, z: v.z, kind: v.spec.kind })),
      policePositions: this.vehicles
        .filter((v) => v.aiRole === 'police_pursuer' && Math.hypot(v.x - this.playerX, v.z - this.playerZ) < 140)
        .map((v) => ({ x: v.x, z: v.z })),
      activeShop: activeShopData,
      shopModalOpen: this.shopModalOpen && Boolean(activeShopData),
      shoppingCart: this.shoppingCart.map((c) => ({ ...c })),
      cartTotal,
      inHome: nearbyShop?.kind === 'home',
      homeTvOn: this.homeTvOn,
      homePos: { x: 106, z: 44 },
      currentMusicTitle: this.audio.getCurrentMusicLabel(),
      graphicsQuality: this.graphicsQuality,
    });
  }

  private scheduleNextTick() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.loopStep());
    } else {
      this.frameId = requestAnimationFrame(() => this.loopStep());
    }
  }

  private loopStep() {
    if (this.disposed) return;
    const now = performance.now();
    // Phones: cap at ~30 fps (saves heat & battery, keeps frame pacing even on 90/120 Hz screens)
    if (this.isMobileDevice && now - this.lastTimeMs < 30) {
      this.scheduleNextTick();
      return;
    }
    const rawDt = (now - this.lastTimeMs) / 1000;
    this.lastTimeMs = now;
    this.tick(rawDt);
    this.scheduleNextTick();
  }

  private afterDraw(cb: () => void) {
    if (this.disposed) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (this.contextLost || gl.isContextLost()) {
      this.frameId = window.setTimeout(cb, 200);
      return;
    }
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      if (this.contextLost || gl.isContextLost()) {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 200);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObs?.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onBlur);
    window.removeEventListener('pointerdown', this.onWindowUnlockAudio);
    window.removeEventListener('touchstart', this.onWindowUnlockAudio);
    const dom = this.renderer.domElement;
    dom.removeEventListener('webglcontextlost', this.onContextLost, false);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored, false);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTex = new Set<THREE.Texture>();
    const disposeTex = (tex: unknown) => {
      if (tex && (tex as THREE.Texture).isTexture && !disposedTex.has(tex as THREE.Texture)) {
        disposedTex.add(tex as THREE.Texture);
        (tex as THREE.Texture).dispose();
      }
    };
    const disposeMat = (mat: THREE.Material) => {
      if (disposedMats.has(mat)) return;
      disposedMats.add(mat);
      const std = mat as THREE.MeshStandardMaterial;
      disposeTex(std.map);
      disposeTex(std.bumpMap);
      disposeTex(std.normalMap);
      disposeTex(std.roughnessMap);
      disposeTex(std.metalnessMap);
      disposeTex(std.emissiveMap);
      disposeTex(std.aoMap);
      mat.dispose();
    };
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        disposedGeos.add(mesh.geometry);
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          for (let i = 0; i < mesh.material.length; i++) {
            disposeMat(mesh.material[i]);
          }
        } else {
          disposeMat(mesh.material);
        }
      }
    });
    this.scene.clear();
    resetModelCaches();

    this.sunLight?.shadow?.map?.dispose();
    this.shadowTex?.dispose();
    this.envTarget?.dispose();
    this.envTarget = null;
    this.vehicles.length = 0;
    this.pedestrians.length = 0;
    this.pickups.length = 0;
    this.missionMarkers.length = 0;
    this.seatOccupants.clear();
    this.benchOccupants.clear();
    this.keysHeld.clear();
    this.keysJustPressed.clear();
    this.audio.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.mountEl) {
      this.mountEl.removeChild(dom);
    }
  }
}
