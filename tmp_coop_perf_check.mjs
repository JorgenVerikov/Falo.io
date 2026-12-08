import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { WebSocketServer, WebSocket } from 'ws';

globalThis.window = globalThis.window || { location: { protocol: 'http:', host: 'localhost:3000', hostname: 'localhost' } };

import { CoopWorld } from './server/coopWorld.js';
import { RoomManager } from './server/roomManager.js';
import { CoopClient } from './src/net/coopClient.js';
import { CONFIG } from './src/config/index.js';
import { checkPolygonHit } from './src/systems/physics.js';

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return sorted[idx];
}

async function runHeavyBenchmark() {
  const hostProfile = {
    playerName: 'HostOne',
    isGuest: false,
    fillColor: '#00b2e1',
    strokeColor: '#0083a8',
    activeColor: 'cyan',
    unlockedChassis: Object.keys(CONFIG.CHASSIS),
    crewLevels: { damage: 3, reload: 3, movement: 3, maxHp: 3 },
    hiredAllies: [
      { id: 'ally_1', name: 'MedicAI', chassisKey: 'medic', level: 45 },
      { id: 'ally_2', name: 'AegisAI', chassisKey: 'pion', level: 45 },
      { id: 'ally_3', name: 'SniperAI', chassisKey: 'ranger', level: 45 }
    ]
  };

  const world = new CoopWorld({ hostProfile, allowAI: true });
  world.startMatch([
    { id: 'p1', profile: hostProfile, isHost: true },
    { id: 'p2', profile: { playerName: 'GuestSmasher', isGuest: true }, isHost: false },
    { id: 'p3', profile: { playerName: 'GuestNecro', isGuest: true }, isHost: false },
    { id: 'p4', profile: { playerName: 'GuestMirage', isGuest: true }, isHost: false }
  ]);

  // Upgrade players to high-load tier-4/5 chassis
  world.handleAdminAction('p1', { action: 'grant_max_level', targetId: 'ALL' });
  world.handleAdminAction('p1', { action: 'set_god_mode', targetId: 'ALL', enabled: true });
  world.handleAdminAction('p1', { action: 'set_chassis', targetId: 'p1', chassisKey: 'pion' });
  world.handleAdminAction('p1', { action: 'set_chassis', targetId: 'p2', chassisKey: 'landmine' });
  world.handleAdminAction('p1', { action: 'set_chassis', targetId: 'p3', chassisKey: 'necromancer' });
  world.handleAdminAction('p1', { action: 'set_chassis', targetId: 'p4', chassisKey: 'mirage' });

  const p1 = world.players.get('p1');
  const p2 = world.players.get('p2');
  const p3 = world.players.get('p3');
  const p4 = world.players.get('p4');

  // Spawn 160 shapes & 45 enemies (including bosses, cloakers, sappers)
  world.handleAdminAction('p1', { action: 'spawn_shape', shapeType: 'square', count: 60 });
  world.handleAdminAction('p1', { action: 'spawn_shape', shapeType: 'pentagon', count: 60 });
  world.handleAdminAction('p1', { action: 'spawn_shape', shapeType: 'alphaPentagon', count: 40 });
  world.handleAdminAction('p1', { action: 'spawn_enemy', archetypeKey: 'basic', count: 20 });
  world.handleAdminAction('p1', { action: 'spawn_enemy', archetypeKey: 'sapper', count: 12 });
  world.handleAdminAction('p1', { action: 'spawn_enemy', archetypeKey: 'cloaker', count: 11 });
  world.handleAdminAction('p1', { action: 'spawn_enemy', archetypeKey: 'guardianBoss', count: 1 });
  world.handleAdminAction('p1', { action: 'spawn_enemy', archetypeKey: 'aresBoss', count: 1 });

  // Active combat inputs for all 4 human players
  world.handlePlayerInput('p1', { seq: 1, moveX: 0.6, moveY: 0.3, aimAngle: 0.2, isFiring: true, isRightDown: true });
  world.handlePlayerInput('p2', { seq: 1, moveX: -0.5, moveY: 0.4, aimAngle: 1.4, isFiring: true, dashPressed: true });
  world.handlePlayerInput('p3', { seq: 1, moveX: 0.2, moveY: -0.7, aimAngle: 2.3, isFiring: true });
  world.handlePlayerInput('p4', { seq: 1, moveX: -0.4, moveY: -0.5, aimAngle: -0.8, isFiring: true });

  // Warmup 30 ticks
  for (let i = 0; i < 30; i++) {
    world.step(1 / 60);
  }

  const tickTimes = [];
  const snapTimes = [];
  let totalJsonBytes = 0;
  let snapCount = 0;

  for (let i = 0; i < 600; i++) {
    world.handlePlayerInput('p1', { seq: i + 2, moveX: Math.cos(i * 0.05), moveY: Math.sin(i * 0.05), aimAngle: i * 0.03, isFiring: true });
    world.handlePlayerInput('p2', { seq: i + 2, moveX: Math.sin(i * 0.07), moveY: Math.cos(i * 0.07), aimAngle: -i * 0.02, dashPressed: (i % 90 === 0) });

    const t0 = performance.now();
    world.step(1 / 60);
    const t1 = performance.now();
    tickTimes.push(t1 - t0);

    if (i % 2 === 0) {
      const s0 = performance.now();
      const worldSnap = world.buildSharedWorldSnapshot();
      const worldJson = JSON.stringify(worldSnap);
      for (const id of ['p1', 'p2', 'p3', 'p4']) {
        JSON.stringify(world.buildSelfState(id));
      }
      const s1 = performance.now();
      snapTimes.push(s1 - s0);
      totalJsonBytes += worldJson.length;
      snapCount++;
    }
  }

  const finalSnap = world.buildSharedWorldSnapshot();
  for (const pl of finalSnap.players) {
    assert(Number.isFinite(pl.x) && Number.isFinite(pl.y), 'Player coordinates must remain finite');
    assert(Number.isFinite(pl.hp) && Number.isFinite(pl.mhp), 'Player HP must remain finite');
  }
  for (const en of finalSnap.enemies) {
    assert(Number.isFinite(en.x) && Number.isFinite(en.y), 'Enemy coordinates must remain finite');
  }
  for (const sh of finalSnap.shapes) {
    assert(Number.isFinite(sh.x) && Number.isFinite(sh.y), 'Shape coordinates must remain finite');
  }

  tickTimes.sort((a, b) => a - b);
  snapTimes.sort((a, b) => a - b);
  const avgTick = tickTimes.reduce((a, b) => a + b, 0) / tickTimes.length;
  const p95Tick = percentile(tickTimes, 0.95);
  const maxTick = tickTimes[tickTimes.length - 1];
  const avgSnap = snapTimes.reduce((a, b) => a + b, 0) / snapTimes.length;
  const avgBytes = Math.round(totalJsonBytes / Math.max(1, snapCount));

  console.log('[BENCHMARK]', JSON.stringify({
    avgTickMs: +avgTick.toFixed(3),
    p95TickMs: +p95Tick.toFixed(3),
    maxTickMs: +maxTick.toFixed(3),
    avgSnapSerializeMs: +avgSnap.toFixed(3),
    avgWorldJsonBytes: avgBytes,
    entitiesAtEnd: {
      players: finalSnap.players.length,
      allies: finalSnap.allies.length,
      enemies: finalSnap.enemies.length,
      shapes: finalSnap.shapes.length,
      projectiles: finalSnap.projectiles.length,
      enemyBullets: finalSnap.enemyBullets.length,
      drones: finalSnap.drones.length
    }
  }));

  assert(avgTick < 10, `Expected avg tick well under 16.6ms budget, got ${avgTick}`);
  assert(p95Tick < 16.6, `Expected p95 tick under 16.6ms budget, got ${p95Tick}`);
}

function runGameplayParityChecks() {
  const hostProfile = {
    playerName: 'Tester',
    isGuest: false,
    unlockedChassis: Object.keys(CONFIG.CHASSIS),
    crewLevels: {},
    hiredAllies: [{ id: 'a1', name: 'HealerBot', chassisKey: 'medic', level: 30 }]
  };
  const world = new CoopWorld({ hostProfile, allowAI: true });
  world.startMatch([
    { id: 'host', profile: hostProfile, isHost: true },
    { id: 'guest', profile: { playerName: 'GuestOne', isGuest: true }, isHost: false }
  ]);

  // 1. Admin actions parity (host -> guest, max level, god mode, ally)
  const okMax = world.handleAdminAction('host', { action: 'grant_max_level', targetId: 'guest' });
  assert.equal(okMax, true);
  assert.equal(world.players.get('guest').level, CONFIG.PLAYER.maxLevel);
  world.handleAdminAction('host', { action: 'set_god_mode', targetId: 'guest', enabled: true });
  assert.equal(world.players.get('guest').godMode, true);
  world.handleAdminAction('host', { action: 'set_ally_god_mode', enabled: true });
  assert.equal(world.allyGodMode, true);

  // 2. Boss polygon hitbox check (checkPolygonHit)
  const hitCenter = checkPolygonHit(0, 0, 10, 0, 0, 100, 5, 0);
  const missFarCorner = checkPolygonHit(99, 99, 5, 0, 0, 100, 5, 0);
  assert.equal(hitCenter, true);
  assert.equal(missFarCorner, false);

  // 3. Smasher orbitShield / dash trap conversion & bullet parry
  world.handleAdminAction('host', { action: 'set_chassis', targetId: 'host', chassisKey: 'pion' });
  const host = world.players.get('host');
  host.x = 0;
  host.y = 0;
  host.dashTimer = 0.2;
  world.handleAdminAction('host', { action: 'spawn_enemy', archetypeKey: 'sapper', count: 1 });
  const sapper = world.waveMgr.enemies[0];
  sapper.x = 600;
  sapper.y = 0;

  // Inject enemy trap right on player body during smasher dash
  world.waveMgr.enemyBullets.push({
    x: 15,
    y: 0,
    vx: -50,
    vy: 0,
    radius: 14,
    damage: 10,
    hp: 40,
    maxHp: 40,
    isTrap: true,
    shape: 'trap',
    sides: 3,
    color: '#ff0000',
    strokeColor: '#990000',
    lifetime: 5,
    maxLifetime: 5
  });
  const beforeProjCount = host.weaponSys.projectiles.length;
  world.step(1 / 60);
  const converted = host.weaponSys.projectiles.length > beforeProjCount || host.weaponSys.projectiles.some(p => p.pushedFromEnemyTrap);
  assert.equal(converted, true, 'Enemy trap hit by Smasher dash should convert into friendly player trap projectile');

  // 4. Necromancer infect on square kill
  world.handleAdminAction('host', { action: 'set_chassis', targetId: 'host', chassisKey: 'necromancer' });
  host.weaponSys.drones = [];
  host.weaponSys.activeDroneCount = 0;
  world.waveMgr.shapes = [];
  world.waveMgr.spawnShape(host, 'square', 1, true);
  const sq = world.waveMgr.shapes[0];
  sq.x = host.x + 40;
  sq.y = host.y;
  sq.hp = 1;
  host.weaponSys.projectiles.push({
    x: sq.x,
    y: sq.y,
    vx: 10,
    vy: 0,
    radius: 15,
    damage: 50,
    hp: 50,
    maxHp: 50,
    lifetime: 2,
    maxLifetime: 2
  });
  world.step(1 / 60);
  assert(host.weaponSys.drones.length >= 1, 'Necromancer projectile killing square should infect it into an undead drone');

  console.log('[PARITY] All gameplay parity assertions passed.');
}

async function runLiveRoomAndInterpolationTest() {
  const wss = new WebSocketServer({ port: 0 });
  await new Promise((resolve) => wss.once('listening', resolve));
  const { port } = wss.address();
  const rm = new RoomManager(wss);

  assert.equal(rm.snapshotHz, 30, 'Default RoomManager snapshotHz should be 30Hz');

  const connectClient = () => new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    const clientObj = new CoopClient();
    clientObj.ws = ws;
    const msgs = [];
    ws.on('message', (buf) => {
      const parsed = JSON.parse(buf.toString('utf8'));
      msgs.push(parsed);
      clientObj._handleMessage(parsed);
    });
    ws.once('open', () => resolve({ ws, client: clientObj, msgs }));
    ws.once('error', reject);
  });

  const c1 = await connectClient();
  const c2 = await connectClient();

  try {
    await new Promise((r) => setTimeout(r, 40));
    assert(c1.client.clientId, 'Client 1 received welcome clientId');
    assert(c2.client.clientId, 'Client 2 received welcome clientId');

    c1.ws.send(JSON.stringify({
      type: 'create_room',
      name: 'PerfTestRoom',
      maxPlayers: 4,
      visibility: 'public',
      allowAI: true,
      profile: { playerName: 'Host', isGuest: false }
    }));
    await new Promise((r) => setTimeout(r, 40));
    assert(c1.client.room?.code, 'Room created with valid code');

    c2.ws.send(JSON.stringify({
      type: 'join_room',
      code: c1.client.room.code,
      profile: { playerName: 'Guest', isGuest: true }
    }));
    await new Promise((r) => setTimeout(r, 40));
    assert.equal(c1.client.room.members.length, 2, 'Room has 2 members');

    c1.ws.send(JSON.stringify({ type: 'start_match' }));
    await new Promise((r) => setTimeout(r, 40));
    assert(c1.client.latestWorld && c2.client.latestWorld, 'Both clients received match_started world');

    // Feed inputs and let 30Hz snapshots flow for ~160ms
    c1.ws.send(JSON.stringify({ type: 'input', input: { seq: 1, moveX: 1, moveY: 0, aimAngle: 0.5, isFiring: true } }));
    c2.ws.send(JSON.stringify({ type: 'input', input: { seq: 1, moveX: 0, moveY: 1, aimAngle: -0.5, isFiring: true } }));
    await new Promise((r) => setTimeout(r, 180));

    const snapMsgs1 = c1.msgs.filter(m => m.type === 'snapshot');
    const snapMsgs2 = c2.msgs.filter(m => m.type === 'snapshot');
    assert(snapMsgs1.length >= 2 && snapMsgs1.length <= 8, `Expected ~30Hz snapshots in 180ms, got ${snapMsgs1.length}`);
    assert(snapMsgs2.length >= 2, 'Guest client also received snapshots');

    const interp1 = c1.client.getInterpolatedWorld(performance.now());
    const interp2 = c1.client.getInterpolatedWorld(performance.now() + 16);
    assert(interp1 && Array.isArray(interp1.players) && interp1.players.length === 2, 'Interpolated world contains 2 players');
    assert(Number.isFinite(interp2.players[0].x) && Number.isFinite(interp2.players[1].y), 'Interpolated player positions are finite');

    console.log('[NET_E2E]', JSON.stringify({
      roomCode: c1.client.room.code,
      snapshotsReceivedClient1: snapMsgs1.length,
      snapshotsReceivedClient2: snapMsgs2.length,
      snapshotHz: rm.snapshotHz,
      tickHz: rm.tickHz
    }));
  } finally {
    c1.client.disconnect();
    c2.client.disconnect();
    rm.destroy();
    await new Promise((r) => wss.close(r));
  }
}

await runHeavyBenchmark();
runGameplayParityChecks();
await runLiveRoomAndInterpolationTest();
