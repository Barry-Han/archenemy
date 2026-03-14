export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Player {
  id: string;
  name: string;
  position: Vec3;
  rotation: Vec3;
  health: number;
  maxHealth: number;
  score: number;
  kills: number;
  deaths: number;
  isGrounded: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  weaponSlots: WeaponSlot[];
  currentWeaponIndex: number;
  isAlive: boolean;
  respawnTimer: number;
}

export interface WeaponSlot {
  index: number;
  weapon: Weapon | null;
}

export interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  damage: number;
  fireRate: number;
  reloadTime: number;
  maxAmmo: number;
  currentAmmo: number;
  reserveAmmo: number;
  spread: number;
  scopeEnabled: boolean;
  isScoping: boolean;
  secondaryAction?: SecondaryAction;
}

export type WeaponType = 'primary' | 'secondary' | 'melee' | 'utility';

export interface SecondaryAction {
  type: 'scope' | 'ability';
  abilityCooldown?: number;
}

export interface Bullet {
  id: string;
  position: Vec3;
  direction: Vec3;
  damage: number;
  ownerId: string;
  timestamp: number;
}

export interface HitResult {
  playerId: string;
  damage: number;
  isHeadshot: boolean;
  position: Vec3;
}

export interface MapData {
  id: string;
  name: string;
  spawnPoints: Vec3[];
  coverObjects: CoverObject[];
}

export interface CoverObject {
  position: Vec3;
  size: Vec3;
  type: 'box' | 'cylinder';
}

export interface GameState {
  status: 'lobby' | 'playing' | 'ended';
  players: Map<string, Player>;
  bullets: Bullet[];
  map: MapData | null;
  currentMapIndex: number;
}

export interface NetworkMessage {
  type: string;
  payload: unknown;
}

export interface PlayerUpdate {
  id: string;
  position: Vec3;
  rotation: Vec3;
  isGrounded: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  currentWeaponIndex: number;
  isScoping: boolean;
}

export interface ShootEvent {
  playerId: string;
  weaponIndex: number;
  position: Vec3;
  direction: Vec3;
  timestamp: number;
}

export interface BulletUpdate {
  bullets: Bullet[];
}

export type Vector3 = Vec3;
