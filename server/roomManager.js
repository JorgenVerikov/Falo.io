import crypto from 'crypto';
import { CoopWorld, sanitizeProfile } from './coopWorld.js';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PAYLOAD_BYTES = 64 * 1024;

function sanitizeRoomName(raw) {
  if (typeof raw !== 'string') return 'Squad Room';
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 28);
  return cleaned || 'Squad Room';
}

function sanitizeGameMode(raw) {
  return raw === 'endless' ? 'endless' : 'story';
}

function generateRoomCode(existingRooms) {
  for (let attempt = 0; attempt < 64; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      const idx = crypto.randomInt(0, ROOM_CODE_ALPHABET.length);
      code += ROOM_CODE_ALPHABET[idx];
    }
    if (!existingRooms.has(code)) return code;
  }
  return `R${crypto.randomInt(1000, 9999)}`;
}

export class RoomManager {
  constructor(wss = null, opts = {}) {
    this.clients = new Map();
    this.rooms = new Map();
    this.wss = null;
    this.tickHz = opts.tickHz || 60;
    this.snapshotHz = opts.snapshotHz || 20;
    this._tickMs = 1000 / this.tickHz;
    this._snapshotMs = 1000 / this.snapshotHz;

    this._pingTimer = setInterval(() => {
      const now = Date.now();
      for (const client of this.clients.values()) {
        if (now - client.lastSeen > 60000 && !client.isAlive) {
          try {
            client.ws.terminate?.();
          } catch {
            // ignore
          }
          continue;
        }
        client.isAlive = false;
        try {
          if (client.ws.readyState === 1) {
            client.ws.ping?.();
          }
        } catch {
          // ignore
        }
      }
    }, 20000);
    this._pingTimer.unref?.();

    this._cleanupTimer = setInterval(() => {
      const now = Date.now();
      for (const [code, room] of this.rooms.entries()) {
        if (room.members.length === 0 || (now - room.lastActivityAt > 3600000 && room.state === 'staging')) {
          this._stopRoomTimers(room);
          this.rooms.delete(code);
        }
      }
    }, 30000);
    this._cleanupTimer.unref?.();

    if (wss) {
      this.attachWSS(wss);
    }
  }

  attachWSS(wss) {
    this.wss = wss;
    wss.on('connection', (ws) => {
      try {
        ws._socket?.setNoDelay?.(true);
      } catch {
        // ignore socket option failures
      }
      const client = {
        id: crypto.randomUUID(),
        ws,
        roomCode: null,
        profile: sanitizeProfile({}),
        isAlive: true,
        lastSeen: Date.now(),
        isMobile: false,
        viewHint: null,
        lastSnapSentAt: 0,
        pendingEvents: []
      };
      this.clients.set(client.id, client);

      this._send(client, {
        type: 'welcome',
        clientId: client.id,
        capabilities: {
          gradientProfiles: true
        },
        rooms: this.listPublicRooms()
      });

      ws.on('pong', () => {
        client.isAlive = true;
        client.lastSeen = Date.now();
      });

      ws.on('message', (data) => {
        client.isAlive = true;
        client.lastSeen = Date.now();
        if (data && data.length > MAX_PAYLOAD_BYTES) return;
        let msg = null;
        try {
          const text = typeof data === 'string' ? data : data.toString('utf8');
          msg = JSON.parse(text);
        } catch {
          return;
        }
        if (!msg || typeof msg !== 'object') return;
        this.handleMessage(client, msg);
      });

      ws.on('close', () => {
        this.handleDisconnect(client);
      });

      ws.on('error', () => {
        this.handleDisconnect(client);
      });
    });
  }

  destroy() {
    clearInterval(this._pingTimer);
    clearInterval(this._cleanupTimer);
    for (const room of this.rooms.values()) {
      this._stopRoomTimers(room);
      room.world = null;
    }
    this.rooms.clear();
    this.clients.clear();
  }

  _send(client, payload) {
    if (!client || !client.ws) return;
    if (client.ws.readyState !== 1) return;
    try {
      client.ws.send(JSON.stringify(payload));
    } catch {
      // ignore send errors on closing sockets
    }
  }

  _sendRaw(client, rawJson) {
    if (!client || !client.ws) return;
    if (client.ws.readyState !== 1) return;
    try {
      client.ws.send(rawJson);
    } catch {
      // ignore send errors on closing sockets
    }
  }

  _sendError(client, message) {
    this._send(client, { type: 'error', message: String(message || 'Request failed') });
  }

  _broadcastRoom(room, payloadBuilder) {
    if (typeof payloadBuilder !== 'function') {
      if (!payloadBuilder) return;
      const rawJson = JSON.stringify(payloadBuilder);
      for (let i = 0; i < room.members.length; i++) {
        const client = this.clients.get(room.members[i].clientId);
        if (client) this._sendRaw(client, rawJson);
      }
      return;
    }
    for (let i = 0; i < room.members.length; i++) {
      const member = room.members[i];
      const client = this.clients.get(member.clientId);
      if (!client) continue;
      const payload = payloadBuilder(member);
      if (payload) this._send(client, payload);
    }
  }

  broadcastPublicRooms() {
    const rooms = this.listPublicRooms();
    let rawJson = null;
    for (const client of this.clients.values()) {
      if (!client.roomCode && client.ws && client.ws.readyState === 1) {
        if (rawJson === null) rawJson = JSON.stringify({ type: 'room_list', rooms });
        this._sendRaw(client, rawJson);
      }
    }
  }

  listPublicRooms() {
    const list = [];
    for (const room of this.rooms.values()) {
      if (room.visibility !== 'public') continue;
      if (room.state === 'gameover') continue;
      const host = room.members.find(m => m.isHost) || room.members[0];
      const wave = room.world?.waveMgr?.waveNumber || 0;
      const isBreak = Boolean(room.world?.waveMgr?.isBreak);
      list.push({
        code: room.code,
        name: room.name,
        hostName: host ? host.name : 'Host',
        hostActiveColor: host ? host.activeColor : 'default',
        hostCustomColorConfig: host?.profile?.customColorConfig || null,
        hostFillColor: host ? host.fillColor : '#00b2e1',
        hostStrokeColor: host ? host.strokeColor : '#0083a8',
        allowAI: room.allowAI,
        gameMode: room.gameMode || 'story',
        maxPlayers: room.maxPlayers,
        playerCount: room.members.length,
        state: room.state,
        status: room.state === 'playing'
          ? (isBreak ? `Intermission (Wave ${wave})` : `Wave ${wave}`)
          : 'Waiting',
        wave,
        isBreak
      });
    }
    list.sort((a, b) => {
      if (a.state !== b.state) return a.state === 'staging' ? -1 : 1;
      return b.playerCount - a.playerCount;
    });
    return list;
  }

  serializeRoom(room) {
    const wave = room.world?.waveMgr?.waveNumber || 0;
    const isBreak = Boolean(room.world?.waveMgr?.isBreak);
    return {
      code: room.code,
      name: room.name,
      visibility: room.visibility,
      gameMode: room.gameMode || 'story',
      maxPlayers: room.maxPlayers,
      allowAI: room.allowAI,
      hostId: room.hostClientId,
      state: room.state,
      wave,
      isBreak,
      members: room.members.map(m => {
        const memberLevel = Math.max(1, Math.min(999, Math.floor(Number(m.profile?.accountLevel ?? m.profile?.stats?.accountLevel ?? 1) || 1)));
        const memberXp = Math.max(0, Math.floor(Number(m.profile?.accountXp ?? m.profile?.stats?.accountXp ?? 0) || 0));
        return {
          id: m.playerId,
          name: m.name,
          username: m.profile?.profileUsername || '',
          bio: m.profile?.playerBio || '',
          accountId: m.profile?.accountId || null,
          accountLevel: memberLevel,
          accountXp: memberXp,
          avatarUrl: m.profile?.avatarUrl || null,
          showcaseChassis: m.profile?.showcaseChassis || m.profile?.activeChassis || 'basic',
          activeChassis: m.profile?.activeChassis || 'basic',
          stats: m.profile?.stats ? { ...m.profile.stats, accountLevel: memberLevel, accountXp: memberXp } : null,
          fillColor: m.fillColor,
          strokeColor: m.strokeColor,
          activeColor: m.activeColor,
          customColorConfig: m.profile?.customColorConfig || null,
          isGuest: m.profile?.isGuest === undefined ? true : Boolean(m.profile.isGuest),
          ready: Boolean(m.ready),
          isHost: Boolean(m.isHost)
        };
      })
    };
  }

  _stopRoomTimers(room) {
    if (room.simTimer) {
      clearInterval(room.simTimer);
      room.simTimer = null;
    }
  }

  handleDisconnect(client) {
    if (!client) return;
    if (client.roomCode) {
      this.removeClientFromRoom(client);
    }
    this.clients.delete(client.id);
  }

  removeClientFromRoom(client) {
    if (!client || !client.roomCode) return;
    const room = this.rooms.get(client.roomCode);
    client.roomCode = null;
    if (!room) return;

    const prevIdx = room.members.findIndex(m => m.clientId === client.id);
    if (prevIdx !== -1) {
      room.members.splice(prevIdx, 1);
    }
    room.lastActivityAt = Date.now();

    if (room.world) {
      room.world.removePlayer(client.id);
    }

    if (room.members.length === 0) {
      this._stopRoomTimers(room);
      room.world = null;
      this.rooms.delete(room.code);
      this.broadcastPublicRooms();
      return;
    }

    if (room.hostClientId === client.id) {
      const nextHost = room.members[0];
      nextHost.isHost = true;
      nextHost.ready = true;
      room.hostClientId = nextHost.clientId;
      if (room.world) {
        room.world.setHost(nextHost.playerId, nextHost.profile);
        if (room.state === 'playing' && !room.world.isGameOver) {
          this._emitRoomSnapshot(room, { force: true });
        }
      }
    }

    const serialized = this.serializeRoom(room);
    this._broadcastRoom(room, { type: 'room_state', room: serialized });
    this.broadcastPublicRooms();
  }

  handleMessage(client, msg) {
    const type = msg.type;
    if (typeof type !== 'string') return;

    if (type === 'ping') {
      this._send(client, { type: 'pong', t: msg.t ?? Date.now() });
      return;
    }

    if (type === 'list_rooms') {
      this._send(client, { type: 'room_list', rooms: this.listPublicRooms() });
      return;
    }

    if (type === 'create_room') {
      if (client.roomCode) {
        this.removeClientFromRoom(client);
      }
      client.profile = sanitizeProfile(msg.profile || client.profile);
      const code = generateRoomCode(this.rooms);
      const maxPlayers = Math.max(1, Math.min(8, Math.floor(Number(msg.maxPlayers) || 4)));
      const gameMode = sanitizeGameMode(msg.gameMode);
      const visibility = msg.visibility === 'private' ? 'private' : 'public';
      const allowAI = msg.allowAI !== false;
      const room = {
        code,
        name: sanitizeRoomName(msg.name),
        visibility,
        gameMode,
        maxPlayers,
        allowAI,
        hostClientId: client.id,
        state: 'staging',
        createdAt: Date.now(),
        lastActivityAt: Date.now(),
        members: [
          {
            clientId: client.id,
            playerId: client.id,
            name: client.profile.playerName,
            fillColor: client.profile.fillColor,
            strokeColor: client.profile.strokeColor,
            activeColor: client.profile.activeColor,
            ready: true,
            isHost: true,
            profile: client.profile
          }
        ],
        world: null,
        simTimer: null,
        lastSnapshotAt: 0
      };
      this.rooms.set(code, room);
      client.roomCode = code;

      this._send(client, {
        type: 'room_joined',
        selfId: client.id,
        room: this.serializeRoom(room)
      });
      this.broadcastPublicRooms();
      return;
    }

    if (type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      if (!code) {
        this._sendError(client, 'Enter a valid room code.');
        return;
      }
      const room = this.rooms.get(code);
      if (!room) {
        this._sendError(client, `Room ${code} was not found.`);
        return;
      }
      if (client.roomCode === code) {
        if (msg.profile) {
          client.profile = sanitizeProfile(msg.profile);
          const existingMember = room.members.find(m => m.clientId === client.id);
          if (existingMember) {
            existingMember.name = client.profile.playerName;
            existingMember.fillColor = client.profile.fillColor;
            existingMember.strokeColor = client.profile.strokeColor;
            existingMember.activeColor = client.profile.activeColor;
            existingMember.profile = client.profile;
          }
          if (room.world) {
            const existingPlayer = room.world.players.get(client.id);
            if (existingPlayer) existingPlayer.applyProfile(client.profile);
            if (room.hostClientId === client.id) {
              room.world.hostProfile = client.profile;
              room.world.waveMgr.storage.data = client.profile;
              room.world.syncAlliesColorToHost();
            }
          }
        }
        this._send(client, {
          type: 'room_joined',
          selfId: client.id,
          room: this.serializeRoom(room)
        });
        return;
      }
      if (room.members.length >= room.maxPlayers) {
        this._sendError(client, `Room ${code} is full (${room.maxPlayers}/${room.maxPlayers}).`);
        return;
      }
      if (room.state === 'gameover') {
        this._sendError(client, `Room ${code} just finished a match. Wait for staging reset.`);
        return;
      }

      if (client.roomCode) {
        this.removeClientFromRoom(client);
      }

      client.profile = sanitizeProfile(msg.profile || client.profile);
      room.lastActivityAt = Date.now();
      room.members.push({
        clientId: client.id,
        playerId: client.id,
        name: client.profile.playerName,
        fillColor: client.profile.fillColor,
        strokeColor: client.profile.strokeColor,
        activeColor: client.profile.activeColor,
        ready: false,
        isHost: false,
        profile: client.profile
      });
      client.roomCode = code;

      if (room.state === 'playing' && room.world) {
        room.world.addPlayerMidGame(client.id, client.profile, false);
        const serializedRoom = this.serializeRoom(room);
        this._send(client, {
          type: 'match_started',
          selfId: client.id,
          room: serializedRoom,
          hostUnlockedChassis: room.world.hostProfile?.unlockedChassis || ['basic'],
          self: room.world.buildSelfState(client.id),
          world: room.world.getSnapshot()
        });
        this._broadcastRoom(room, (member) => {
          if (member.clientId === client.id) return null;
          return { type: 'room_state', room: serializedRoom };
        });
      } else {
        const serializedRoom = this.serializeRoom(room);
        this._send(client, {
          type: 'room_joined',
          selfId: client.id,
          room: serializedRoom
        });
        this._broadcastRoom(room, { type: 'room_state', room: serializedRoom });
      }
      this.broadcastPublicRooms();
      return;
    }

    if (type === 'leave_room') {
      this.removeClientFromRoom(client);
      this._send(client, { type: 'left_room' });
      return;
    }

    const room = client.roomCode ? this.rooms.get(client.roomCode) : null;
    if (!room) return;
    room.lastActivityAt = Date.now();

    if (type === 'update_profile') {
      client.profile = sanitizeProfile(msg.profile || client.profile);
      const member = room.members.find(m => m.clientId === client.id);
      if (member) {
        member.name = client.profile.playerName;
        member.fillColor = client.profile.fillColor;
        member.strokeColor = client.profile.strokeColor;
        member.activeColor = client.profile.activeColor;
        member.profile = client.profile;
      }
      if (room.world) {
        const p = room.world.players.get(client.id);
        if (p) p.applyProfile(client.profile);
        if (room.hostClientId === client.id) {
          room.world.hostProfile = client.profile;
          room.world.waveMgr.storage.data = client.profile;
          room.world.syncAlliesColorToHost();
        }
        if (room.state === 'playing' && !room.world.isGameOver) {
          this._emitRoomSnapshot(room, { force: true });
        }
      }
      this._broadcastRoom(room, { type: 'room_state', room: this.serializeRoom(room) });
      this.broadcastPublicRooms();
      return;
    }

    if (type === 'set_ready') {
      if (room.state !== 'staging') return;
      const member = room.members.find(m => m.clientId === client.id);
      if (!member) return;
      member.ready = member.isHost ? true : Boolean(msg.ready);
      this._broadcastRoom(room, { type: 'room_state', room: this.serializeRoom(room) });
      return;
    }

    if (type === 'update_room_settings') {
      if (room.state !== 'staging' || room.hostClientId !== client.id) return;
      if ('allowAI' in msg) room.allowAI = Boolean(msg.allowAI);
      if ('gameMode' in msg) room.gameMode = sanitizeGameMode(msg.gameMode);
      if ('visibility' in msg) room.visibility = msg.visibility === 'private' ? 'private' : 'public';
      if ('maxPlayers' in msg) {
        const requested = Math.max(room.members.length, Math.min(8, Math.floor(Number(msg.maxPlayers) || room.maxPlayers)));
        room.maxPlayers = requested;
      }
      this._broadcastRoom(room, { type: 'room_state', room: this.serializeRoom(room) });
      this.broadcastPublicRooms();
      return;
    }

    if (type === 'start_match') {
      if (room.state !== 'staging') return;
      if (room.hostClientId !== client.id) {
        this._sendError(client, 'Only the room host can launch the squad.');
        return;
      }
      if (room.members.length < 1) return;
      this.startRoomMatch(room);
      return;
    }

    if (type === 'return_to_staging') {
      if (room.state !== 'gameover' && !(room.state === 'playing' && room.hostClientId === client.id)) {
        return;
      }
      this._stopRoomTimers(room);
      room.world = null;
      room.state = 'staging';
      for (let i = 0; i < room.members.length; i++) {
        room.members[i].ready = Boolean(room.members[i].isHost);
      }
      const serialized = this.serializeRoom(room);
      this._broadcastRoom(room, { type: 'room_returned_staging', room: serialized });
      this.broadcastPublicRooms();
      return;
    }

    if (room.state !== 'playing' || !room.world) return;

    if (type === 'input') {
      const inp = msg.input;
      if (inp && typeof inp === 'object') {
        if (typeof inp.isMobile === 'boolean') {
          client.isMobile = inp.isMobile;
        }
        if (Number.isFinite(inp.camX) && Number.isFinite(inp.camY)) {
          client.viewHint = {
            x: inp.camX,
            y: inp.camY,
            halfW: Math.max(700, Math.min(2800, Number(inp.viewHalfW) || 1300)),
            halfH: Math.max(500, Math.min(2200, Number(inp.viewHalfH) || 900)),
            updatedAt: Date.now()
          };
        }
      }
      room.world.handlePlayerInput(client.id, inp);
    } else if (type === 'view') {
      if (typeof msg.isMobile === 'boolean') {
        client.isMobile = msg.isMobile;
      }
      if (Number.isFinite(msg.camX) && Number.isFinite(msg.camY)) {
        client.viewHint = {
          x: msg.camX,
          y: msg.camY,
          halfW: Math.max(700, Math.min(2800, Number(msg.viewHalfW) || 1300)),
          halfH: Math.max(500, Math.min(2200, Number(msg.viewHalfH) || 900)),
          updatedAt: Date.now()
        };
      }
    } else if (type === 'upgrade_stat') {
      room.world.handleUpgradeStat(client.id, msg.statKey);
    } else if (type === 'select_evolution') {
      room.world.handleSelectEvolution(client.id, msg.chassisKey);
    } else if (type === 'ignore_evolution') {
      room.world.handleIgnoreEvolution(client.id);
    } else if (type === 'cycle_stance') {
      room.world.handleCycleStance(client.id);
    } else if (type === 'set_ally_evolution') {
      const ok = room.world.handleSetAllyEvolution(client.id, msg.allyId, msg.chassisKey);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    } else if (type === 'self_destruct') {
      room.world.handleSelfDestruct(client.id);
    } else if (type === 'skip_overwatch') {
      const ok = room.world.handleSkipOverwatch(client.id);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    } else if (type === 'complete_briefing') {
      const ok = room.world.handleCompleteBriefing(client.id);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    } else if (type === 'complete_boss_intro') {
      const ok = room.world.handleCompleteBossIntro(client.id, msg.profile);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    } else if (type === 'chat') {
      const ok = room.world.handlePlayerChat(client.id, msg.text);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    } else if (type === 'admin_action') {
      const ok = room.world.handleAdminAction(client.id, msg);
      if (ok && !room.world.isGameOver) {
        this._emitRoomSnapshot(room, { force: true });
      }
    }
  }

  startRoomMatch(room) {
    this._stopRoomTimers(room);

    const hostMember = room.members.find(m => m.isHost) || room.members[0];
    const world = new CoopWorld({
      hostProfile: hostMember ? hostMember.profile : {},
      allowAI: room.allowAI,
      gameMode: room.gameMode || 'story',
      onGameOver: (summary) => this._handleRoomGameOver(room, summary)
    });

    world.startMatch(
      room.members.map(m => ({
        id: m.playerId,
        profile: m.profile,
        isHost: m.isHost
      }))
    );

    room.world = world;
    room.state = 'playing';
    room.lastSnapshotAt = Date.now();
    room.lastActivityAt = Date.now();

    const roomJson = JSON.stringify(this.serializeRoom(room));
    const initialWorldJson = JSON.stringify(world.getSnapshot());
    const hostUnlockedJson = JSON.stringify(world.hostProfile?.unlockedChassis || ['basic']);
    for (let i = 0; i < room.members.length; i++) {
      const member = room.members[i];
      const client = this.clients.get(member.clientId);
      if (!client || !client.ws || client.ws.readyState !== 1) continue;
      const selfJson = JSON.stringify(world.buildSelfState(member.playerId));
      this._sendRaw(
        client,
        `{"type":"match_started","selfId":${JSON.stringify(member.playerId)},"room":${roomJson},"hostUnlockedChassis":${hostUnlockedJson},"self":${selfJson},"world":${initialWorldJson}}`
      );
    }

    const fixedDt = 1 / this.tickHz;
    const stepMs = this._tickMs;
    const ticksPerSnapshot = Math.max(1, Math.round(this.tickHz / this.snapshotHz));
    let lastTickPerfMs = performance.now();
    let accumMs = 0;
    let ticksSinceSnapshot = 0;

    room.simTimer = setInterval(() => {
      if (room.state !== 'playing' || !room.world || room.world.isGameOver) {
        return;
      }
      const nowPerf = performance.now();
      const elapsedMs = Math.min(stepMs * 4, Math.max(0, nowPerf - lastTickPerfMs));
      lastTickPerfMs = nowPerf;
      accumMs += elapsedMs;

      let steps = 0;
      let shouldEmitSnapshot = false;
      while (accumMs >= stepMs * 0.96 && steps < 4) {
        accumMs = Math.max(0, accumMs - stepMs);
        room.world.step(fixedDt);
        steps++;
        ticksSinceSnapshot++;
        if (room.world.isGameOver) {
          return;
        }
        if (ticksSinceSnapshot >= ticksPerSnapshot) {
          ticksSinceSnapshot = 0;
          shouldEmitSnapshot = true;
        }
      }

      if (shouldEmitSnapshot) {
        room.lastSnapshotAt = Date.now();
        this._emitRoomSnapshot(room);
      }
    }, Math.max(4, Math.floor(this._tickMs * 0.5)));
    room.simTimer.unref?.();

    this.broadcastPublicRooms();
  }

  _filterEventsForPlayer(events, playerId, aoi = null, isMobile = false) {
    if (!events || events.length === 0) return [];
    const out = [];
    const maxParticles = isMobile ? 10 : 18;
    let particleCount = 0;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (!ev) continue;
      if (ev.targetId && ev.targetId !== playerId) continue;
      if (ev.excludeId && ev.excludeId === playerId) continue;
      if (ev.kind === 'particles') {
        if (particleCount >= maxParticles) continue;
        if (aoi && Number.isFinite(ev.x) && Number.isFinite(ev.y)) {
          if (Math.abs(ev.x - aoi.cx) > aoi.halfW || Math.abs(ev.y - aoi.cy) > aoi.halfH) {
            continue;
          }
        }
        particleCount++;
      }
      out.push(ev);
    }
    return out;
  }

  _queueNonParticleEvents(client, events, playerId) {
    if (!events || events.length === 0) return;
    if (!Array.isArray(client.pendingEvents)) client.pendingEvents = [];
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (!ev || ev.kind === 'particles') continue;
      if (ev.targetId && ev.targetId !== playerId) continue;
      if (ev.excludeId && ev.excludeId === playerId) continue;
      if (client.pendingEvents.length < 48) {
        client.pendingEvents.push(ev);
      }
    }
  }

  _emitRoomSnapshot(room, opts = {}) {
    const world = room.world;
    if (!world || room.members.length === 0) return;
    const events = world.drainEvents();
    const frame = typeof world.prepareSnapshotFrame === 'function'
      ? world.prepareSnapshotFrame()
      : null;
    const fallbackWorldJson = frame ? null : JSON.stringify(world.getSnapshot());
    const now = Date.now();
    const force = Boolean(opts.force);

    for (let i = 0; i < room.members.length; i++) {
      const member = room.members[i];
      const client = this.clients.get(member.clientId);
      if (!client || !client.ws || client.ws.readyState !== 1) continue;

      const buffered = client.ws.bufferedAmount || 0;
      // Strict backpressure gate: never stack snapshots into a congested socket (prevents 5-8s ping buildup)
      if (!force && buffered > 20 * 1024) {
        this._queueNonParticleEvents(client, events, member.playerId);
        continue;
      }

      // Adaptive per-client cadence: 20Hz desktop, ~16Hz mobile, stepping down to ~11Hz under mild buffer pressure
      if (!force) {
        const baseIntervalMs = client.isMobile ? 62 : this._snapshotMs;
        const targetIntervalMs = buffered > 6 * 1024 ? Math.max(baseIntervalMs, 88) : baseIntervalMs;
        if (client.lastSnapSentAt > 0 && (now - client.lastSnapSentAt) < (targetIntervalMs - 4)) {
          this._queueNonParticleEvents(client, events, member.playerId);
          continue;
        }
      }

      const selfJson = JSON.stringify(world.buildSelfState(member.playerId));
      let worldJson;
      let aoi = null;
      if (frame && typeof world.buildClientSnapshotFromFrame === 'function') {
        const res = world.buildClientSnapshotFromFrame(frame, member.playerId, client.viewHint, { isMobile: client.isMobile });
        worldJson = JSON.stringify(res.snapshot);
        aoi = res.aoi;
      } else {
        worldJson = fallbackWorldJson;
      }

      const combinedEvents = (client.pendingEvents && client.pendingEvents.length > 0)
        ? client.pendingEvents.concat(events)
        : events;
      const filteredEvents = this._filterEventsForPlayer(combinedEvents, member.playerId, aoi, client.isMobile);
      if (client.pendingEvents) client.pendingEvents.length = 0;

      client.lastSnapSentAt = now;
      this._sendRaw(client, `{"type":"snapshot","self":${selfJson},"world":${worldJson},"events":${JSON.stringify(filteredEvents)}}`);
    }
  }

  _handleRoomGameOver(room, summary) {
    this._stopRoomTimers(room);
    room.state = 'gameover';
    room.lastActivityAt = Date.now();

    const events = room.world ? room.world.drainEvents() : [];
    const worldSnap = room.world ? room.world.getSnapshot() : null;
    const serializedRoom = this.serializeRoom(room);

    this._broadcastRoom(room, (member) => {
      const playerSummary = summary.players.find(p => p.id === member.playerId) || {
        coinsEarned: 0,
        kills: 0,
        level: 1,
        chassis: 'basic'
      };
      return {
        type: 'game_over',
        summary: {
          finalScore: summary.finalScore,
          finalWave: summary.finalWave,
          finalWaveCap: summary.finalWaveCap || 90,
          isVictory: Boolean(summary.isVictory),
          gameMode: summary.gameMode || room.gameMode || 'story',
          coinsEarned: playerSummary.coinsEarned,
          players: summary.players
        },
        room: serializedRoom,
        self: room.world ? room.world.buildSelfState(member.playerId) : null,
        world: worldSnap,
        events: this._filterEventsForPlayer(events, member.playerId)
      };
    });

    this.broadcastPublicRooms();
  }
}
