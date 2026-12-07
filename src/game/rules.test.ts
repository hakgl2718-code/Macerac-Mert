import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_GAME_MUSIC_LABEL,
  HatayAudioEngine,
  MOSQUE_ADHAN_RADIUS,
  MOSQUE_ADHAN_SRC,
  REGIONAL_INTERLUDE_DURATION_SEC,
  REGIONAL_MUSIC_TRACKS,
  SCENE_VOICE_CUES,
  getMusicTrackForDistrict,
} from './audio';
import {
  EXTERNAL_TEXTURE_URLS,
  getCachedExternalTextureVariant,
  preloadExternalTextures,
} from './textures';
import {
  BRIDGES,
  BUILDINGS,
  CAFE_SEATS,
  CIVIC_LANDMARKS,
  EMERGENCY_PARKED_SPOTS,
  ENTERABLE_SHOPS,
  FAST_TRAVEL_POINTS,
  FOOD_STALLS,
  MOSQUES,
  OVERPASSES,
  PARK_BENCHES,
  PARK_TREES,
  PARK_ZONES,
  PLAYER_SPAWN,
  ROADS,
  ROUNDABOUTS,
  SHOP_CATALOG,
  SIDEWALK_BLOCKS,
  STATIC_PROP_COLLIDERS,
  TRAFFIC_POLICE_POSTS,
  TRAFFIC_SIGNS,
  TRASH_BINS,
  UNDERPASSES,
  UZUN_CARSI_SHOPS,
  VEHICLE_SPECS,
  WOODEN_GAZEBOS,
  getDistrictName,
  getGroundHeight,
  getRoadSpeedLimitKmh,
  getStreetName,
  getSurfaceHeightAt,
  isInRiverChannel,
  isOnBridge,
  isPointOnAsphaltRoad,
  resolveCircleBuildingCollisions,
  resolveGradePassSideWalls,
  resolveVehicleHullBuildingCollisions,
} from './worldData';
import {
  addWantedCrime,
  chooseNpcBehavior,
  clampAiToRoadCorridor,
  clampPedestrianToSidewalk,
  clearWantedState,
  computeCameraRelativeMove,
  computeJoystickVector,
  evaluateForwardVehicleSensor,
  getRankForRespect,
  getTimeOfDayProfile,
  getTrafficLightState,
  resolveCharacterNpcPairwiseSeparation,
  resolveVehiclePairCollisions,
  shouldPoliceDisembark,
  startMission,
  stepAngleSmooth,
  stepArrestMeter,
  stepVehiclePhysics,
  tickWantedDecay,
  updateMissionProgress,
} from './rules';

test('player spawn is on open flat ground outside buildings and outside river', () => {
  const groundY = getGroundHeight(PLAYER_SPAWN.x, PLAYER_SPAWN.z);
  assert.equal(groundY, 0);
  assert.equal(isInRiverChannel(PLAYER_SPAWN.x, PLAYER_SPAWN.z), false);
  const col = resolveCircleBuildingCollisions({ x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z }, 0.8, BUILDINGS);
  assert.equal(col.collided, false);
});

test('Asi river channel and bridges report accurate heights and river containment', () => {
  const bridge = isOnBridge(-6, 0);
  assert.ok(bridge);
  assert.equal(bridge.id, 'koprubasi');
  assert.equal(isInRiverChannel(-6, 0), false);
  assert.ok(getGroundHeight(-6, 0) >= 0.1);

  assert.equal(isOnBridge(-6, 20), null);
  assert.equal(isInRiverChannel(-6, 20), true);
  assert.ok(getGroundHeight(-6, 20) < -1.0);
});

test('building collision pushes actor smoothly outside building AABB', () => {
  const b = BUILDINGS[0];
  const col = resolveCircleBuildingCollisions({ x: b.x, z: b.z }, 0.8, BUILDINGS);
  assert.equal(col.collided, true);
  const distFromCenter = Math.max(Math.abs(col.x - b.x) - b.w * 0.5, Math.abs(col.z - b.z) - b.d * 0.5);
  assert.ok(distFromCenter >= 0.79);
});

test('vehicle physics accelerates, steers, and drifts cleanly with handbrake', () => {
  const spec = VEHICLE_SPECS.sahin;
  let state = {
    x: 18,
    z: 20,
    yaw: 0,
    vx: 0,
    vz: 0,
    speed: 0,
    steerAngle: 0,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
  };

  for (let i = 0; i < 40; i++) {
    const res = stepVehiclePhysics(state, spec, { throttle: 1, steer: 0, handbrake: false }, 0.05);
    state = res.next;
  }
  assert.ok(state.speed > 18, `expected speed > 18, got ${state.speed}`);
  assert.ok(state.z > 30, `expected forward movement along +Z, got ${state.z}`);

  const driftRes = stepVehiclePhysics(state, spec, { throttle: 0.8, steer: 1, handbrake: true }, 0.05);
  assert.ok(driftRes.next.yaw > 0);
});

test('wanted stars escalate with crimes, decay over cooldown, and clear at Sanayi', () => {
  let wanted = { stars: 0, heat: 0, cooldownTimer: 0 };
  wanted = addWantedCrime(wanted, 12);
  assert.equal(wanted.stars, 1);

  wanted = addWantedCrime(wanted, 35);
  assert.equal(wanted.stars, 3);

  wanted = tickWantedDecay(wanted, 5);
  assert.equal(wanted.stars, 3);
  assert.ok(wanted.cooldownTimer > 0);

  wanted = tickWantedDecay(wanted, 15);
  wanted = tickWantedDecay(wanted, 10);
  assert.ok(wanted.stars < 3);

  const cleared = clearWantedState();
  assert.equal(cleared.stars, 0);
  assert.equal(cleared.heat, 0);
});

test('mission lifecycle progresses through collection checkpoints to completion', () => {
  let active = startMission('uzun_carsi_baharat');
  assert.ok(active);
  assert.equal(active.stage, 'active');

  const cps = active.mission.checkpoints!;
  for (const cp of cps) {
    const step = updateMissionProgress(active!, cp, 0.5);
    assert.equal(step.status, 'checkpoint_hit');
    active = step.next;
  }
  assert.equal(active!.stage, 'returning');

  const done = updateMissionProgress(active!, active!.mission.targetPos, 0.5);
  assert.equal(done.status, 'completed');
  assert.equal(done.next, null);
});

test('rank progression and NPC behavior policies match Hatay lore & gameplay rules', () => {
  assert.equal(getRankForRespect(0).title, 'Antakya Çırağı');
  assert.equal(getRankForRespect(400).title, 'Uzun Çarşı Ustası');
  assert.equal(getRankForRespect(1200).title, 'Hatay Efsanesi');

  assert.equal(
    chooseNpcBehavior({ role: 'police_pursuer', npcPos: { x: 0, z: 0 }, playerPos: { x: 30, z: 0 }, wantedStars: 0, hp: 100 }),
    'patrol'
  );
  assert.equal(
    chooseNpcBehavior({ role: 'police_pursuer', npcPos: { x: 0, z: 0 }, playerPos: { x: 30, z: 0 }, wantedStars: 2, hp: 100 }),
    'pursue'
  );
  assert.equal(
    chooseNpcBehavior({ role: 'police_pursuer', npcPos: { x: 0, z: 0 }, playerPos: { x: 6, z: 0 }, wantedStars: 2, hp: 100 }),
    'ram_telegraph'
  );
  assert.equal(
    chooseNpcBehavior({ role: 'street_vendor', npcPos: { x: 0, z: 0 }, playerPos: { x: 2, z: 0 }, wantedStars: 0, hp: 100 }),
    'tend_stall'
  );
});

test('mobile virtual joystick applies deadzone, clamps radius, and triggers sprint near rim', () => {
  const dead = computeJoystickVector(3, -3, 50);
  assert.equal(dead.moveX, 0);
  assert.equal(dead.moveZ, 0);
  assert.equal(dead.sprint, false);

  const walk = computeJoystickVector(0, -25, 50);
  assert.equal(walk.moveX, 0);
  assert.ok(Math.abs(walk.moveZ - 0.5) < 0.01);
  assert.equal(walk.sprint, false);

  const sprint = computeJoystickVector(80, -80, 50);
  assert.equal(sprint.sprint, true);
  assert.ok(Math.hypot(sprint.normX, sprint.normY) <= 1.0001);
});

test('enterable shops allow walking through front doorways into interior while side walls block', () => {
  const bakkal = ENTERABLE_SHOPS.find((s) => s.id === 'ahmet_bakkal');
  assert.ok(bakkal);
  assert.equal(bakkal.name, 'Ahmet Bakkal');
  assert.equal(bakkal.signLabel.includes('SARIYER'), false);

  const doorwayCol = resolveCircleBuildingCollisions({ x: bakkal.x, z: bakkal.z + bakkal.d * 0.5 }, 0.6, BUILDINGS);
  assert.equal(doorwayCol.collided, false);

  const interiorCol = resolveCircleBuildingCollisions({ x: bakkal.x, z: bakkal.z }, 0.6, BUILDINGS);
  assert.equal(interiorCol.collided, false);

  const backWallCol = resolveCircleBuildingCollisions({ x: bakkal.x, z: bakkal.z - bakkal.d * 0.5 }, 0.6, BUILDINGS);
  assert.equal(backWallCol.collided, true);
});

test('camera-relative movement and smooth angle interpolation remain decoupled and jitter-free', () => {
  const rightMove = computeCameraRelativeMove(1, 0, 0);
  assert.ok(rightMove.dirX < -0.99);
  assert.ok(Math.abs(rightMove.dirZ) < 0.01);

  const wrapped = stepAngleSmooth(Math.PI - 0.1, -Math.PI + 0.1, 10, 0.05);
  assert.ok(wrapped > Math.PI - 0.1);
});

test('vehicle pair collisions push overlapping cars apart and transfer momentum cleanly', () => {
  const cars = [
    { x: 20, z: 0, yaw: 0, vx: 0, vz: 14, speed: 14, length: 4.3, width: 1.9 },
    { x: 20, z: 2.2, yaw: 0, vx: 0, vz: 0, speed: 0, length: 4.3, width: 1.9 },
  ];
  const events = resolveVehiclePairCollisions(cars);
  assert.equal(events.length, 1);
  assert.ok(cars[1].z - cars[0].z > 2.2);
  assert.ok(cars[1].vz > 0);
});

test('traffic light cycle transitions cleanly between NS and EW green, yellow, and red', () => {
  assert.deepEqual(getTrafficLightState(2.0), { ns: 'green', ew: 'red' });
  assert.deepEqual(getTrafficLightState(7.0), { ns: 'yellow', ew: 'red' });
  assert.deepEqual(getTrafficLightState(10.0), { ns: 'red', ew: 'green' });
  assert.deepEqual(getTrafficLightState(15.0), { ns: 'red', ew: 'yellow' });
});

test('all asphalt roads are unobstructed by buildings, food stalls, cafe seats, and traffic police posts', () => {
  for (const r of ROADS) {
    for (const b of BUILDINGS) {
      const overlapsRoad =
        r.axis === 'x'
          ? b.x + b.w * 0.5 > r.min && b.x - b.w * 0.5 < r.max && Math.abs(b.z - r.coord) < r.halfWidth + b.d * 0.5
          : b.z + b.d * 0.5 > r.min && b.z - b.d * 0.5 < r.max && Math.abs(b.x - r.coord) < r.halfWidth + b.w * 0.5;
      assert.equal(overlapsRoad, false, `Building ${b.id} overlaps road ${r.axis}=${r.coord}`);
    }
    for (const fs of FOOD_STALLS) {
      const onRoad =
        r.axis === 'x'
          ? fs.pos.x > r.min && fs.pos.x < r.max && Math.abs(fs.pos.z - r.coord) < r.halfWidth + 0.4
          : fs.pos.z > r.min && fs.pos.z < r.max && Math.abs(fs.pos.x - r.coord) < r.halfWidth + 0.4;
      assert.equal(onRoad, false, `Stall ${fs.id} sits on road ${r.axis}=${r.coord}`);
    }
  }

  for (const seat of CAFE_SEATS) {
    assert.equal(
      isPointOnAsphaltRoad(seat.seatPos.x, seat.seatPos.z, -0.4),
      false,
      `Cafe seat ${seat.id} sits on asphalt road`
    );
    const col = resolveCircleBuildingCollisions(seat.seatPos, 0.35, BUILDINGS);
    assert.equal(col.collided, false, `Cafe seat ${seat.id} collides with a building`);
  }

  for (const post of TRAFFIC_POLICE_POSTS) {
    assert.equal(
      isPointOnAsphaltRoad(post.x, post.z, 0),
      false,
      `Traffic police post ${post.id} sits inside road traffic`
    );
    const col = resolveCircleBuildingCollisions({ x: post.x, z: post.z }, 0.45, BUILDINGS);
    assert.equal(col.collided, false, `Traffic police post ${post.id} collides with building`);
  }
});

test('clampAiToRoadCorridor keeps off-lane AI cars strictly inside paved asphalt lanes', () => {
  // Car drifting onto sidewalk beside Volkan Caddesi (x = 20, halfWidth = 5.6 -> max x = 24.6 with 1.0 margin)
  const clamped = clampAiToRoadCorridor(28.5, 30, 4.0, 10.0, 1.0);
  assert.equal(clamped.corrected, true);
  assert.ok(clamped.x <= 24.61, `expected clamped x <= 24.61, got ${clamped.x}`);
  assert.equal(isPointOnAsphaltRoad(clamped.x, clamped.z, 0.9), true);
});

test('police disembark and arrest meter trigger properly when player is wanted and close to officers', () => {
  assert.equal(
    shouldPoliceDisembark({ x: 20, z: 0 }, 3.0, { x: 28, z: 0 }, 0, false, 1, false),
    true
  );
  assert.equal(
    shouldPoliceDisembark({ x: 20, z: 0 }, 3.0, { x: 28, z: 0 }, 15, true, 1, false),
    false
  );

  let progress = 0;
  let arrested = false;
  for (let i = 0; i < 25; i++) {
    const step = stepArrestMeter(progress, 2.0, 0.5, false, 2, 0.1);
    progress = step.progress;
    arrested = step.arrested;
    if (arrested) break;
  }
  assert.equal(arrested, true);
  assert.equal(progress, 1);
});

test('Turkish apartment blocks and streets carry authentic local names', () => {
  const aptNames = BUILDINGS.filter((b) => b.kind === 'house').map((b) => b.label);
  assert.ok(aptNames.includes('HAKAN APT.'));
  assert.ok(aptNames.includes('DENİZ APT.'));
  assert.ok(aptNames.includes('VOLKAN APT.'));
  assert.equal(getStreetName(20, 15), 'Volkan Caddesi');
  assert.equal(getStreetName(82, 15), 'Hakan Sokak');
  assert.equal(getStreetName(50, 0), 'Atatürk Caddesi');
});

test('traffic signs sit safely off asphalt roads and outside buildings, and road speed limits match districts', () => {
  assert.ok(TRAFFIC_SIGNS.length >= 20);
  for (const sign of TRAFFIC_SIGNS) {
    assert.equal(
      isPointOnAsphaltRoad(sign.x, sign.z, -0.1),
      false,
      `Traffic sign ${sign.id} overlaps asphalt road`
    );
    const col = resolveCircleBuildingCollisions({ x: sign.x, z: sign.z }, 0.35, BUILDINGS);
    assert.equal(col.collided, false, `Traffic sign ${sign.id} overlaps building`);
  }

  assert.equal(getRoadSpeedLimitKmh(50, 0), 50);
  assert.equal(getRoadSpeedLimitKmh(50, -60), 30);
  assert.equal(getRoadSpeedLimitKmh(50, -120), 70);
  assert.equal(getRoadSpeedLimitKmh(82, 20), 30);
});

test('AI braking stops vehicle cleanly at 0 without reversing into following cars', () => {
  const spec = VEHICLE_SPECS.sahin;
  let state = {
    x: 20,
    z: 10,
    yaw: 0,
    vx: 0,
    vz: 12,
    speed: 12,
    steerAngle: 0,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
  };

  for (let i = 0; i < 40; i++) {
    const res = stepVehiclePhysics(state, spec, { throttle: 0, brake: true, steer: 0, handbrake: false }, 0.05);
    state = res.next;
  }
  assert.equal(state.speed, 0);
  assert.ok(Math.hypot(state.vx, state.vz) < 0.01);
});

test('expanded 2km city includes authentic Antakya neighborhoods, modern towers, chain markets, butcher showcase & player home', () => {
  assert.ok(BUILDINGS.filter((b) => b.kind === 'modern_tower' || b.kind === 'modern_plaza').length >= 40);

  for (const id of ['ahmet_bakkal', 'mehmet_manav', 'ali_kasabi', 'bim_market', 'sok_market', 'a101_market', 'migros_market', 'kadir_evi']) {
    const shop = ENTERABLE_SHOPS.find((s) => s.id === id);
    assert.ok(shop, `Missing shop ${id}`);
    const doorZ = shop.facing === 'south' ? shop.z + shop.d * 0.5 : shop.z - shop.d * 0.5;
    assert.equal(resolveCircleBuildingCollisions({ x: shop.x, z: doorZ }, 0.5, BUILDINGS).collided, false, `Door blocked for ${id}`);
    assert.equal(resolveCircleBuildingCollisions({ x: shop.x, z: shop.z }, 0.5, BUILDINGS).collided, false, `Interior blocked for ${id}`);
  }

  assert.ok(SHOP_CATALOG.bakkal.some((p) => p.brand === 'Sarıyer'));
  assert.ok(SHOP_CATALOG.bim.length >= 5);
  assert.ok(SHOP_CATALOG.sok.length >= 4);
  assert.ok(SHOP_CATALOG.a101.length >= 4);
  assert.ok(SHOP_CATALOG.migros.length >= 5);
  assert.ok(SHOP_CATALOG.kasap.length >= 3);

  assert.equal(getDistrictName(-700, 0), 'Kurtuluş & Saraykent');
  assert.equal(getDistrictName(-300, -300), 'Aksaray Mahallesi');
  assert.equal(getDistrictName(200, 0), 'Kışlasaray Mahallesi');
  assert.equal(getDistrictName(360, 0), 'Akasya & Esentepe Mahallesi');
});

test('24-hour day/night profile scales traffic and crowd density cleanly between quiet night and evening rush hour', () => {
  const night = getTimeOfDayProfile(3 * 60);
  assert.equal(night.isNight, true);
  assert.ok(night.trafficRatio < 0.35);
  assert.ok(night.crowdRatio < 0.35);

  const noon = getTimeOfDayProfile(13 * 60);
  assert.equal(noon.isNight, false);
  assert.ok(noon.daylight > 0.9);

  const rush = getTimeOfDayProfile(17 * 60 + 30);
  assert.equal(rush.trafficRatio, 1.0);
  assert.equal(rush.crowdRatio, 1.0);
  assert.equal(rush.phaseLabel, 'İş Çıkışı Trafiği');
});

test('evaluateForwardVehicleSensor smoothly brakes before lead vehicles, pedestrians, and red signals', () => {
  const ego = { x: 22.65, z: 20, yaw: 0, speed: 12, activeInTraffic: true };
  const closeLead = { x: 22.65, z: 24.8, yaw: 0, speed: 4, activeInTraffic: true };
  const closeRes = evaluateForwardVehicleSensor({
    ego,
    maxCruiseMps: 14,
    isPatrol: true,
    vehicles: [ego, closeLead],
    pedestrians: [],
    signals: { ns: 'green', ew: 'red' },
    yawErr: 0,
  });
  assert.equal(closeRes.shouldBrake, true);
  assert.equal(closeRes.targetSpeedMps, 0);
  assert.equal(closeRes.hazardReason, 'vehicle');

  const midLead = { x: 22.65, z: 31.5, yaw: 0, speed: 5, activeInTraffic: true };
  const midRes = evaluateForwardVehicleSensor({
    ego,
    maxCruiseMps: 14,
    isPatrol: true,
    vehicles: [ego, midLead],
    pedestrians: [],
    signals: { ns: 'green', ew: 'red' },
    yawErr: 0,
  });
  assert.ok(midRes.targetSpeedMps > 0 && midRes.targetSpeedMps < 14);
  assert.equal(midRes.hazardReason, 'vehicle');

  const signalEgo = { x: 17.35, z: -10.0, yaw: 0, speed: 10, activeInTraffic: true };
  const sigRes = evaluateForwardVehicleSensor({
    ego: signalEgo,
    maxCruiseMps: 14,
    isPatrol: true,
    vehicles: [signalEgo],
    pedestrians: [],
    signals: { ns: 'red', ew: 'green' },
    yawErr: 0,
  });
  assert.equal(sigRes.shouldBrake, true);
  assert.equal(sigRes.targetSpeedMps, 0);
  assert.equal(sigRes.hazardReason, 'signal');

  const pedRes = evaluateForwardVehicleSensor({
    ego,
    maxCruiseMps: 14,
    isPatrol: true,
    vehicles: [ego],
    pedestrians: [{ x: 22.8, z: 25.0 }],
    signals: { ns: 'green', ew: 'red' },
    yawErr: 0,
  });
  assert.equal(pedRes.shouldBrake, true);
  assert.equal(pedRes.targetSpeedMps, 0);
  assert.equal(pedRes.hazardReason, 'pedestrian');
});

test('clampPedestrianToSidewalk keeps pedestrians off asphalt roads and river channel', () => {
  const onRoad = clampPedestrianToSidewalk(42, 2.1, 0.5);
  assert.equal(onRoad.corrected, true);
  assert.equal(isPointOnAsphaltRoad(onRoad.x, onRoad.z, 0), false);
  assert.ok(onRoad.z >= 6.45);

  const inRiver = clampPedestrianToSidewalk(-6, 30, 0.5);
  assert.equal(inRiver.corrected, true);
  assert.equal(isInRiverChannel(inRiver.x, inRiver.z), false);
});

test('sidewalk trees, park benches, gazebos and trash bins stay off roads/interiors and provide solid colliders', () => {
  assert.ok(PARK_BENCHES.length >= 20);
  assert.ok(WOODEN_GAZEBOS.length >= 10);
  assert.ok(TRASH_BINS.length >= 10);
  assert.ok(PARK_TREES.length >= 100);
  assert.ok(STATIC_PROP_COLLIDERS.length >= 150);

  for (const bench of PARK_BENCHES) {
    assert.equal(isPointOnAsphaltRoad(bench.x, bench.z, -0.5), false, `Bench ${bench.id} overlaps road`);
    assert.equal(isInRiverChannel(bench.x, bench.z), false);
    assert.ok(Math.hypot(bench.x - PLAYER_SPAWN.x, bench.z - PLAYER_SPAWN.z) >= 4.0);
  }
  for (const gazebo of WOODEN_GAZEBOS) {
    assert.equal(isPointOnAsphaltRoad(gazebo.x, gazebo.z, -1.5), false, `Gazebo ${gazebo.id} overlaps road`);
    assert.equal(isInRiverChannel(gazebo.x, gazebo.z), false);
  }
  for (const bin of TRASH_BINS) {
    assert.equal(isPointOnAsphaltRoad(bin.x, bin.z, -0.3), false, `Trash bin ${bin.id} overlaps road`);
  }
  for (const tree of PARK_TREES) {
    assert.equal(isPointOnAsphaltRoad(tree.x, tree.z, -0.5), false, `Tree overlaps road at ${tree.x},${tree.z}`);
    assert.equal(isInRiverChannel(tree.x, tree.z), false);
  }

  const sampleBench = PARK_BENCHES[0];
  const benchHit = resolveCircleBuildingCollisions({ x: sampleBench.x, z: sampleBench.z }, 0.6);
  assert.equal(benchHit.collided, true);

  const sampleBin = TRASH_BINS[0];
  const binHit = resolveCircleBuildingCollisions({ x: sampleBin.x, z: sampleBin.z }, 0.5);
  assert.equal(binHit.collided, true);
});

test('phone fast travel points cover BİM, A101, ŞOK, Migros and main streets safely on sidewalks', () => {
  const ids = FAST_TRAVEL_POINTS.map((p) => p.id);
  for (const requiredId of ['bim_onu', 'a101_onu', 'sok_onu', 'migros_onu', 'ataturk_cd', 'cumhuriyet_blv', 'harbiye_cd']) {
    assert.ok(ids.includes(requiredId), `Missing fast travel point ${requiredId}`);
  }

  const streets = FAST_TRAVEL_POINTS.filter((p) => p.category === 'street');
  assert.ok(streets.length >= 4);

  for (const pt of FAST_TRAVEL_POINTS) {
    assert.equal(isInRiverChannel(pt.x, pt.z), false, `Fast travel ${pt.id} lands in river`);
    assert.equal(
      isPointOnAsphaltRoad(pt.x, pt.z, 0),
      false,
      `Fast travel ${pt.id} (${pt.x}, ${pt.z}) sits on asphalt road`
    );
    const col = resolveCircleBuildingCollisions({ x: pt.x, z: pt.z }, 0.5);
    assert.equal(col.collided, false, `Fast travel ${pt.id} (${pt.x}, ${pt.z}) collides with building/prop`);
    const clamped = clampPedestrianToSidewalk(pt.x, pt.z, 0.52);
    assert.equal(isPointOnAsphaltRoad(clamped.x, clamped.z, 0), false);
    assert.equal(getGroundHeight(clamped.x, clamped.z) >= 0, true);
  }
});

test('interior shop furniture colliders block counters, gondolas, fridges and beds while keeping aisles & doors passable', () => {
  // 1. BİM Market (x=-64, z=44, w=16, d=11, facing=south): center aisle clear, left gondola (-2.4) & kasa desk block clipping
  const bim = ENTERABLE_SHOPS.find((s) => s.id === 'bim_market')!;
  assert.equal(resolveCircleBuildingCollisions({ x: bim.x, z: bim.z }, 0.55).collided, false);
  assert.equal(resolveCircleBuildingCollisions({ x: bim.x - 2.4, z: bim.z - 0.3 }, 0.55).collided, true);
  assert.equal(resolveCircleBuildingCollisions({ x: bim.x + 8 - 2.6, z: bim.z + 5.5 - 2.1 }, 0.55).collided, true);

  // 2. Ali Kasabı (x=70.5, z=-14.5, w=9, d=9, facing=south): window meat showcase & main counter block clipping
  const kasap = ENTERABLE_SHOPS.find((s) => s.id === 'ali_kasabi')!;
  assert.equal(resolveCircleBuildingCollisions({ x: kasap.x - 2.8, z: kasap.z + 4.5 - 1.55 }, 0.5).collided, true);
  assert.equal(resolveCircleBuildingCollisions({ x: kasap.x + 1.2, z: kasap.z - (4.5 - 2.3) }, 0.5).collided, true);

  // 3. Mert'in Evi (x=106, z=44, w=14, d=12, facing=south): sofa, bed and TV stand block clipping while floor height = 0.12
  const home = ENTERABLE_SHOPS.find((s) => s.id === 'kadir_evi')!;
  assert.equal(home.name, 'Mert’in Evi');
  assert.equal(getGroundHeight(home.x, home.z), 0.12);
  assert.equal(resolveCircleBuildingCollisions({ x: home.x - 2.4, z: home.z + 1.8 }, 0.5).collided, true);
  assert.equal(resolveCircleBuildingCollisions({ x: home.x + 7 - 2.3, z: home.z - 6 + 2.5 }, 0.5).collided, true);
});

test('central scene-based audio & music system maps all 12 uploaded assets (including mosque Adhan), supports intermittent regional interludes, and silences music during speech', () => {
  const allPaths = [
    ...Object.values(REGIONAL_MUSIC_TRACKS).map((t) => t.src),
    ...Object.values(SCENE_VOICE_CUES).map((v) => v.src),
    MOSQUE_ADHAN_SRC,
  ];
  assert.equal(allPaths.length, 12);

  for (const webPath of allPaths) {
    const diskPath = path.join(process.cwd(), 'public', webPath.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing uploaded audio file on disk: ${diskPath}`);
  }

  assert.equal(getMusicTrackForDistrict('Köprübaşı Meydanı'), 'ayse_antakya');
  assert.equal(getMusicTrackForDistrict('Kemalpaşa · Tarihi Uzun Çarşı'), 'ayse_antakya');
  assert.equal(getMusicTrackForDistrict('Harbiye & Defne'), 'gel_canim');
  assert.equal(getMusicTrackForDistrict('Kurtuluş & Saraykent'), 'gel_canim');

  const audio = new HatayAudioEngine();
  assert.equal(audio.getCurrentMusicLabel(), DEFAULT_GAME_MUSIC_LABEL);

  const origAudio = (globalThis as Record<string, unknown>).Audio;
  const createdAudio: MockAudio[] = [];
  class MockAudio {
    public src: string;
    public loop = false;
    public preload = 'auto';
    public volume = 1;
    public currentTime = 0;
    public paused = true;
    public onended: (() => void) | null = null;
    public onerror: (() => void) | null = null;
    constructor(src = '') {
      this.src = src;
      createdAudio.push(this);
    }
    addEventListener() {}
    play() {
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }
  (globalThis as Record<string, unknown>).Audio = MockAudio;

  try {
    const regionRes = audio.setRegionalMusicForDistrict('Harbiye & Defne', 15, true);
    assert.equal(regionRes.startedInterlude, true);
    assert.ok(regionRes.label.includes('Yusuf Johar'));
    assert.equal(audio.isRegionalInterludeActive(), true);

    const musicAudio = createdAudio.find((a) => a.src.includes('.m4a'))!;
    assert.ok(musicAudio);
    assert.equal(musicAudio.paused, false);

    // Advance one frame so regional track ramps up before speech begins
    audio.updateLoops(0.2, false, 0, 0, 15.2);

    // When a voiceover starts, music is silenced/paused immediately
    const subtitles: string[] = [];
    const first = audio.triggerVoiceCue('hatice_abla_sohbet', 16, (line) => subtitles.push(line));
    assert.equal(first, true);
    assert.ok(subtitles[0].includes('Hatice ablacığım'));
    assert.equal(audio.isVoiceBlockingMusic(), true);
    assert.equal(musicAudio.paused, true);
    assert.equal(musicAudio.volume, 0);

    const historicOk = audio.triggerVoiceCue('antakya_tarihi_guzellik', 20, (line) => subtitles.push(line));
    assert.equal(historicOk, true);

    const greetingOk = audio.triggerVoiceCue('nasilsin_mert', 22, (line) => subtitles.push(line));
    assert.equal(greetingOk, true);

    // Cooldown prevents spamming right after
    const second = audio.triggerVoiceCue('hatice_abla_sohbet', 18, (line) => subtitles.push(line));
    assert.equal(second, false);

    // End all 3 queued voice clips in order
    for (let i = 0; i < 3; i++) {
      const playingVoice = createdAudio.find((a) => a.src.includes('.wav') && !a.paused);
      if (playingVoice?.onended) {
        playingVoice.paused = true;
        playingVoice.onended();
      }
    }
    assert.ok(subtitles[1].includes('tarihi güzelliğini'));
    assert.equal(subtitles[2], 'Hıh, nasılsın Mert?');

    // Advance updateLoops past the 0.3s post-speech tail -> music resumes cleanly!
    for (let i = 0; i < 4; i++) {
      audio.updateLoops(0.25, false, 0, 0, 23 + i * 0.25);
    }
    assert.equal(audio.isVoiceBlockingMusic(), false);
    assert.equal(musicAudio.paused, false);
    assert.ok(musicAudio.volume > 0);

    // Advance past regional interlude duration -> reverts seamlessly to the game's own soundtrack
    for (let i = 0; i < REGIONAL_INTERLUDE_DURATION_SEC + 2; i++) {
      audio.updateLoops(1.0, false, 0, 0, 25 + i);
    }
    assert.equal(audio.isRegionalInterludeActive(), false);
    assert.equal(audio.getCurrentMusicLabel(), DEFAULT_GAME_MUSIC_LABEL);
  } finally {
    audio.dispose();
    if (origAudio === undefined) {
      delete (globalThis as Record<string, unknown>).Audio;
    } else {
      (globalThis as Record<string, unknown>).Audio = origAudio;
    }
  }
});

test('distinct mosques have minarets, abdesthane & WC colliders, open doorway, and praying worshipper spots', () => {
  assert.equal(MOSQUES.length, 3);
  const styles = new Set(MOSQUES.map((m) => m.style));
  assert.equal(styles.size, 3);

  for (const m of MOSQUES) {
    assert.ok(m.minarets.length >= 1, `Mosque ${m.id} missing minaret`);
    assert.ok(m.prayerSpots.length >= 4, `Mosque ${m.id} missing prayer spots`);

    // Prayer hall interior and front entrance must be walkable
    const doorZ = m.facing === 'south' ? m.z + m.d * 0.5 : m.z - m.d * 0.5;
    assert.equal(
      resolveCircleBuildingCollisions({ x: m.x, z: doorZ }, 0.55, BUILDINGS).collided,
      false,
      `Mosque ${m.id} doorway blocked`
    );
    assert.equal(
      resolveCircleBuildingCollisions({ x: m.x, z: m.z }, 0.55, BUILDINGS).collided,
      false,
      `Mosque ${m.id} interior blocked`
    );

    // Abdesthane & WC annexes have solid perimeter colliders
    const abdestCol = resolveCircleBuildingCollisions(
      { x: m.x + m.abdesthaneOffset.x, z: m.z + m.abdesthaneOffset.z },
      0.5,
      BUILDINGS
    );
    assert.equal(abdestCol.collided, true, `Mosque ${m.id} abdesthane should have solid colliders`);

    const wcCenterCol = resolveCircleBuildingCollisions(
      { x: m.x + m.tuvaletOffset.x, z: m.z + m.tuvaletOffset.z },
      0.5,
      BUILDINGS
    );
    assert.equal(wcCenterCol.collided, false, `Mosque ${m.id} WC interior should be walk-in`);

    const frontDir = m.facing === 'south' ? 1 : -1;
    const wcWallCol = resolveCircleBuildingCollisions(
      { x: m.x + m.tuvaletOffset.x, z: m.z + m.tuvaletOffset.z + frontDir * 1.9 },
      0.5,
      BUILDINGS
    );
    assert.equal(wcWallCol.collided, true, `Mosque ${m.id} WC back wall should block`);
  }
});

test('Köprübaşı Atatürk Monument roundabout and Honda Kavşağı provide solid island collision and outer circular asphalt', () => {
  assert.equal(ROUNDABOUTS.length, 2);
  const kopru = ROUNDABOUTS.find((r) => r.id === 'koprubasi_ataturk_kavsak')!;
  const honda = ROUNDABOUTS.find((r) => r.id === 'honda_kavsagi')!;
  assert.ok(kopru);
  assert.ok(honda);
  assert.equal(kopru.x, 20);
  assert.equal(kopru.z, 0);
  assert.equal(honda.x, 240);
  assert.equal(honda.z, 0);

  // Island center collides & pushes out cleanly beyond islandRadius
  for (const rb of ROUNDABOUTS) {
    const hit = resolveCircleBuildingCollisions({ x: rb.x + 0.4, z: rb.z }, 0.6, BUILDINGS);
    assert.equal(hit.collided, true);
    assert.ok(Math.hypot(hit.x - rb.x, hit.z - rb.z) >= rb.islandRadius + 0.55);

    // Circular road lane outside islandRadius is drivable asphalt
    assert.equal(isPointOnAsphaltRoad(rb.x + rb.islandRadius + 2.2, rb.z, 0), true);
  }
});

test('overpasses and dal-çık underpasses support multi-level elevations, retaining walls, and vertical traffic separation', () => {
  assert.equal(OVERPASSES.length, 3);
  assert.equal(UNDERPASSES.length, 3);

  const op = OVERPASSES[0]; // armutlu_otogar_ustgecit along z=0, crossCoord=-92, elevation=+5.4
  const opMid = (op.flatMin + op.flatMax) * 0.5;
  assert.equal(getSurfaceHeightAt(opMid, op.coord, 4.5), 5.4);
  assert.equal(getSurfaceHeightAt(opMid, op.coord, 0), 0);

  const up = UNDERPASSES[0]; // kislasaray_ataturk_altgecit along z=0, crossCoord=138, elevation=-4.2
  const upMid = (up.flatMin + up.flatMax) * 0.5;
  assert.equal(getSurfaceHeightAt(upMid, up.coord, -3.5), -4.2);
  assert.equal(getSurfaceHeightAt(upMid, up.coord, 0), 0);

  // Retaining wall keeps underground vehicle inside tunnel corridor
  const wallHit = resolveGradePassSideWalls(upMid, up.coord + up.halfWidth + 0.8, -4.2, 0.95);
  assert.equal(wallHit.collided, true);
  assert.ok(Math.abs(wallHit.z - up.coord) <= up.halfWidth - 0.9);

  // Vertically separated cars (overpass +5.4 vs surface 0) do NOT collide or trigger braking sensor
  const upperCar = { x: opMid, y: 5.4, z: 0, yaw: Math.PI / 2, vx: 12, vz: 0, speed: 12, length: 4.3, width: 1.9, activeInTraffic: true };
  const lowerCar = { x: opMid, y: 0, z: 0, yaw: 0, vx: 0, vz: 10, speed: 10, length: 4.3, width: 1.9, activeInTraffic: true };
  const events = resolveVehiclePairCollisions([upperCar, lowerCar]);
  assert.equal(events.length, 0);

  const sensor = evaluateForwardVehicleSensor({
    ego: upperCar,
    maxCruiseMps: 14,
    isPatrol: true,
    vehicles: [upperCar, lowerCar],
    pedestrians: [],
    signals: { ns: 'red', ew: 'red' },
    yawErr: 0,
  });
  assert.equal(sensor.shouldBrake, false);
  assert.equal(sensor.hazardReason, 'none');
});

test('proximity mosque ezan plays the real Adhan recording inside mosque radius, retries on gesture unlock, and pauses cleanly when moving away', async () => {
  const audio = new HatayAudioEngine();
  const origAudio = (globalThis as Record<string, unknown>).Audio;
  const origWindow = (globalThis as Record<string, unknown>).window;
  const created: MockAdhanAudio[] = [];
  let blockAutoplay = false;

  class MockAdhanAudio {
    public src: string;
    public loop = false;
    public preload = 'auto';
    public volume = 0;
    public currentTime = 0;
    public paused = true;
    public onended: (() => void) | null = null;
    public onerror: (() => void) | null = null;
    constructor(src = '') {
      this.src = src;
      created.push(this);
    }
    addEventListener() {}
    play() {
      if (blockAutoplay) {
        return Promise.reject(new Error('Autoplay blocked until user gesture'));
      }
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }
  (globalThis as Record<string, unknown>).Audio = MockAdhanAudio;
  (globalThis as Record<string, unknown>).window = {};

  try {
    // 1. Even if autoplay blocks first play(), init() gesture unlock resumes the ezan cleanly
    blockAutoplay = true;
    audio.updateMosqueAdhan(18, true, 0.25);
    await Promise.resolve();
    assert.equal(created.length, 1);
    assert.equal(created[0].src, MOSQUE_ADHAN_SRC);
    assert.equal(created[0].loop, true);
    assert.equal(created[0].paused, true);

    blockAutoplay = false;
    audio.init();
    await Promise.resolve();
    assert.equal(created[0].paused, false);
    assert.equal(audio.isMosqueAdhanAudioPlaying(), true);

    // 2. Approach within 18m of Habibi Neccar / Ulu Camii / Defne Camii -> ezan ramps smoothly
    for (let i = 0; i < 10; i++) {
      audio.updateMosqueAdhan(18, true, 0.25);
    }
    assert.ok(audio.getMosqueAdhanLevel() > 0.5);
    assert.ok(created[0].volume > 0.45);
    assert.equal(created[0].paused, false);

    // 3. Move beyond MOSQUE_ADHAN_RADIUS -> ezan fades out, pauses, and resets cleanly
    for (let i = 0; i < 15; i++) {
      audio.updateMosqueAdhan(MOSQUE_ADHAN_RADIUS + 20, true, 0.25);
    }
    assert.equal(audio.getMosqueAdhanLevel(), 0);
    assert.equal(created[0].volume, 0);
    assert.equal(created[0].paused, true);
    assert.equal(audio.isMosqueAdhanAudioPlaying(), false);
  } finally {
    audio.dispose();
    if (origAudio === undefined) {
      delete (globalThis as Record<string, unknown>).Audio;
    } else {
      (globalThis as Record<string, unknown>).Audio = origAudio;
    }
    if (origWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = origWindow;
    }
  }
});

test('multi-pass building collision resolves overlapping interior corners without wall tunneling', () => {
  const b1 = {
    id: 'corner_test_a',
    x: 610,
    z: 600,
    w: 6,
    d: 2,
    h: 4,
    kind: 'wall' as const,
    color: 0xffffff,
    roofColor: 0x333333,
  };
  const b2 = {
    id: 'corner_test_b',
    x: 607,
    z: 603,
    w: 2,
    d: 6,
    h: 4,
    kind: 'wall' as const,
    color: 0xffffff,
    roofColor: 0x333333,
  };
  const list = [b1, b2];
  const res = resolveCircleBuildingCollisions({ x: 607.6, z: 600.6 }, 0.55, list);
  assert.equal(res.collided, true);
  // Second verification pass ensures resolved point is pushed cleanly outside both intersecting walls
  const recheck = resolveCircleBuildingCollisions({ x: res.x, z: res.z }, 0.54, list);
  assert.equal(recheck.collided, false);
});

test('expanded map civic landmarks, Uzun Çarşı, Hal Pazar, emergency units & fast travel points are off asphalt roads and jam-free', () => {
  assert.ok(VEHICLE_SPECS.ambulans);
  assert.ok(VEHICLE_SPECS.itfaiye);

  assert.equal(CIVIC_LANDMARKS.length, 10);
  for (const lm of CIVIC_LANDMARKS) {
    assert.equal(isPointOnAsphaltRoad(lm.x, lm.z, 0), false, `Civic landmark ${lm.id} sits on asphalt road`);
    assert.equal(isInRiverChannel(lm.x, lm.z), false, `Civic landmark ${lm.id} sits in Asi river`);
  }

  // Uzun Çarşı contains kuyumcular, Hatay telefoncular & esnaf shops along an open car-free pedestrian corridor
  assert.ok(UZUN_CARSI_SHOPS.some((s) => s.subCategory === 'kuyumcu'));
  assert.ok(UZUN_CARSI_SHOPS.some((s) => s.subCategory === 'telefoncu'));
  assert.ok(UZUN_CARSI_SHOPS.some((s) => s.subCategory === 'esnaf'));
  for (let px = 266; px <= 334; px += 12) {
    assert.equal(isPointOnAsphaltRoad(px, -165, 0), false, `Uzun Çarşı corridor at x=${px} hits road`);
    assert.equal(
      resolveCircleBuildingCollisions({ x: px, z: -165 }, 0.6, BUILDINGS).collided,
      false,
      `Uzun Çarşı pedestrian corridor blocked at x=${px}`
    );
  }

  // Hal Pazar aisle is unobstructed and off-road
  for (let hx = -330; hx <= -270; hx += 15) {
    assert.equal(isPointOnAsphaltRoad(hx, -159, 0), false, `Hal Pazar corridor at x=${hx} hits road`);
    assert.equal(
      resolveCircleBuildingCollisions({ x: hx, z: -159 }, 0.6, BUILDINGS).collided,
      false,
      `Hal Pazar pedestrian corridor blocked at x=${hx}`
    );
  }

  // Parked Ambulans & İtfaiye sit safely in off-road facility bays
  assert.equal(EMERGENCY_PARKED_SPOTS.length, 2);
  for (const em of EMERGENCY_PARKED_SPOTS) {
    assert.equal(isPointOnAsphaltRoad(em.x, em.z, 0), false, `Emergency unit ${em.kind} parked on road`);
    assert.equal(
      resolveCircleBuildingCollisions({ x: em.x, z: em.z }, 1.0, BUILDINGS).collided,
      false,
      `Emergency unit ${em.kind} overlaps building`
    );
  }

  // Phone fast-travel includes all newly requested Hatay destinations
  const ftIds = new Set(FAST_TRAVEL_POINTS.map((p) => p.id));
  for (const req of [
    'asi_nehri',
    'hastane',
    'itfaiye',
    'belediye_binasi',
    'tarihi_meclis',
    'orman_gen_md',
    'karayollari_gen_md',
    'ptt_merkez',
    'ptt_sube',
    'uzun_carsi_pazar',
    'hal_pazar',
  ]) {
    assert.ok(ftIds.has(req), `Missing phone fast-travel point: ${req}`);
  }

  const audio = new HatayAudioEngine();
  audio.updateEmergencySiren(0.8, 0.016);
  audio.updateEmergencySiren(0, 0.016);
  audio.dispose();
});

test('surface alignment covers mosque carpets, marble, courtyards, shops, parks, and sidewalks cleanly', () => {
  const mosque = MOSQUES[0];
  assert.equal(getSurfaceHeightAt(mosque.x, mosque.z, 0), 0.275);
  assert.equal(getSurfaceHeightAt(mosque.x + mosque.w * 0.5 - 0.35, mosque.z, 0), 0.26);

  const frontDir = mosque.facing === 'south' ? 1 : -1;
  const courtyardZ = mosque.z + frontDir * (mosque.d * 0.5 + 3.0);
  assert.equal(getSurfaceHeightAt(mosque.x, courtyardZ, 0), 0.16);

  const shop = ENTERABLE_SHOPS[0];
  assert.equal(getSurfaceHeightAt(shop.x, shop.z, 0), 0.12);

  const park = PARK_ZONES[0];
  assert.ok(getSurfaceHeightAt(park.x, park.z, 0) >= 0.065);

  const sw = SIDEWALK_BLOCKS[0];
  assert.ok(getSurfaceHeightAt(sw.x, sw.z, 0) >= 0.04);
  assert.equal(getGroundHeight(PLAYER_SPAWN.x, PLAYER_SPAWN.z), 0);
});

test('character and NPC pairwise separation prevents stacked coordinates while keeping anchored NPCs steady', () => {
  const actors = [
    { x: 100, z: 100, anchored: false },
    { x: 100, z: 100, anchored: false },
    { x: 100.2, z: 100.1, anchored: true },
  ];
  const moved = resolveCharacterNpcPairwiseSeparation(actors, 0.88, 3);
  assert.equal(moved, true);
  assert.equal(actors[2].x, 100.2);
  assert.equal(actors[2].z, 100.1);
  for (let i = 0; i < actors.length; i++) {
    for (let j = i + 1; j < actors.length; j++) {
      const dist = Math.hypot(actors[i].x - actors[j].x, actors[i].z - actors[j].z);
      assert.ok(dist >= 0.87, `Actors ${i} and ${j} remained too close: ${dist}`);
    }
  }
});

test('Uzun Çarşı bollards, bridge parapets, and hull physics block vehicles without trapping pedestrians', () => {
  // Pedestrians pass through the central bollard gap at Uzun Çarşı entrance (x=257.8, z=-165)
  const pedGate = resolveCircleBuildingCollisions({ x: 257.8, z: -165 }, 0.36, BUILDINGS);
  assert.equal(pedGate.collided, false);

  // Taxis and cars (width >= 1.82) cannot pass through the pedestrian bollards
  const carSpec = VEHICLE_SPECS.taksi;
  const carGate = resolveVehicleHullBuildingCollisions({ x: 257.8, z: -165 }, Math.PI / 2, carSpec.length, carSpec.width, BUILDINGS);
  assert.equal(carGate.collided, true);

  // River bridge parapets clamp vehicles onto the bridge deck rather than dropping into Asi river
  const bridge = BRIDGES[0];
  const bridgeClamp = resolveGradePassSideWalls(-6, bridge.zCenter + bridge.halfWidth + 0.4, bridge.deckHeight, 1.0);
  assert.equal(bridgeClamp.collided, true);
  assert.ok(Math.abs(bridgeClamp.z - bridge.zCenter) < bridge.halfWidth);

  // Ground-level vehicles cannot clip sideways into overpass ramp concrete abutments
  const op = OVERPASSES[0];
  const opSideClamp = resolveGradePassSideWalls(op.min + 14, op.coord + op.halfWidth + 0.4, 0, 1.0);
  assert.equal(opSideClamp.collided, true);
  assert.ok(opSideClamp.z >= op.coord + op.halfWidth + 1.0);

  // Multi-circle vehicle physics rebound cleanly at high impact speed
  const b = BUILDINGS[0];
  const phys = stepVehiclePhysics(
    {
      x: b.x - b.w * 0.5 - 1.5,
      z: b.z,
      yaw: Math.PI / 2,
      vx: 22,
      vz: 0,
      speed: 22,
      steerAngle: 0,
      hp: 100,
      maxHp: 100,
    },
    carSpec,
    { throttle: 1, steer: 0, handbrake: false },
    0.05
  );
  assert.ok(phys.impactForce > 0);
  assert.ok(phys.next.x <= b.x - b.w * 0.5 - 0.8);
});

test('external textures exist in public assets, preload/cache cleanly, and Karayolları fleet unit sits safely off-road', () => {
  const keys = Object.keys(EXTERNAL_TEXTURE_URLS) as (keyof typeof EXTERNAL_TEXTURE_URLS)[];
  assert.equal(keys.length, 34);
  assert.equal('playerFace' in EXTERNAL_TEXTURE_URLS, false);
  assert.equal('womanFace' in EXTERNAL_TEXTURE_URLS, false);
  for (const k of keys) {
    const rel = EXTERNAL_TEXTURE_URLS[k].replace(/^\/+/, '');
    const fullPath = path.join(process.cwd(), 'public', rel);
    assert.ok(fs.existsSync(fullPath), `Missing public texture asset: ${fullPath}`);
  }

  // Preloading and variant lookup cache cleanly without creating duplicate instances for identical UV settings
  preloadExternalTextures(4);
  const v1 = getCachedExternalTextureVariant('mosqueDomeAndTile', {
    wrapS: 1001,
    wrapT: 1001,
    offsetX: 0.005,
    offsetY: 0,
    repeatX: 0.485,
    repeatY: 1,
    anisotropy: 4,
  });
  const v2 = getCachedExternalTextureVariant('mosqueDomeAndTile', {
    wrapS: 1001,
    wrapT: 1001,
    offsetX: 0.005,
    offsetY: 0,
    repeatX: 0.485,
    repeatY: 1,
    anisotropy: 4,
  });
  assert.equal(v1, v2);

  // Karayolları spec and parked compound coordinates remain clear of roads and buildings
  const kr = VEHICLE_SPECS.karayollari;
  assert.ok(kr);
  assert.equal(kr.plate, '31 KRY 031');
  assert.equal(isPointOnAsphaltRoad(586, -254, 0), false, 'Karayolları parked vehicle should sit off asphalt roads');
  assert.equal(
    resolveVehicleHullBuildingCollisions({ x: 586, z: -254 }, Math.PI / 2, kr.length, kr.width, BUILDINGS).collided,
    false,
    'Karayolları parked vehicle overlaps building collider'
  );
});

test('spatial broadphase resolves >24 vehicle pairs accurately and forward sensor supports filtered nearby lists', () => {
  const vehicles = Array.from({ length: 28 }, (_, idx) => {
    const baseX = idx === 25 ? 201.4 : idx * 42;
    const baseZ = idx === 25 ? 0 : (idx % 3) * 38;
    const x = idx === 5 ? 200 : baseX;
    const z = idx === 5 ? 0 : baseZ;
    return {
      x,
      y: 0,
      z,
      yaw: 0,
      vx: idx === 5 ? 8 : 0,
      vz: 0,
      length: 4.4,
      width: 1.9,
      speed: idx === 5 ? 8 : 0,
    };
  });

  const contacts = resolveVehiclePairCollisions(vehicles);
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].indexA, 5);
  assert.equal(contacts[0].indexB, 25);
  assert.ok(vehicles[5].x < 200);
  assert.ok(vehicles[25].x > 201.4);

  // Forward sensor matches full-list result when given nearby subset
  const ego = { x: 18, y: 0, z: -40, yaw: 0, speed: 9 };
  const ahead = { x: 18, y: 0, z: -31, yaw: 0, speed: 0 };
  const far = { x: 420, y: 0, z: 420, yaw: 0, speed: 0 };
  const signals = { ns: 'green' as const, ew: 'red' as const };
  const sFull = evaluateForwardVehicleSensor({
    ego,
    maxCruiseMps: 12,
    isPatrol: true,
    vehicles: [ego, ahead, far],
    pedestrians: [],
    signals,
    yawErr: 0,
  });
  const sFiltered = evaluateForwardVehicleSensor({
    ego,
    maxCruiseMps: 12,
    isPatrol: true,
    vehicles: [ego, ahead, far],
    pedestrians: [],
    nearbyVehicles: [ego, ahead],
    nearbyPedestrians: [],
    signals,
    yawErr: 0,
  });
  assert.equal(sFull.hazardReason, 'vehicle');
  assert.equal(sFiltered.hazardReason, 'vehicle');
  assert.equal(sFiltered.targetSpeedMps, sFull.targetSpeedMps);
});


