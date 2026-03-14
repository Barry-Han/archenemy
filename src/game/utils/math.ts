import type { Vec3 } from '../../types';

export const vec3ToArray = (v: Vec3): [number, number, number] => [v.x, v.y, v.z];

export const arrayToVec3 = (arr: [number, number, number]): Vec3 => ({
  x: arr[0],
  y: arr[1],
  z: arr[2],
});

export const addVectors = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
});

export const subtractVectors = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

export const multiplyVector = (v: Vec3, scalar: number): Vec3 => ({
  x: v.x * scalar,
  y: v.y * scalar,
  z: v.z * scalar,
});

export const length = (v: Vec3): number => Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);

export const normalize = (v: Vec3): Vec3 => {
  const len = length(v);
  if (len === 0) return { x: 0, y: 0, z: 0 };
  return multiplyVector(v, 1 / len);
};

export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export const distance = (a: Vec3, b: Vec3): number => length(subtractVectors(a, b));

export const clamp = (value: number, min: number, max: number): number => 
  Math.max(min, Math.min(max, value));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const randomInRange = (min: number, max: number): number => Math.random() * (max - min) + min;
