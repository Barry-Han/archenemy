import { create } from 'zustand';
import type { Player, Weapon, Vec3, MapData, GameState, Bullet, HitResult } from '../types';

interface GameStore {
  gameState: GameState;
  localPlayerId: string | null;
  
  setLocalPlayer: (id: string) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  updatePlayerPosition: (id: string, position: Vec3, rotation: Vec3) => void;
  updatePlayerHealth: (id: string, health: number) => void;
  addScore: (id: string, points: number) => void;
  switchWeapon: (playerId: string, index: number) => void;
  updateAmmo: (playerId: string, weaponIndex: number, current: number, reserve: number) => void;
  shoot: (playerId: string, position: Vec3, direction: Vec3) => void;
  updateBullets: (bullets: Bullet[]) => void;
  removeBullet: (bulletId: string) => void;
  registerHit: (hit: HitResult) => void;
  setMap: (map: MapData) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
  respawnPlayer: (id: string) => void;
  setGameStatus: (status: GameState['status']) => void;
  reset: () => void;
}

const initialState: GameState = {
  status: 'lobby',
  players: new Map(),
  bullets: [],
  map: null,
  currentMapIndex: 0,
};

const defaultWeapon: Weapon = {
  id: 'assault-rifle',
  name: 'AR-15',
  type: 'primary',
  damage: 25,
  fireRate: 100,
  reloadTime: 2500,
  maxAmmo: 30,
  currentAmmo: 30,
  reserveAmmo: 90,
  spread: 0.02,
  scopeEnabled: true,
  isScoping: false,
};

const pistolWeapon: Weapon = {
  id: 'pistol',
  name: 'Glock 19',
  type: 'secondary',
  damage: 20,
  fireRate: 250,
  reloadTime: 1800,
  maxAmmo: 12,
  currentAmmo: 12,
  reserveAmmo: 48,
  spread: 0.03,
  scopeEnabled: false,
  isScoping: false,
};

const meleeWeapon: Weapon = {
  id: 'knife',
  name: 'Knife',
  type: 'melee',
  damage: 35,
  fireRate: 600,
  reloadTime: 0,
  maxAmmo: 0,
  currentAmmo: 0,
  reserveAmmo: 0,
  spread: 0,
  scopeEnabled: false,
  isScoping: false,
};

const utilityWeapon: Weapon = {
  id: 'grenade',
  name: 'Frag Grenade',
  type: 'utility',
  damage: 100,
  fireRate: 800,
  reloadTime: 1000,
  maxAmmo: 2,
  currentAmmo: 2,
  reserveAmmo: 6,
  spread: 0,
  scopeEnabled: false,
  isScoping: false,
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: initialState,
  localPlayerId: null,

  setLocalPlayer: (id) => set({ localPlayerId: id }),

  updatePlayer: (id, updates) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(id);
    if (player) {
      players.set(id, { ...player, ...updates });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  updatePlayerPosition: (id, position, rotation) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(id);
    if (player) {
      players.set(id, { ...player, position, rotation });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  updatePlayerHealth: (id, health) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(id);
    if (player) {
      const isAlive = health > 0;
      players.set(id, { ...player, health, isAlive, respawnTimer: isAlive ? 0 : 3 });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  addScore: (id, points) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(id);
    if (player) {
      players.set(id, { ...player, score: player.score + points, kills: player.kills + 1 });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  switchWeapon: (playerId, index) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(playerId);
    if (player && index >= 0 && index < player.weaponSlots.length) {
      players.set(playerId, { ...player, currentWeaponIndex: index });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  updateAmmo: (playerId, weaponIndex, current, reserve) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(playerId);
    if (player && player.weaponSlots[weaponIndex]?.weapon) {
      const weaponSlots = [...player.weaponSlots];
      weaponSlots[weaponIndex] = {
        ...weaponSlots[weaponIndex],
        weapon: { ...weaponSlots[weaponIndex].weapon!, currentAmmo: current, reserveAmmo: reserve },
      };
      players.set(playerId, { ...player, weaponSlots });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  shoot: (playerId, position, direction) => set((state) => {
    const bullet: Bullet = {
      id: `${playerId}-${Date.now()}`,
      position,
      direction,
      damage: 25,
      ownerId: playerId,
      timestamp: Date.now(),
    };
    return { gameState: { ...state.gameState, bullets: [...state.gameState.bullets, bullet] } };
  }),

  updateBullets: (bullets) => set((state) => ({
    gameState: { ...state.gameState, bullets },
  })),

  removeBullet: (bulletId) => set((state) => ({
    gameState: { ...state.gameState, bullets: state.gameState.bullets.filter(b => b.id !== bulletId) },
  })),

  registerHit: (hit) => {
    const state = get();
    state.updatePlayerHealth(hit.playerId, Math.max(0, (state.gameState.players.get(hit.playerId)?.health || 100) - hit.damage));
    if ((state.gameState.players.get(hit.playerId)?.health || 100) - hit.damage <= 0) {
      state.addScore(hit.playerId, hit.isHeadshot ? 150 : 100);
    }
  },

  setMap: (map) => set((state) => ({
    gameState: { ...state.gameState, map, currentMapIndex: (state.gameState.currentMapIndex + 1) % 3 },
  })),

  addPlayer: (player) => set((state) => {
    const players = new Map(state.gameState.players);
    players.set(player.id, player);
    return { gameState: { ...state.gameState, players } };
  }),

  removePlayer: (id) => set((state) => {
    const players = new Map(state.gameState.players);
    players.delete(id);
    return { gameState: { ...state.gameState, players } };
  }),

  respawnPlayer: (id) => set((state) => {
    const players = new Map(state.gameState.players);
    const player = players.get(id);
    if (player) {
      const spawnPoints = state.gameState.map?.spawnPoints || [{ x: 0, y: 2, z: 0 }];
      const spawn = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
      players.set(id, {
        ...player,
        position: spawn,
        health: player.maxHealth,
        isAlive: true,
        respawnTimer: 0,
      });
    }
    return { gameState: { ...state.gameState, players } };
  }),

  setGameStatus: (status) => set((state) => ({
    gameState: { ...state.gameState, status },
  })),

  reset: () => set({ gameState: initialState, localPlayerId: null }),
}));

export const createDefaultPlayer = (id: string, name: string): Player => ({
  id,
  name,
  position: { x: 0, y: 3.5, z: -22 },
  rotation: { x: 0, y: 0, z: 0 },
  health: 100,
  maxHealth: 100,
  score: 0,
  kills: 0,
  deaths: 0,
  isGrounded: true,
  isSprinting: false,
  isCrouching: false,
  weaponSlots: [
    { index: 0, weapon: { ...defaultWeapon } },
    { index: 1, weapon: { ...pistolWeapon } },
    { index: 2, weapon: { ...meleeWeapon } },
    { index: 3, weapon: { ...utilityWeapon } },
  ],
  currentWeaponIndex: 0,
  isAlive: true,
  respawnTimer: 0,
});
