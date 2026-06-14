import type { EulerAngles } from '../types';

interface EulerInputProps {
  label: string;
  values: EulerAngles;
  onChange: (angles: Partial<EulerAngles>) => void;
  accentColor?: string;
}

const AXES: { key: keyof EulerAngles; label: string }[] = [
  { key: 'roll', label: 'Roll' },
  { key: 'pitch', label: 'Pitch' },
  { key: 'yaw', label: 'Yaw' },
];

export function EulerInput({ label, values, onChange, accentColor = '#2563eb' }: EulerInputProps) {
  return (
    <div className="euler-input">
      <div className="euler-input__label" style={{ borderLeftColor: accentColor }}>
        {label}
      </div>
      {AXES.map(({ key, label: axisLabel }) => {
        const val = values[key];
        return (
          <div key={key} className="euler-input__row">
            <span className="euler-input__axis">{axisLabel}</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={val}
              onChange={(e) => onChange({ [key]: Number(e.target.value) })}
              className="euler-input__slider"
              aria-label={`${label} ${axisLabel}`}
              style={{ '--accent': accentColor } as React.CSSProperties}
            />
            <input
              type="number"
              min={-180}
              max={180}
              step={1}
              value={val}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!isNaN(n)) onChange({ [key]: Math.max(-180, Math.min(180, n)) });
              }}
              className="euler-input__number"
              aria-label={`${label} ${axisLabel} value`}
            />
            <span className="euler-input__unit">°</span>
          </div>
        );
      })}
    </div>
  );
}
