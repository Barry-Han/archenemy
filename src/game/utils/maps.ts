import type { MapData } from '../../types';

export const maps: MapData[] = [
  {
    id: 'arena',
    name: 'Arena',
    spawnPoints: [
      { x: 0, y: 3.5, z: -22 },
      { x: 0, y: 3.5, z: 22 },
      { x: -10, y: 3.5, z: -22 },
      { x: 10, y: 3.5, z: -22 },
      { x: -10, y: 3.5, z: 22 },
      { x: 10, y: 3.5, z: 22 },
    ],
    coverObjects: [
      { position: { x: 0, y: 1.5, z: 0 }, size: { x: 12, y: 3, z: 12 }, type: 'box' },
      { position: { x: -14, y: 1, z: -22 }, size: { x: 1, y: 2, z: 8 }, type: 'box' },
      { position: { x: 14, y: 1, z: -22 }, size: { x: 1, y: 2, z: 8 }, type: 'box' },
      { position: { x: -14, y: 1, z: 22 }, size: { x: 1, y: 2, z: 8 }, type: 'box' },
      { position: { x: 14, y: 1, z: 22 }, size: { x: 1, y: 2, z: 8 }, type: 'box' },
      { position: { x: -18, y: 1, z: 0 }, size: { x: 1, y: 2, z: 16 }, type: 'box' },
      { position: { x: 18, y: 1, z: 0 }, size: { x: 1, y: 2, z: 16 }, type: 'box' },
      { position: { x: -8, y: 3.5, z: -12 }, size: { x: 8, y: 1, z: 1 }, type: 'box' },
      { position: { x: 8, y: 3.5, z: -12 }, size: { x: 8, y: 1, z: 1 }, type: 'box' },
      { position: { x: -8, y: 3.5, z: 12 }, size: { x: 8, y: 1, z: 1 }, type: 'box' },
      { position: { x: 8, y: 3.5, z: 12 }, size: { x: 8, y: 1, z: 1 }, type: 'box' },
      { position: { x: -12, y: 3.5, z: -8 }, size: { x: 1, y: 1, z: 8 }, type: 'box' },
      { position: { x: 12, y: 3.5, z: -8 }, size: { x: 1, y: 1, z: 8 }, type: 'box' },
      { position: { x: -12, y: 3.5, z: 8 }, size: { x: 1, y: 1, z: 8 }, type: 'box' },
      { position: { x: 12, y: 3.5, z: 8 }, size: { x: 1, y: 1, z: 8 }, type: 'box' },
      { position: { x: 0, y: 0.1, z: -22 }, size: { x: 20, y: 0.2, z: 2 }, type: 'box' },
      { position: { x: 0, y: 0.1, z: 22 }, size: { x: 20, y: 0.2, z: 2 }, type: 'box' },
    ],
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    spawnPoints: [
      { x: -20, y: 2, z: -15 },
      { x: 20, y: 2, z: -15 },
      { x: -20, y: 2, z: 15 },
      { x: 20, y: 2, z: 15 },
    ],
    coverObjects: [
      { position: { x: -8, y: 1.5, z: -8 }, size: { x: 3, y: 3, z: 3 }, type: 'box' },
      { position: { x: 8, y: 1.5, z: 8 }, size: { x: 3, y: 3, z: 3 }, type: 'box' },
      { position: { x: -8, y: 1.5, z: 8 }, size: { x: 3, y: 3, z: 3 }, type: 'box' },
      { position: { x: 8, y: 1.5, z: -8 }, size: { x: 3, y: 3, z: 3 }, type: 'box' },
      { position: { x: 0, y: 1, z: 0 }, size: { x: 10, y: 2, z: 10 }, type: 'box' },
      { position: { x: -15, y: 1.5, z: 0 }, size: { x: 2, y: 3, z: 8 }, type: 'box' },
      { position: { x: 15, y: 1.5, z: 0 }, size: { x: 2, y: 3, z: 8 }, type: 'box' },
    ],
  },
  {
    id: 'courtyard',
    name: 'Courtyard',
    spawnPoints: [
      { x: -25, y: 2, z: -25 },
      { x: 25, y: 2, z: -25 },
      { x: -25, y: 2, z: 25 },
      { x: 25, y: 2, z: 25 },
    ],
    coverObjects: [
      { position: { x: -5, y: 2, z: -5 }, size: { x: 6, y: 4, z: 6 }, type: 'box' },
      { position: { x: 5, y: 2, z: 5 }, size: { x: 6, y: 4, z: 6 }, type: 'box' },
      { position: { x: -5, y: 2, z: 5 }, size: { x: 6, y: 4, z: 6 }, type: 'box' },
      { position: { x: 5, y: 2, z: -5 }, size: { x: 6, y: 4, z: 6 }, type: 'box' },
      { position: { x: 0, y: 1.5, z: -20 }, size: { x: 12, y: 3, z: 2 }, type: 'box' },
      { position: { x: 0, y: 1.5, z: 20 }, size: { x: 12, y: 3, z: 2 }, type: 'box' },
      { position: { x: -20, y: 1.5, z: 0 }, size: { x: 2, y: 3, z: 12 }, type: 'box' },
      { position: { x: 20, y: 1.5, z: 0 }, size: { x: 2, y: 3, z: 12 }, type: 'box' },
    ],
  },
];

export const getMap = (index: number): MapData => maps[index % maps.length];

export const getNextMap = (currentIndex: number): MapData => maps[(currentIndex + 1) % maps.length];
