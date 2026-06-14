export type Quat = [number, number, number, number]; // [x, y, z, w]
export type Vec3 = [number, number, number];

export interface EulerAngles {
  roll: number;
  pitch: number;
  yaw: number;
}

export type PathMode = 'shortest' | 'longest' | 'compare';
export type SpeedMultiplier = 0.5 | 1 | 2;

export interface Preset {
  label: string;
  description: string;
  start: EulerAngles;
  target: EulerAngles;
}
