import type { Preset } from './types';

export const PRESETS: Preset[] = [
  {
    label: 'Near 180°',
    description: 'Start 0,0,0 → Target 0,0,170 — closest to where shortest/longest paths diverge most',
    start: { roll: 0, pitch: 0, yaw: 0 },
    target: { roll: 0, pitch: 0, yaw: 170 },
  },
  {
    label: 'Simple Yaw',
    description: 'Clean 90° yaw rotation',
    start: { roll: 0, pitch: 0, yaw: 0 },
    target: { roll: 0, pitch: 0, yaw: 90 },
  },
  {
    label: 'Tumble',
    description: 'Mixed axes rotation — all three angles involved',
    start: { roll: 30, pitch: 45, yaw: -60 },
    target: { roll: -45, pitch: 60, yaw: 120 },
  },
  {
    label: 'Full Flip',
    description: 'Start 0,0,0 → Target 180,0,0 — exactly 180° roll',
    start: { roll: 0, pitch: 0, yaw: 0 },
    target: { roll: 180, pitch: 0, yaw: 0 },
  },
];
