export type Quat = [number, number, number, number]; // [x, y, z, w]
export type Vec3 = [number, number, number];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeQuat(q: Quat): Quat {
  const [x, y, z, w] = q;
  const len = Math.sqrt(x * x + y * y + z * z + w * w);
  if (len < 1e-10) return [0, 0, 0, 1];
  return [x / len, y / len, z / len, w / len];
}

export function negateQuat(q: Quat): Quat {
  return [-q[0], -q[1], -q[2], -q[3]];
}

export function dotQuat(a: Quat, b: Quat): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

// ZYX convention: yaw applied first, then pitch, then roll
export function eulerToQuat(rollDeg: number, pitchDeg: number, yawDeg: number): Quat {
  const r = degToRad(rollDeg);
  const p = degToRad(pitchDeg);
  const y = degToRad(yawDeg);

  const cy = Math.cos(y * 0.5);
  const sy = Math.sin(y * 0.5);
  const cp = Math.cos(p * 0.5);
  const sp = Math.sin(p * 0.5);
  const cr = Math.cos(r * 0.5);
  const sr = Math.sin(r * 0.5);

  const w = cr * cp * cy + sr * sp * sy;
  const x = sr * cp * cy - cr * sp * sy;
  const yq = cr * sp * cy + sr * cp * sy;
  const z = cr * cp * sy - sr * sp * cy;

  return normalizeQuat([x, yq, z, w]);
}

export function slerp(q1: Quat, q2In: Quat, t: number, forceLongPath = false): Quat {
  let dot = dotQuat(q1, q2In);
  let q2: Quat = [...q2In];

  if (!forceLongPath) {
    // Shortest path: flip if dot < 0
    if (dot < 0) {
      q2 = negateQuat(q2);
      dot = -dot;
    }
  } else {
    // Long path: flip if dot > 0 (force going the long way)
    if (dot > 0) {
      q2 = negateQuat(q2);
      dot = -dot;
    }
  }

  // Clamp dot to valid arccos range
  dot = Math.max(-1, Math.min(1, dot));

  if (dot > 0.9995) {
    // Linear interpolation for nearly identical quaternions
    const result: Quat = [
      q1[0] + t * (q2[0] - q1[0]),
      q1[1] + t * (q2[1] - q1[1]),
      q1[2] + t * (q2[2] - q1[2]),
      q1[3] + t * (q2[3] - q1[3]),
    ];
    return normalizeQuat(result);
  }

  const theta0 = Math.acos(dot);
  const theta = theta0 * t;
  const sinTheta = Math.sin(theta);
  const sinTheta0 = Math.sin(theta0);

  const s1 = Math.cos(theta) - dot * sinTheta / sinTheta0;
  const s2 = sinTheta / sinTheta0;

  return normalizeQuat([
    s1 * q1[0] + s2 * q2[0],
    s1 * q1[1] + s2 * q2[1],
    s1 * q1[2] + s2 * q2[2],
    s1 * q1[3] + s2 * q2[3],
  ]);
}

export function rotateVectorByQuat(v: Vec3, q: Quat): Vec3 {
  const [qx, qy, qz, qw] = q;
  const [vx, vy, vz] = v;

  // uv = cross(q_vec, v)
  const uvx = qy * vz - qz * vy;
  const uvy = qz * vx - qx * vz;
  const uvz = qx * vy - qy * vx;

  // uuv = cross(q_vec, uv)
  const uuvx = qy * uvz - qz * uvy;
  const uuvy = qz * uvx - qx * uvz;
  const uuvz = qx * uvy - qy * uvx;

  return [
    vx + 2 * (qw * uvx + uuvx),
    vy + 2 * (qw * uvy + uuvy),
    vz + 2 * (qw * uvz + uuvz),
  ];
}

export interface AxisAngle {
  axis: Vec3;
  angleDeg: number;
}

export function quatToAxisAngle(q: Quat): AxisAngle {
  const nq = normalizeQuat(q);
  // Ensure w is in [-1, 1] for acos
  const w = Math.max(-1, Math.min(1, nq[3]));
  const angle = 2 * Math.acos(Math.abs(w));
  const angleDeg = radToDeg(angle);

  const sinHalfAngle = Math.sqrt(1 - w * w);
  if (sinHalfAngle < 1e-6) {
    return { axis: [1, 0, 0], angleDeg: 0 };
  }

  // Ensure consistent sign: if w was negative, negate axis too
  const sign = nq[3] < 0 ? -1 : 1;
  return {
    axis: [
      (sign * nq[0]) / sinHalfAngle,
      (sign * nq[1]) / sinHalfAngle,
      (sign * nq[2]) / sinHalfAngle,
    ],
    angleDeg,
  };
}

export function totalRotationAngle(
  q1: Quat,
  q2: Quat,
  longPath: boolean
): number {
  const dot = Math.abs(dotQuat(q1, q2));
  const clampedDot = Math.max(0, Math.min(1, dot));
  const shortAngleDeg = radToDeg(2 * Math.acos(clampedDot));
  return longPath ? 360 - shortAngleDeg : shortAngleDeg;
}

// Returns the relative quaternion that rotates q1 to q2
export function relativeQuat(q1: Quat, q2: Quat): Quat {
  // q_rel = conj(q1) * q2
  const [x1, y1, z1, w1] = q1;
  const [x2, y2, z2, w2] = q2;
  // conjugate of q1: [-x1, -y1, -z1, w1]
  // multiply: (conj_q1) * q2
  const w = w1 * w2 + x1 * x2 + y1 * y2 + z1 * z2;
  const x = w1 * x2 - x1 * w2 - y1 * z2 + z1 * y2;
  const y = w1 * y2 + x1 * z2 - y1 * w2 - z1 * x2;
  const z = w1 * z2 - x1 * y2 + y1 * x2 - z1 * w2;
  return normalizeQuat([x, y, z, w]);
}
