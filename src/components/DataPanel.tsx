import { useState } from 'react';
import {
  dotQuat,
  quatToAxisAngle,
  totalRotationAngle,
  slerp,
  rotateVectorByQuat,
} from '../math/quaternion';
import type { Quat } from '../math/quaternion';
import type { PathMode } from '../types';

interface DataPanelProps {
  q1: Quat;
  q2: Quat;
  t: number;
  pathMode: PathMode;
}

function fmt(n: number, decimals = 5): string {
  return n.toFixed(decimals);
}

function QuatDisplay({ q, label }: { q: Quat; label: string }) {
  return (
    <div className="data-row">
      <span className="data-label">{label}</span>
      <span className="mono data-value">
        [{fmt(q[0])}, {fmt(q[1])}, {fmt(q[2])}, {fmt(q[3])}]
      </span>
    </div>
  );
}

export function DataPanel({ q1, q2, t, pathMode }: DataPanelProps) {
  const [copyFmt, setCopyFmt] = useState<'xyzw' | 'wxyz'>('xyzw');
  const [copied, setCopied] = useState(false);

  const dot = dotQuat(q1, q2);
  const needsFlip = dot < 0;
  const shortAngle = totalRotationAngle(q1, q2, false);
  const longAngle = totalRotationAngle(q1, q2, true);

  const forceLong = pathMode === 'longest';
  const currentQ = pathMode === 'compare' ? slerp(q1, q2, t, false) : slerp(q1, q2, t, forceLong);
  const currentQlong = pathMode === 'compare' ? slerp(q1, q2, t, true) : null;

  const relQ = (() => {
    // relative rotation: display axis-angle of full rotation
    const [x1, y1, z1, w1] = q1;
    const [x2, y2, z2, w2] = q2;
    const rw = w1 * w2 + x1 * x2 + y1 * y2 + z1 * z2;
    const rx = w1 * x2 - x1 * w2 + y1 * z2 - z1 * y2;  // Note: this is conj(q1)*q2
    const ry = w1 * y2 - y1 * w2 + z1 * x2 - x1 * z2;
    const rz = w1 * z2 - z1 * w2 + x1 * y2 - y1 * x2;
    const len = Math.sqrt(rx*rx+ry*ry+rz*rz+rw*rw);
    return [rx/len, ry/len, rz/len, rw/len] as Quat;
  })();

  const axisAngle = quatToAxisAngle(relQ);

  const currentVec = rotateVectorByQuat([0, 0, 1], currentQ);

  function copyQuat(q: Quat) {
    const str = copyFmt === 'xyzw'
      ? `[${fmt(q[0], 6)}, ${fmt(q[1], 6)}, ${fmt(q[2], 6)}, ${fmt(q[3], 6)}]`
      : `[${fmt(q[3], 6)}, ${fmt(q[0], 6)}, ${fmt(q[1], 6)}, ${fmt(q[2], 6)}]`;
    navigator.clipboard.writeText(str).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="data-panel">
      <h3 className="data-panel__title">Quaternion Data</h3>

      <QuatDisplay q={q1} label="Start Q" />
      <QuatDisplay q={q2} label="Target Q" />

      <div className="data-divider" />

      <div className="data-row">
        <span className="data-label">Dot product</span>
        <span className="mono data-value">
          {fmt(dot, 5)}{' '}
          <span className={`badge ${needsFlip ? 'badge--warn' : 'badge--ok'}`}>
            {needsFlip ? 'flip needed' : 'same hemisphere'}
          </span>
        </span>
      </div>

      <div className="data-row">
        <span className="data-label">Shortest path</span>
        <span className="mono data-value highlight-short">{fmt(shortAngle, 2)}°</span>
      </div>
      <div className="data-row">
        <span className="data-label">Longest path</span>
        <span className="mono data-value highlight-long">{fmt(longAngle, 2)}°</span>
      </div>

      <div className="data-divider" />

      <div className="data-row">
        <span className="data-label">Rotation axis</span>
        <span className="mono data-value">
          [{fmt(axisAngle.axis[0], 3)}, {fmt(axisAngle.axis[1], 3)}, {fmt(axisAngle.axis[2], 3)}]
        </span>
      </div>
      <div className="data-row">
        <span className="data-label">Rotation angle</span>
        <span className="mono data-value">{fmt(axisAngle.angleDeg, 2)}°</span>
      </div>

      <div className="data-divider" />

      <div className="data-row">
        <span className="data-label">t (progress)</span>
        <span className="mono data-value">{fmt(t, 4)}</span>
      </div>

      {pathMode !== 'compare' ? (
        <QuatDisplay q={currentQ} label="Current Q" />
      ) : (
        <>
          <QuatDisplay q={currentQ} label="Short Q (t)" />
          {currentQlong && <QuatDisplay q={currentQlong} label="Long Q (t)" />}
        </>
      )}

      <div className="data-row">
        <span className="data-label">Vector [0,0,1]</span>
        <span className="mono data-value">
          [{fmt(currentVec[0], 4)}, {fmt(currentVec[1], 4)}, {fmt(currentVec[2], 4)}]
        </span>
      </div>

      <div className="data-divider" />

      <div className="copy-section">
        <span className="data-label">Copy format</span>
        <div className="copy-toggles">
          <button
            className={`copy-fmt-btn ${copyFmt === 'xyzw' ? 'active' : ''}`}
            onClick={() => setCopyFmt('xyzw')}
          >
            [x,y,z,w]
          </button>
          <button
            className={`copy-fmt-btn ${copyFmt === 'wxyz' ? 'active' : ''}`}
            onClick={() => setCopyFmt('wxyz')}
          >
            [w,x,y,z]
          </button>
        </div>
        <div className="copy-buttons">
          <button className="copy-btn" onClick={() => copyQuat(q1)}>
            {copied ? 'Copied!' : 'Copy Start Q'}
          </button>
          <button className="copy-btn" onClick={() => copyQuat(q2)}>
            Copy Target Q
          </button>
          <button className="copy-btn" onClick={() => copyQuat(currentQ)}>
            Copy Current Q
          </button>
        </div>
      </div>
    </div>
  );
}
