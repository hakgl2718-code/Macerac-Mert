import {
  ALL_ROAD_CROSSINGS,
  BUILDINGS,
  MISSIONS,
  MissionDef,
  RIVER_X_MAX,
  RIVER_X_MIN,
  ROADS,
  ROUNDABOUTS,
  TRAFFIC_INTERSECTIONS,
  UNDERPASSES,
  Vec2,
  VehicleSpec,
  getGradePassRawElevation,
  isInRiverChannel,
  isPointOnAsphaltRoad,
  resolveCircleBuildingCollisions,
  resolveVehicleHullBuildingCollisions,
} from './worldData';

// Precomputed zero-GC spatial grids for crossings, signals, and roads
const SENSOR_CELL = 32;
const CROSSING_GRID = new Map<number, number[]>();
for (let i = 0; i < ALL_ROAD_CROSSINGS.length; i++) {
  const c = ALL_ROAD_CROSSINGS[i];
  const cx = Math.floor(c.x / SENSOR_CELL) + 2048;
  const cz = Math.floor(c.z / SENSOR_CELL) + 2048;
  const key = cx * 4096 + cz;
  let arr = CROSSING_GRID.get(key);
  if (!arr) {
    arr = [];
    CROSSING_GRID.set(key, arr);
  }
  arr.push(i);
}

const INTERSECTION_GRID = new Map<number, number[]>();
for (let i = 0; i < TRAFFIC_INTERSECTIONS.length; i++) {
  const t = TRAFFIC_INTERSECTIONS[i];
  const cx = Math.floor(t.x / SENSOR_CELL) + 2048;
  const cz = Math.floor(t.z / SENSOR_CELL) + 2048;
  const key = cx * 4096 + cz;
  let arr = INTERSECTION_GRID.get(key);
  if (!arr) {
    arr = [];
    INTERSECTION_GRID.set(key, arr);
  }
  arr.push(i);
}

const ROAD_CELL = 64;
const ROAD_BINS = new Map<number, number[]>();
for (let i = 0; i < ROADS.length; i++) {
  const r = ROADS[i];
  const pad = r.halfWidth + 2.5;
  const minX = r.axis === 'x' ? r.min - 2 : r.coord - pad;
  const maxX = r.axis === 'x' ? r.max + 2 : r.coord + pad;
  const minZ = r.axis === 'z' ? r.min - 2 : r.coord - pad;
  const maxZ = r.axis === 'z' ? r.max + 2 : r.coord + pad;
  const cx0 = Math.floor(minX / ROAD_CELL) + 2048;
  const cx1 = Math.floor(maxX / ROAD_CELL) + 2048;
  const cz0 = Math.floor(minZ / ROAD_CELL) + 2048;
  const cz1 = Math.floor(maxZ / ROAD_CELL) + 2048;
  for (let cx = cx0; cx <= cx1; cx++) {
    for (let cz = cz0; cz <= cz1; cz++) {
      const key = cx * 4096 + cz;
      let arr = ROAD_BINS.get(key);
      if (!arr) {
        arr = [];
        ROAD_BINS.set(key, arr);
      }
      arr.push(i);
    }
  }
}

const _pairGrid = new Map<number, number[]>();
const _pairBuckets: number[][] = [];
const _pairActiveKeys: number[] = [];

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface RankInfo {
  title: string;
  minRespect: number;
  nextTitle: string | null;
  nextRespect: number | null;
}

export const RANKS: RankInfo[] = [
  { title: 'Antakya Çırağı', minRespect: 0, nextTitle: 'Köprübaşı Kalfası', nextRespect: 150 },
  { title: 'Köprübaşı Kalfası', minRespect: 150, nextTitle: 'Uzun Çarşı Ustası', nextRespect: 350 },
  { title: 'Uzun Çarşı Ustası', minRespect: 350, nextTitle: 'Antakya Abisi', nextRespect: 650 },
  { title: 'Antakya Abisi', minRespect: 650, nextTitle: 'Hatay Efsanesi', nextRespect: 1000 },
  { title: 'Hatay Efsanesi', minRespect: 1000, nextTitle: null, nextRespect: null },
];

export function getRankForRespect(respect: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (respect >= r.minRespect) {
      current = r;
    }
  }
  return current;
}

export interface VehiclePhysicsState {
  x: number;
  z: number;
  yaw: number; // 0 = facing +Z, Math.PI/2 = +X
  vx: number;
  vz: number;
  speed: number; // forward signed speed
  steerAngle: number;
  hp: number;
  maxHp: number;
}

export interface VehicleControlInput {
  throttle: number; // -1..1
  steer: number; // -1 (right) .. +1 (left)
  handbrake: boolean;
  brake?: boolean; // Smooth AI/city brake that stops at 0 instead of reversing
}

export function stepVehiclePhysics(
  state: VehiclePhysicsState,
  spec: VehicleSpec,
  input: VehicleControlInput,
  dt: number
): { next: VehiclePhysicsState; impactForce: number; drifting: boolean } {
  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  const fwdX = Math.sin(state.yaw);
  const fwdZ = Math.cos(state.yaw);
  const rightX = Math.cos(state.yaw);
  const rightZ = -Math.sin(state.yaw);

  let forwardVel = state.vx * fwdX + state.vz * fwdZ;
  let lateralVel = state.vx * rightX + state.vz * rightZ;

  // Acceleration / braking
  if (input.brake) {
    // Smooth, firm braking down to 0 (never reverses)
    const decel = Math.max(spec.accel * 1.45, 28) * clampedDt;
    if (Math.abs(forwardVel) <= decel) {
      forwardVel = 0;
    } else {
      forwardVel -= Math.sign(forwardVel) * decel;
    }
  } else if (input.throttle > 0) {
    forwardVel += input.throttle * spec.accel * clampedDt;
  } else if (input.throttle < 0) {
    if (forwardVel > 1.5) {
      // Strong braking
      forwardVel += input.throttle * spec.accel * 1.55 * clampedDt;
    } else {
      // Reverse
      forwardVel += input.throttle * spec.accel * 0.62 * clampedDt;
    }
  } else {
    // Natural rolling drag
    forwardVel *= Math.exp(-1.4 * clampedDt);
  }

  if (input.handbrake) {
    forwardVel *= Math.exp(-3.4 * clampedDt);
  }

  const maxRev = -spec.maxSpeed * 0.42;
  forwardVel = Math.max(maxRev, Math.min(spec.maxSpeed, forwardVel));

  // Speed-sensitive steering: crisp at city speeds, stable at top speed
  const absSpeed = Math.abs(forwardVel);
  const speedFactor = Math.min(1, absSpeed / 4.0) / (1 + absSpeed * 0.016);
  const dirSign = forwardVel >= -0.2 ? 1 : -1;
  const targetSteer = input.steer * 0.48;
  const steerAngle = state.steerAngle + (targetSteer - state.steerAngle) * Math.min(1, clampedDt * 12);
  const yawRate = input.steer * spec.turnSpeed * speedFactor * dirSign * (input.handbrake ? 1.32 : 1.0);
  const yaw = state.yaw + yawRate * clampedDt;

  // Higher lateral tire grip keeps vehicles planted and off sidewalks
  const activeGrip = input.handbrake ? spec.grip * 0.38 : spec.grip * 1.55;
  lateralVel *= Math.exp(-activeGrip * clampedDt);

  const nFwdX = Math.sin(yaw);
  const nFwdZ = Math.cos(yaw);
  const nRightX = Math.cos(yaw);
  const nRightZ = -Math.sin(yaw);

  let vx = nFwdX * forwardVel + nRightX * lateralVel;
  let vz = nFwdZ * forwardVel + nRightZ * lateralVel;

  const rawX = state.x + vx * clampedDt;
  const rawZ = state.z + vz * clampedDt;

  const prevSpeed = Math.hypot(vx, vz);
  const col = resolveVehicleHullBuildingCollisions({ x: rawX, z: rawZ }, yaw, spec.length, spec.width, BUILDINGS);
  let x = col.x;
  let z = col.z;
  let impactForce = 0;

  if (col.collided) {
    impactForce = prevSpeed;
    const vn = vx * col.nx + vz * col.nz;
    if (vn < 0) {
      vx -= col.nx * vn * 1.08;
      vz -= col.nz * vn * 1.08;
    }
    vx *= 0.84;
    vz *= 0.84;
    forwardVel = vx * nFwdX + vz * nFwdZ;
    lateralVel = vx * nRightX + vz * nRightZ;
  }

  // Prevent driving into deep Asi River off-bridge
  if (isInRiverChannel(x, z)) {
    // Push back toward nearest river bank
    if (Math.abs(x - -14) < Math.abs(x - 2)) {
      x = -14.2;
    } else {
      x = 2.2;
    }
    impactForce = Math.max(impactForce, prevSpeed * 0.8);
    vx *= -0.25;
    vz *= 0.4;
  }

  const drifting = Math.abs(lateralVel) > 2.4 && prevSpeed > 6;

  return {
    next: {
      x,
      z,
      yaw,
      vx,
      vz,
      speed: forwardVel,
      steerAngle,
      hp: Math.max(0, state.hp - (impactForce > 14 ? (impactForce - 12) * 1.4 : 0)),
      maxHp: state.maxHp,
    },
    impactForce,
    drifting,
  };
}

export interface WantedState {
  stars: number; // 0..5
  heat: number; // 0..100
  cooldownTimer: number; // seconds without crime before decay
}

export function addWantedCrime(state: WantedState, crimeHeat: number): WantedState {
  const heat = Math.min(100, state.heat + crimeHeat);
  let stars = state.stars;
  if (heat >= 85) stars = Math.max(stars, 5);
  else if (heat >= 62) stars = Math.max(stars, 4);
  else if (heat >= 40) stars = Math.max(stars, 3);
  else if (heat >= 22) stars = Math.max(stars, 2);
  else if (heat >= 8) stars = Math.max(stars, 1);

  return {
    stars,
    heat,
    cooldownTimer: 12,
  };
}

export function tickWantedDecay(state: WantedState, dt: number): WantedState {
  if (state.stars === 0 && state.heat <= 0) return state;
  if (state.cooldownTimer > 0) {
    return {
      ...state,
      cooldownTimer: Math.max(0, state.cooldownTimer - dt),
    };
  }
  const nextHeat = Math.max(0, state.heat - dt * 6.5);
  let nextStars = 0;
  if (nextHeat >= 85) nextStars = 5;
  else if (nextHeat >= 62) nextStars = 4;
  else if (nextHeat >= 40) nextStars = 3;
  else if (nextHeat >= 22) nextStars = 2;
  else if (nextHeat >= 8) nextStars = 1;

  return {
    stars: nextStars,
    heat: nextHeat,
    cooldownTimer: 0,
  };
}

export function clearWantedState(): WantedState {
  return { stars: 0, heat: 0, cooldownTimer: 0 };
}

export interface ActiveMissionState {
  mission: MissionDef;
  timeRemaining: number;
  collectedIndices: number[];
  stage: 'active' | 'returning';
}

export function startMission(missionId: string): ActiveMissionState | null {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) return null;
  return {
    mission,
    timeRemaining: mission.timeLimit,
    collectedIndices: [],
    stage: 'active',
  };
}

export function updateMissionProgress(
  active: ActiveMissionState,
  playerPos: Vec2,
  dt: number
): {
  next: ActiveMissionState | null;
  status: 'ongoing' | 'checkpoint_hit' | 'completed' | 'failed_timeout';
} {
  const nextTime = active.timeRemaining - dt;
  if (nextTime <= 0) {
    return { next: null, status: 'failed_timeout' };
  }

  const m = active.mission;
  const hitRadius = 6.5;

  if (m.type === 'collect' && m.checkpoints && active.stage === 'active') {
    const newlyCollected = [...active.collectedIndices];
    let hit = false;
    m.checkpoints.forEach((cp, idx) => {
      if (!newlyCollected.includes(idx)) {
        const d = Math.hypot(playerPos.x - cp.x, playerPos.z - cp.z);
        if (d <= hitRadius) {
          newlyCollected.push(idx);
          hit = true;
        }
      }
    });
    const allCollected = newlyCollected.length >= m.checkpoints.length;
    return {
      next: {
        ...active,
        timeRemaining: nextTime,
        collectedIndices: newlyCollected,
        stage: allCollected ? 'returning' : 'active',
      },
      status: hit ? 'checkpoint_hit' : 'ongoing',
    };
  }

  if (m.type === 'race' && m.checkpoints && active.stage === 'active') {
    const nextIdx = active.collectedIndices.length;
    if (nextIdx < m.checkpoints.length) {
      const cp = m.checkpoints[nextIdx];
      const d = Math.hypot(playerPos.x - cp.x, playerPos.z - cp.z);
      if (d <= 7.2) {
        const updated = [...active.collectedIndices, nextIdx];
        const finishedCps = updated.length >= m.checkpoints.length;
        return {
          next: {
            ...active,
            timeRemaining: nextTime,
            collectedIndices: updated,
            stage: finishedCps ? 'returning' : 'active',
          },
          status: 'checkpoint_hit',
        };
      }
      return {
        next: { ...active, timeRemaining: nextTime },
        status: 'ongoing',
      };
    }
  }

  // Delivery, escape, or returning stage -> check targetPos
  const distToTarget = Math.hypot(playerPos.x - m.targetPos.x, playerPos.z - m.targetPos.z);
  if (distToTarget <= hitRadius) {
    return { next: null, status: 'completed' };
  }

  return {
    next: { ...active, timeRemaining: nextTime },
    status: 'ongoing',
  };
}

export type NpcRole = 'civilian_cruiser' | 'police_pursuer' | 'street_vendor';

export interface NpcDecisionInput {
  role: NpcRole;
  npcPos: Vec2;
  playerPos: Vec2;
  wantedStars: number;
  hp: number;
}

export function chooseNpcBehavior(
  input: NpcDecisionInput
): 'patrol' | 'pursue' | 'ram_telegraph' | 'flee' | 'tend_stall' {
  const dist = Math.hypot(input.playerPos.x - input.npcPos.x, input.playerPos.z - input.npcPos.z);

  if (input.role === 'street_vendor') {
    return dist < 5 && input.wantedStars >= 3 ? 'flee' : 'tend_stall';
  }

  if (input.role === 'police_pursuer') {
    if (input.wantedStars <= 0) return 'patrol';
    if (dist < 11) return 'ram_telegraph';
    return 'pursue';
  }

  // civilian_cruiser
  if (input.hp < 50 && dist < 14) return 'flee';
  return 'patrol';
}

export interface JoystickOutput {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  normX: number;
  normY: number;
}

export function computeJoystickVector(dx: number, dy: number, maxRadius: number): JoystickOutput {
  if (maxRadius <= 0) {
    return { moveX: 0, moveZ: 0, sprint: false, normX: 0, normY: 0 };
  }
  const dist = Math.hypot(dx, dy);
  if (dist < maxRadius * 0.14) {
    return { moveX: 0, moveZ: 0, sprint: false, normX: 0, normY: 0 };
  }
  const clamped = Math.min(dist, maxRadius);
  const scale = clamped / dist;
  const normX = (dx * scale) / maxRadius;
  const normY = (dy * scale) / maxRadius;
  const magnitude = clamped / maxRadius;

  return {
    moveX: normX,
    moveZ: -normY, // Upward drag (-Y) moves forward (+Z)
    sprint: magnitude >= 0.78,
    normX,
    normY,
  };
}

export function stepAngleSmooth(current: number, target: number, rate: number, dt: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, rate * Math.max(0, dt));
}

export function computeCameraRelativeMove(
  moveX: number,
  moveZ: number,
  camOrbitYaw: number
): { dirX: number; dirZ: number; mag: number } {
  const fwdX = Math.sin(camOrbitYaw);
  const fwdZ = Math.cos(camOrbitYaw);
  const rightX = -fwdZ;
  const rightZ = fwdX;
  const rawX = fwdX * moveZ + rightX * moveX;
  const rawZ = fwdZ * moveZ + rightZ * moveX;
  const mag = Math.hypot(rawX, rawZ);
  if (mag < 0.001) {
    return { dirX: 0, dirZ: 0, mag: 0 };
  }
  return { dirX: rawX / mag, dirZ: rawZ / mag, mag: Math.min(1, mag) };
}

export type SignalColor = 'green' | 'yellow' | 'red';

export function getTrafficLightState(elapsedSec: number): { ns: SignalColor; ew: SignalColor } {
  const cycle = ((elapsedSec % 16) + 16) % 16;
  if (cycle < 6.5) return { ns: 'green', ew: 'red' };
  if (cycle < 8.0) return { ns: 'yellow', ew: 'red' };
  if (cycle < 14.5) return { ns: 'red', ew: 'green' };
  return { ns: 'red', ew: 'yellow' };
}

export interface CollidableVehicle {
  x: number;
  y?: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  speed: number;
  length: number;
  width: number;
}

export interface VehicleCollisionPairEvent {
  indexA: number;
  indexB: number;
  relSpeed: number;
  contactX: number;
  contactZ: number;
}

function resolveVehiclePair(
  vehicles: CollidableVehicle[],
  i: number,
  j: number,
  events: VehicleCollisionPairEvent[]
) {
  const a = vehicles[i];
  const b = vehicles[j];
  const ay = a.y ?? 0;
  if (Math.abs(ay - (b.y ?? 0)) > 2.4) return;

  const maxRange = a.length + b.length;
  if (Math.abs(a.x - b.x) > maxRange || Math.abs(a.z - b.z) > maxRange) return;
  if (Math.hypot(a.x - b.x, a.z - b.z) > maxRange) return;

  const axFwd = Math.sin(a.yaw);
  const azFwd = Math.cos(a.yaw);
  const aOff = a.length * 0.25;
  const aRad = a.width * 0.52;
  const bxFwd = Math.sin(b.yaw);
  const bzFwd = Math.cos(b.yaw);
  const bOff = b.length * 0.25;
  const bRad = b.width * 0.52;
  const minDist = aRad + bRad;

  let bestOverlap = 0;
  let bestNx = 0;
  let bestNz = 0;
  let contactX = (a.x + b.x) * 0.5;
  let contactZ = (a.z + b.z) * 0.5;

  for (let ai = -1; ai <= 1; ai += 2) {
    const sa = ai * aOff;
    const ax = a.x + axFwd * sa;
    const az = a.z + azFwd * sa;
    for (let bi = -1; bi <= 1; bi += 2) {
      const sb = bi * bOff;
      const bx = b.x + bxFwd * sb;
      const bz = b.z + bzFwd * sb;
      const dx = ax - bx;
      const dz = az - bz;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist) {
        const overlap = minDist - dist;
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          if (dist > 0.001) {
            bestNx = dx / dist;
            bestNz = dz / dist;
          } else {
            bestNx = 1;
            bestNz = 0;
          }
          contactX = (ax + bx) * 0.5;
          contactZ = (az + bz) * 0.5;
        }
      }
    }
  }

  if (bestOverlap > 0) {
    const push = bestOverlap * 0.52;
    a.x += bestNx * push;
    a.z += bestNz * push;
    b.x -= bestNx * push;
    b.z -= bestNz * push;

    const rvx = a.vx - b.vx;
    const rvz = a.vz - b.vz;
    const velAlongNormal = rvx * bestNx + rvz * bestNz;

    if (velAlongNormal < 0) {
      const impulse = -velAlongNormal * 0.65;
      a.vx += bestNx * impulse;
      a.vz += bestNz * impulse;
      b.vx -= bestNx * impulse;
      b.vz -= bestNz * impulse;
      a.speed *= 0.62;
      b.speed *= 0.62;

      events.push({
        indexA: i,
        indexB: j,
        relSpeed: Math.abs(velAlongNormal),
        contactX,
        contactZ,
      });
    }
  }
}

/**
 * Resolves solid bumper-to-bumper and side-to-side collisions across ALL vehicles
 * using two hull spheres (front + rear axle) per vehicle so cars never phase through each other.
 */
export function resolveVehiclePairCollisions<T extends CollidableVehicle>(
  vehicles: T[]
): VehicleCollisionPairEvent[] {
  const events: VehicleCollisionPairEvent[] = [];

  if (vehicles.length <= 24) {
    for (let i = 0; i < vehicles.length; i++) {
      for (let j = i + 1; j < vehicles.length; j++) {
        resolveVehiclePair(vehicles, i, j, events);
      }
    }
    return events;
  }

  // O(V) 24m spatial hash broadphase (zero GC allocations)
  for (let k = 0; k < _pairActiveKeys.length; k++) {
    const b = _pairGrid.get(_pairActiveKeys[k]);
    if (b) {
      b.length = 0;
      _pairBuckets.push(b);
      _pairGrid.delete(_pairActiveKeys[k]);
    }
  }
  _pairActiveKeys.length = 0;

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const cx = Math.floor(v.x / 24) + 2048;
    const cz = Math.floor(v.z / 24) + 2048;
    const key = cx * 4096 + cz;
    let bucket = _pairGrid.get(key);
    if (!bucket) {
      bucket = _pairBuckets.pop() ?? [];
      _pairGrid.set(key, bucket);
      _pairActiveKeys.push(key);
    }
    bucket.push(i);
  }

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const cx = Math.floor(v.x / 24) + 2048;
    const cz = Math.floor(v.z / 24) + 2048;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const bucket = _pairGrid.get((cx + ox) * 4096 + (cz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          const j = bucket[bi];
          if (j > i) {
            resolveVehiclePair(vehicles, i, j, events);
          }
        }
      }
    }
  }

  return events;
}

/**
 * Keeps patrolling AI cars strictly inside the paved asphalt corridor so they
 * never lose control onto sidewalks or front yards.
 */
export function clampAiToRoadCorridor(
  x: number,
  z: number,
  vx: number,
  vz: number,
  margin = 1.05
): { x: number; z: number; vx: number; vz: number; corrected: boolean } {
  if (isPointOnAsphaltRoad(x, z, margin)) {
    return { x, z, vx, vz, corrected: false };
  }

  let bestX = x;
  let bestZ = z;
  let bestDistSq = Infinity;
  let bestAxis: 'x' | 'z' | 'ring' = 'x';

  for (const rb of ROUNDABOUTS) {
    const dx = x - rb.x;
    const dz = z - rb.z;
    const d = Math.hypot(dx, dz);
    if (d <= rb.outerRadius + 2.5) {
      const minR = rb.islandRadius + margin;
      const maxR = Math.max(minR + 0.5, rb.outerRadius - margin);
      const targetR = Math.max(minR, Math.min(maxR, d));
      const ux = d > 0.001 ? dx / d : 1;
      const uz = d > 0.001 ? dz / d : 0;
      const cx = rb.x + ux * targetR;
      const cz = rb.z + uz * targetR;
      const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestX = cx;
        bestZ = cz;
        bestAxis = 'ring';
      }
    }
  }

  for (const r of ROADS) {
    const safeHalf = Math.max(0.6, r.halfWidth - margin);
    let cx = x;
    let cz = z;
    if (r.axis === 'x') {
      cx = Math.max(r.min + 1, Math.min(r.max - 1, x));
      cz = Math.max(r.coord - safeHalf, Math.min(r.coord + safeHalf, z));
    } else {
      cz = Math.max(r.min + 1, Math.min(r.max - 1, z));
      cx = Math.max(r.coord - safeHalf, Math.min(r.coord + safeHalf, x));
    }
    const dx = x - cx;
    const dz = z - cz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
      bestAxis = r.axis;
    }
  }

  // Damp cross-road velocity when nudged back into lane
  const nextVx = bestAxis === 'z' ? vx * 0.25 : bestAxis === 'ring' ? vx * 0.7 : vx;
  const nextVz = bestAxis === 'x' ? vz * 0.25 : bestAxis === 'ring' ? vz * 0.7 : vz;
  return { x: bestX, z: bestZ, vx: nextVx, vz: nextVz, corrected: true };
}

export function shouldPoliceDisembark(
  policePos: Vec2,
  policeSpeed: number,
  playerPos: Vec2,
  playerSpeed: number,
  playerInCar: boolean,
  wantedStars: number,
  alreadyDisembarked: boolean
): boolean {
  if (wantedStars <= 0 || alreadyDisembarked) return false;
  const dist = Math.hypot(policePos.x - playerPos.x, policePos.z - playerPos.z);
  if (dist > 13.5) return false;
  if (!playerInCar) return Math.abs(policeSpeed) < 16;
  return Math.abs(playerSpeed) < 7.5 && Math.abs(policeSpeed) < 14;
}

export function stepArrestMeter(
  current: number,
  nearestOfficerDist: number,
  playerSpeed: number,
  playerInCar: boolean,
  wantedStars: number,
  dt: number
): { progress: number; arrested: boolean } {
  if (wantedStars <= 0) {
    return { progress: 0, arrested: false };
  }
  const canGrab = nearestOfficerDist <= 2.35 && (!playerInCar || Math.abs(playerSpeed) < 6.5);
  if (canGrab) {
    const next = Math.min(1, current + dt * 0.68);
    return { progress: next, arrested: next >= 1 };
  }
  return { progress: Math.max(0, current - dt * 0.5), arrested: false };
}

export interface TimeOfDayProfile {
  hour: number;
  minute: number;
  clockText: string;
  phaseLabel: string;
  daylight: number; // 0 (midnight) .. 1 (noon)
  sunsetMix: number; // 0..1 warm dawn/dusk glow
  nightMix: number; // 0..1 starlight/streetlamp activation
  sunElevation: number; // radians
  trafficRatio: number; // 0.28..1.0 active traffic density
  crowdRatio: number; // 0.25..1.0 active pedestrian crowd density
  isNight: boolean;
}

export function getTimeOfDayProfile(totalMinutes: number): TimeOfDayProfile {
  const norm = ((totalMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(norm / 60);
  const minute = Math.floor(norm % 60);
  const clockText = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const hFloat = norm / 60;

  // Sun angle: 06:00 sunrise (0), 12:30 zenith (~1.15 rad), 19:00 sunset (0)
  const dayPhase = ((hFloat - 6) / 13) * Math.PI;
  const rawSun = hFloat >= 5.5 && hFloat <= 19.5 ? Math.sin(Math.max(0, Math.min(Math.PI, dayPhase))) : 0;
  const daylight = Math.max(0, Math.min(1, rawSun));
  const nightMix = Math.max(0, Math.min(1, 1 - daylight * 2.2));
  const isNight = nightMix > 0.45;

  // Dawn (05:30-07:30) and Golden Sunset (17:15-19:45)
  const dawnAmt = Math.max(0, 1 - Math.abs(hFloat - 6.4) / 1.3);
  const duskAmt = Math.max(0, 1 - Math.abs(hFloat - 18.4) / 1.4);
  const sunsetMix = Math.min(1, Math.max(dawnAmt, duskAmt));

  // Realistic 24h Traffic & Crowd Activity Curve:
  // Night (00-05): 0.28 quiet, Morning rush (07:30-09:30): 0.85, Midday (10-16): 0.72, Evening rush "İş Çıkışı" (16:30-20:00): 1.0, Late evening (20:30-23:30): 0.55
  let trafficRatio = 0.65;
  let crowdRatio = 0.6;
  let phaseLabel = 'Gündüz';

  if (hFloat < 5.5 || hFloat >= 23.0) {
    trafficRatio = 0.28;
    crowdRatio = 0.24;
    phaseLabel = 'Gece · Ay Işığı';
  } else if (hFloat < 7.5) {
    trafficRatio = 0.56;
    crowdRatio = 0.48;
    phaseLabel = 'Sabah Erken';
  } else if (hFloat < 9.5) {
    trafficRatio = 0.86;
    crowdRatio = 0.82;
    phaseLabel = 'Sabah Yoğunluğu';
  } else if (hFloat < 16.5) {
    trafficRatio = 0.72;
    crowdRatio = 0.76;
    phaseLabel = hFloat < 12 ? 'Kuşluk Vakti' : 'Öğle Saatleri';
  } else if (hFloat < 20.0) {
    trafficRatio = 1.0;
    crowdRatio = 1.0;
    phaseLabel = hFloat < 18.2 ? 'İş Çıkışı Trafiği' : 'Akşamüstü';
  } else {
    trafficRatio = 0.54;
    crowdRatio = 0.58;
    phaseLabel = 'Akşam · Işıklar';
  }

  return {
    hour,
    minute,
    clockText,
    phaseLabel,
    daylight,
    sunsetMix,
    nightMix,
    sunElevation: rawSun * 1.15 - 0.12,
    trafficRatio,
    crowdRatio,
    isNight,
  };
}

export interface ForwardSensorVehicleLike {
  x: number;
  y?: number;
  z: number;
  yaw: number;
  speed: number;
  activeInTraffic?: boolean;
}

export interface ForwardSensorPedLike {
  x: number;
  z: number;
  ignore?: boolean;
}

export interface ForwardSensorResult {
  targetSpeedMps: number;
  shouldBrake: boolean;
  throttle: number;
  hazardReason: 'none' | 'vehicle' | 'signal' | 'crossing' | 'pedestrian';
}

/**
 * Virtual forward distance sensor for AI traffic: smoothly reduces target speed
 * and brakes before vehicles ahead, pedestrians, red/yellow signals, or occupied crossings.
 */
export function evaluateForwardVehicleSensor(params: {
  ego: ForwardSensorVehicleLike;
  maxCruiseMps: number;
  isPatrol: boolean;
  vehicles: readonly ForwardSensorVehicleLike[];
  pedestrians: readonly ForwardSensorPedLike[];
  nearbyVehicles?: readonly ForwardSensorVehicleLike[];
  nearbyPedestrians?: readonly ForwardSensorPedLike[];
  playerOnFoot?: { x: number; z: number } | null;
  signals: { ns: SignalColor; ew: SignalColor };
  yawErr: number;
  out?: ForwardSensorResult;
}): ForwardSensorResult {
  const {
    ego,
    maxCruiseMps,
    isPatrol,
    vehicles,
    pedestrians,
    nearbyVehicles,
    nearbyPedestrians,
    playerOnFoot,
    signals,
    yawErr,
  } = params;
  const vehList = nearbyVehicles ?? vehicles;
  const pedList = nearbyPedestrians ?? pedestrians;
  const out = params.out ?? {
    targetSpeedMps: maxCruiseMps,
    shouldBrake: false,
    throttle: 0.35,
    hazardReason: 'none' as const,
  };

  let targetSpeed = maxCruiseMps;
  let hazardReason: ForwardSensorResult['hazardReason'] = 'none';

  const egoY = ego.y ?? 0;
  const onGradePass = Math.abs(egoY) > 1.7;
  const fwdX = Math.sin(ego.yaw);
  const fwdZ = Math.cos(ego.yaw);

  // Cornering speed limiter for smooth turning
  const absYawErr = Math.abs(yawErr);
  if (isPatrol && absYawErr > 0.22) {
    const cornerCap = Math.max(5.4, 11.5 - absYawErr * 6.0);
    if (cornerCap < targetSpeed) targetSpeed = cornerCap;
  }

  // 1. Lead-vehicle forward cone / corridor sensor
  const sensorRange = 12.5 + Math.max(0, ego.speed) * 0.72;
  const hardStopGap = 5.4;
  for (let i = 0; i < vehList.length; i++) {
    const other = vehList[i];
    if (other === ego || other.activeInTraffic === false) continue;
    if (Math.abs(egoY - (other.y ?? 0)) > 2.4) continue;
    const dx = other.x - ego.x;
    const dz = other.z - ego.z;
    if (Math.abs(dx) > sensorRange + 2 || Math.abs(dz) > sensorRange + 2) continue;

    const fwdDot = dx * fwdX + dz * fwdZ;
    if (fwdDot <= 0.3 || fwdDot > sensorRange) continue;

    const sideDot = Math.abs(-dx * fwdZ + dz * fwdX);
    if (sideDot < 2.45) {
      if (fwdDot <= hardStopGap) {
        targetSpeed = 0;
        hazardReason = 'vehicle';
        break;
      }
      const ratio = (fwdDot - hardStopGap) / Math.max(1, sensorRange - hardStopGap);
      const safeCap = Math.max(0, other.speed * 0.92) + ratio * Math.max(0, maxCruiseMps - Math.max(0, other.speed));
      if (safeCap < targetSpeed) {
        targetSpeed = safeCap;
        hazardReason = 'vehicle';
      }
    }
  }

  const egoCx = Math.floor(ego.x / SENSOR_CELL) + 2048;
  const egoCz = Math.floor(ego.z / SENSOR_CELL) + 2048;

  // 2. Red / Yellow traffic signal deceleration zone (spatial-hashed, bypassed on overpasses/underpasses!)
  if (isPatrol && !onGradePass && targetSpeed > 0) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const bucket = INTERSECTION_GRID.get((egoCx + ox) * 4096 + (egoCz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          const inter = TRAFFIC_INTERSECTIONS[bucket[bi]];
          const dx = inter.x - ego.x;
          const dz = inter.z - ego.z;
          if (Math.abs(dx) > 20 || Math.abs(dz) > 20) continue;
          const fwdDot = dx * fwdX + dz * fwdZ;
          if (fwdDot > 7.2 && fwdDot < 19.0) {
            const sideDot = Math.abs(-dx * fwdZ + dz * fwdX);
            if (sideDot < 4.5) {
              const isNS = Math.abs(fwdZ) >= Math.abs(fwdX);
              const sigColor = isNS ? signals.ns : signals.ew;
              if (sigColor !== 'green') {
                const stopCap = fwdDot < 10.5 ? 0 : Math.max(0, ((fwdDot - 10.5) / 8.5) * 7.5);
                if (stopCap < targetSpeed) {
                  targetSpeed = stopCap;
                  hazardReason = 'signal';
                }
              }
            }
          }
        }
      }
    }
  }

  // 3. Intersection yielding sensor (spatial-hashed surface-level intersections only)
  if (isPatrol && !onGradePass && targetSpeed > 0) {
    for (let ox = -1; ox <= 1 && targetSpeed > 0; ox++) {
      for (let oz = -1; oz <= 1 && targetSpeed > 0; oz++) {
        const bucket = CROSSING_GRID.get((egoCx + ox) * 4096 + (egoCz + oz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          const cross = ALL_ROAD_CROSSINGS[bucket[bi]];
          const dx = cross.x - ego.x;
          const dz = cross.z - ego.z;
          if (Math.abs(dx) > 17 || Math.abs(dz) > 17) continue;
          const fwdDot = dx * fwdX + dz * fwdZ;
          if (fwdDot > 7.2 && fwdDot < 15.5) {
            const sideDot = Math.abs(-dx * fwdZ + dz * fwdX);
            if (sideDot < 4.5) {
              for (let j = 0; j < vehList.length; j++) {
                const other = vehList[j];
                if (other === ego || other.activeInTraffic === false) continue;
                if (Math.abs(other.y ?? 0) > 1.7) continue;
                const oxOther = other.x - cross.x;
                const ozOther = other.z - cross.z;
                if (Math.abs(oxOther) < 6.4 && Math.abs(ozOther) < 6.4) {
                  targetSpeed = 0;
                  hazardReason = 'crossing';
                  break;
                }
                const otherDist = Math.hypot(oxOther, ozOther);
                if (otherDist < 11.5 && Math.abs(other.speed) > 1.2) {
                  const headingAlign = Math.abs(fwdX * Math.sin(other.yaw) + fwdZ * Math.cos(other.yaw));
                  if (headingAlign < 0.35 && otherDist + 1.5 < fwdDot) {
                    targetSpeed = Math.min(targetSpeed, 0);
                    hazardReason = 'crossing';
                    break;
                  }
                }
              }
            }
          }
          if (targetSpeed <= 0) break;
        }
      }
    }
  }

  // 4. Pedestrian & player-on-foot forward sensor (skip surface peds if car is on overpass/underpass)
  if (isPatrol && !onGradePass && targetSpeed > 0) {
    if (playerOnFoot) {
      const pdx = playerOnFoot.x - ego.x;
      const pdz = playerOnFoot.z - ego.z;
      if (Math.abs(pdx) < 12 && Math.abs(pdz) < 12) {
        const pFwd = pdx * fwdX + pdz * fwdZ;
        const pSide = Math.abs(-pdx * fwdZ + pdz * fwdX);
        if (pFwd > 1.0 && pFwd < 10.5 && pSide < 2.45) {
          targetSpeed = pFwd < 6.5 ? 0 : Math.min(targetSpeed, 2.5);
          hazardReason = 'pedestrian';
        }
      }
    }
    if (targetSpeed > 0) {
      for (let i = 0; i < pedList.length; i++) {
        const p = pedList[i];
        if (p.ignore) continue;
        const pdx = p.x - ego.x;
        const pdz = p.z - ego.z;
        if (Math.abs(pdx) > 10.5 || Math.abs(pdz) > 10.5) continue;
        const pFwd = pdx * fwdX + pdz * fwdZ;
        const pSide = Math.abs(-pdx * fwdZ + pdz * fwdX);
        if (pFwd > 1.0 && pFwd < 9.5 && pSide < 2.25) {
          targetSpeed = pFwd < 6.0 ? 0 : Math.min(targetSpeed, 2.2);
          hazardReason = 'pedestrian';
          break;
        }
      }
    }
  }

  const shouldBrake = targetSpeed <= 0.1 || ego.speed > targetSpeed + 0.85;
  let throttle = 0;
  if (!shouldBrake) {
    const diff = targetSpeed - ego.speed;
    if (diff > 2.5) throttle = 0.42;
    else if (diff > 0.35) throttle = 0.24;
    else if (diff > -0.3) throttle = 0.06;
  }

  out.targetSpeedMps = targetSpeed;
  out.shouldBrake = shouldBrake;
  out.throttle = throttle;
  out.hazardReason = hazardReason;
  return out;
}

/**
 * Confines sidewalk pedestrians outside paved asphalt road corridors,
 * river channel, and buildings/props so they never wander into car lanes.
 */
export function clampPedestrianToSidewalk(
  x: number,
  z: number,
  radius = 0.5,
  out?: { x: number; z: number; corrected: boolean }
): { x: number; z: number; corrected: boolean } {
  let nx = x;
  let nz = z;
  let corrected = false;
  const curbMargin = 0.48;

  const rcx = Math.floor(nx / ROAD_CELL) + 2048;
  const rcz = Math.floor(nz / ROAD_CELL) + 2048;
  const roadBucket = ROAD_BINS.get(rcx * 4096 + rcz);
  if (roadBucket) {
    for (let i = 0; i < roadBucket.length; i++) {
      const r = ROADS[roadBucket[i]];
      const limit = r.halfWidth + curbMargin;
      if (r.axis === 'x') {
        if (nx >= r.min - curbMargin && nx <= r.max + curbMargin && Math.abs(nz - r.coord) < limit) {
          nz = nz >= r.coord ? r.coord + limit : r.coord - limit;
          corrected = true;
        }
      } else {
        if (nz >= r.min - curbMargin && nz <= r.max + curbMargin && Math.abs(nx - r.coord) < limit) {
          nx = nx >= r.coord ? r.coord + limit : r.coord - limit;
          corrected = true;
        }
      }
    }
  }

  for (let i = 0; i < ROUNDABOUTS.length; i++) {
    const rb = ROUNDABOUTS[i];
    const dx = nx - rb.x;
    const dz = nz - rb.z;
    const d = Math.hypot(dx, dz);
    const outer = rb.outerRadius + curbMargin;
    if (d < outer) {
      const ux = d > 0.001 ? dx / d : 1;
      const uz = d > 0.001 ? dz / d : 0;
      nx = rb.x + ux * outer;
      nz = rb.z + uz * outer;
      corrected = true;
    }
  }

  for (let i = 0; i < UNDERPASSES.length; i++) {
    const up = UNDERPASSES[i];
    const along = up.axis === 'x' ? nx : nz;
    if (along >= up.min && along <= up.max && Math.abs(along - up.crossCoord) > 6.5) {
      const passH = getGradePassRawElevation(up, along);
      if (passH < -0.5) {
        const coord = up.axis === 'x' ? nz : nx;
        const limit = up.halfWidth + curbMargin + 0.35;
        if (Math.abs(coord - up.coord) < limit) {
          const pushed = up.coord + (coord >= up.coord ? limit : -limit);
          if (up.axis === 'x') nz = pushed;
          else nx = pushed;
          corrected = true;
        }
      }
    }
  }

  if (isInRiverChannel(nx, nz)) {
    nx = Math.abs(nx - RIVER_X_MIN) < Math.abs(nx - RIVER_X_MAX) ? RIVER_X_MIN - 0.8 : RIVER_X_MAX + 0.8;
    corrected = true;
  }

  const col = resolveCircleBuildingCollisions({ x: nx, z: nz }, radius);
  if (col.collided) {
    nx = col.x;
    nz = col.z;
    corrected = true;
  }

  if (out) {
    out.x = nx;
    out.z = nz;
    out.corrected = corrected;
    return out;
  }
  return { x: nx, z: nz, corrected };
}

export interface SeparableActor {
  x: number;
  z: number;
  anchored?: boolean;
}

/**
 * Separates overlapping characters/NPCs so two figures never occupy the exact same coordinate.
 * Anchored actors (e.g., seated cafe patrons, booth vendors, praying congregants) stay fixed
 * while mobile actors smoothly separate out.
 */
export function resolveCharacterNpcPairwiseSeparation<T extends SeparableActor>(
  actors: T[],
  minDist = 0.88,
  passes = 2
): boolean {
  let separatedAny = false;
  const minDistSq = minDist * minDist;

  for (let pass = 0; pass < passes; pass++) {
    let movedInPass = false;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      for (let j = i + 1; j < actors.length; j++) {
        const b = actors[j];
        if (a.anchored && b.anchored) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dSq = dx * dx + dz * dz;
        if (dSq >= minDistSq) continue;

        let nx = 1;
        let nz = 0;
        let dist = 0;
        if (dSq > 0.00001) {
          dist = Math.sqrt(dSq);
          nx = dx / dist;
          nz = dz / dist;
        } else {
          const angle = ((i * 1.7 + j * 2.3) % (Math.PI * 2));
          nx = Math.cos(angle);
          nz = Math.sin(angle);
        }

        const push = minDist - dist + 0.004;
        if (a.anchored) {
          b.x += nx * push;
          b.z += nz * push;
        } else if (b.anchored) {
          a.x -= nx * push;
          a.z -= nz * push;
        } else {
          a.x -= nx * push * 0.5;
          a.z -= nz * push * 0.5;
          b.x += nx * push * 0.5;
          b.z += nz * push * 0.5;
        }
        movedInPass = true;
        separatedAny = true;
      }
    }
    if (!movedInPass) break;
  }

  return separatedAny;
}




