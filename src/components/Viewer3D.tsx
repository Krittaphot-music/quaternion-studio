import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three';
import { slerp, rotateVectorByQuat } from '../math/quaternion';
import type { Quat as QuatType } from '../math/quaternion';
import type { PathMode } from '../types';

const BASE_VECTOR: [number, number, number] = [0, 0, 1];
const TRAIL_POINTS = 64;

interface ArrowProps {
  direction: [number, number, number];
  color: string;
  opacity?: number;
  length?: number;
}

function Arrow({ direction, color, opacity = 1, length = 1 }: ArrowProps) {
  const [origin, target] = useMemo(() => {
    const dir = new THREE.Vector3(...direction).normalize();
    const start = new THREE.Vector3(0, 0, 0);
    const end = dir.clone().multiplyScalar(length);
    return [start, end];
  }, [direction, length]);

  const quaternion = useMemo(() => {
    const dir = new THREE.Vector3(...direction).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    return q;
  }, [direction]);

  const shaftLen = length * 0.8;
  const headLen = length * 0.2;

  return (
    <group>
      {/* shaft */}
      <mesh
        position={[
          (origin.x + target.x * 0.8) / 2,
          (origin.y + target.y * 0.8) / 2,
          (origin.z + target.z * 0.8) / 2,
        ]}
        quaternion={quaternion}
      >
        <cylinderGeometry args={[0.015, 0.015, shaftLen, 8]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={opacity < 1} />
      </mesh>
      {/* head */}
      <mesh
        position={[target.x - (new THREE.Vector3(...direction).normalize().x * headLen) / 2,
          target.y - (new THREE.Vector3(...direction).normalize().y * headLen) / 2,
          target.z - (new THREE.Vector3(...direction).normalize().z * headLen) / 2]}
        quaternion={quaternion}
      >
        <coneGeometry args={[0.05, headLen, 8]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={opacity < 1} />
      </mesh>
    </group>
  );
}

interface TrailProps {
  q1: QuatType;
  q2: QuatType;
  color: string;
  forceLongPath: boolean;
  opacity?: number;
}

function Trail({ q1, q2, color, forceLongPath, opacity = 1 }: TrailProps) {
  const points = useMemo(() => {
    return Array.from({ length: TRAIL_POINTS + 1 }, (_, i) => {
      const t = i / TRAIL_POINTS;
      const q = slerp(q1, q2, t, forceLongPath);
      const v = rotateVectorByQuat(BASE_VECTOR, q);
      return new THREE.Vector3(...v);
    });
  }, [q1, q2, forceLongPath]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={2}
      transparent
      opacity={opacity}
    />
  );
}

interface LiveVectorProps {
  q1: QuatType;
  q2: QuatType;
  t: number;
  color: string;
  forceLongPath: boolean;
}

function LiveVector({ q1, q2, t, color, forceLongPath }: LiveVectorProps) {
  const q = slerp(q1, q2, t, forceLongPath);
  const v = rotateVectorByQuat(BASE_VECTOR, q);
  return <Arrow direction={v} color={color} length={1} />;
}

interface SceneProps {
  q1: QuatType;
  q2: QuatType;
  t: number;
  pathMode: PathMode;
}

function Scene({ q1, q2, t, pathMode }: SceneProps) {
  const startVec = rotateVectorByQuat(BASE_VECTOR, q1);
  const endVec = rotateVectorByQuat(BASE_VECTOR, q2);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />

      {/* Wireframe unit sphere */}
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color="#b8c8e8"
          wireframe
          opacity={0.12}
          transparent
        />
      </mesh>

      {/* Grid */}
      <gridHelper args={[4, 8, '#c0cce0', '#dde5f0']} rotation={[0, 0, 0]} />

      {/* Start vector (gray) */}
      <Arrow direction={startVec as [number, number, number]} color="#8899aa" opacity={0.7} length={1} />

      {/* Target vector (light red reference) */}
      <Arrow direction={endVec as [number, number, number]} color="#e07080" opacity={0.5} length={1} />

      {/* Trails */}
      {(pathMode === 'shortest' || pathMode === 'compare') && (
        <Trail q1={q1} q2={q2} color="#2563eb" forceLongPath={false} opacity={pathMode === 'compare' ? 0.8 : 0.9} />
      )}
      {(pathMode === 'longest' || pathMode === 'compare') && (
        <Trail q1={q1} q2={q2} color="#ea580c" forceLongPath={true} opacity={pathMode === 'compare' ? 0.8 : 0.9} />
      )}

      {/* Live vector */}
      {pathMode !== 'compare' && (
        <LiveVector
          q1={q1}
          q2={q2}
          t={t}
          color={pathMode === 'shortest' ? '#2563eb' : '#ea580c'}
          forceLongPath={pathMode === 'longest'}
        />
      )}
      {pathMode === 'compare' && (
        <>
          <LiveVector q1={q1} q2={q2} t={t} color="#2563eb" forceLongPath={false} />
          <LiveVector q1={q1} q2={q2} t={t} color="#ea580c" forceLongPath={true} />
        </>
      )}

      <OrbitControls makeDefault enablePan={false} />
      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport
          axisColors={['#ef4444', '#22c55e', '#3b82f6']}
          labelColor="white"
        />
      </GizmoHelper>
    </>
  );
}

interface Viewer3DProps {
  q1: QuatType;
  q2: QuatType;
  t: number;
  pathMode: PathMode;
}

export function Viewer3D({ q1, q2, t, pathMode }: Viewer3DProps) {
  return (
    <Canvas
      camera={{ position: [2, 1.5, 2], fov: 45, near: 0.01, far: 100 }}
      style={{ background: '#f0f4fa' }}
    >
      <Scene q1={q1} q2={q2} t={t} pathMode={pathMode} />
    </Canvas>
  );
}
