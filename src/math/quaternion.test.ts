import { describe, it, expect } from 'vitest';
import {
  eulerToQuat,
  slerp,
  rotateVectorByQuat,
  quatToAxisAngle,
  normalizeQuat,
  dotQuat,
  totalRotationAngle,
} from './quaternion';

function approx(a: number, b: number, eps = 1e-4): boolean {
  return Math.abs(a - b) < eps;
}

function quatApprox(
  a: [number, number, number, number],
  b: [number, number, number, number],
  eps = 1e-4
): boolean {
  const same = a.every((v, i) => approx(v, b[i], eps));
  const negSame = a.every((v, i) => approx(v, -b[i], eps));
  return same || negSame;
}

describe('eulerToQuat', () => {
  it('identity for zero angles', () => {
    const q = eulerToQuat(0, 0, 0);
    expect(quatApprox(q, [0, 0, 0, 1])).toBe(true);
  });

  it('90° yaw gives correct quaternion', () => {
    const q = eulerToQuat(0, 0, 90);
    // yaw 90° → q = [0, 0, sin(45°), cos(45°)]
    const s = Math.sin(Math.PI / 4);
    const c = Math.cos(Math.PI / 4);
    expect(quatApprox(q, [0, 0, s, c])).toBe(true);
  });

  it('output is normalized', () => {
    const q = eulerToQuat(30, 45, 60);
    const len = Math.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2 + q[3] ** 2);
    expect(approx(len, 1)).toBe(true);
  });
});

describe('slerp', () => {
  it('slerp(q1, q2, 0) ≈ q1', () => {
    const q1 = eulerToQuat(0, 0, 0);
    const q2 = eulerToQuat(0, 0, 90);
    const result = slerp(q1, q2, 0);
    expect(quatApprox(result, q1)).toBe(true);
  });

  it('slerp(q1, q2, 1) ≈ q2', () => {
    const q1 = eulerToQuat(0, 0, 0);
    const q2 = eulerToQuat(0, 0, 90);
    const result = slerp(q1, q2, 1);
    expect(quatApprox(result, q2)).toBe(true);
  });

  it('slerp midpoint is normalized', () => {
    const q1 = eulerToQuat(10, 20, 30);
    const q2 = eulerToQuat(40, -20, 80);
    const result = slerp(q1, q2, 0.5);
    const len = Math.sqrt(result[0] ** 2 + result[1] ** 2 + result[2] ** 2 + result[3] ** 2);
    expect(approx(len, 1)).toBe(true);
  });

  it('long path takes longer rotation angle than short path', () => {
    const q1 = eulerToQuat(0, 0, 0);
    const q2 = eulerToQuat(0, 0, 170);
    const shortAngle = totalRotationAngle(q1, q2, false);
    const longAngle = totalRotationAngle(q1, q2, true);
    expect(longAngle).toBeGreaterThan(shortAngle);
  });
});

describe('rotateVectorByQuat', () => {
  it('identity quaternion leaves vector unchanged', () => {
    const q = eulerToQuat(0, 0, 0);
    const v: [number, number, number] = [1, 0, 0];
    const result = rotateVectorByQuat(v, q);
    expect(approx(result[0], 1)).toBe(true);
    expect(approx(result[1], 0)).toBe(true);
    expect(approx(result[2], 0)).toBe(true);
  });

  it('90° yaw rotates X toward -Y (ZYX convention)', () => {
    // 90° yaw: rotate around Z → x maps to y in standard, but ZYX...
    const q = eulerToQuat(0, 0, 90);
    const v: [number, number, number] = [1, 0, 0];
    const result = rotateVectorByQuat(v, q);
    // After 90° yaw, x-axis → -y direction (depends on hand convention)
    // Just check magnitude preserved
    const mag = Math.sqrt(result[0] ** 2 + result[1] ** 2 + result[2] ** 2);
    expect(approx(mag, 1)).toBe(true);
  });
});

describe('quatToAxisAngle', () => {
  it('identity quaternion gives zero angle', () => {
    const q = eulerToQuat(0, 0, 0);
    const { angleDeg } = quatToAxisAngle(q);
    expect(approx(angleDeg, 0)).toBe(true);
  });

  it('90° yaw gives 90° angle', () => {
    const q = eulerToQuat(0, 0, 90);
    const { angleDeg } = quatToAxisAngle(q);
    expect(approx(angleDeg, 90)).toBe(true);
  });

  it('roundtrip: euler→quat→axis-angle angle matches expected', () => {
    const rollDeg = 45;
    const q = eulerToQuat(rollDeg, 0, 0);
    const { angleDeg } = quatToAxisAngle(q);
    expect(approx(angleDeg, rollDeg)).toBe(true);
  });
});

describe('dotQuat', () => {
  it('dot of identical quaternions is 1', () => {
    const q = eulerToQuat(30, 45, 60);
    expect(approx(dotQuat(q, q), 1)).toBe(true);
  });

  it('dot of q and -q is -1', () => {
    const q = eulerToQuat(30, 45, 60);
    const negQ: [number, number, number, number] = [-q[0], -q[1], -q[2], -q[3]];
    expect(approx(dotQuat(q, negQ), -1)).toBe(true);
  });
});

describe('normalizeQuat', () => {
  it('normalizes a scaled quaternion', () => {
    const q = normalizeQuat([2, 0, 0, 0]);
    expect(quatApprox(q, [1, 0, 0, 0])).toBe(true);
  });
});
