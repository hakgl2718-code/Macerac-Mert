export interface Vec2 {
  x: number;
  z: number;
}

export interface BuildingCollider {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  kind:
    | 'house'
    | 'shop'
    | 'kunefeci'
    | 'sanayi'
    | 'carsi'
    | 'modern_tower'
    | 'modern_plaza'
    | 'gazebo'
    | 'monument'
    | 'rock'
    | 'wall';
  label?: string;
  color: number;
  roofColor: number;
  visualOnly?: boolean;
}

export type EnterableShopKind =
  | 'bakkal'
  | 'manav'
  | 'kasap'
  | 'kunefeci'
  | 'tamirhane'
  | 'bim'
  | 'sok'
  | 'a101'
  | 'migros'
  | 'home';

export interface EnterableShopDef {
  id: string;
  name: string;
  signLabel: string;
  kind: EnterableShopKind;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  doorWidth: number;
  /** Facing direction of the open front entrance: 'south' (+Z) or 'north' (-Z) or 'west' (-X) */
  facing: 'south' | 'north' | 'west';
  wallColor: number;
  roofColor: number;
  floorColor: number;
  vendorName: string;
}

export interface FastTravelPoint {
  id: string;
  label: string;
  subtitle: string;
  toastLabel: string;
  category: 'market' | 'landmark' | 'street';
  x: number;
  z: number;
  yaw: number;
}

export interface ShopProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  healAmount: number;
  staminaAmount: number;
}

export interface BridgeSpec {
  id: string;
  name: string;
  zCenter: number;
  halfWidth: number;
  xMin: number;
  xMax: number;
  deckHeight: number;
}

export interface RoadSegment {
  name: string;
  axis: 'x' | 'z';
  coord: number; // z for axis='x', x for axis='z'
  min: number;
  max: number;
  halfWidth: number;
  speedLimitKmh: 30 | 50 | 70;
}

export interface TrafficSignDef {
  id: string;
  kind: 'speed_30' | 'speed_50' | 'speed_70' | 'dur' | 'yaya' | 'radar';
  x: number;
  z: number;
  rotY: number;
}

export interface VehicleSpec {
  id: string;
  name: string;
  plate: string;
  kind: 'sahin' | 'taksi' | 'dolmus' | 'turbo' | 'polis' | 'trafik_polisi' | 'ambulans' | 'itfaiye' | 'karayollari';
  maxSpeed: number;
  accel: number;
  turnSpeed: number;
  grip: number;
  maxHp: number;
  bodyColor: number;
  accentColor: number;
  length: number;
  width: number;
}

export type CivicLandmarkKind =
  | 'hastane'
  | 'itfaiye'
  | 'orman'
  | 'karayollari'
  | 'belediye'
  | 'meclis'
  | 'ptt_merkez'
  | 'ptt_sube'
  | 'uzun_carsi_pazar'
  | 'hal_pazar';

export interface CivicLandmarkDef {
  id: string;
  kind: CivicLandmarkKind;
  name: string;
  signLabel: string;
  x: number;
  z: number;
  /** Compound bounding half-width & half-depth kept strictly free of road overlap & procedural props */
  compoundHw: number;
  compoundHd: number;
  hasTurkishFlag?: boolean;
}

export interface CafeSeatDef {
  id: string;
  cafeId: string;
  cafeName: string;
  tablePos: Vec2;
  seatPos: Vec2;
  faceYaw: number;
  hasFood: boolean;
}

export interface CafeClusterDef {
  id: string;
  name: string;
  tables: { x: number; z: number; umbrellaColor: number; hasFood: boolean }[];
}

export interface TrafficPolicePost {
  id: string;
  x: number;
  z: number;
  yaw: number;
}

export interface MissionDef {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  giverName: string;
  type: 'delivery' | 'collect' | 'race' | 'escape';
  startPos: Vec2;
  targetPos: Vec2;
  checkpoints?: Vec2[];
  timeLimit: number;
  rewardCash: number;
  rewardRespect: number;
  wantedOnStart?: number;
}

export interface FoodStall {
  id: string;
  name: string;
  pos: Vec2;
  cost: number;
  healAmount: number;
  staminaAmount: number;
  itemName: string;
  brandTag?: 'sariyer' | 'uludag' | 'manav' | 'kunefe' | 'cay';
}

export interface TrafficIntersectionDef {
  id: string;
  x: number;
  z: number;
  halfWidthX: number;
  halfWidthZ: number;
}

export interface SidewalkBlockDef {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  hasPark: boolean;
}

export interface ParkBenchDef {
  id: string;
  x: number;
  z: number;
  rotY: number;
  seatPos: Vec2;
}

export interface WoodenGazeboDef {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

export interface TrashBinDef {
  id: string;
  x: number;
  z: number;
}

export interface ParkTreeDef {
  x: number;
  z: number;
  kind: 'palm' | 'olive' | 'shade';
  scale: number;
}

export interface WalkPathDef {
  x: number;
  z: number;
  w: number;
  d: number;
}

export type MosqueStyle = 'seljuk_stone' | 'ottoman_grand' | 'modern_hatay';

export interface MosqueMinaretSpec {
  dx: number;
  dz: number;
  height: number;
  doubleSerefe?: boolean;
}

export interface MosquePrayerSpot {
  dx: number;
  dz: number;
  yaw: number;
}

export interface MosqueDef {
  id: string;
  name: string;
  signLabel: string;
  style: MosqueStyle;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  doorWidth: number;
  facing: 'south' | 'north';
  wallColor: number;
  domeColor: number;
  carpetColor: number;
  minarets: MosqueMinaretSpec[];
  abdesthaneOffset: Vec2;
  tuvaletOffset: Vec2;
  courtyardDepth: number;
  prayerSpots: MosquePrayerSpot[];
}

export interface RoundaboutDef {
  id: string;
  name: string;
  x: number;
  z: number;
  islandRadius: number;
  outerRadius: number;
  monumentKind: 'ataturk_statue' | 'honda_ataturk_obelisk';
  inscription: string;
}

export interface GradePassDef {
  id: string;
  name: string;
  kind: 'overpass' | 'underpass';
  axis: 'x' | 'z';
  coord: number;
  halfWidth: number;
  min: number;
  flatMin: number;
  flatMax: number;
  max: number;
  elevation: number;
  crossCoord: number;
}

// Expanded ~2.3 Kilometer Antakya & Hatay Metropolis (2,300m x 2,300m playable + vast Mediterranean & mountain horizon)
export const WORLD_MIN_X = -1150;
export const WORLD_MAX_X = 1150;
export const WORLD_MIN_Z = -1150;
export const WORLD_MAX_Z = 1150;
export const RIVER_X_MIN = -14;
export const RIVER_X_MAX = 2;
export const RIVER_CENTER_X = (RIVER_X_MIN + RIVER_X_MAX) * 0.5; // -6
export const SEA_X_START = -1140; // Antakya Batı Akdeniz sahil sınırı (x < -1140)
export const MOUNTAIN_X_START = 1040; // Habibi Neccar / Amanos foothills east of x = 1040

export const PLAYER_SPAWN: { x: number; z: number; yaw: number } = {
  x: 26.8,
  z: 8.6,
  yaw: Math.PI - 0.25, // Facing Köprübaşı, Ahmet Bakkal, Mehmet Manav & Ali Kasabı
};

export const KARAKOL_SPAWN: { x: number; z: number; yaw: number } = {
  x: 31.5,
  z: -34.2,
  yaw: 0,
};

const BRIDGE_Z_CENTERS: { id: string; name: string; zCenter: number; halfWidth: number }[] = [
  { id: 'iskenderun_kuzey_kopru', name: 'Kuzey Çevre Yolu Köprüsü', zCenter: -940, halfWidth: 5.8 },
  { id: 'serinyol_kuzey_kopru', name: 'Serinyol Kuzey Köprüsü', zCenter: -780, halfWidth: 5.6 },
  { id: 'odabasi_kopru', name: 'Odabaşı Bulvar Köprüsü', zCenter: -620, halfWidth: 5.6 },
  { id: 'guzelburc_kopru', name: 'Güzelburç Çevreyolu Köprüsü', zCenter: -460, halfWidth: 5.8 },
  { id: 'aksaray_kopru', name: 'Aksaray Bağlantı Köprüsü', zCenter: -320, halfWidth: 5.6 },
  { id: 'sanayi_kuzey_kopru', name: 'Eski Sanayi Köprüsü', zCenter: -210, halfWidth: 5.6 },
  { id: 'kuzey_sanayi_kopru', name: 'Kuzey Çevreyolu Köprüsü', zCenter: -120, halfWidth: 5.6 },
  { id: 'roma', name: 'Tarihi Taş Köprü', zCenter: -60, halfWidth: 5.6 },
  { id: 'koprubasi', name: 'Köprübaşı Ana Köprüsü', zCenter: 0, halfWidth: 6.0 },
  { id: 'harbiye_kopru', name: 'Harbiye Yolu Köprüsü', zCenter: 60, halfWidth: 5.6 },
  { id: 'guney_kopru', name: 'Defne Bulvarı Köprüsü', zCenter: 120, halfWidth: 5.6 },
  { id: 'cekmece_kopru', name: 'Çekmece Caddesi Köprüsü', zCenter: 210, halfWidth: 5.6 },
  { id: 'subasi_kopru', name: 'Subaşı Köprüsü', zCenter: 320, halfWidth: 5.6 },
  { id: 'turunclu_kopru', name: 'Turunçlu Bulvar Köprüsü', zCenter: 460, halfWidth: 5.8 },
  { id: 'harbiye_guney_kopru', name: 'Harbiye Güney Köprüsü', zCenter: 620, halfWidth: 5.6 },
  { id: 'yayladagi_kopru', name: 'Yayladağı Çıkış Köprüsü', zCenter: 780, halfWidth: 5.6 },
  { id: 'samandag_guney_kopru', name: 'Güney Çevre Yolu Köprüsü', zCenter: 940, halfWidth: 5.8 },
];

export const BRIDGES: BridgeSpec[] = BRIDGE_Z_CENTERS.map((b) => ({
  ...b,
  xMin: -14,
  xMax: 2,
  deckHeight: 0.14,
}));

export const ROADS: RoadSegment[] = [
  // East-West Major Boulevards (17 wide avenues spanning ~2.06 km West -> East)
  { name: 'Hatay Kuzey Çevre Yolu', axis: 'x', coord: -940, min: -1040, max: 1020, halfWidth: 5.8, speedLimitKmh: 70 },
  { name: 'Serinyol Kuzey Çevreyolu', axis: 'x', coord: -780, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Odabaşı Atatürk Bulvarı', axis: 'x', coord: -620, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Güzelburç Bulvarı', axis: 'x', coord: -460, min: -1040, max: 1020, halfWidth: 5.8, speedLimitKmh: 70 },
  { name: 'Aksaray Caddesi', axis: 'x', coord: -320, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Küçükdalyan Bulvarı', axis: 'x', coord: -210, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Kuzey Çevreyolu Caddesi', axis: 'x', coord: -120, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Cumhuriyet Bulvarı', axis: 'x', coord: -60, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 30 },
  { name: 'Atatürk Caddesi', axis: 'x', coord: 0, min: -1040, max: 1020, halfWidth: 6.0, speedLimitKmh: 50 },
  { name: 'Harbiye Caddesi', axis: 'x', coord: 60, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Defne Bulvarı', axis: 'x', coord: 120, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Çekmece Bulvarı', axis: 'x', coord: 210, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Subaşı Caddesi', axis: 'x', coord: 320, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Turunçlu Bulvarı', axis: 'x', coord: 460, min: -1040, max: 1020, halfWidth: 5.8, speedLimitKmh: 70 },
  { name: 'Defne Güney Caddesi', axis: 'x', coord: 620, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Yayladağı Bulvarı', axis: 'x', coord: 780, min: -1040, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Samandağ Güney Çevre Yolu', axis: 'x', coord: 940, min: -1040, max: 1020, halfWidth: 5.8, speedLimitKmh: 70 },

  // North-South Avenues (18 wide avenues spanning ~2.04 km North -> South)
  { name: 'Samandağ Sahil Bulvarı', axis: 'z', coord: -960, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Akdeniz Sahil Kordonu', axis: 'z', coord: -820, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Kurtuluş Caddesi', axis: 'z', coord: -660, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Turunçlu Batı Caddesi', axis: 'z', coord: -500, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Çekmece Ana Caddesi', axis: 'z', coord: -360, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Sümerler Bulvarı', axis: 'z', coord: -240, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Hürriyet Caddesi', axis: 'z', coord: -146, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Otogar Bulvarı', axis: 'z', coord: -92, min: -1020, max: 1020, halfWidth: 5.4, speedLimitKmh: 50 },
  { name: 'Asi Kordon Caddesi', axis: 'z', coord: -36, min: -1020, max: 1020, halfWidth: 5.5, speedLimitKmh: 50 },
  { name: 'Volkan Caddesi', axis: 'z', coord: 20, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Hakan Sokak', axis: 'z', coord: 82, min: -1020, max: 1020, halfWidth: 5.4, speedLimitKmh: 30 },
  { name: 'Deniz Bulvarı', axis: 'z', coord: 138, min: -1020, max: 1020, halfWidth: 5.2, speedLimitKmh: 50 },
  { name: 'Kışlasaray Bulvarı', axis: 'z', coord: 240, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Akasya Mahallesi Yolu', axis: 'z', coord: 360, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 50 },
  { name: 'Esentepe Caddesi', axis: 'z', coord: 500, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Narlıca Doğu Bulvarı', axis: 'z', coord: 660, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Habibi Neccar Çevreyolu', axis: 'z', coord: 800, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
  { name: 'Amanos Orman Yolu', axis: 'z', coord: 960, min: -1020, max: 1020, halfWidth: 5.6, speedLimitKmh: 70 },
];

export const TRAFFIC_INTERSECTIONS: TrafficIntersectionDef[] = [
  { id: 'koprubasi_kavsak', x: 20, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'uzuncarsi_kavsak', x: 20, z: -60, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'defne_kavsak', x: 20, z: 60, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'sanayi_kavsak', x: 20, z: -120, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'guney_volkan_kavsak', x: 20, z: 120, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'bati_kordon_kavsak', x: -36, z: 0, halfWidthX: 5.5, halfWidthZ: 6.0 },
  { id: 'otogar_kavsak', x: -36, z: -60, halfWidthX: 5.5, halfWidthZ: 5.6 },
  { id: 'kordon_harbiye_kavsak', x: -36, z: 60, halfWidthX: 5.5, halfWidthZ: 5.6 },
  { id: 'harbiye_kavsak', x: 82, z: 0, halfWidthX: 5.4, halfWidthZ: 6.0 },
  { id: 'dogu_carsi_kavsak', x: 82, z: -60, halfWidthX: 5.4, halfWidthZ: 5.6 },
  { id: 'otogar_ana_kavsak', x: -92, z: -60, halfWidthX: 5.4, halfWidthZ: 5.6 },
  { id: 'sumerler_kavsak', x: -92, z: 0, halfWidthX: 5.4, halfWidthZ: 6.0 },
  { id: 'hurriyet_kavsak', x: -146, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'kislasaray_kavsak', x: 240, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'esentepe_kavsak', x: 500, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'sumerler_dis_kavsak', x: -240, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'turunclu_kavsak', x: -500, z: 0, halfWidthX: 5.6, halfWidthZ: 6.0 },
  { id: 'guzelburc_kavsak', x: 240, z: -460, halfWidthX: 5.6, halfWidthZ: 5.8 },
  { id: 'cekmece_kavsak', x: -240, z: 210, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'odabasi_kavsak', x: 20, z: -320, halfWidthX: 5.6, halfWidthZ: 5.6 },
  { id: 'subasi_kavsak', x: 20, z: 320, halfWidthX: 5.6, halfWidthZ: 5.6 },
];

export const ALL_ROAD_CROSSINGS: TrafficIntersectionDef[] = (() => {
  const xs = [-960, -820, -660, -500, -360, -240, -146, -92, -36, 20, 82, 138, 240, 360, 500, 660, 800, 960];
  const zs = [-940, -780, -620, -460, -320, -210, -120, -60, 0, 60, 120, 210, 320, 460, 620, 780, 940];
  const list: TrafficIntersectionDef[] = [];
  for (const x of xs) {
    for (const z of zs) {
      list.push({ id: `cross_${x}_${z}`, x, z, halfWidthX: 5.8, halfWidthZ: 6.0 });
    }
  }
  return list;
})();

export const TRAFFIC_SIGNS: TrafficSignDef[] = [
  // Köprübaşı & Atatürk Caddesi (50 km/h + Pedestrian Crossings + Radar)
  { id: 'sign_ataturk_50_e', kind: 'speed_50', x: 31.0, z: 7.4, rotY: Math.PI * 0.5 },
  { id: 'sign_ataturk_50_w', kind: 'speed_50', x: 10.5, z: -7.6, rotY: -Math.PI * 0.5 },
  { id: 'sign_yaya_koprubasi_1', kind: 'yaya', x: 27.6, z: 7.2, rotY: 0 },
  { id: 'sign_yaya_koprubasi_2', kind: 'yaya', x: 12.6, z: -7.2, rotY: Math.PI },
  { id: 'sign_radar_koprubasi', kind: 'radar', x: 42.0, z: -7.4, rotY: Math.PI },

  // Volkan Caddesi & Uzun Çarşı (30 km/h Yaya Bölgesi)
  { id: 'sign_carsi_30_n', kind: 'speed_30', x: 27.4, z: -48.0, rotY: 0 },
  { id: 'sign_carsi_30_s', kind: 'speed_30', x: 12.6, z: -12.0, rotY: Math.PI },
  { id: 'sign_cumhuriyet_30', kind: 'speed_30', x: 32.0, z: -53.2, rotY: Math.PI * 0.5 },
  { id: 'sign_yaya_carsi', kind: 'yaya', x: 52.0, z: -53.2, rotY: Math.PI },

  // Harbiye & Hakan Sokak (50 / 30 km/h)
  { id: 'sign_harbiye_50', kind: 'speed_50', x: 27.4, z: 48.0, rotY: 0 },
  { id: 'sign_hakan_30', kind: 'speed_30', x: 89.2, z: 14.0, rotY: 0 },
  { id: 'sign_dur_hakan_harbiye', kind: 'dur', x: 74.8, z: 53.2, rotY: Math.PI },

  // Kuzey Çevreyolu & 31 Sanayi (70 km/h)
  { id: 'sign_cevreyolu_70_e', kind: 'speed_70', x: 34.0, z: -112.8, rotY: Math.PI * 0.5 },
  { id: 'sign_cevreyolu_70_w', kind: 'speed_70', x: -24.0, z: -127.2, rotY: -Math.PI * 0.5 },
  { id: 'sign_radar_sanayi', kind: 'radar', x: 72.0, z: -112.8, rotY: Math.PI * 0.5 },

  // Asi Batı Yakası, Armutlu, Otogar & Hürriyet Caddesi
  { id: 'sign_armutlu_50', kind: 'speed_50', x: -43.5, z: -7.5, rotY: -Math.PI * 0.5 },
  { id: 'sign_yaya_armutlu', kind: 'yaya', x: -43.5, z: 7.5, rotY: 0 },
  { id: 'sign_otogar_50', kind: 'speed_50', x: -84.6, z: -48.0, rotY: 0 },
  { id: 'sign_dur_sumerler', kind: 'dur', x: -99.4, z: 52.5, rotY: 0 },
  { id: 'sign_hurriyet_50', kind: 'speed_50', x: -138.6, z: -14.0, rotY: Math.PI },
  { id: 'sign_yaya_hurriyet', kind: 'yaya', x: -138.6, z: 14.0, rotY: 0 },
  { id: 'sign_defne_dur', kind: 'dur', x: 130.6, z: 52.8, rotY: Math.PI },

  // Expanded Outer Boulevards (Kışlasaray, Güzelburç, Sümerler, Turunçlu, Esentepe)
  { id: 'sign_kislasaray_50', kind: 'speed_50', x: 221.5, z: 8.5, rotY: Math.PI * 0.5 },
  { id: 'sign_esentepe_70', kind: 'speed_70', x: 492.0, z: 7.2, rotY: Math.PI * 0.5 },
  { id: 'sign_guzelburc_70', kind: 'speed_70', x: 232.0, z: -452.0, rotY: Math.PI * 0.5 },
  { id: 'sign_radar_guzelburc', kind: 'radar', x: 40.0, z: -452.0, rotY: Math.PI * 0.5 },
  { id: 'sign_sumerler_50', kind: 'speed_50', x: -248.0, z: 7.2, rotY: -Math.PI * 0.5 },
  { id: 'sign_turunclu_70', kind: 'speed_70', x: -492.0, z: 452.0, rotY: Math.PI * 0.5 },
  { id: 'sign_kurtulus_50', kind: 'speed_50', x: -668.0, z: 7.2, rotY: -Math.PI * 0.5 },
  { id: 'sign_cekmece_yaya', kind: 'yaya', x: -248.0, z: 202.0, rotY: 0 },
];

export const TRAFFIC_POLICE_POSTS: TrafficPolicePost[] = [
  { id: 'tp_koprubasi_1', x: 13.2, z: 9.4, yaw: Math.PI * 0.25 },
  { id: 'tp_koprubasi_2', x: 26.8, z: -9.6, yaw: -Math.PI * 0.75 },
  { id: 'tp_uzuncarsi', x: 29.2, z: -52.8, yaw: -Math.PI * 0.25 },
  { id: 'tp_defne', x: 12.8, z: 68.5, yaw: Math.PI * 0.75 },
  { id: 'tp_batikordon', x: -28.8, z: 9.2, yaw: -Math.PI * 0.25 },
  { id: 'tp_otogar', x: -43.2, z: -52.2, yaw: Math.PI * 0.25 },
  { id: 'tp_harbiye', x: 89.2, z: -9.2, yaw: -Math.PI * 0.75 },
  { id: 'tp_hurriyet', x: -139.2, z: 8.2, yaw: -Math.PI * 0.25 },
  { id: 'tp_sanayi', x: 28.5, z: -112.5, yaw: -Math.PI * 0.25 },
  { id: 'tp_otogar_bati', x: -84.8, z: -52.5, yaw: -Math.PI * 0.75 },
  { id: 'tp_kislasaray', x: 221.5, z: 11.4, yaw: -Math.PI * 0.25 },
  { id: 'tp_sumerler', x: -232.0, z: 9.2, yaw: Math.PI * 0.25 },
  { id: 'tp_guzelburc', x: 230.2, z: -451.5, yaw: Math.PI * 0.25 },
  { id: 'tp_turunclu', x: -492.0, z: 451.5, yaw: -Math.PI * 0.25 },
];

export const VEHICLE_SPECS: Record<VehicleSpec['kind'], VehicleSpec> = {
  sahin: {
    id: 'sahin',
    name: 'Hatay Şahin 1.6',
    plate: '31 HTY 031',
    kind: 'sahin',
    maxSpeed: 36,
    accel: 25,
    turnSpeed: 2.35,
    grip: 5.8,
    maxHp: 125,
    bodyColor: 0x0d9488,
    accentColor: 0x1e293b,
    length: 4.3,
    width: 1.9,
  },
  taksi: {
    id: 'taksi',
    name: 'Antakya Sarı Taksi',
    plate: '31 T 1939',
    kind: 'taksi',
    maxSpeed: 39,
    accel: 27,
    turnSpeed: 2.5,
    grip: 6.4,
    maxHp: 135,
    bodyColor: 0xf5b81d,
    accentColor: 0x1b1b1b,
    length: 4.3,
    width: 1.9,
  },
  dolmus: {
    id: 'dolmus',
    name: 'Hatay Şehir Dolmuşu',
    plate: '31 M 0412',
    kind: 'dolmus',
    maxSpeed: 31,
    accel: 19,
    turnSpeed: 2.0,
    grip: 6.8,
    maxHp: 215,
    bodyColor: 0xf8fafc,
    accentColor: 0x1d6fa5,
    length: 5.1,
    width: 2.15,
  },
  turbo: {
    id: 'turbo',
    name: 'İskenderun Turbo Coupe',
    plate: '31 KNF 99',
    kind: 'turbo',
    maxSpeed: 47,
    accel: 34,
    turnSpeed: 2.75,
    grip: 7.0,
    maxHp: 120,
    bodyColor: 0xc92a2a,
    accentColor: 0x18181b,
    length: 4.4,
    width: 2.0,
  },
  polis: {
    id: 'polis',
    name: '155 Polis Devriyesi',
    plate: '31 A 0155',
    kind: 'polis',
    maxSpeed: 42,
    accel: 30,
    turnSpeed: 2.6,
    grip: 7.0,
    maxHp: 165,
    bodyColor: 0xf8fafc,
    accentColor: 0x102a4c,
    length: 4.4,
    width: 1.95,
  },
  trafik_polisi: {
    id: 'trafik_polisi',
    name: '155 Trafik Polisi Ekibi',
    plate: '31 TP 155',
    kind: 'trafik_polisi',
    maxSpeed: 43,
    accel: 31,
    turnSpeed: 2.65,
    grip: 7.2,
    maxHp: 170,
    bodyColor: 0xf8fafc,
    accentColor: 0x0369a1,
    length: 4.4,
    width: 1.95,
  },
  ambulans: {
    id: 'ambulans',
    name: '112 Hatay Acil Ambulans',
    plate: '31 ACL 112',
    kind: 'ambulans',
    maxSpeed: 41,
    accel: 28,
    turnSpeed: 2.3,
    grip: 6.8,
    maxHp: 210,
    bodyColor: 0xffffff,
    accentColor: 0xdc2626,
    length: 5.4,
    width: 2.2,
  },
  itfaiye: {
    id: 'itfaiye',
    name: '110 Hatay İtfaiyesi',
    plate: '31 ITF 110',
    kind: 'itfaiye',
    maxSpeed: 37,
    accel: 22,
    turnSpeed: 1.95,
    grip: 6.6,
    maxHp: 320,
    bodyColor: 0xc92a2a,
    accentColor: 0xf8fafc,
    length: 6.6,
    width: 2.45,
  },
  karayollari: {
    id: 'karayollari',
    name: 'Karayolları Yol Bakım Aracı',
    plate: '31 KRY 031',
    kind: 'karayollari',
    maxSpeed: 34,
    accel: 21,
    turnSpeed: 2.1,
    grip: 6.7,
    maxHp: 230,
    bodyColor: 0xea580c,
    accentColor: 0xf8fafc,
    length: 5.2,
    width: 2.15,
  },
};

// Walk-in / Enterable Turkish Shops, Chain Supermarkets (BİM, ŞOK, A101, Migros), Butcher Showcase & Player's Home!
export const ENTERABLE_SHOPS: EnterableShopDef[] = [
  {
    id: 'ahmet_bakkal',
    name: 'Ahmet Bakkal',
    signLabel: 'AHMET BAKKAL',
    kind: 'bakkal',
    x: 37,
    z: -15,
    w: 12,
    d: 10,
    h: 5.4,
    doorWidth: 4.6,
    facing: 'south',
    wallColor: 0xf1e3d0,
    roofColor: 0xb91c1c,
    floorColor: 0xd6cfc4,
    vendorName: 'Bakkal Ahmet Abi',
  },
  {
    id: 'mehmet_manav',
    name: 'Mehmet Manav',
    signLabel: 'MEHMET MANAV · TAZE MEYVE SEBZE',
    kind: 'manav',
    x: 56,
    z: -15,
    w: 12,
    d: 10,
    h: 5.2,
    doorWidth: 5.2,
    facing: 'south',
    wallColor: 0xe9dec9,
    roofColor: 0x15803d,
    floorColor: 0xcabca6,
    vendorName: 'Manav Mehmet Usta',
  },
  {
    id: 'ali_kasabi',
    name: 'Ali Kasabı',
    signLabel: 'ALİ KASABI · GÜNLÜK TAZE ET',
    kind: 'kasap',
    x: 70.5,
    z: -14.5,
    w: 9,
    d: 9,
    h: 5.2,
    doorWidth: 3.4,
    facing: 'south',
    wallColor: 0xf8fafc,
    roofColor: 0x991b1b,
    floorColor: 0xe2e8f0,
    vendorName: 'Kasap Ali Usta',
  },
  {
    id: 'koprubasi_kunefe_salonu',
    name: 'Meşhur Köprübaşı Künefe',
    signLabel: 'MEŞHUR KÖPRÜBAŞI KÜNEFE',
    kind: 'kunefeci',
    x: 46,
    z: 16,
    w: 13,
    d: 10,
    h: 5.6,
    doorWidth: 5.0,
    facing: 'north',
    wallColor: 0xe6ccb2,
    roofColor: 0x991b1b,
    floorColor: 0xd8c3a5,
    vendorName: 'Usta Mahmut',
  },
  {
    id: 'sanayi_tamir_garaji',
    name: '31 Sanayi İbo Oto Tamir',
    signLabel: '31 SANAYİ · İBO OTO TAMİR & BOYA',
    kind: 'tamirhane',
    x: 50,
    z: -136,
    w: 15,
    d: 12,
    h: 6.2,
    doorWidth: 7.4,
    facing: 'south',
    wallColor: 0x94a3b8,
    roofColor: 0x1e293b,
    floorColor: 0x475569,
    vendorName: 'Tamirci İbo',
  },
  {
    id: 'kadir_evi',
    name: 'Mert’in Evi',
    signLabel: 'MERT’İN EVİ · KEŞİF ÜSSÜ',
    kind: 'home',
    x: 106,
    z: 44,
    w: 14,
    d: 12,
    h: 5.8,
    doorWidth: 4.8,
    facing: 'south',
    wallColor: 0xf5ebd6,
    roofColor: 0x9b4d2b,
    floorColor: 0xd9bfa0,
    vendorName: 'Mert’in Evi',
  },
  {
    id: 'bim_market',
    name: 'BİM Market · Armutlu',
    signLabel: 'BİM MARKET · UYGUN FİYAT',
    kind: 'bim',
    x: -64,
    z: 44,
    w: 16,
    d: 11,
    h: 5.8,
    doorWidth: 5.6,
    facing: 'south',
    wallColor: 0xf1f5f9,
    roofColor: 0x1e3a8a,
    floorColor: 0xe2e8f0,
    vendorName: 'Kasiyer Zeynep',
  },
  {
    id: 'sok_market',
    name: 'ŞOK Market · Harbiye',
    signLabel: 'ŞOK MARKET · YETER DE ARTAR',
    kind: 'sok',
    x: 108,
    z: 72,
    w: 15,
    d: 10,
    h: 5.6,
    doorWidth: 5.2,
    facing: 'north',
    wallColor: 0xfef9c3,
    roofColor: 0xd97706,
    floorColor: 0xe7e5e4,
    vendorName: 'Kasiyer Emre',
  },
  {
    id: 'a101_market',
    name: 'A101 · Kemalpaşa',
    signLabel: 'A101 · HARCA HARCA BİTMEZ',
    kind: 'a101',
    x: 52,
    z: -72,
    w: 16,
    d: 10,
    h: 5.6,
    doorWidth: 5.4,
    facing: 'north',
    wallColor: 0xe0f2fe,
    roofColor: 0x0284c7,
    floorColor: 0xf1f5f9,
    vendorName: 'Kasiyer Elif',
  },
  {
    id: 'migros_market',
    name: 'Migros · Kışlasaray',
    signLabel: 'MİGROS · İYİ GELECEK',
    kind: 'migros',
    x: 168,
    z: -16,
    w: 20,
    d: 13,
    h: 6.2,
    doorWidth: 6.4,
    facing: 'south',
    wallColor: 0xfff7ed,
    roofColor: 0xea580c,
    floorColor: 0xf5f5f4,
    vendorName: 'Kasiyer Burak',
  },
];

export const FAST_TRAVEL_POINTS: FastTravelPoint[] = [
  {
    id: 'bim_onu',
    label: 'BİM Önü',
    subtitle: 'Armutlu · Harbiye Cd.',
    toastLabel: 'BİM Önü',
    category: 'market',
    x: -64,
    z: 51.8,
    yaw: Math.PI,
  },
  {
    id: 'a101_onu',
    label: 'A101 Önü',
    subtitle: 'Kemalpaşa · Çarşı Kuzey',
    toastLabel: 'A101 Önü',
    category: 'market',
    x: 52,
    z: -79.5,
    yaw: 0,
  },
  {
    id: 'sok_onu',
    label: 'ŞOK Önü',
    subtitle: 'Harbiye Cd. Doğu',
    toastLabel: 'ŞOK Önü',
    category: 'market',
    x: 108,
    z: 66.35,
    yaw: 0,
  },
  {
    id: 'migros_onu',
    label: 'Migros Önü',
    subtitle: 'Kışlasaray · Atatürk Cd.',
    toastLabel: 'Migros Önü',
    category: 'market',
    x: 168,
    z: -7.8,
    yaw: Math.PI,
  },
  {
    id: 'ataturk_cd',
    label: 'Atatürk Caddesi',
    subtitle: 'Köprübaşı Meydanı',
    toastLabel: 'Atatürk Caddesi · Köprübaşı',
    category: 'street',
    x: 26.8,
    z: 8.6,
    yaw: Math.PI - 0.25,
  },
  {
    id: 'cumhuriyet_blv',
    label: 'Cumhuriyet Bulvarı',
    subtitle: 'Tarihi Uzun Çarşı',
    toastLabel: 'Cumhuriyet Bulvarı · Uzun Çarşı',
    category: 'street',
    x: 47,
    z: -51.5,
    yaw: 0,
  },
  {
    id: 'harbiye_cd',
    label: 'Harbiye Caddesi',
    subtitle: 'Defne & Şelale Parkı',
    toastLabel: 'Harbiye Caddesi · Şelale',
    category: 'street',
    x: 48,
    z: 68.5,
    yaw: Math.PI,
  },
  {
    id: 'hurriyet_cd',
    label: 'Hürriyet Caddesi',
    subtitle: 'Batı Antakya Kordonu',
    toastLabel: 'Hürriyet Caddesi',
    category: 'street',
    x: -153.2,
    z: 9.2,
    yaw: Math.PI * 0.25,
  },
  {
    id: 'hakan_sk',
    label: 'Hakan Sokak · Evim',
    subtitle: 'Mert’in Evi Önü',
    toastLabel: 'Hakan Sokak · Mert’in Evi',
    category: 'street',
    x: 106,
    z: 52.5,
    yaw: Math.PI,
  },
  {
    id: 'kislasaray_cd',
    label: 'Kışlasaray Bulvarı',
    subtitle: 'Honda Kavşağı & Atatürk Anıtı',
    toastLabel: 'Kışlasaray Bulvarı · Honda Kavşağı',
    category: 'street',
    x: 257.5,
    z: 9.2,
    yaw: -Math.PI * 0.5,
  },
  {
    id: 'habibi_neccar_camii_ft',
    label: 'Habibi Neccar Camii',
    subtitle: 'Tarihi Taş Cami · Atatürk Cd.',
    toastLabel: 'Habibi Neccar Camii Avlusu',
    category: 'street',
    x: 201,
    z: -13.5,
    yaw: Math.PI,
  },
  {
    id: 'antakya_ulucami_ft',
    label: 'Antakya Ulu Camii',
    subtitle: 'Çift Minareli Osmanlı Camii',
    toastLabel: 'Antakya Osmanlı Ulu Camii Avlusu',
    category: 'street',
    x: -196,
    z: -13.5,
    yaw: Math.PI,
  },
  {
    id: 'defne_modern_camii_ft',
    label: 'Defne Modern Camii',
    subtitle: 'Mimar Sinan Camii · Harbiye',
    toastLabel: 'Defne Mimar Sinan Camii Avlusu',
    category: 'street',
    x: 202,
    z: 75.5,
    yaw: 0,
  },
  {
    id: 'asi_nehri',
    label: 'Asi Nehri Kordonu',
    subtitle: 'Tarihi Köprübaşı · Nehir Seyir',
    toastLabel: 'Asi Nehri Kordonu',
    category: 'street',
    x: -20.2,
    z: 21.5,
    yaw: Math.PI * 0.5,
  },
  {
    id: 'hastane',
    label: 'Hatay Hastane (112)',
    subtitle: 'Eğitim ve Araştırma · Acil',
    toastLabel: 'Hatay Eğitim ve Araştırma Hastanesi',
    category: 'landmark',
    x: -300,
    z: 72,
    yaw: 0,
  },
  {
    id: 'itfaiye',
    label: 'Hatay İtfaiye (110)',
    subtitle: 'Büyükşehir İtfaiye İstasyonu',
    toastLabel: 'Hatay Büyükşehir İtfaiye İstasyonu',
    category: 'landmark',
    x: 430,
    z: 74,
    yaw: 0,
  },
  {
    id: 'belediye_binasi',
    label: 'Belediye Binası',
    subtitle: 'Hatay Büyükşehir Belediyesi',
    toastLabel: 'Hatay Büyükşehir Belediyesi',
    category: 'landmark',
    x: 302,
    z: 72,
    yaw: 0,
  },
  {
    id: 'tarihi_meclis',
    label: 'Tarihi Meclis Binası',
    subtitle: '1938 Hatay Devleti Meclisi',
    toastLabel: 'Tarihi Hatay Devleti Meclis Binası',
    category: 'landmark',
    x: 300,
    z: -72,
    yaw: Math.PI,
  },
  {
    id: 'orman_gen_md',
    label: 'Orman Gen. Müdürlüğü',
    subtitle: 'Amanos Etekleri · Orman Bölge',
    toastLabel: 'Hatay Orman Genel Müdürlüğü',
    category: 'landmark',
    x: 880,
    z: -72,
    yaw: Math.PI,
  },
  {
    id: 'karayollari_gen_md',
    label: 'Karayolları Gen. Md.',
    subtitle: 'Kuzey Çevre · Yol İşletme',
    toastLabel: 'Karayolları Genel Müdürlüğü',
    category: 'landmark',
    x: 580,
    z: -242,
    yaw: Math.PI,
  },
  {
    id: 'ptt_merkez',
    label: 'PTT Merkez Binası',
    subtitle: 'Antakya Ana Posta & Kargo',
    toastLabel: 'PTT Antakya Merkez Binası',
    category: 'landmark',
    x: 188,
    z: -142,
    yaw: Math.PI,
  },
  {
    id: 'ptt_sube',
    label: 'PTT Şubesi',
    subtitle: 'Sümerler & Hürriyet Şubesi',
    toastLabel: 'PTT Sümerler Şubesi',
    category: 'landmark',
    x: -193,
    z: 74,
    yaw: 0,
  },
  {
    id: 'uzun_carsi_pazar',
    label: 'Uzun Çarşı (Yaya)',
    subtitle: 'Kuyumcular · Telefoncular · Esnaf',
    toastLabel: 'Uzun Çarşı · Trafiğe Kapalı Yaya Alanı',
    category: 'landmark',
    x: 264,
    z: -165,
    yaw: Math.PI * 0.5,
  },
  {
    id: 'hal_pazar',
    label: 'Hatay Hal Pazar',
    subtitle: 'Yaş Sebze Meyve Hali & Pazar',
    toastLabel: 'Hatay Yaş Sebze Meyve Hali & Pazar',
    category: 'landmark',
    x: -300,
    z: -158,
    yaw: Math.PI,
  },
];

// =========================================================================
// OFF-ROAD CIVIC LANDMARKS, PEDESTRIAN UZUN ÇARŞI & HAL PAZAR (ZERO TRAFFIC JAMS)
// =========================================================================
export const CIVIC_LANDMARKS: CivicLandmarkDef[] = [
  {
    id: 'landmark_hastane',
    kind: 'hastane',
    name: 'Hatay Eğitim ve Araştırma Hastanesi',
    signLabel: 'HATAY EĞİTİM VE ARAŞTIRMA HASTANESİ · ACİL 112',
    x: -300,
    z: 90,
    compoundHw: 50,
    compoundHd: 23,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_itfaiye',
    kind: 'itfaiye',
    name: 'Hatay Büyükşehir İtfaiyesi',
    signLabel: 'HATAY BÜYÜKŞEHİR İTFAİYESİ · 110',
    x: 430,
    z: 90,
    compoundHw: 56,
    compoundHd: 23,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_belediye',
    kind: 'belediye',
    name: 'Hatay Büyükşehir Belediyesi',
    signLabel: 'T.C. HATAY BÜYÜKŞEHİR BELEDİYESİ',
    x: 302,
    z: 90,
    compoundHw: 48,
    compoundHd: 23,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_meclis',
    kind: 'meclis',
    name: 'Tarihi Hatay Meclis Binası',
    signLabel: 'TARİHİ HATAY DEVLETİ MECLİS BİNASI · 1938',
    x: 300,
    z: -90,
    compoundHw: 48,
    compoundHd: 23,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_orman',
    kind: 'orman',
    name: 'Orman Genel Müdürlüğü',
    signLabel: 'T.C. ORMAN GENEL MÜDÜRLÜĞÜ · HATAY BÖLGE',
    x: 880,
    z: -90,
    compoundHw: 64,
    compoundHd: 23,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_karayollari',
    kind: 'karayollari',
    name: 'Karayolları Genel Müdürlüğü',
    signLabel: 'T.C. KARAYOLLARI GENEL MÜDÜRLÜĞÜ · HATAY ŞUBE',
    x: 580,
    z: -265,
    compoundHw: 68,
    compoundHd: 46,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_ptt_merkez',
    kind: 'ptt_merkez',
    name: 'PTT Antakya Merkez Binası',
    signLabel: 'PTT MERKEZ · ANTAKYA BAŞMÜDÜRLÜK',
    x: 188,
    z: -165,
    compoundHw: 42,
    compoundHd: 38,
    hasTurkishFlag: false,
  },
  {
    id: 'landmark_ptt_sube',
    kind: 'ptt_sube',
    name: 'PTT Sümerler Şubesi',
    signLabel: 'PTT ŞUBESİ · SÜMERLER',
    x: -193,
    z: 90,
    compoundHw: 38,
    compoundHd: 23,
    hasTurkishFlag: false,
  },
  {
    id: 'landmark_uzun_carsi_pazar',
    kind: 'uzun_carsi_pazar',
    name: 'Tarihi Uzun Çarşı (Yaya Bölgesi)',
    signLabel: 'TARİHİ UZUN ÇARŞI · KUYUMCULAR & TELEFONCULAR',
    x: 300,
    z: -165,
    compoundHw: 52,
    compoundHd: 39,
    hasTurkishFlag: true,
  },
  {
    id: 'landmark_hal_pazar',
    kind: 'hal_pazar',
    name: 'Hatay Yaş Sebze Meyve Hali & Pazar',
    signLabel: 'HATAY YAŞ SEBZE VE MEYVE HALİ · SEMT PAZARI',
    x: -300,
    z: -165,
    compoundHw: 52,
    compoundHd: 39,
    hasTurkishFlag: false,
  },
];

export interface UzunCarsiShopMeta {
  id: string;
  label: string;
  subCategory: 'kuyumcu' | 'telefoncu' | 'esnaf';
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  facing: 'south' | 'north';
  wallColor: number;
  awningColor: number;
}

export const UZUN_CARSI_SHOPS: UzunCarsiShopMeta[] = [
  // North Row (facing South onto car-free pedestrian arcade at z = -165)
  { id: 'uc_kuyumcu_1', label: 'ALTINEL KUYUMCULUK', subCategory: 'kuyumcu', x: 272, z: -184, w: 12, d: 10, h: 6.8, facing: 'south', wallColor: 0xe7d7be, awningColor: 0xb45309 },
  { id: 'uc_tel_1', label: 'HATAY CEP & İLETİŞİM', subCategory: 'telefoncu', x: 286, z: -184, w: 12, d: 10, h: 6.8, facing: 'south', wallColor: 0xdbeafe, awningColor: 0x0369a1 },
  { id: 'uc_baharat', label: 'UZUN ÇARŞI BAHARAT & ZAHTER', subCategory: 'esnaf', x: 300, z: -184, w: 12, d: 10, h: 6.8, facing: 'south', wallColor: 0xf3e4c8, awningColor: 0x9c4221 },
  { id: 'uc_kuyumcu_2', label: 'ASİ SARRAF & KUYUMCU', subCategory: 'kuyumcu', x: 314, z: -184, w: 12, d: 10, h: 6.8, facing: 'south', wallColor: 0xe7d7be, awningColor: 0xd97706 },
  { id: 'uc_tel_2', label: 'ANTAKYA TELEFONCU GSM', subCategory: 'telefoncu', x: 328, z: -184, w: 12, d: 10, h: 6.8, facing: 'south', wallColor: 0xe0f2fe, awningColor: 0x0284c7 },
  // South Row (facing North onto car-free pedestrian arcade at z = -165)
  { id: 'uc_kuyumcu_3', label: 'HATAY ALTIN KUYUMCUSU', subCategory: 'kuyumcu', x: 272, z: -146, w: 12, d: 10, h: 6.8, facing: 'north', wallColor: 0xe7d7be, awningColor: 0xb45309 },
  { id: 'uc_tel_3', label: '31 HATAY MOBİL TELEFON', subCategory: 'telefoncu', x: 286, z: -146, w: 12, d: 10, h: 6.8, facing: 'north', wallColor: 0xdbeafe, awningColor: 0x1d4ed8 },
  { id: 'uc_sabun', label: 'DEFNE SABUN & HEDİYELİK', subCategory: 'esnaf', x: 300, z: -146, w: 12, d: 10, h: 6.8, facing: 'north', wallColor: 0xecfccb, awningColor: 0x15803d },
  { id: 'uc_kunefe_esnaf', label: 'ÇARŞI ÇAY & KÜNEFE OCAĞI', subCategory: 'esnaf', x: 314, z: -146, w: 12, d: 10, h: 6.8, facing: 'north', wallColor: 0xfde68a, awningColor: 0xb91c1c },
  { id: 'uc_bakir', label: 'ANTAKYA BAKIR & İŞYERİ', subCategory: 'esnaf', x: 328, z: -146, w: 12, d: 10, h: 6.8, facing: 'north', wallColor: 0xfed7aa, awningColor: 0x7c2d12 },
];

export const EMERGENCY_PARKED_SPOTS: { kind: 'ambulans' | 'itfaiye'; x: number; z: number; yaw: number }[] = [
  { kind: 'ambulans', x: -272, z: 74, yaw: 0 },
  { kind: 'itfaiye', x: 406, z: 76, yaw: Math.PI },
];

// =========================================================================
// MOSQUES (3 ARCHITECTURALLY DISTINCT COMPLEXES WITH MINARET, ABDESTHANE & WC)
// =========================================================================
export const MOSQUES: MosqueDef[] = [
  {
    id: 'habibi_neccar_camii',
    name: 'Habibi Neccar Tarihi Taş Camii',
    signLabel: 'HABİBİ NECCAR TARİHİ TAŞ CAMİİ',
    style: 'seljuk_stone',
    x: 201,
    z: -34,
    w: 18,
    d: 14,
    h: 9.2,
    doorWidth: 4.4,
    facing: 'south',
    wallColor: 0xe6d3b1,
    domeColor: 0x64748b,
    carpetColor: 0x991b1b,
    minarets: [{ dx: -10.8, dz: 6.8, height: 29, doubleSerefe: false }],
    abdesthaneOffset: { x: 10.6, z: 14.5 },
    tuvaletOffset: { x: -10.6, z: 14.5 },
    courtyardDepth: 16,
    prayerSpots: [
      { dx: -4.2, dz: -2.4, yaw: Math.PI },
      { dx: 0, dz: -2.4, yaw: Math.PI },
      { dx: 4.2, dz: -2.4, yaw: Math.PI },
      { dx: -2.2, dz: 1.0, yaw: Math.PI },
      { dx: 2.2, dz: 1.0, yaw: Math.PI },
    ],
  },
  {
    id: 'antakya_ulucami',
    name: 'Antakya Osmanlı Ulu Camii',
    signLabel: 'ANTAKYA OSMANLI ULU CAMİİ',
    style: 'ottoman_grand',
    x: -196,
    z: -34,
    w: 20,
    d: 15,
    h: 10.6,
    doorWidth: 4.8,
    facing: 'south',
    wallColor: 0xf1ebd9,
    domeColor: 0x475569,
    carpetColor: 0x0f766e,
    minarets: [
      { dx: -11.6, dz: 7.4, height: 34, doubleSerefe: true },
      { dx: 11.6, dz: 7.4, height: 34, doubleSerefe: true },
    ],
    abdesthaneOffset: { x: 11.4, z: 15.0 },
    tuvaletOffset: { x: -11.4, z: 15.0 },
    courtyardDepth: 16,
    prayerSpots: [
      { dx: -5.0, dz: -2.8, yaw: Math.PI },
      { dx: -1.6, dz: -2.8, yaw: Math.PI },
      { dx: 1.6, dz: -2.8, yaw: Math.PI },
      { dx: 5.0, dz: -2.8, yaw: Math.PI },
      { dx: -2.4, dz: 1.0, yaw: Math.PI },
      { dx: 2.4, dz: 1.0, yaw: Math.PI },
    ],
  },
  {
    id: 'defne_modern_camii',
    name: 'Defne Mimar Sinan Modern Camii',
    signLabel: 'DEFNE MİMAR SİNAN MODERN CAMİİ',
    style: 'modern_hatay',
    x: 202,
    z: 96,
    w: 18,
    d: 14,
    h: 9.6,
    doorWidth: 4.6,
    facing: 'north',
    wallColor: 0xf8fafc,
    domeColor: 0x0284c7,
    carpetColor: 0x1d4ed8,
    minarets: [{ dx: 11.0, dz: -6.8, height: 32, doubleSerefe: false }],
    abdesthaneOffset: { x: -10.6, z: -14.5 },
    tuvaletOffset: { x: 10.6, z: -14.5 },
    courtyardDepth: 16,
    prayerSpots: [
      { dx: -4.2, dz: 2.4, yaw: 0 },
      { dx: 0, dz: 2.4, yaw: 0 },
      { dx: 4.2, dz: 2.4, yaw: 0 },
      { dx: -2.2, dz: -1.0, yaw: 0 },
      { dx: 2.2, dz: -1.0, yaw: 0 },
    ],
  },
];

// =========================================================================
// CENTRAL ATATÜRK MONUMENT ROUNDABOUT & HONDA KAVŞAĞI
// =========================================================================
export const ROUNDABOUTS: RoundaboutDef[] = [
  {
    id: 'koprubasi_ataturk_kavsak',
    name: 'Köprübaşı Atatürk Anıtı Kavşağı',
    x: 20,
    z: 0,
    islandRadius: 4.0,
    outerRadius: 9.8,
    monumentKind: 'ataturk_statue',
    inscription: 'NE MUTLU TÜRKÜM DİYENE',
  },
  {
    id: 'honda_kavsagi',
    name: 'Antakya Honda Kavşağı',
    x: 240,
    z: 0,
    islandRadius: 6.4,
    outerRadius: 14.8,
    monumentKind: 'honda_ataturk_obelisk',
    inscription: 'HATAY BENİM ŞAHSİ MESELEMDİR',
  },
];

// =========================================================================
// OVERPASSES (ÜST GEÇİT) & UNDERPASSES (DAL-ÇIK ALT GEÇİT)
// =========================================================================
export const OVERPASSES: GradePassDef[] = [
  {
    id: 'armutlu_otogar_ustgecit',
    name: 'Armutlu – Otogar Üst Geçidi',
    kind: 'overpass',
    axis: 'x',
    coord: 0,
    halfWidth: 3.6,
    min: -134,
    flatMin: -106,
    flatMax: -78,
    max: -50,
    elevation: 5.4,
    crossCoord: -92,
  },
  {
    id: 'harbiye_deniz_ustgecit',
    name: 'Deniz – Harbiye Üst Geçidi',
    kind: 'overpass',
    axis: 'z',
    coord: 138,
    halfWidth: 3.5,
    min: 18,
    flatMin: 46,
    flatMax: 74,
    max: 102,
    elevation: 5.4,
    crossCoord: 60,
  },
  {
    id: 'kuzey_sanayi_ustgecit',
    name: 'Kuzey Çevreyolu Üst Geçidi',
    kind: 'overpass',
    axis: 'x',
    coord: -120,
    halfWidth: 3.6,
    min: 96,
    flatMin: 124,
    flatMax: 152,
    max: 180,
    elevation: 5.4,
    crossCoord: 138,
  },
];

export const UNDERPASSES: GradePassDef[] = [
  {
    id: 'kislasaray_ataturk_altgecit',
    name: 'Kışlasaray Dal-Çık Alt Geçidi',
    kind: 'underpass',
    axis: 'x',
    coord: 0,
    halfWidth: 3.4,
    min: 96,
    flatMin: 124,
    flatMax: 152,
    max: 180,
    elevation: -4.2,
    crossCoord: 138,
  },
  {
    id: 'volkan_harbiye_altgecit',
    name: 'Volkan – Harbiye Dal-Çık Alt Geçidi',
    kind: 'underpass',
    axis: 'z',
    coord: 20,
    halfWidth: 3.4,
    min: 18,
    flatMin: 46,
    flatMax: 74,
    max: 102,
    elevation: -4.2,
    crossCoord: 60,
  },
  {
    id: 'otogar_cumhuriyet_altgecit',
    name: 'Otogar – Cumhuriyet Alt Geçidi',
    kind: 'underpass',
    axis: 'z',
    coord: -92,
    halfWidth: 3.4,
    min: -102,
    flatMin: -74,
    flatMax: -46,
    max: -18,
    elevation: -4.2,
    crossCoord: -60,
  },
];

export const GRADE_PASSES: GradePassDef[] = [...OVERPASSES, ...UNDERPASSES];

export const SHOP_CATALOG: Record<
  Exclude<EnterableShopKind, 'tamirhane' | 'home'>,
  ShopProduct[]
> = {
  bakkal: [
    { id: 'bk_sariyer_cola', name: 'Sarıyer Cola (330 ml)', brand: 'Sarıyer', category: 'Soğuk İçecek', price: 18, healAmount: 22, staminaAmount: 65 },
    { id: 'bk_uludag_gazoz', name: 'Uludağ Efsane Gazoz', brand: 'Uludağ', category: 'Soğuk İçecek', price: 16, healAmount: 20, staminaAmount: 60 },
    { id: 'bk_nigde_gazoz', name: 'Niğde Gazozu (Cam Şişe)', brand: 'Niğde', category: 'Soğuk İçecek', price: 16, healAmount: 20, staminaAmount: 60 },
    { id: 'bk_ulker_gofret', name: 'Ülker Çikolatalı Gofret', brand: 'Ülker', category: 'Atıştırmalık', price: 14, healAmount: 18, staminaAmount: 45 },
    { id: 'bk_tamek_seftali', name: 'Tamek Şeftali Nektarı', brand: 'Tamek', category: 'Meyve Suyu', price: 22, healAmount: 26, staminaAmount: 55 },
    { id: 'bk_ekmek_peynir', name: 'Taze Somun & Sünme Peynir', brand: 'Hatay', category: 'Kahvaltılık', price: 32, healAmount: 45, staminaAmount: 40 },
  ],
  manav: [
    { id: 'mn_hatay_nar', name: 'Taze Hatay Hicaz Narı (1 kg)', brand: 'Hatay Bahçe', category: 'Meyve', price: 35, healAmount: 42, staminaAmount: 65 },
    { id: 'mn_dortyol_mandalina', name: 'Dörtyol Mandalina (1 kg)', brand: 'Dörtyol', category: 'Narenciye', price: 28, healAmount: 36, staminaAmount: 75 },
    { id: 'mn_hatay_biber', name: 'Hatay Sivri & Süs Biberi', brand: 'Amik Ovası', category: 'Sebze', price: 24, healAmount: 30, staminaAmount: 45 },
    { id: 'mn_tarla_domates', name: 'Kokulu Tarla Domatesi', brand: 'Amik Ovası', category: 'Sebze', price: 26, healAmount: 32, staminaAmount: 45 },
    { id: 'mn_muz_anamur', name: 'Yerli Muz (500 gr)', brand: 'Akdeniz', category: 'Meyve', price: 38, healAmount: 44, staminaAmount: 85 },
  ],
  kasap: [
    { id: 'ks_antakya_sucuk', name: 'Ev Yapımı Antakya Sucuğu', brand: 'Ali Kasabı', category: 'Şarküteri', price: 135, healAmount: 85, staminaAmount: 80 },
    { id: 'ks_dana_kiyma', name: 'Özel Çekilmiş Dana Kıyma', brand: 'Ali Kasabı', category: 'Tepsi Kebabı', price: 145, healAmount: 90, staminaAmount: 70 },
    { id: 'ks_kuzu_pirzola', name: 'Taze Kuzu Pirzola Porsiyon', brand: 'Ali Kasabı', category: 'Kırmızı Et', price: 175, healAmount: 100, staminaAmount: 90 },
    { id: 'ks_kasap_kofte', name: 'Izgara Kasap Köfte (500 gr)', brand: 'Ali Kasabı', category: 'Hazır Et', price: 120, healAmount: 78, staminaAmount: 70 },
  ],
  kunefeci: [
    { id: 'kn_fistikli_kunefe', name: 'Fıstıklı Sıcak Antakya Künefe', brand: 'Köprübaşı', category: 'Tatlı', price: 65, healAmount: 75, staminaAmount: 95 },
    { id: 'kn_kaymakli_kunefe', name: 'Manda Kaymaklı Künefe', brand: 'Köprübaşı', category: 'Tatlı', price: 85, healAmount: 95, staminaAmount: 100 },
    { id: 'kn_tavsan_kani_cay', name: 'Demli Antakya Çayı (2 Bardak)', brand: 'Köprübaşı', category: 'Sıcak İçecek', price: 20, healAmount: 25, staminaAmount: 80 },
  ],
  bim: [
    { id: 'bm_dost_sut', name: 'Dost Yarım Yağlı Süt (1L)', brand: 'Dost', category: 'Süt Ürünleri', price: 29, healAmount: 34, staminaAmount: 55 },
    { id: 'bm_dost_ayran', name: 'Dost Yayık Ayran (1L)', brand: 'Dost', category: 'Soğuk Dolap', price: 24, healAmount: 30, staminaAmount: 65 },
    { id: 'bm_le_cola', name: 'Sarıyer Cola (1.5L Aile Boy)', brand: 'Sarıyer', category: 'İçecek Reyonu', price: 32, healAmount: 38, staminaAmount: 90 },
    { id: 'bm_patito_cips', name: 'Patito Tuzlu Patates Cipsi', brand: 'Patito', category: 'Atıştırmalık', price: 22, healAmount: 24, staminaAmount: 50 },
    { id: 'bm_aknasir_peynir', name: 'Aknaz Beyaz Peynir (500 gr)', brand: 'Aknaz', category: 'Şarküteri', price: 88, healAmount: 70, staminaAmount: 55 },
    { id: 'bm_simit_unlu', name: 'Çıtır Susamlı Simit (3 Adet)', brand: 'Unlu Mamul', category: 'Fırın', price: 30, healAmount: 42, staminaAmount: 60 },
  ],
  sok: [
    { id: 'sk_mis_yogurt', name: 'Mis Kaymaksız Yoğurt (1.5 kg)', brand: 'Mis', category: 'Süt Ürünleri', price: 54, healAmount: 55, staminaAmount: 50 },
    { id: 'sk_uludag_frutti', name: 'Uludağ Frutti Limonlu Soda (6lı)', brand: 'Uludağ', category: 'İçecek Reyonu', price: 42, healAmount: 45, staminaAmount: 100 },
    { id: 'sk_piyale_makarna', name: 'Piyale Spagetti & Sos Paketi', brand: 'Piyale', category: 'Kuru Gıda', price: 36, healAmount: 48, staminaAmount: 55 },
    { id: 'sk_amigo_fistik', name: 'Amigo Kavrulmuş Yer Fıstığı', brand: 'Amigo', category: 'Kuruyemiş', price: 34, healAmount: 36, staminaAmount: 75 },
    { id: 'sk_sariyer_portakal', name: 'Sarıyer Portakal Gazozu (1L)', brand: 'Sarıyer', category: 'İçecek Reyonu', price: 26, healAmount: 30, staminaAmount: 80 },
  ],
  a101: [
    { id: 'a1_birsah_ayran', name: 'Birşah Tam Yağlı Ayran (1.5L)', brand: 'Birşah', category: 'Süt Ürünleri', price: 34, healAmount: 40, staminaAmount: 75 },
    { id: 'a1_caykur_rize', name: 'Çaykur Rize Turist Çayı (500 gr)', brand: 'Çaykur', category: 'Çay & Kahve', price: 95, healAmount: 65, staminaAmount: 100 },
    { id: 'a1_sariyer_kutu', name: 'Sarıyer Cola 4’lü Kutu Paket', brand: 'Sarıyer', category: 'İçecek Reyonu', price: 58, healAmount: 55, staminaAmount: 100 },
    { id: 'a1_vince_cikolata', name: 'Vince Fındıklı Bitter Çikolata', brand: 'Vince', category: 'Atıştırmalık', price: 28, healAmount: 28, staminaAmount: 70 },
    { id: 'a1_torku_banada', name: 'Torku Banada Kakaolu Fındık Kreması', brand: 'Torku', category: 'Kahvaltılık', price: 82, healAmount: 68, staminaAmount: 85 },
  ],
  migros: [
    { id: 'mg_migros_sut', name: 'Migros Günlük Şişe Süt (1L)', brand: 'Migros', category: 'Süt Reyonu', price: 36, healAmount: 42, staminaAmount: 65 },
    { id: 'mg_uzman_kasap', name: 'Uzman Kasap Dana Köfte', brand: 'Uzman Kasap', category: 'Et Reyonu', price: 148, healAmount: 95, staminaAmount: 80 },
    { id: 'mg_unlu_kruvasan', name: 'Migros Fırın Tereyağlı Poğaça', brand: 'Migros Fırın', category: 'Unlu Mamul', price: 38, healAmount: 48, staminaAmount: 60 },
    { id: 'mg_uludag_maden', name: 'Uludağ Doğal Maden Suyu (6lı)', brand: 'Uludağ', category: 'İçecek Reyonu', price: 46, healAmount: 42, staminaAmount: 95 },
    { id: 'mg_sariyer_zero', name: 'Sarıyer Cola & Gazoz İkili', brand: 'Sarıyer', category: 'İçecek Reyonu', price: 36, healAmount: 38, staminaAmount: 90 },
    { id: 'mg_eti_burcak', name: 'Eti Burçak Yulaflı Bisküvi', brand: 'Eti', category: 'Atıştırmalık', price: 24, healAmount: 28, staminaAmount: 65 },
  ],
};

// Generate perimeter wall & interior furniture colliders for each enterable shop while keeping doorways and walking corridors clear!
function createShopWallColliders(shop: EnterableShopDef): BuildingCollider[] {
  const t = 0.65; // wall thickness
  const hw = shop.w * 0.5;
  const hd = shop.d * 0.5;
  const sideWing = Math.max(1.2, (shop.w - shop.doorWidth) * 0.5);
  const frontDir = shop.facing === 'south' ? 1 : -1;
  const doorSignZ = shop.facing === 'south' ? hd : -hd;
  const walls: BuildingCollider[] = [];

  const pushBox = (suffix: string, lx: number, lz: number, w: number, d: number, h = 2.0) => {
    walls.push({
      id: `${shop.id}_${suffix}`,
      x: shop.x + lx,
      z: shop.z + lz,
      w,
      d,
      h,
      kind: 'wall',
      color: shop.wallColor,
      roofColor: shop.roofColor,
      visualOnly: true,
    });
  };

  if (shop.facing === 'south') {
    walls.push(
      { id: `${shop.id}_back`, x: shop.x, z: shop.z - hd + t * 0.5, w: shop.w, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_left`, x: shop.x - hw + t * 0.5, z: shop.z, w: t, d: shop.d, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_right`, x: shop.x + hw - t * 0.5, z: shop.z, w: t, d: shop.d, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_fl`, x: shop.x - hw + sideWing * 0.5, z: shop.z + hd - t * 0.5, w: sideWing, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_fr`, x: shop.x + hw - sideWing * 0.5, z: shop.z + hd - t * 0.5, w: sideWing, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true }
    );
  } else {
    walls.push(
      { id: `${shop.id}_back`, x: shop.x, z: shop.z + hd - t * 0.5, w: shop.w, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_left`, x: shop.x - hw + t * 0.5, z: shop.z, w: t, d: shop.d, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_right`, x: shop.x + hw - t * 0.5, z: shop.z, w: t, d: shop.d, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_fl`, x: shop.x - hw + sideWing * 0.5, z: shop.z - hd + t * 0.5, w: sideWing, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true },
      { id: `${shop.id}_fr`, x: shop.x + hw - sideWing * 0.5, z: shop.z - hd + t * 0.5, w: sideWing, d: t, h: shop.h, kind: 'wall', color: shop.wallColor, roofColor: shop.roofColor, visualOnly: true }
    );
  }

  // Interior Furniture & Display Colliders aligned 1:1 with createEnterableShopMesh
  if (shop.kind === 'bakkal') {
    pushBox('furn_sariyer', -2.5, -frontDir * (hd - 1.3), 1.5, 0.9, 2.35);
    pushBox('furn_uludag', -0.7, -frontDir * (hd - 1.3), 1.5, 0.9, 2.35);
    pushBox('furn_backshelf', 2.5, -frontDir * (hd - 1.1), 4.2, 0.6, 2.2);
    pushBox('furn_counter', 2.6, -frontDir * 1.1, 3.0, 0.95, 1.05);
    pushBox('furn_outcooler', -hw + 1.4, doorSignZ + frontDir * 1.1, 1.25, 0.8, 1.85);
  } else if (shop.kind === 'manav') {
    pushBox('furn_counter', 0, -frontDir * (hd - 2.2), 4.0, 0.9, 1.0);
    const insideXs = [-3.8, -2.05, 2.05, 3.8];
    const outsideXs = [-4.25, -2.65, 2.65, 4.25];
    for (let i = 0; i < 4; i++) {
      pushBox(`furn_incrate_${i}`, insideXs[i], 0, 1.45, 1.05, 0.9);
      pushBox(`furn_outcrate_${i}`, outsideXs[i], doorSignZ + frontDir * 1.15, 1.45, 1.05, 0.9);
    }
  } else if (shop.kind === 'kasap') {
    pushBox('furn_wincab', -2.8, frontDir * (hd - 1.55), 2.2, 1.05, 1.75);
    pushBox('furn_maincab', 1.2, -frontDir * (hd - 2.3), 4.4, 1.15, 1.65);
    pushBox('furn_block', -2.6, -frontDir * (hd - 1.8), 1.3, 0.9, 0.95);
    pushBox('furn_backfridge', 1.2, -frontDir * (hd - 1.05), 3.8, 0.65, 2.4);
  } else if (shop.kind === 'bim' || shop.kind === 'sok' || shop.kind === 'a101' || shop.kind === 'migros') {
    pushBox('furn_sariyer', -hw + 2.4, -frontDir * (hd - 1.25), 2.0, 0.85, 2.45);
    pushBox('furn_uludag', -hw + 4.7, -frontDir * (hd - 1.25), 2.0, 0.85, 2.45);
    pushBox('furn_dairyshelf', hw - 3.6, -frontDir * (hd - 1.2), 4.4, 0.75, 2.3);
    pushBox('furn_gondola_l', -2.4, -frontDir * 0.3, 1.1, shop.d * 0.42, 1.85);
    pushBox('furn_gondola_r', 2.6, -frontDir * 0.3, 1.1, shop.d * 0.42, 1.85);
    pushBox('furn_kasa', hw - 2.6, frontDir * (hd - 2.1), 3.2, 1.05, 1.2);
  } else if (shop.kind === 'home') {
    pushBox('furn_sofa', -2.4, 1.8, 3.6, 1.25, 0.95);
    pushBox('furn_coffeetbl', -2.4, 0.25, 1.6, 0.95, 0.55);
    pushBox('furn_tvstand', -2.4, -hd + 1.4, 2.6, 0.65, 1.5);
    pushBox('furn_bed', hw - 2.3, -hd + 2.5, 2.6, 3.2, 1.1);
    pushBox('furn_kitchen', hw - 2.4, 1.6, 2.8, 0.85, 1.0);
    pushBox('furn_fridge', hw - 1.4, 2.8, 0.95, 0.95, 2.1);
  } else if (shop.kind === 'kunefeci') {
    pushBox('furn_oven', 0, -frontDir * (hd - 1.5), 3.8, 1.4, 1.6);
    pushBox('furn_tbl_l', -3.2, 0.2, 1.6, 1.2, 0.95);
    pushBox('furn_tbl_r', 3.2, 0.2, 1.6, 1.2, 0.95);
  } else if (shop.kind === 'tamirhane') {
    pushBox('furn_post_l', -3.4, 0, 0.42, 0.42, 3.2);
    pushBox('furn_post_r', 3.4, 0, 0.42, 0.42, 3.2);
    pushBox('furn_tires', -5.2, -2.5, 0.9, 0.9, 1.2);
  }

  return walls;
}

function createMosqueColliders(mosque: MosqueDef): BuildingCollider[] {
  const t = 0.72;
  const hw = mosque.w * 0.5;
  const hd = mosque.d * 0.5;
  const sideWing = Math.max(1.4, (mosque.w - mosque.doorWidth) * 0.5);
  const frontDir = mosque.facing === 'south' ? 1 : -1;
  const colliders: BuildingCollider[] = [];

  const pushCol = (suffix: string, lx: number, lz: number, w: number, d: number, h = mosque.h) => {
    colliders.push({
      id: `${mosque.id}_${suffix}`,
      x: mosque.x + lx,
      z: mosque.z + lz,
      w,
      d,
      h,
      kind: 'wall',
      color: mosque.wallColor,
      roofColor: mosque.domeColor,
      visualOnly: true,
    });
  };

  // Prayer Hall Perimeter Walls (Open Doorway at Front)
  pushCol('back', 0, -frontDir * (hd - t * 0.5), mosque.w, t);
  pushCol('left', -hw + t * 0.5, 0, t, mosque.d);
  pushCol('right', hw - t * 0.5, 0, t, mosque.d);
  pushCol('fl', -hw + sideWing * 0.5, frontDir * (hd - t * 0.5), sideWing, t);
  pushCol('fr', hw - sideWing * 0.5, frontDir * (hd - t * 0.5), sideWing, t);

  // Mihrab, Minber & Vaaz Kürsüsü near Kiblah wall
  pushCol('mihrab', 0, -frontDir * (hd - 1.25), 2.4, 0.85, 3.6);
  pushCol('minber', 2.8, -frontDir * (hd - 1.7), 1.35, 2.3, 2.8);
  pushCol('kursu', -3.3, -frontDir * (hd - 1.1), 1.3, 1.2, 1.4);

  // Front Revak portico marble columns (leaving central doorway and courtyard open)
  const revakColXs = [-hw + 1.1, -mosque.doorWidth * 0.65, mosque.doorWidth * 0.65, hw - 1.1];
  revakColXs.forEach((cx, idx) => {
    pushCol(`revak_col_${idx}`, cx, frontDir * (hd + 2.55), 0.65, 0.65, 4.4);
  });

  // Courtyard stone border perimeter walls
  const courtLen = mosque.d + mosque.courtyardDepth + 3.5;
  const courtCenterZ = frontDir * (mosque.courtyardDepth * 0.45);
  pushCol('court_wall_l', -hw - 4.55, courtCenterZ, 0.6, courtLen, 1.2);
  pushCol('court_wall_r', hw + 4.55, courtCenterZ, 0.6, courtLen, 1.2);

  // Minaret solid stone bases
  mosque.minarets.forEach((m, idx) => {
    pushCol(`minaret_${idx}`, m.dx, m.dz, 2.55, 2.55, m.height);
  });

  // Abdesthane central water trough & 4 corner marble canopy columns
  pushCol('abdesthane_basin', mosque.abdesthaneOffset.x, mosque.abdesthaneOffset.z, 4.3, 1.4, 1.3);
  for (const [px, pz] of [
    [-2.2, -1.6],
    [2.2, -1.6],
    [-2.2, 1.6],
    [2.2, 1.6],
  ]) {
    pushCol(`abd_col_${px}_${pz}`, mosque.abdesthaneOffset.x + px, mosque.abdesthaneOffset.z + pz, 0.4, 0.4, 3.0);
  }

  // Tuvalet (WC) back & side walls (open doorway facing courtyard center)
  const wcX = mosque.tuvaletOffset.x;
  const wcZ = mosque.tuvaletOffset.z;
  pushCol('wc_back', wcX, wcZ + frontDir * 1.9, 5.6, 0.6, 3.2);
  pushCol('wc_side_l', wcX - 2.6, wcZ, 0.6, 4.2, 3.2);
  pushCol('wc_side_r', wcX + 2.6, wcZ, 0.6, 4.2, 3.2);

  return colliders;
}

function createUzunCarsiGateColliders(): BuildingCollider[] {
  const cols: BuildingCollider[] = [];
  for (const gx of [259, 341]) {
    for (const gz of [-170, -160]) {
      cols.push({
        id: `uzun_carsi_pier_${gx}_${gz}`,
        x: gx,
        z: gz,
        w: 1.5,
        d: 1.5,
        h: 6.2,
        kind: 'wall',
        color: 0xd9c5a7,
        roofColor: 0xd9c5a7,
        visualOnly: true,
      });
    }
    // Anti-car pedestrian bollards (0.54m wide -> max 1.56m pedestrian gap < 1.82m car hull width)
    const bx = gx === 259 ? gx - 1.2 : gx + 1.2;
    for (const bz of [-168.3, -166.05, -163.95, -161.7]) {
      cols.push({
        id: `uzun_carsi_bollard_${gx}_${bz}`,
        x: bx,
        z: bz,
        w: 0.54,
        d: 0.54,
        h: 1.0,
        kind: 'wall',
        color: 0x475569,
        roofColor: 0x475569,
        visualOnly: true,
      });
    }
  }
  return cols;
}

const CORE_BUILDINGS: BuildingCollider[] = [
  // =========================================================================
  // KÖPRÜBAŞI & MERKEZ DISTRICT
  // =========================================================================
  {
    id: 'antakya_karakolu',
    x: 31.5,
    z: -42,
    w: 10,
    d: 10,
    h: 8.4,
    kind: 'carsi',
    label: 'ANTAKYA MERKEZ KARAKOLU · 155',
    color: 0xdbeafe,
    roofColor: 0x1e3a8a,
  },
  {
    id: 'uzun_carsi_han',
    x: 49,
    z: -42,
    w: 16,
    d: 12,
    h: 8.6,
    kind: 'carsi',
    label: 'TARİHİ UZUN ÇARŞI',
    color: 0xd9c2a3,
    roofColor: 0x9c4221,
  },
  {
    id: 'asi_cay_bahcesi',
    x: 68,
    z: -42,
    w: 11,
    d: 10,
    h: 6.4,
    kind: 'shop',
    label: 'ASİ ÇAY OCAĞI & TAVLA',
    color: 0xe8d7c3,
    roofColor: 0xaa4428,
  },
  {
    id: 'antakya_konagi_1',
    x: 66,
    z: 22,
    w: 12,
    d: 12,
    h: 11.2,
    kind: 'house',
    label: 'HAKAN APT.',
    color: 0xf4a261,
    roofColor: 0xa63c24,
  },
  {
    id: 'antakya_firini',
    x: 42,
    z: 40,
    w: 13,
    d: 10,
    h: 7.2,
    kind: 'shop',
    label: 'ANTAKYA FIRINI · BİBERLİ EKMEK',
    color: 0xf6d59c,
    roofColor: 0x9b4d2b,
  },
  {
    id: 'doner_humus_ustasi',
    x: 66,
    z: 42,
    w: 11,
    d: 9,
    h: 7.0,
    kind: 'shop',
    label: 'HATAY DÖNER & HUMUS USTASI',
    color: 0xe76f51,
    roofColor: 0x7c2d12,
  },

  // =========================================================================
  // UZUN ÇARŞI & KIŞLASARAY DOĞU MAHALLESİ
  // =========================================================================
  {
    id: 'baharat_carsisi',
    x: 106,
    z: -24,
    w: 14,
    d: 12,
    h: 8.0,
    kind: 'carsi',
    label: 'DEFNE SABUNU & ZAHTER PAZARI',
    color: 0xe9c46a,
    roofColor: 0x8f3720,
  },
  {
    id: 'merkez_bakkal_dogu',
    x: 108,
    z: -44,
    w: 11,
    d: 9,
    h: 6.5,
    kind: 'shop',
    label: 'ÖZTÜRK MARKET',
    color: 0xa7f3d0,
    roofColor: 0x15803d,
  },
  {
    id: 'dogu_konak_1',
    x: 106,
    z: 24,
    w: 13,
    d: 13,
    h: 12.2,
    kind: 'house',
    label: 'DENİZ APT.',
    color: 0x7dd3fc,
    roofColor: 0x1e40af,
  },
  {
    id: 'dogu_konak_2',
    x: 108,
    z: -86,
    w: 14,
    d: 12,
    h: 11.2,
    kind: 'house',
    label: 'VOLKAN APT.',
    color: 0xfda4af,
    roofColor: 0x9f1239,
  },

  // =========================================================================
  // KUZEY 31 SANAYİ SİTESİ & OTOGALERİ
  // =========================================================================
  {
    id: 'sanayi_yedek_parca',
    x: 68,
    z: -140,
    w: 12,
    d: 10,
    h: 6.2,
    kind: 'shop',
    label: 'KARDEŞLER OTO YEDEK PARÇA',
    color: 0xfcd34d,
    roofColor: 0x374151,
  },
  {
    id: 'sanayi_galeri',
    x: 108,
    z: -140,
    w: 16,
    d: 11,
    h: 6.8,
    kind: 'sanayi',
    label: 'HATAY 31 OTO GALERİ',
    color: 0x93c5fd,
    roofColor: 0x1e3a8a,
  },
  {
    id: 'sanayi_lokanta',
    x: 52,
    z: -88,
    w: 12,
    d: 10,
    h: 6.8,
    kind: 'shop',
    label: 'SANAYİ İSKENDERUN TAVA',
    color: 0xfdba74,
    roofColor: 0xb91c1c,
  },

  // =========================================================================
  // GÜNEY HARBİYE ŞELALESİ & DEFNE PARKI
  // =========================================================================
  {
    id: 'harbiye_kahve',
    x: 48,
    z: 86,
    w: 14,
    d: 9,
    h: 5.5,
    kind: 'gazebo',
    label: 'HARBİYE ŞELALE ÇAY EVİ',
    color: 0xc2956e,
    roofColor: 0x7c3f1d,
  },
  {
    id: 'harbiye_kayalik',
    x: 68,
    z: 96,
    w: 13,
    d: 13,
    h: 15.0,
    kind: 'rock',
    color: 0x8f8272,
    roofColor: 0x6b6052,
  },
  {
    id: 'harbiye_manav_bufe',
    x: 106,
    z: 90,
    w: 11,
    d: 9,
    h: 6.0,
    kind: 'shop',
    label: 'DEFNE BÜFE',
    color: 0xfecdd3,
    roofColor: 0xb91c1c,
  },
  {
    id: 'defne_apartman',
    x: 52,
    z: 142,
    w: 15,
    d: 12,
    h: 12.8,
    kind: 'house',
    label: 'DEFNE APT.',
    color: 0x86efac,
    roofColor: 0x166534,
  },
  {
    id: 'defne_konak',
    x: 108,
    z: 142,
    w: 14,
    d: 12,
    h: 11.4,
    kind: 'house',
    label: 'ÇINAR APT.',
    color: 0xfbbf24,
    roofColor: 0x9b4223,
  },

  // =========================================================================
  // KIŞLASARAY MODERN PLAZALAR & HABİBİ NECCAR SEYİR
  // =========================================================================
  {
    id: 'habibi_anit',
    x: 150,
    z: 16,
    w: 8,
    d: 8,
    h: 5.5,
    kind: 'monument',
    label: 'HABİBİ NECCAR SEYİR',
    color: 0xd6c7b2,
    roofColor: 0xc92a2a,
  },
  {
    id: 'kislasaray_modern_1',
    x: 166,
    z: -38,
    w: 18,
    d: 14,
    h: 26.0,
    kind: 'modern_tower',
    label: 'ASİ PLAZA & İŞ MERKEZİ',
    color: 0x1e3a5f,
    roofColor: 0x0f172a,
  },
  {
    id: 'kislasaray_modern_2',
    x: 168,
    z: 28,
    w: 17,
    d: 14,
    h: 22.0,
    kind: 'modern_plaza',
    label: 'ORONTES RESİDANS',
    color: 0x334155,
    roofColor: 0x0284c7,
  },
  {
    id: 'habibi_konak_1',
    x: 158,
    z: -86,
    w: 14,
    d: 12,
    h: 14.0,
    kind: 'house',
    label: 'TOROS APT.',
    color: 0xf59e0b,
    roofColor: 0x9e3b21,
  },
  {
    id: 'habibi_konak_2',
    x: 162,
    z: 86,
    w: 15,
    d: 13,
    h: 15.5,
    kind: 'house',
    label: 'GÜNEŞ APT.',
    color: 0xfb7185,
    roofColor: 0x881337,
  },

  // =========================================================================
  // BATI ASİ YAKASI: ARMUTLU, EMEK, SÜMERLER & OTOGAR
  // =========================================================================
  {
    id: 'bati_tepsi_kebabi',
    x: -56,
    z: -24,
    w: 12,
    d: 10,
    h: 7.4,
    kind: 'shop',
    label: 'TEPSİ KEBABI & KÜNEFE',
    color: 0xfdba74,
    roofColor: 0xa23c22,
  },
  {
    id: 'bati_bakkal',
    x: -74,
    z: -24,
    w: 11,
    d: 9,
    h: 6.4,
    kind: 'shop',
    label: 'ARMUTLU BAKKAL',
    color: 0xfde047,
    roofColor: 0xd97706,
  },
  {
    id: 'bati_apartman_1',
    x: -64,
    z: 24,
    w: 14,
    d: 12,
    h: 13.0,
    kind: 'house',
    label: 'YILMAZ APT.',
    color: 0x67e8f9,
    roofColor: 0x155e75,
  },
  {
    id: 'bati_apartman_2',
    x: -64,
    z: -86,
    w: 15,
    d: 12,
    h: 12.5,
    kind: 'house',
    label: 'BARIŞ APT.',
    color: 0xc4b5fd,
    roofColor: 0x4c1d95,
  },
  {
    id: 'bati_lise',
    x: -66,
    z: 88,
    w: 16,
    d: 12,
    h: 10.5,
    kind: 'house',
    label: 'EMEK APT.',
    color: 0xfca5a5,
    roofColor: 0x991b1b,
  },
  {
    id: 'antakya_otogar',
    x: -116,
    z: -86,
    w: 18,
    d: 13,
    h: 7.8,
    kind: 'carsi',
    label: 'HATAY ŞEHİRLERARASI OTOGAR',
    color: 0xbfdbfe,
    roofColor: 0x1e40af,
  },
  {
    id: 'sumerler_manav',
    x: -116,
    z: 24,
    w: 12,
    d: 10,
    h: 6.6,
    kind: 'shop',
    label: 'SÜMERLER MANAV & ŞARKÜTERİ',
    color: 0xbef264,
    roofColor: 0x15803d,
  },
  {
    id: 'sumerler_apartman',
    x: -116,
    z: -28,
    w: 14,
    d: 12,
    h: 14.5,
    kind: 'house',
    label: 'AKDENİZ APT.',
    color: 0xfb923c,
    roofColor: 0x9a3412,
  },
  {
    id: 'sumerler_park_evi',
    x: -116,
    z: 88,
    w: 13,
    d: 11,
    h: 11.5,
    kind: 'house',
    label: 'SEVGİ APT.',
    color: 0xf9a8d4,
    roofColor: 0x9d174d,
  },

  // =========================================================================
  // BATI ANTAKYA · HÜRRİYET CADDESİ ŞERİDİ
  // =========================================================================
  {
    id: 'hurriyet_kahve',
    x: -158,
    z: 18,
    w: 9,
    d: 9,
    h: 5.5,
    kind: 'gazebo',
    label: 'HÜRRİYET KORDON KAHVESİ',
    color: 0xfde68a,
    roofColor: 0x2b6cb0,
  },
  {
    id: 'hurriyet_bufe',
    x: -158,
    z: -32,
    w: 9,
    d: 8,
    h: 5.4,
    kind: 'shop',
    label: 'AKDENİZ BÜFE',
    color: 0xfecaca,
    roofColor: 0xc92a2a,
  },
  {
    id: 'hurriyet_fener',
    x: -158,
    z: 86,
    w: 9,
    d: 9,
    h: 12.5,
    kind: 'house',
    label: 'SARAYKENT APT.',
    color: 0x38bdf8,
    roofColor: 0x1e3a8a,
  },

  // =========================================================================
  // HATAY KAMU KURUMLARI, HASTANE, İTFAİYE, PTT, UZUN ÇARŞI & HAL PAZAR
  // =========================================================================
  {
    id: 'hastane_ana_bina',
    x: -300,
    z: 100,
    w: 44,
    d: 18,
    h: 16.0,
    kind: 'modern_plaza',
    label: 'HATAY EĞİTİM VE ARAŞTIRMA HASTANESİ',
    color: 0xf8fafc,
    roofColor: 0xdc2626,
  },
  {
    id: 'hastane_acil_kanat',
    x: -300,
    z: 84,
    w: 18,
    d: 9,
    h: 5.5,
    kind: 'shop',
    label: 'ACİL SERVİS · 112',
    color: 0xfef2f2,
    roofColor: 0xb91c1c,
  },
  {
    id: 'itfaiye_istasyon',
    x: 430,
    z: 100,
    w: 38,
    d: 18,
    h: 10.0,
    kind: 'sanayi',
    label: 'HATAY BÜYÜKŞEHİR İTFAİYESİ · 110',
    color: 0xdc2626,
    roofColor: 0x991b1b,
  },
  {
    id: 'itfaiye_kule',
    x: 454,
    z: 100,
    w: 6,
    d: 6,
    h: 20.0,
    kind: 'monument',
    label: 'İTFAİYE GÖZETLEME KULESİ',
    color: 0xf8fafc,
    roofColor: 0xb91c1c,
  },
  {
    id: 'belediye_ana_bina',
    x: 302,
    z: 100,
    w: 44,
    d: 18,
    h: 15.5,
    kind: 'modern_plaza',
    label: 'HATAY BÜYÜKŞEHİR BELEDİYESİ',
    color: 0xf1ebd9,
    roofColor: 0x1e3a8a,
  },
  {
    id: 'tarihi_meclis_bina',
    x: 300,
    z: -100,
    w: 36,
    d: 18,
    h: 12.5,
    kind: 'carsi',
    label: 'TARİHİ HATAY MECLİS BİNASI · 1938',
    color: 0xefe3ca,
    roofColor: 0x9a3412,
  },
  {
    id: 'orman_gen_md_bina',
    x: 880,
    z: -100,
    w: 36,
    d: 16,
    h: 10.5,
    kind: 'modern_plaza',
    label: 'ORMAN GENEL MÜDÜRLÜĞÜ',
    color: 0xecfdf5,
    roofColor: 0x15803d,
  },
  {
    id: 'orman_gozetleme_kule',
    x: 908,
    z: -100,
    w: 6,
    d: 6,
    h: 18.0,
    kind: 'gazebo',
    label: 'YANGIN GÖZETLEME KULESİ',
    color: 0x92400e,
    roofColor: 0x166534,
  },
  {
    id: 'karayollari_ana_bina',
    x: 580,
    z: -278,
    w: 38,
    d: 18,
    h: 10.8,
    kind: 'modern_plaza',
    label: 'KARAYOLLARI GENEL MÜDÜRLÜĞÜ',
    color: 0xf8fafc,
    roofColor: 0xea580c,
  },
  {
    id: 'karayollari_hangar',
    x: 612,
    z: -254,
    w: 16,
    d: 12,
    h: 7.2,
    kind: 'sanayi',
    label: 'KARAYOLLARI BAKIM HANGARI',
    color: 0xfdba74,
    roofColor: 0x1e293b,
  },
  {
    id: 'ptt_merkez_bina',
    x: 188,
    z: -168,
    w: 28,
    d: 16,
    h: 11.2,
    kind: 'modern_plaza',
    label: 'PTT MERKEZ BİNASI · ANTAKYA',
    color: 0xfef08a,
    roofColor: 0x1e3a8a,
  },
  {
    id: 'ptt_sube_bina',
    x: -193,
    z: 94,
    w: 22,
    d: 14,
    h: 8.4,
    kind: 'shop',
    label: 'PTT ŞUBESİ · SÜMERLER',
    color: 0xfef08a,
    roofColor: 0x1e40af,
  },
  // Uzun Çarşı (Yaya Çarşısı) Shops Colliders — pedestrian avenue between z=-179 and z=-151 is 100% open!
  ...UZUN_CARSI_SHOPS.map((s) => ({
    id: s.id,
    x: s.x,
    z: s.z,
    w: s.w,
    d: s.d,
    h: s.h,
    kind: 'carsi' as const,
    label: s.label,
    color: s.wallColor,
    roofColor: s.awningColor,
  })),
  // Hal Pazar — off-road Market Hall + Produce Stalls with spacious 18m center pedestrian aisle
  {
    id: 'hal_ana_bina',
    x: -300,
    z: -190,
    w: 64,
    d: 11,
    h: 7.6,
    kind: 'sanayi',
    label: 'HATAY YAŞ SEBZE VE MEYVE HALİ',
    color: 0xf1f5f9,
    roofColor: 0x15803d,
  },
  ...[-326, -308, -292, -274].flatMap((sx, idx) => [
    {
      id: `hal_tezgah_n_${idx}`,
      x: sx,
      z: -173,
      w: 7.4,
      d: 3.4,
      h: 2.8,
      kind: 'shop' as const,
      label: idx % 2 === 0 ? 'SEBZE TEZGAHI' : 'MEYVE TEZGAHI',
      color: 0xfef3c7,
      roofColor: idx % 2 === 0 ? 0x16a34a : 0xea580c,
    },
    {
      id: `hal_tezgah_s_${idx}`,
      x: sx,
      z: -145,
      w: 7.4,
      d: 3.4,
      h: 2.8,
      kind: 'shop' as const,
      label: idx % 2 === 0 ? 'HATAY NAR & NARENCİYE' : 'AMİK OVASI MAHSULLERİ',
      color: 0xfef3c7,
      roofColor: idx % 2 === 0 ? 0xdc2626 : 0xca8a04,
    },
  ]),
];

// Deterministic procedural generator populating dense modern high-rises, plazas & colorful Anatolian apartments across the 2.3 km metropolis!
function generateExpandedCityBuildings(): BuildingCollider[] {
  const result: BuildingCollider[] = [];
  const xLines = [-960, -820, -660, -500, -360, -240, -146, -92, -36, 20, 82, 138, 240, 360, 500, 660, 800, 960];
  const zLines = [-940, -780, -620, -460, -320, -210, -120, -60, 0, 60, 120, 210, 320, 460, 620, 780, 940];

  const modernColors = [0x1e3a5f, 0x0f2942, 0x334155, 0x164e63, 0x273549, 0x1e293b];
  const modernRoofs = [0x0284c7, 0x38bdf8, 0x0f172a, 0x475569, 0xf59e0b];
  const aptColors = [0xf4a261, 0x7dd3fc, 0x86efac, 0xfda4af, 0xfbbf24, 0x67e8f9, 0xc4b5fd, 0xfca5a5, 0xfb923c, 0xf5ebd6];
  const aptRoofs = [0xa63c24, 0x1e40af, 0x166534, 0x9f1239, 0x9b4223, 0x155e75, 0x4c1d95, 0x991b1b];

  const modernNames = [
    'ANTAKYA PLAZA',
    'MEDENİYET KULE',
    'ASİ TOWERS',
    'DEFNE RESİDANS',
    'AKDENİZ İŞ MERKEZİ',
    'ORONTES PLAZA',
    'HATAY FİNANS KULE',
    'GÜZELBURÇ REZİDANS',
    'KIŞLASARAY PLAZA',
    'KURTULUŞ REZİDANS',
    'SÜMERLER TOWERS',
    'AMİK İŞ MERKEZİ',
  ];
  const aptNames = [
    'ATATÜRK APT.',
    'ZEYTİN APT.',
    'PALMİYE APT.',
    'MEYDAN APT.',
    'HARBİYE APT.',
    'ASİ SİTESİ',
    'GÜL APT.',
    'LALEZAR APT.',
    'MENEKŞE APT.',
    'AKASYA APT.',
    'ESENTEPE SİTESİ',
    'NARLICA APT.',
    'ODABAŞI APT.',
    'ÇEKMECE SİTESİ',
    'TURUNÇLU APT.',
    'AKSARAY APT.',
  ];

  // Collect keep-out zones (core downtown buildings + enterable shops + mosques + roundabouts + player spawn + karakol)
  const avoidBoxes: { x: number; z: number; hw: number; hd: number }[] = [
    ...CORE_BUILDINGS.map((b) => ({ x: b.x, z: b.z, hw: b.w * 0.5 + 8, hd: b.d * 0.5 + 8 })),
    ...ENTERABLE_SHOPS.map((s) => ({ x: s.x, z: s.z, hw: s.w * 0.5 + 8, hd: s.d * 0.5 + 8 })),
    ...MOSQUES.map((m) => {
      const dir = m.facing === 'south' ? 1 : -1;
      return {
        x: m.x,
        z: m.z + dir * (m.courtyardDepth * 0.4),
        hw: m.w * 0.5 + 9,
        hd: m.d * 0.5 + m.courtyardDepth * 0.55 + 5,
      };
    }),
    ...ROUNDABOUTS.map((r) => ({ x: r.x, z: r.z, hw: r.outerRadius + 6, hd: r.outerRadius + 6 })),
    ...CIVIC_LANDMARKS.map((lm) => ({ x: lm.x, z: lm.z, hw: lm.compoundHw, hd: lm.compoundHd })),
    { x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, hw: 10, hd: 10 },
    { x: KARAKOL_SPAWN.x, z: KARAKOL_SPAWN.z, hw: 10, hd: 10 },
    { x: 50, z: -127, hw: 12, hd: 12 }, // Sanayi auto-repair zone
    { x: 60, z: 84, hw: 16, hd: 16 }, // Harbiye waterfall pool
  ];

  const overlapsAvoidOrRoad = (cx: number, cz: number, w: number, d: number): boolean => {
    const hw = w * 0.5 + 1.5;
    const hd = d * 0.5 + 1.5;
    // Never touch river channel
    if (cx + hw > RIVER_X_MIN - 7 && cx - hw < RIVER_X_MAX + 7) return true;
    // Never touch roads (8m sidewalk margin so roads & sidewalks are wide open)
    for (const r of ROADS) {
      if (r.axis === 'x') {
        if (Math.abs(cz - r.coord) < r.halfWidth + hd + 6.5) return true;
      } else {
        if (Math.abs(cx - r.coord) < r.halfWidth + hw + 6.5) return true;
      }
    }
    for (const a of avoidBoxes) {
      if (Math.abs(cx - a.x) < hw + a.hw && Math.abs(cz - a.z) < hd + a.hd) {
        return true;
      }
    }
    return false;
  };

  let idx = 0;
  for (let xi = 0; xi < xLines.length - 1; xi++) {
    const x0 = xLines[xi];
    const x1 = xLines[xi + 1];
    // Skip blocks straddling Asi Nehri or inside core downtown band already richly sculpted
    if (x0 < RIVER_X_MAX && x1 > RIVER_X_MIN) continue;
    const blockW = x1 - x0;
    if (blockW < 42) continue;

    for (let zi = 0; zi < zLines.length - 1; zi++) {
      const z0 = zLines[zi];
      const z1 = zLines[zi + 1];
      const blockD = z1 - z0;
      if (blockD < 48) continue;

      // Skip inner downtown blocks (-146..138, -120..120) so core landmarks & cafes stay roomy
      const inCore = x0 >= -146 && x1 <= 138 && z0 >= -120 && z1 <= 120;
      if (inCore) continue;

      const midX = (x0 + x1) * 0.5;
      const midZ = (z0 + z1) * 0.5;
      const cols = blockW >= 115 ? 3 : 2;
      const rows = blockD >= 115 ? 3 : 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const seed = ((xi * 73 + zi * 137 + r * 31 + c * 19) & 0x7fff) >>> 0;
          // Leave occasional pocket park / courtyard (1 in 9 slots) for lively urban breathing room
          if (seed % 9 === 0) continue;

          const subW = (blockW - 28) / cols;
          const subD = (blockD - 28) / rows;
          const px = x0 + 14 + (c + 0.5) * subW + ((seed % 7) - 3) * 0.7;
          const pz = z0 + 14 + (r + 0.5) * subD + (((seed >> 3) % 7) - 3) * 0.7;

          const isDowntownDistrict = Math.abs(midX) < 420 && Math.abs(midZ) < 420;
          const bw = Math.min(26, Math.max(13, subW * 0.56));
          const bd = Math.min(24, Math.max(13, subD * 0.54));

          if (overlapsAvoidOrRoad(px, pz, bw, bd)) continue;

          const roll = seed % 10;
          let kind: BuildingCollider['kind'];
          let h: number;
          let color: number;
          let roofColor: number;
          let label: string | undefined;

          if (roll <= 3 || (isDowntownDistrict && roll === 4)) {
            // Sleek Modern Glass Skyscraper / Tower
            kind = 'modern_tower';
            h = 22 + (seed % 26); // 22m - 47m towers!
            color = modernColors[seed % modernColors.length];
            roofColor = modernRoofs[seed % modernRoofs.length];
            if (seed % 4 === 0) label = modernNames[idx % modernNames.length];
          } else if (roll <= 6) {
            // Modern Commercial Plaza / Mall / Residence
            kind = 'modern_plaza';
            h = 13 + (seed % 12); // 13m - 24m
            color = modernColors[(seed + 2) % modernColors.length];
            roofColor = modernRoofs[(seed + 1) % modernRoofs.length];
            if (seed % 3 === 0) label = modernNames[(idx + 3) % modernNames.length];
          } else {
            // Colorful Multi-Story Antakya Apartment with balconies & roof terrace
            kind = 'house';
            h = 10.5 + (seed % 8);
            color = aptColors[seed % aptColors.length];
            roofColor = aptRoofs[seed % aptRoofs.length];
            if (seed % 3 === 0) label = aptNames[idx % aptNames.length];
          }

          result.push({
            id: `city_blk_${xi}_${zi}_${r}_${c}`,
            x: Math.round(px * 10) / 10,
            z: Math.round(pz * 10) / 10,
            w: Math.round(bw * 10) / 10,
            d: Math.round(bd * 10) / 10,
            h,
            kind,
            label,
            color,
            roofColor,
          });
          idx++;
        }
      }
    }
  }

  return result;
}

const EXPANDED_CITY_BUILDINGS = generateExpandedCityBuildings();

// =========================================================================
// SIDEWALKS, PARKS, BENCHES, GAZEBOS, TRASH BINS & URBAN TREES (2.3 KM CITY)
// =========================================================================
const URBAN_X_LINES = [-960, -820, -660, -500, -360, -240, -146, -92, -36, 20, 82, 138, 240, 360, 500, 660, 800, 960];
const URBAN_Z_LINES = [-940, -780, -620, -460, -320, -210, -120, -60, 0, 60, 120, 210, 320, 460, 620, 780, 940];

function roadHalfWAtX(xCoord: number): number {
  const r = ROADS.find((rd) => rd.axis === 'z' && rd.coord === xCoord);
  return r ? r.halfWidth : 5.6;
}

function roadHalfWAtZ(zCoord: number): number {
  const r = ROADS.find((rd) => rd.axis === 'x' && rd.coord === zCoord);
  return r ? r.halfWidth : 5.6;
}

function generateUrbanSidewalksAndProps(): {
  sidewalkBlocks: SidewalkBlockDef[];
  parkZones: SidewalkBlockDef[];
  walkPaths: WalkPathDef[];
  benches: ParkBenchDef[];
  gazebos: WoodenGazeboDef[];
  trashBins: TrashBinDef[];
  trees: ParkTreeDef[];
  propColliders: BuildingCollider[];
} {
  const sidewalkBlocks: SidewalkBlockDef[] = [];
  const parkZones: SidewalkBlockDef[] = [];
  const walkPaths: WalkPathDef[] = [];
  const benches: ParkBenchDef[] = [];
  const gazebos: WoodenGazeboDef[] = [];
  const trashBins: TrashBinDef[] = [];
  const trees: ParkTreeDef[] = [];
  const propColliders: BuildingCollider[] = [];

  const preExistingBuildings = [...CORE_BUILDINGS, ...EXPANDED_CITY_BUILDINGS];

  const clearZones: { x: number; z: number; hw: number; hd: number }[] = [
    ...preExistingBuildings.map((b) => ({ x: b.x, z: b.z, hw: b.w * 0.5 + 2.4, hd: b.d * 0.5 + 2.4 })),
    ...ENTERABLE_SHOPS.map((s) => ({ x: s.x, z: s.z, hw: s.w * 0.5 + 3.6, hd: s.d * 0.5 + 3.6 })),
    ...MOSQUES.map((m) => {
      const dir = m.facing === 'south' ? 1 : -1;
      return {
        x: m.x,
        z: m.z + dir * (m.courtyardDepth * 0.35),
        hw: m.w * 0.5 + 6.5,
        hd: m.d * 0.5 + m.courtyardDepth * 0.55 + 2.5,
      };
    }),
    ...ROUNDABOUTS.map((r) => ({ x: r.x, z: r.z, hw: r.outerRadius + 2.6, hd: r.outerRadius + 2.6 })),
    ...CIVIC_LANDMARKS.map((lm) => ({ x: lm.x, z: lm.z, hw: lm.compoundHw - 1.0, hd: lm.compoundHd - 1.0 })),
    ...FOOD_STALLS.map((fs) => ({ x: fs.pos.x, z: fs.pos.z, hw: 2.6, hd: 2.6 })),
    ...TRAFFIC_SIGNS.map((ts) => ({ x: ts.x, z: ts.z, hw: 1.8, hd: 1.8 })),
    ...TRAFFIC_POLICE_POSTS.map((tp) => ({ x: tp.x, z: tp.z, hw: 2.0, hd: 2.0 })),
    { x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, hw: 4.5, hd: 4.5 },
    { x: KARAKOL_SPAWN.x, z: KARAKOL_SPAWN.z, hw: 4.5, hd: 4.5 },
    { x: SANAYI_ZONE.pos.x, z: SANAYI_ZONE.pos.z, hw: 8.5, hd: 8.5 },
    { x: 60, z: 84, hw: 11, hd: 11 }, // Harbiye waterfall pool
    { x: 23.2, z: 11.2, hw: 4.5, hd: 4.5 }, // Hero parked sahin
  ];

  // Add cafe cluster clearance
  for (const cl of CAFE_CLUSTERS) {
    for (const t of cl.tables) {
      clearZones.push({ x: t.x, z: t.z, hw: 3.0, hd: 3.0 });
    }
  }

  const placedSpots: { x: number; z: number; r: number }[] = [];

  const canPlaceProp = (px: number, pz: number, r: number): boolean => {
    if (px < WORLD_MIN_X + 10 || px > WORLD_MAX_X - 10 || pz < WORLD_MIN_Z + 10 || pz > WORLD_MAX_Z - 10) {
      return false;
    }
    if (px + r > RIVER_X_MIN - 2.2 && px - r < RIVER_X_MAX + 2.2) return false;
    for (const rd of ROADS) {
      if (rd.axis === 'x') {
        if (Math.abs(pz - rd.coord) < rd.halfWidth + r + 0.9) return false;
      } else {
        if (Math.abs(px - rd.coord) < rd.halfWidth + r + 0.9) return false;
      }
    }
    for (const rb of ROUNDABOUTS) {
      if (Math.hypot(px - rb.x, pz - rb.z) < rb.outerRadius + r + 2.0) return false;
    }
    for (const cz of clearZones) {
      if (Math.abs(px - cz.x) < cz.hw + r && Math.abs(pz - cz.z) < cz.hd + r) {
        return false;
      }
    }
    for (const ps of placedSpots) {
      if (Math.hypot(px - ps.x, pz - ps.z) < ps.r + r) return false;
    }
    return true;
  };

  let benchIdx = 0;
  let gazeboIdx = 0;
  let binIdx = 0;

  for (let xi = 0; xi < URBAN_X_LINES.length - 1; xi++) {
    const x0 = URBAN_X_LINES[xi];
    const x1 = URBAN_X_LINES[xi + 1];
    const minX = x0 + roadHalfWAtX(x0) + 0.35;
    const maxX = x1 - roadHalfWAtX(x1) - 0.35;

    // Handle blocks split by Asi Nehri (-14..2 inside -36..20)
    const xSegments: [number, number][] =
      x0 < RIVER_X_MIN && x1 > RIVER_X_MAX
        ? [
            [minX, RIVER_X_MIN - 1.2],
            [RIVER_X_MAX + 1.2, maxX],
          ]
        : [[minX, maxX]];

    for (const [segX0, segX1] of xSegments) {
      const bw = segX1 - segX0;
      if (bw < 9) continue;

      for (let zi = 0; zi < URBAN_Z_LINES.length - 1; zi++) {
        const z0 = URBAN_Z_LINES[zi];
        const z1 = URBAN_Z_LINES[zi + 1];
        const minZ = z0 + roadHalfWAtZ(z0) + 0.35;
        const maxZ = z1 - roadHalfWAtZ(z1) - 0.35;
        const bd = maxZ - minZ;
        if (bd < 16) continue;

        const cx = (segX0 + segX1) * 0.5;
        const cz = (minZ + maxZ) * 0.5;
        const isRiverfront = Math.abs(segX1 - (RIVER_X_MIN - 1.2)) < 1 || Math.abs(segX0 - (RIVER_X_MAX + 1.2)) < 1;
        const isParkSeed = ((xi * 17 + zi * 29) % 4 === 0) || isRiverfront;

        sidewalkBlocks.push({
          id: `sw_${xi}_${zi}_${Math.round(cx)}`,
          x: cx,
          z: cz,
          w: bw,
          d: bd,
          hasPark: isParkSeed,
        });

        // Inner green park turf inset inside block (leaves crisp stone sidewalk perimeter 5.0m wide!)
        const inset = isRiverfront ? 2.8 : 5.0;
        const gw = bw - inset * 2;
        const gd = bd - inset * 2;
        if (gw >= 6 && gd >= 10) {
          parkZones.push({
            id: `pk_${xi}_${zi}_${Math.round(cx)}`,
            x: cx,
            z: cz,
            w: gw,
            d: gd,
            hasPark: isParkSeed,
          });

          // Criss-crossing stone walking paths inside larger blocks & parks
          if (gw >= 22 && gd >= 22) {
            walkPaths.push({ x: cx, z: cz, w: gw, d: 2.8 });
            walkPaths.push({ x: cx, z: cz, w: 2.8, d: gd });
          }
        }

        // Only populate street/park props cleanly outside Sanayi industrial floor & core spawn lanes
        const nearPlayerArea = Math.abs(cx) < 520 && Math.abs(cz) < 520;
        const treeStep = nearPlayerArea ? 26 : 44;

        // 1. Regular sidewalk trees along N/S and E/W borders
        const leftCurbX = segX0 + 2.2;
        const rightCurbX = segX1 - 2.2;
        const topCurbZ = minZ + 2.2;
        const botCurbZ = maxZ - 2.2;

        for (let tx = segX0 + 6; tx <= segX1 - 6; tx += treeStep) {
          for (const tz of [topCurbZ, botCurbZ]) {
            if (canPlaceProp(tx, tz, 1.35)) {
              const kind: ParkTreeDef['kind'] = cx < -120 ? 'palm' : (Math.round(tx + tz) % 3 === 0 ? 'olive' : 'shade');
              const sc = 0.88 + (Math.abs(Math.round(tx * 7 + tz * 3)) % 25) * 0.01;
              trees.push({ x: tx, z: tz, kind, scale: sc });
              placedSpots.push({ x: tx, z: tz, r: 1.5 });
              propColliders.push({
                id: `tree_${trees.length}`,
                x: tx,
                z: tz,
                w: 0.9,
                d: 0.9,
                h: 4.5,
                kind: 'wall',
                color: 0x7c5c3e,
                roofColor: 0x3b7a38,
                visualOnly: true,
              });
            }
          }
        }

        for (let tz = minZ + 12; tz <= maxZ - 12; tz += treeStep) {
          for (const tx of [leftCurbX, rightCurbX]) {
            if (canPlaceProp(tx, tz, 1.35)) {
              const kind: ParkTreeDef['kind'] = isRiverfront || cx < -120 ? 'palm' : 'shade';
              const sc = 0.88 + (Math.abs(Math.round(tx * 5 + tz * 11)) % 25) * 0.01;
              trees.push({ x: tx, z: tz, kind, scale: sc });
              placedSpots.push({ x: tx, z: tz, r: 1.5 });
              propColliders.push({
                id: `tree_${trees.length}`,
                x: tx,
                z: tz,
                w: 0.9,
                d: 0.9,
                h: 4.5,
                kind: 'wall',
                color: 0x7c5c3e,
                roofColor: 0x3b7a38,
                visualOnly: true,
              });
            }
          }
        }

        // 2. Sidewalk & Park Benches + Trash Bins at regular clean intervals
        if (nearPlayerArea) {
          const benchCandidates: [number, number, number][] = [
            [cx - Math.min(bw * 0.22, 12), topCurbZ + 1.2, 0],
            [cx + Math.min(bw * 0.22, 12), botCurbZ - 1.2, Math.PI],
            [leftCurbX + 1.4, cz, Math.PI * 0.5],
            [rightCurbX - 1.4, cz, -Math.PI * 0.5],
          ];
          for (const [bx, bz, brot] of benchCandidates) {
            if (canPlaceProp(bx, bz, 1.8)) {
              const fwdX = Math.sin(brot);
              const fwdZ = Math.cos(brot);
              benches.push({
                id: `bench_${benchIdx}`,
                x: bx,
                z: bz,
                rotY: brot,
                seatPos: { x: bx + fwdX * 0.2, z: bz + fwdZ * 0.2 },
              });
              placedSpots.push({ x: bx, z: bz, r: 1.65 });
              const bwCol = Math.abs(fwdZ) > 0.5 ? 2.1 : 0.95;
              const bdCol = Math.abs(fwdZ) > 0.5 ? 0.95 : 2.1;
              propColliders.push({
                id: `bench_col_${benchIdx}`,
                x: bx,
                z: bz,
                w: bwCol,
                d: bdCol,
                h: 1.0,
                kind: 'wall',
                color: 0x7c4a21,
                roofColor: 0x1e293b,
                visualOnly: true,
              });
              benchIdx++;

              // Pair a municipal trash bin cleanly 2.35m beside select benches
              const binX = bx + Math.cos(brot) * 2.35;
              const binZ = bz - Math.sin(brot) * 2.35;
              if (binIdx % 2 === 0 && canPlaceProp(binX, binZ, 0.6)) {
                trashBins.push({ id: `bin_${binIdx}`, x: binX, z: binZ });
                placedSpots.push({ x: binX, z: binZ, r: 0.9 });
                propColliders.push({
                  id: `bin_col_${binIdx}`,
                  x: binX,
                  z: binZ,
                  w: 0.65,
                  d: 0.65,
                  h: 1.05,
                  kind: 'wall',
                  color: 0x166534,
                  roofColor: 0x94a3b8,
                  visualOnly: true,
                });
              }
              binIdx++;
            }
          }

          // 3. Wooden Park Gazebos (Ahşap Çardaklar) inside open courtyards / parks
          if (gw >= 16 && gd >= 18) {
            const gCandidates: [number, number][] = [
              [cx, cz],
              [cx - gw * 0.25, cz + gd * 0.22],
              [cx + gw * 0.25, cz - gd * 0.22],
            ];
            for (const [gx, gz] of gCandidates) {
              if (canPlaceProp(gx, gz, 3.3)) {
                gazebos.push({
                  id: `gazebo_${gazeboIdx}`,
                  x: gx,
                  z: gz,
                  rotY: ((gazeboIdx % 4) * Math.PI) / 4,
                });
                placedSpots.push({ x: gx, z: gz, r: 3.4 });
                // 4 corner timber post colliders so player can walk inside the wooden gazebo!
                for (const px of [-1.75, 1.75]) {
                  for (const pz of [-1.75, 1.75]) {
                    propColliders.push({
                      id: `gazebo_${gazeboIdx}_p_${px}_${pz}`,
                      x: gx + px,
                      z: gz + pz,
                      w: 0.42,
                      d: 0.42,
                      h: 3.1,
                      kind: 'wall',
                      color: 0x7c4a21,
                      roofColor: 0x9a3412,
                      visualOnly: true,
                    });
                  }
                }
                gazeboIdx++;
                break;
              }
            }
          }
        }
      }
    }
  }

  // 4. Cafe terrace tables & sign poles, outdoor stalls & street traffic sign post colliders
  for (const cl of CAFE_CLUSTERS) {
    cl.tables.forEach((tbl, idx) => {
      propColliders.push({
        id: `cafe_tbl_${cl.id}_${idx}`,
        x: tbl.x,
        z: tbl.z,
        w: 1.32,
        d: 1.32,
        h: 2.5,
        kind: 'wall',
        color: 0x7c4a21,
        roofColor: tbl.umbrellaColor,
        visualOnly: true,
      });
    });
    const firstTbl = cl.tables[0];
    if (firstTbl) {
      propColliders.push(
        {
          id: `cafe_sign_l_${cl.id}`,
          x: firstTbl.x - 2.1,
          z: firstTbl.z - 1.8,
          w: 0.34,
          d: 0.34,
          h: 3.6,
          kind: 'wall',
          color: 0x334155,
          roofColor: 0x334155,
          visualOnly: true,
        },
        {
          id: `cafe_sign_r_${cl.id}`,
          x: firstTbl.x + 2.1,
          z: firstTbl.z - 1.8,
          w: 0.34,
          d: 0.34,
          h: 3.6,
          kind: 'wall',
          color: 0x334155,
          roofColor: 0x334155,
          visualOnly: true,
        }
      );
    }
  }

  return {
    sidewalkBlocks,
    parkZones,
    walkPaths,
    benches,
    gazebos,
    trashBins,
    trees,
    propColliders,
  };
}

// URBAN_ENV and DEFAULT_BUILDING_GRID are initialized below FOOD_STALLS, SANAYI_ZONE, and CAFE_CLUSTERS

// Interactive Outdoor & Quick-Serve Turkish Food/Beverage Counters (Authentic local names outside, brands inside!)
export const FOOD_STALLS: FoodStall[] = [
  {
    id: 'bakkal_sariyer_ic',
    name: 'Ahmet Bakkal Dolabı',
    pos: { x: 37, z: -17.8 },
    cost: 15,
    healAmount: 25,
    staminaAmount: 100,
    itemName: 'Buz Gibi Sarıyer Cola',
    brandTag: 'sariyer',
  },
  {
    id: 'bakkal_sariyer_dis',
    name: 'Ahmet Bakkal Soğutucu',
    pos: { x: 32, z: -7.5 },
    cost: 15,
    healAmount: 25,
    staminaAmount: 100,
    itemName: 'Sarıyer Cola & Çubuk Kraker',
    brandTag: 'sariyer',
  },
  {
    id: 'manav_meyve_ic',
    name: 'Mehmet Manav Tezgahı',
    pos: { x: 56, z: -17.5 },
    cost: 20,
    healAmount: 40,
    staminaAmount: 60,
    itemName: 'Taze Hatay Narı & Mandalina',
    brandTag: 'manav',
  },
  {
    id: 'manav_meyve_dis',
    name: 'Mehmet Manav Kasaları',
    pos: { x: 56, z: -7.5 },
    cost: 20,
    healAmount: 35,
    staminaAmount: 55,
    itemName: 'Hatay Sivri Biber & Meyve Sepeti',
    brandTag: 'manav',
  },
  {
    id: 'koprubasi_kunefe',
    name: 'Köprübaşı Künefe Ocağı',
    pos: { x: 46, z: 18.2 },
    cost: 40,
    healAmount: 60,
    staminaAmount: 80,
    itemName: 'Fıstıklı Sıcak Künefe',
    brandTag: 'kunefe',
  },
  {
    id: 'armutlu_gazoz',
    name: 'Armutlu Bakkal',
    pos: { x: -74, z: -17.5 },
    cost: 15,
    healAmount: 25,
    staminaAmount: 90,
    itemName: 'Soğuk Niğde Gazozu',
    brandTag: 'uludag',
  },
  {
    id: 'harbiye_ayran',
    name: 'Harbiye Çay & Ayran',
    pos: { x: 48, z: 78 },
    cost: 25,
    healAmount: 45,
    staminaAmount: 75,
    itemName: 'Yayık Ayran & Sıkma',
    brandTag: 'cay',
  },
  {
    id: 'hurriyet_simit',
    name: 'Hürriyet Caddesi Büfesi',
    pos: { x: -152.6, z: 18 },
    cost: 25,
    healAmount: 40,
    staminaAmount: 85,
    itemName: 'Sarıyer Cola & Biberli Ekmek',
    brandTag: 'sariyer',
  },
  {
    id: 'defne_bufe_cola',
    name: 'Defne Büfe',
    pos: { x: 106, z: 82 },
    cost: 18,
    healAmount: 30,
    staminaAmount: 95,
    itemName: 'Uludağ Gazoz & Simit',
    brandTag: 'uludag',
  },
];

export const SANAYI_ZONE: { pos: Vec2; radius: number } = {
  pos: { x: 50, z: -127 },
  radius: 7.5,
};

export const MISSIONS: MissionDef[] = [
  {
    id: 'kunefe_teslimat',
    number: 1,
    title: 'Sıcak Künefe & Sarıyer Servisi',
    subtitle: 'Sıcak künefeyi soğutmadan Hürriyet Kordon Kahvesine yetiştir!',
    giverName: 'Usta Mahmut (Köprübaşı)',
    type: 'delivery',
    startPos: { x: 30, z: 8 },
    targetPos: { x: -150, z: 12 },
    timeLimit: 95,
    rewardCash: 550,
    rewardRespect: 160,
  },
  {
    id: 'uzun_carsi_baharat',
    number: 2,
    title: 'Hatay Manav & Bakkal Tedariki',
    subtitle: '4 mahalleye kasaları bırakıp Uzun Çarşıya dön!',
    giverName: 'Bakkal Ahmet Abi',
    type: 'collect',
    startPos: { x: 47, z: -28 },
    targetPos: { x: 47, z: -28 },
    checkpoints: [
      { x: 106, z: -34 },
      { x: 106, z: 82 },
      { x: -74, z: -12 },
      { x: -116, z: 14 },
    ],
    timeLimit: 135,
    rewardCash: 750,
    rewardRespect: 220,
  },
  {
    id: 'asi_kopru_yaris',
    number: 3,
    title: 'Büyük Antakya Köprüler Yarışı',
    subtitle: 'Asi Nehri köprülerinden geçerek Harbiye Şelalesine bitir!',
    giverName: 'Driftçi Cemil (Meydan)',
    type: 'race',
    startPos: { x: 14, z: 10 },
    targetPos: { x: 48, z: 72 },
    checkpoints: [
      { x: -36, z: 0 },
      { x: -36, z: -60 },
      { x: 20, z: -60 },
      { x: 20, z: 0 },
      { x: 20, z: 60 },
      { x: 20, z: 120 },
    ],
    timeLimit: 110,
    rewardCash: 900,
    rewardRespect: 280,
  },
  {
    id: 'sanayi_kacis',
    number: 4,
    title: 'Otogar - 31 Sanayi Bakım Turu',
    subtitle: 'Otogardan yola çıkıp Kuzey 31 Sanayi Tamirhanesine araç bakımına ulaş!',
    giverName: 'Tamirci İbo',
    type: 'delivery',
    startPos: { x: -102, z: -72 },
    targetPos: { x: 50, z: -127 },
    timeLimit: 110,
    rewardCash: 1250,
    rewardRespect: 420,
  },
];

export const RADIO_STATIONS = [
  { id: 1, name: 'Radyo Asi 93.1', genre: 'Anadolu Synth' },
  { id: 2, name: 'Künefe FM 101.5', genre: 'Hicaz Makam' },
  { id: 3, name: 'Antakya Dalga 88.4', genre: 'Akdeniz Bass' },
  { id: 0, name: 'Radyo Kapalı', genre: 'Sessiz' },
] as const;

export function getDistrictName(x: number, z: number): string {
  for (const m of MOSQUES) {
    const dir = m.facing === 'south' ? 1 : -1;
    const minZ = Math.min(m.z - m.d * 0.5, m.z + dir * (m.d * 0.5 + m.courtyardDepth));
    const maxZ = Math.max(m.z - m.d * 0.5, m.z + dir * (m.d * 0.5 + m.courtyardDepth));
    if (Math.abs(x - m.x) <= m.w * 0.5 + 5 && z >= minZ && z <= maxZ) {
      return m.name;
    }
  }
  for (const lm of CIVIC_LANDMARKS) {
    if (Math.abs(x - lm.x) <= lm.compoundHw && Math.abs(z - lm.z) <= lm.compoundHd) {
      return lm.name;
    }
  }
  for (const r of ROUNDABOUTS) {
    if (Math.hypot(x - r.x, z - r.z) <= r.outerRadius + 2) {
      return r.name;
    }
  }
  for (const s of ENTERABLE_SHOPS) {
    if (Math.abs(x - s.x) <= s.w * 0.52 && Math.abs(z - s.z) <= s.d * 0.55) {
      return s.name;
    }
  }
  if (x >= -14 && x <= 2) return 'Asi Nehri Köprüsü';
  if (x < -640) return 'Kurtuluş & Saraykent';
  if (x < -400 && z > 220) return 'Subaşı & Turunçlu Mahallesi';
  if (x < -400 && z < -220) return 'Küçükdalyan & Kuzeytepe';
  if (x < -400) return 'Çekmece Mahallesi';
  if (x < -190 && z > 130) return 'Sümerler Mahallesi';
  if (x < -190 && z < -130) return 'Aksaray Mahallesi';
  if (x < -140) return 'Hürriyet & Kurtuluş Caddesi';
  if (x < -94) return 'Sümerler & Hatay Otogarı';
  if (x < -14) return z > 40 ? 'Emek Mahallesi' : 'Armutlu Mahallesi';
  if (z < -360 && x > 180) return 'Güzelburç & Narlıca';
  if (z < -240) return 'Serinyol & Odabaşı Mahallesi';
  if (z < -105) return '31 Sanayi Sitesi';
  if (z > 240 && x > 220) return 'Defne & Akasya Mahallesi';
  if (z > 68 && x < 240) return 'Harbiye & Defne';
  if (x > 820) return 'Amanos Etekleri · Orman Bölgesi';
  if (x > 540) return 'Habibi Neccar & Narlıca';
  if (x > 300) return 'Akasya & Esentepe Mahallesi';
  if (x > 138) return 'Kışlasaray Mahallesi';
  if (z < -26 && x > 24) return 'Kemalpaşa · Tarihi Uzun Çarşı';
  return 'Köprübaşı Meydanı';
}

export function isOnBridge(x: number, z: number): BridgeSpec | null {
  for (const b of BRIDGES) {
    if (x >= b.xMin - 4 && x <= b.xMax + 4 && Math.abs(z - b.zCenter) <= b.halfWidth) {
      return b;
    }
  }
  return null;
}

export function isInRiverChannel(x: number, z: number): boolean {
  if (x > RIVER_X_MIN && x < RIVER_X_MAX) {
    for (const b of BRIDGES) {
      if (Math.abs(z - b.zCenter) <= b.halfWidth) return false;
    }
    return true;
  }
  return false;
}

export function getGradePassRawElevation(p: GradePassDef, along: number): number {
  if (along <= p.min || along >= p.max) return 0;
  if (along < p.flatMin) {
    return p.elevation * ((along - p.min) / Math.max(0.01, p.flatMin - p.min));
  }
  if (along <= p.flatMax) {
    return p.elevation;
  }
  return p.elevation * ((p.max - along) / Math.max(0.01, p.max - p.flatMax));
}

const SHOP_PLAZAS: readonly [number, number, number, number][] = [
  [54, -15, 56, 17],
  [46, 16, 40, 17],
  [8.2, 12.2, 8.2, 8.2],
  [106, 44, 24, 18],
  [-64, 44, 26, 16],
  [168, -16, 28, 18],
];

// Fast bounding boxes for early-out in hot height & collision queries
const GP_BOUNDS = GRADE_PASSES.reduce(
  (acc, p) => {
    const x0 = p.axis === 'x' ? p.min : p.coord - p.halfWidth - 0.5;
    const x1 = p.axis === 'x' ? p.max : p.coord + p.halfWidth + 0.5;
    const z0 = p.axis === 'x' ? p.coord - p.halfWidth - 0.5 : p.min;
    const z1 = p.axis === 'x' ? p.coord + p.halfWidth + 0.5 : p.max;
    acc.minX = Math.min(acc.minX, x0);
    acc.maxX = Math.max(acc.maxX, x1);
    acc.minZ = Math.min(acc.minZ, z0);
    acc.maxZ = Math.max(acc.maxZ, z1);
    return acc;
  },
  { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity }
);

const SHOP_BOUNDS = ENTERABLE_SHOPS.reduce(
  (acc, s) => {
    acc.minX = Math.min(acc.minX, s.x - s.w * 0.5);
    acc.maxX = Math.max(acc.maxX, s.x + s.w * 0.5);
    acc.minZ = Math.min(acc.minZ, s.z - s.d * 0.5);
    acc.maxZ = Math.max(acc.maxZ, s.z + s.d * 0.5);
    return acc;
  },
  { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity }
);

const MOSQUE_BOUNDS = MOSQUES.reduce(
  (acc, m) => {
    acc.minX = Math.min(acc.minX, m.x - m.w * 0.5 - 5);
    acc.maxX = Math.max(acc.maxX, m.x + m.w * 0.5 + 5);
    acc.minZ = Math.min(acc.minZ, m.z - m.d - m.courtyardDepth - 5);
    acc.maxZ = Math.max(acc.maxZ, m.z + m.d + m.courtyardDepth + 5);
    return acc;
  },
  { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity }
);

interface UrbanSurfaceBucket {
  civic: number[];
  plaza: number[];
  walkPath: number[];
  park: number[];
  sidewalk: number[];
}

const URBAN_SURFACE_CELL = 64;
const URBAN_SURFACE_GRID = new Map<number, UrbanSurfaceBucket>();
let urbanGridInitialized = false;

function ensureUrbanSurfaceGrid(): void {
  if (urbanGridInitialized) return;
  urbanGridInitialized = true;
  const insertBox = (
    kind: keyof UrbanSurfaceBucket,
    idx: number,
    cxPos: number,
    czPos: number,
    hw: number,
    hd: number
  ) => {
    const minCx = Math.floor((cxPos - hw) / URBAN_SURFACE_CELL);
    const maxCx = Math.floor((cxPos + hw) / URBAN_SURFACE_CELL);
    const minCz = Math.floor((czPos - hd) / URBAN_SURFACE_CELL);
    const maxCz = Math.floor((czPos + hd) / URBAN_SURFACE_CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = (cx + 2048) * 4096 + (cz + 2048);
        let bucket = URBAN_SURFACE_GRID.get(key);
        if (!bucket) {
          bucket = { civic: [], plaza: [], walkPath: [], park: [], sidewalk: [] };
          URBAN_SURFACE_GRID.set(key, bucket);
        }
        bucket[kind].push(idx);
      }
    }
  };
  for (let i = 0; i < CIVIC_LANDMARKS.length; i++) {
    const lm = CIVIC_LANDMARKS[i];
    insertBox('civic', i, lm.x, lm.z, lm.compoundHw * 0.95, lm.compoundHd * 0.95);
  }
  for (let i = 0; i < SHOP_PLAZAS.length; i++) {
    const [px, pz, pw, pd] = SHOP_PLAZAS[i];
    insertBox('plaza', i, px, pz, pw * 0.5, pd * 0.5);
  }
  for (let i = 0; i < PARK_WALK_PATHS.length; i++) {
    const wp = PARK_WALK_PATHS[i];
    insertBox('walkPath', i, wp.x, wp.z, wp.w * 0.5, wp.d * 0.5);
  }
  for (let i = 0; i < PARK_ZONES.length; i++) {
    const pk = PARK_ZONES[i];
    insertBox('park', i, pk.x, pk.z, pk.w * 0.5, pk.d * 0.5);
  }
  for (let i = 0; i < SIDEWALK_BLOCKS.length; i++) {
    const sw = SIDEWALK_BLOCKS[i];
    insertBox('sidewalk', i, sw.x, sw.z, sw.w * 0.5, sw.d * 0.5);
  }
}

export function getUrbanWalkSurfaceHeight(x: number, z: number): number {
  // Ambulance & Fire truck bay pads
  if (
    (Math.abs(x - -272) <= 5.5 && Math.abs(z - 74) <= 7.0) ||
    (Math.abs(x - 406) <= 6.0 && Math.abs(z - 76) <= 7.0)
  ) {
    return 0.105;
  }

  ensureUrbanSurfaceGrid();
  const cx = Math.floor(x / URBAN_SURFACE_CELL);
  const cz = Math.floor(z / URBAN_SURFACE_CELL);
  const bucket = URBAN_SURFACE_GRID.get((cx + 2048) * 4096 + (cz + 2048));
  if (!bucket) return 0;

  for (let i = 0; i < bucket.civic.length; i++) {
    const lm = CIVIC_LANDMARKS[bucket.civic[i]];
    if (Math.abs(x - lm.x) <= lm.compoundHw * 0.95 && Math.abs(z - lm.z) <= lm.compoundHd * 0.95) {
      return 0.095;
    }
  }

  for (let i = 0; i < bucket.plaza.length; i++) {
    const [px, pz, pw, pd] = SHOP_PLAZAS[bucket.plaza[i]];
    if (Math.abs(x - px) <= pw * 0.5 && Math.abs(z - pz) <= pd * 0.5) {
      return 0.09;
    }
  }

  for (let i = 0; i < bucket.walkPath.length; i++) {
    const wp = PARK_WALK_PATHS[bucket.walkPath[i]];
    if (Math.abs(x - wp.x) <= wp.w * 0.5 && Math.abs(z - wp.z) <= wp.d * 0.5) {
      return 0.09;
    }
  }

  for (let i = 0; i < bucket.park.length; i++) {
    const pk = PARK_ZONES[bucket.park[i]];
    if (Math.abs(x - pk.x) <= pk.w * 0.5 && Math.abs(z - pk.z) <= pk.d * 0.5) {
      return 0.065;
    }
  }

  for (let i = 0; i < bucket.sidewalk.length; i++) {
    const sw = SIDEWALK_BLOCKS[bucket.sidewalk[i]];
    if (Math.abs(x - sw.x) <= sw.w * 0.5 && Math.abs(z - sw.z) <= sw.d * 0.5) {
      return 0.04;
    }
  }

  return 0;
}

export function getSurfaceHeightAt(x: number, z: number, refY = 0): number {
  if (x >= GP_BOUNDS.minX && x <= GP_BOUNDS.maxX && z >= GP_BOUNDS.minZ && z <= GP_BOUNDS.maxZ) {
    for (let i = 0; i < GRADE_PASSES.length; i++) {
      const p = GRADE_PASSES[i];
      const along = p.axis === 'x' ? x : z;
      const perp = Math.abs((p.axis === 'x' ? z : x) - p.coord);
      if (along >= p.min && along <= p.max && perp <= p.halfWidth + 0.15) {
        const passH = getGradePassRawElevation(p, along);
        if (p.kind === 'overpass') {
          if (passH < 1.8 && refY < 2.2) return passH;
          if (refY >= 1.65) return passH;
        } else {
          if (passH > -1.5 && refY > -1.8) return passH;
          if (refY <= -1.25) return passH;
        }
      }
    }
  }
  const baseGround = getGroundHeight(x, z);
  if (baseGround !== 0) {
    return baseGround;
  }
  return getUrbanWalkSurfaceHeight(x, z);
}

export function resolveGradePassSideWalls(
  x: number,
  z: number,
  y: number,
  radius: number
): { x: number; z: number; collided: boolean } {
  let nx = x;
  let nz = z;
  let collided = false;

  // River bridge stone side parapets prevent vehicles & pedestrians from clipping off bridge edges into Asi Nehri
  if (y >= -0.4 && nx >= RIVER_X_MIN - 1.5 && nx <= RIVER_X_MAX + 1.5) {
    for (const b of BRIDGES) {
      const signedZ = nz - b.zCenter;
      const absZ = Math.abs(signedZ);
      if (absZ <= b.halfWidth + 1.8) {
        const maxZ = Math.max(0.5, b.halfWidth - radius - 0.08);
        if (absZ > maxZ) {
          nz = b.zCenter + (signedZ >= 0 ? 1 : -1) * maxZ;
          collided = true;
        }
        break;
      }
    }
  }

  for (const p of GRADE_PASSES) {
    const along = p.axis === 'x' ? nx : nz;
    if (along < p.min + 0.4 || along > p.max - 0.4) continue;
    const passH = getGradePassRawElevation(p, along);
    const coord = p.axis === 'x' ? nz : nx;
    const signedPerp = coord - p.coord;
    const absPerp = Math.abs(signedPerp);

    if (p.kind === 'overpass') {
      if (y > 0.7 && passH > 0.7) {
        // Elevated bridge parapet guardrail keeps vehicles/pedestrians on the deck
        const maxPerp = p.halfWidth - radius - 0.15;
        if (absPerp > maxPerp && absPerp < p.halfWidth + 2.2) {
          const clampedCoord = p.coord + (signedPerp >= 0 ? 1 : -1) * Math.max(0.4, maxPerp);
          if (p.axis === 'x') nz = clampedCoord;
          else nx = clampedCoord;
          collided = true;
        }
      } else if (y <= 0.7 && passH > 0.35 && passH < 2.8 && Math.abs(along - p.crossCoord) > 6.8) {
        // Ground-level vehicles/pedestrians cannot clip sideways through overpass ramp concrete abutments
        const minSurfacePerp = p.halfWidth + radius + 0.35;
        if (absPerp < minSurfacePerp) {
          const pushedCoord = p.coord + (signedPerp >= 0 ? 1 : -1) * minSurfacePerp;
          if (p.axis === 'x') nz = pushedCoord;
          else nx = pushedCoord;
          collided = true;
        }
      }

      // Overpass concrete T-pier columns at ground level (only collide below the viaduct deck!)
      const pierCoords = [p.flatMin - 3.5, p.crossCoord - 8.2, p.crossCoord + 8.2, p.flatMax + 3.5];
      for (const pc of pierCoords) {
        const pY = getGradePassRawElevation(p, pc);
        if (pY < 1.8 || y >= pY - 0.45) continue;
        const pierX = p.axis === 'x' ? pc : p.coord;
        const pierZ = p.axis === 'x' ? p.coord : pc;
        const hw = 0.75;
        const closestX = Math.max(pierX - hw, Math.min(nx, pierX + hw));
        const closestZ = Math.max(pierZ - hw, Math.min(nz, pierZ + hw));
        const dx = nx - closestX;
        const dz = nz - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          collided = true;
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = radius - dist + 0.01;
            nx += (dx / dist) * push;
            nz += (dz / dist) * push;
          } else {
            nx += nx >= pierX ? hw + radius : -(hw + radius);
          }
        }
      }
    } else if (p.kind === 'underpass') {
      if (y < -0.5 && passH < -0.5) {
        // Inside underpass tunnel / ramp retaining walls
        const maxPerp = p.halfWidth - radius - 0.15;
        if (absPerp > maxPerp) {
          const clampedCoord = p.coord + (signedPerp >= 0 ? 1 : -1) * Math.max(0.4, maxPerp);
          if (p.axis === 'x') nz = clampedCoord;
          else nx = clampedCoord;
          collided = true;
        }
      } else if (y >= -0.5 && passH < -0.35 && Math.abs(along - p.crossCoord) > 6.8) {
        // Surface actors outside the cross-road bridge deck cannot drop sideways into the open dal-çık ramp!
        const minSurfacePerp = p.halfWidth + radius + 0.45;
        if (absPerp < minSurfacePerp) {
          const pushedCoord = p.coord + (signedPerp >= 0 ? 1 : -1) * minSurfacePerp;
          if (p.axis === 'x') nz = pushedCoord;
          else nx = pushedCoord;
          collided = true;
        }
      }
    }
  }

  return { x: nx, z: nz, collided };
}

export function getGroundHeight(x: number, z: number): number {
  if (x >= RIVER_X_MIN - 2.6 && x <= RIVER_X_MAX + 2.6) {
    for (let i = 0; i < BRIDGES.length; i++) {
      const b = BRIDGES[i];
      if (Math.abs(z - b.zCenter) <= b.halfWidth) {
        if (x >= RIVER_X_MIN && x <= RIVER_X_MAX) {
          return b.deckHeight;
        }
        if (x >= RIVER_X_MIN - 2.5 && x < RIVER_X_MIN) {
          const t = Math.max(0, Math.min(1, (x - (RIVER_X_MIN - 2.5)) / 2.5));
          return t * b.deckHeight;
        }
        if (x > RIVER_X_MAX && x <= RIVER_X_MAX + 2.5) {
          const t = Math.max(0, Math.min(1, (RIVER_X_MAX + 2.5 - x) / 2.5));
          return t * b.deckHeight;
        }
      }
    }
    if (x > RIVER_X_MIN && x < RIVER_X_MAX) {
      return -1.45;
    }
  }

  if (x < SEA_X_START + 9) {
    const t = Math.min(1, (SEA_X_START + 9 - x) / 26);
    return -t * 1.4;
  }

  if (x > MOUNTAIN_X_START) {
    const dx = x - MOUNTAIN_X_START;
    const wave = Math.sin(z * 0.06) * 1.8 + Math.cos(z * 0.03) * 2.4;
    return Math.max(0, dx * 0.36 + wave * Math.min(1, dx / 25));
  }

  if (x > 64 && x < 110 && z > 88 && z < 120) {
    const t = Math.min(1, (x - 64) / 36) * Math.min(1, (z - 88) / 32);
    return t * 1.4;
  }

  if (x >= SHOP_BOUNDS.minX && x <= SHOP_BOUNDS.maxX && z >= SHOP_BOUNDS.minZ && z <= SHOP_BOUNDS.maxZ) {
    for (let i = 0; i < ENTERABLE_SHOPS.length; i++) {
      const s = ENTERABLE_SHOPS[i];
      if (Math.abs(x - s.x) <= s.w * 0.5 && Math.abs(z - s.z) <= s.d * 0.5) {
        return 0.12;
      }
    }
  }

  if (x >= MOSQUE_BOUNDS.minX && x <= MOSQUE_BOUNDS.maxX && z >= MOSQUE_BOUNDS.minZ && z <= MOSQUE_BOUNDS.maxZ) {
    for (let i = 0; i < MOSQUES.length; i++) {
      const m = MOSQUES[i];
      if (Math.abs(x - m.x) <= m.w * 0.5 - 0.8 && Math.abs(z - m.z) <= m.d * 0.5 - 0.8) {
        return 0.275; // Top of prayer carpet
      }
      if (Math.abs(x - m.x) <= m.w * 0.5 && Math.abs(z - m.z) <= m.d * 0.5) {
        return 0.26; // Prayer hall marble floor
      }
      const frontDir = m.facing === 'south' ? 1 : -1;
      const courtLen = m.d + m.courtyardDepth + 3.5;
      const courtCenterZ = m.z + frontDir * (m.courtyardDepth * 0.45);
      if (Math.abs(x - m.x) <= m.w * 0.5 + 4.75 && Math.abs(z - courtCenterZ) <= courtLen * 0.5) {
        return 0.16; // Mosque courtyard & abdesthane stone slab
      }
    }
  }

  return 0;
}

const _candBuf: BuildingCollider[] = [];
let _colliderQueryStamp = 1;

function queryDefaultBuildingGrid(x: number, z: number, queryMargin: number): BuildingCollider[] {
  _candBuf.length = 0;
  _colliderQueryStamp = (_colliderQueryStamp + 1) & 0x7fffffff;
  if (_colliderQueryStamp === 0) {
    COLLIDER_SEEN_STAMP.fill(0);
    _colliderQueryStamp = 1;
  }
  const stamp = _colliderQueryStamp;
  const minCx = Math.floor((x - queryMargin) / COLLISION_CELL_SIZE);
  const maxCx = Math.floor((x + queryMargin) / COLLISION_CELL_SIZE);
  const minCz = Math.floor((z - queryMargin) / COLLISION_CELL_SIZE);
  const maxCz = Math.floor((z + queryMargin) / COLLISION_CELL_SIZE);
  for (let cx = minCx; cx <= maxCx; cx++) {
    const base = (cx + 2048) * 4096;
    for (let cz = minCz; cz <= maxCz; cz++) {
      const bucket = DEFAULT_INDEX_GRID.get(base + cz + 2048);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const idx = bucket[i];
        if (COLLIDER_SEEN_STAMP[idx] !== stamp) {
          COLLIDER_SEEN_STAMP[idx] = stamp;
          _candBuf.push(ALL_GRID_COLLIDERS[idx]);
        }
      }
    }
  }
  return _candBuf;
}

export function resolveCircleBuildingCollisions(
  pos: Vec2,
  radius: number,
  buildings: BuildingCollider[] = BUILDINGS
): { x: number; z: number; collided: boolean } {
  let x = pos.x;
  let z = pos.z;
  let collided = false;

  const queryMargin = radius + 2.2;
  const candidates = buildings === BUILDINGS ? queryDefaultBuildingGrid(x, z, queryMargin) : buildings;

  // 3 iterative passes eliminate multi-wall corner clipping & interior penetration
  for (let pass = 0; pass < 3; pass++) {
    let passMoved = false;
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      const halfW = b.w * 0.5;
      const halfD = b.d * 0.5;
      const closestX = Math.max(b.x - halfW, Math.min(x, b.x + halfW));
      const closestZ = Math.max(b.z - halfD, Math.min(z, b.z + halfD));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        collided = true;
        passMoved = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist + 0.004;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          const overlapX = halfW + radius - Math.abs(x - b.x);
          const overlapZ = halfD + radius - Math.abs(z - b.z);
          if (overlapX < overlapZ) {
            x += x >= b.x ? overlapX : -overlapX;
          } else {
            z += z >= b.z ? overlapZ : -overlapZ;
          }
        }
      }
    }

    // Circular Roundabout Center Island Exclusion (Atatürk Heykeli & Honda Kavşağı)
    for (const rb of ROUNDABOUTS) {
      const dx = x - rb.x;
      const dz = z - rb.z;
      const minR = rb.islandRadius + radius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minR * minR) {
        collided = true;
        passMoved = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          x = rb.x + (dx / dist) * minR;
          z = rb.z + (dz / dist) * minR;
        } else {
          x = rb.x + minR;
        }
      }
    }

    if (x < WORLD_MIN_X + radius) {
      x = WORLD_MIN_X + radius;
      collided = true;
      passMoved = true;
    }
    if (x > WORLD_MAX_X - radius) {
      x = WORLD_MAX_X - radius;
      collided = true;
      passMoved = true;
    }
    if (z < WORLD_MIN_Z + radius) {
      z = WORLD_MIN_Z + radius;
      collided = true;
      passMoved = true;
    }
    if (z > WORLD_MAX_Z - radius) {
      z = WORLD_MAX_Z - radius;
      collided = true;
      passMoved = true;
    }

    if (!passMoved) break;
  }

  return { x, z, collided };
}

export function resolveVehicleHullBuildingCollisions(
  pos: Vec2,
  yaw: number,
  length: number,
  width: number,
  buildings: BuildingCollider[] = BUILDINGS
): { x: number; z: number; collided: boolean; nx: number; nz: number } {
  const hullRadius = Math.max(0.75, width * 0.48);
  const offset = Math.max(0.4, length * 0.28);
  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);

  let x = pos.x;
  let z = pos.z;
  let collided = false;
  const startX = pos.x;
  const startZ = pos.z;

  const queryMargin = offset + hullRadius + 2.4;
  const candidates = buildings === BUILDINGS ? queryDefaultBuildingGrid(x, z, queryMargin) : buildings;

  const hullOffsets = [0, offset, -offset];
  for (let pass = 0; pass < 3; pass++) {
    let passMoved = false;
    for (const hOff of hullOffsets) {
      let sx = x + fwdX * hOff;
      let sz = z + fwdZ * hOff;
      let shiftX = 0;
      let shiftZ = 0;

      for (let bi = 0; bi < candidates.length; bi++) {
        const b = candidates[bi];
        const halfW = b.w * 0.5;
        const halfD = b.d * 0.5;
        const closestX = Math.max(b.x - halfW, Math.min(sx, b.x + halfW));
        const closestZ = Math.max(b.z - halfD, Math.min(sz, b.z + halfD));
        const dx = sx - closestX;
        const dz = sz - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < hullRadius * hullRadius) {
          collided = true;
          passMoved = true;
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = hullRadius - dist + 0.005;
            const px = (dx / dist) * push;
            const pz = (dz / dist) * push;
            sx += px;
            sz += pz;
            shiftX += px;
            shiftZ += pz;
          } else {
            const overlapX = halfW + hullRadius - Math.abs(sx - b.x);
            const overlapZ = halfD + hullRadius - Math.abs(sz - b.z);
            if (overlapX < overlapZ) {
              const px = sx >= b.x ? overlapX : -overlapX;
              sx += px;
              shiftX += px;
            } else {
              const pz = sz >= b.z ? overlapZ : -overlapZ;
              sz += pz;
              shiftZ += pz;
            }
          }
        }
      }

      for (const rb of ROUNDABOUTS) {
        const dx = sx - rb.x;
        const dz = sz - rb.z;
        const minR = rb.islandRadius + hullRadius;
        const distSq = dx * dx + dz * dz;
        if (distSq < minR * minR) {
          collided = true;
          passMoved = true;
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const px = rb.x + (dx / dist) * minR - sx;
            const pz = rb.z + (dz / dist) * minR - sz;
            sx += px;
            sz += pz;
            shiftX += px;
            shiftZ += pz;
          } else {
            sx += minR;
            shiftX += minR;
          }
        }
      }

      if (sx < WORLD_MIN_X + hullRadius) {
        const px = WORLD_MIN_X + hullRadius - sx;
        shiftX += px;
        collided = true;
        passMoved = true;
      } else if (sx > WORLD_MAX_X - hullRadius) {
        const px = WORLD_MAX_X - hullRadius - sx;
        shiftX += px;
        collided = true;
        passMoved = true;
      }
      if (sz < WORLD_MIN_Z + hullRadius) {
        const pz = WORLD_MIN_Z + hullRadius - sz;
        shiftZ += pz;
        collided = true;
        passMoved = true;
      } else if (sz > WORLD_MAX_Z - hullRadius) {
        const pz = WORLD_MAX_Z - hullRadius - sz;
        shiftZ += pz;
        collided = true;
        passMoved = true;
      }

      x += shiftX;
      z += shiftZ;
    }
    if (!passMoved) break;
  }

  const moveX = x - startX;
  const moveZ = z - startZ;
  const moveLen = Math.hypot(moveX, moveZ);
  return {
    x,
    z,
    collided,
    nx: moveLen > 0.0001 ? moveX / moveLen : 0,
    nz: moveLen > 0.0001 ? moveZ / moveLen : 0,
  };
}

export const CAFE_CLUSTERS: CafeClusterDef[] = [
  {
    id: 'koprubasi_kunefe_teras',
    name: 'Köprübaşı Künefe Terası',
    tables: [
      { x: 31.5, z: 14.0, umbrellaColor: 0xb91c1c, hasFood: true },
      { x: 35.5, z: 14.0, umbrellaColor: 0xd97706, hasFood: true },
      { x: 33.5, z: 19.5, umbrellaColor: 0xb91c1c, hasFood: true },
    ],
  },
  {
    id: 'asi_cay_ocagi_teras',
    name: 'Asi Çay Ocağı',
    tables: [
      { x: 64.5, z: -32.5, umbrellaColor: 0x15803d, hasFood: false },
      { x: 70.5, z: -32.5, umbrellaColor: 0x15803d, hasFood: true },
      { x: 67.5, z: -26.5, umbrellaColor: 0xb91c1c, hasFood: false },
    ],
  },
  {
    id: 'hatay_doner_teras',
    name: 'Hatay Döner & Humus Terası',
    tables: [
      { x: 54.0, z: 38.0, umbrellaColor: 0xc92a2a, hasFood: true },
      { x: 54.0, z: 44.0, umbrellaColor: 0xd97706, hasFood: true },
    ],
  },
  {
    id: 'harbiye_selale_cay',
    name: 'Harbiye Şelale Çay Evi',
    tables: [
      { x: 38.0, z: 75.5, umbrellaColor: 0x15803d, hasFood: false },
      { x: 56.5, z: 75.5, umbrellaColor: 0x15803d, hasFood: true },
      { x: 48.0, z: 71.5, umbrellaColor: 0x0284c7, hasFood: false },
    ],
  },
  {
    id: 'armutlu_cay_bahcesi',
    name: 'Armutlu Çay & Künefe Bahçesi',
    tables: [
      { x: -56.0, z: -12.0, umbrellaColor: 0xb91c1c, hasFood: true },
      { x: -64.0, z: -12.0, umbrellaColor: 0xd97706, hasFood: false },
    ],
  },
  {
    id: 'hurriyet_kordon_kahve',
    name: 'Hürriyet Kordon Kahvesi',
    tables: [
      { x: -158.0, z: 27.5, umbrellaColor: 0x0284c7, hasFood: false },
      { x: -158.0, z: 33.5, umbrellaColor: 0x0284c7, hasFood: true },
    ],
  },
  {
    id: 'asi_kordon_eglence',
    name: 'Asi Kordon Çay & Eğlence Terası',
    tables: [
      { x: -24.5, z: 18.0, umbrellaColor: 0xe11d48, hasFood: true },
      { x: -24.5, z: 24.5, umbrellaColor: 0x0284c7, hasFood: false },
    ],
  },
  {
    id: 'kislasaray_lounge',
    name: 'Kışlasaray Meydan Kafe',
    tables: [
      { x: 156.0, z: -14.0, umbrellaColor: 0xea580c, hasFood: true },
      { x: 156.0, z: -20.0, umbrellaColor: 0xd97706, hasFood: false },
    ],
  },
];

const URBAN_ENV = generateUrbanSidewalksAndProps();
export const SIDEWALK_BLOCKS = URBAN_ENV.sidewalkBlocks;
export const PARK_ZONES = URBAN_ENV.parkZones;
export const PARK_WALK_PATHS = URBAN_ENV.walkPaths;
export const PARK_BENCHES = URBAN_ENV.benches;
export const WOODEN_GAZEBOS = URBAN_ENV.gazebos;
export const TRASH_BINS = URBAN_ENV.trashBins;
export const PARK_TREES = URBAN_ENV.trees;
export const STATIC_PROP_COLLIDERS = URBAN_ENV.propColliders;

export const BUILDINGS: BuildingCollider[] = [
  ...CORE_BUILDINGS,
  ...EXPANDED_CITY_BUILDINGS,
  ...ENTERABLE_SHOPS.flatMap(createShopWallColliders),
  ...MOSQUES.flatMap(createMosqueColliders),
  ...createUzunCarsiGateColliders(),
];

// Spatial Hash Grid (64m cells) so collision resolution stays O(1) & zero-GC across buildings AND static park/street props!
const COLLISION_CELL_SIZE = 64;
const DEFAULT_INDEX_GRID = new Map<number, number[]>();
const ALL_GRID_COLLIDERS: BuildingCollider[] = [];
const REGISTERED_COLLIDER_IDS = new Set<string>();

function insertColliderIntoGrid(b: BuildingCollider) {
  if (REGISTERED_COLLIDER_IDS.has(b.id)) return;
  REGISTERED_COLLIDER_IDS.add(b.id);
  const idx = ALL_GRID_COLLIDERS.length;
  ALL_GRID_COLLIDERS.push(b);
  const minCx = Math.floor((b.x - b.w * 0.5) / COLLISION_CELL_SIZE);
  const maxCx = Math.floor((b.x + b.w * 0.5) / COLLISION_CELL_SIZE);
  const minCz = Math.floor((b.z - b.d * 0.5) / COLLISION_CELL_SIZE);
  const maxCz = Math.floor((b.z + b.d * 0.5) / COLLISION_CELL_SIZE);
  for (let cx = minCx; cx <= maxCx; cx++) {
    const base = (cx + 2048) * 4096;
    for (let cz = minCz; cz <= maxCz; cz++) {
      const key = base + cz + 2048;
      let bucket = DEFAULT_INDEX_GRID.get(key);
      if (!bucket) {
        bucket = [];
        DEFAULT_INDEX_GRID.set(key, bucket);
      }
      bucket.push(idx);
    }
  }
}

for (const b of [...BUILDINGS, ...STATIC_PROP_COLLIDERS]) {
  insertColliderIntoGrid(b);
}
const COLLIDER_SEEN_STAMP = new Int32Array(ALL_GRID_COLLIDERS.length);

export const CAFE_SEATS: CafeSeatDef[] = CAFE_CLUSTERS.flatMap((cluster) =>
  cluster.tables.flatMap((tbl, tIdx) => {
    const offsets: [number, number, number][] = [
      [0, -1.25, 0],
      [0, 1.25, Math.PI],
      [-1.25, 0, Math.PI * 0.5],
      [1.25, 0, -Math.PI * 0.5],
    ];
    return offsets.map(([ox, oz, faceYaw], sIdx) => ({
      id: `${cluster.id}_t${tIdx}_s${sIdx}`,
      cafeId: cluster.id,
      cafeName: cluster.name,
      tablePos: { x: tbl.x, z: tbl.z },
      seatPos: { x: tbl.x + ox, z: tbl.z + oz },
      faceYaw,
      hasFood: tbl.hasFood,
    }));
  })
);

export function getStreetName(x: number, z: number): string {
  let bestName = 'Atatürk Caddesi';
  let bestDist = Infinity;
  for (const r of ROADS) {
    if (r.axis === 'x') {
      if (x >= r.min - 8 && x <= r.max + 8) {
        const d = Math.abs(z - r.coord);
        if (d < bestDist) {
          bestDist = d;
          bestName = r.name;
        }
      }
    } else {
      if (z >= r.min - 8 && z <= r.max + 8) {
        const d = Math.abs(x - r.coord);
        if (d < bestDist) {
          bestDist = d;
          bestName = r.name;
        }
      }
    }
  }
  return bestName;
}

export function getRoadSpeedLimitKmh(x: number, z: number): 30 | 50 | 70 {
  let bestLimit: 30 | 50 | 70 = 50;
  let bestDist = Infinity;
  for (const r of ROADS) {
    if (r.axis === 'x') {
      if (x >= r.min - 8 && x <= r.max + 8) {
        const d = Math.abs(z - r.coord);
        if (d < bestDist) {
          bestDist = d;
          bestLimit = r.speedLimitKmh;
        }
      }
    } else {
      if (z >= r.min - 8 && z <= r.max + 8) {
        const d = Math.abs(x - r.coord);
        if (d < bestDist) {
          bestDist = d;
          bestLimit = r.speedLimitKmh;
        }
      }
    }
  }
  return bestLimit;
}

export function isPointOnAsphaltRoad(x: number, z: number, margin = 0): boolean {
  for (const rb of ROUNDABOUTS) {
    const dist = Math.hypot(x - rb.x, z - rb.z);
    if (dist < rb.islandRadius + Math.max(0, margin)) {
      return false;
    }
    if (dist <= rb.outerRadius - margin) {
      return true;
    }
  }
  for (const r of ROADS) {
    const effHalf = Math.max(0.5, r.halfWidth - margin);
    if (r.axis === 'x') {
      if (x >= r.min && x <= r.max && Math.abs(z - r.coord) <= effHalf) return true;
    } else {
      if (z >= r.min && z <= r.max && Math.abs(x - r.coord) <= effHalf) return true;
    }
  }
  return false;
}
