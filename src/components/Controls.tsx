import type { PathMode, SpeedMultiplier } from '../types';

interface ControlsProps {
  pathMode: PathMode;
  onPathMode: (mode: PathMode) => void;
  t: number;
  onT: (t: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speed: SpeedMultiplier;
  onSpeed: (s: SpeedMultiplier) => void;
  loop: boolean;
  onToggleLoop: () => void;
}

export function Controls({
  pathMode,
  onPathMode,
  t,
  onT,
  playing,
  onTogglePlay,
  speed,
  onSpeed,
  loop,
  onToggleLoop,
}: ControlsProps) {
  return (
    <div className="controls">
      {/* Path mode */}
      <div className="controls__section">
        <span className="controls__label">Path</span>
        <div className="path-toggle">
          {(['shortest', 'longest', 'compare'] as PathMode[]).map((mode) => (
            <button
              key={mode}
              className={`path-btn ${pathMode === mode ? 'active' : ''} path-btn--${mode}`}
              onClick={() => onPathMode(mode)}
            >
              {mode === 'shortest' ? 'Shortest' : mode === 'longest' ? 'Longest' : 'Compare'}
            </button>
          ))}
        </div>
      </div>

      <div className="controls__section controls__section--playback">
        {/* Play/pause */}
        <button
          className="play-btn"
          onClick={onTogglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 2l10 6-10 6V2z" />
            </svg>
          )}
          {playing ? 'Pause' : 'Play'}
        </button>

        {/* Timeline scrubber */}
        <div className="scrubber-wrap">
          <span className="mono scrubber-val">t={t.toFixed(3)}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={t}
            onChange={(e) => {
              onT(Number(e.target.value));
            }}
            className="scrubber"
            aria-label="Animation progress"
          />
        </div>

        {/* Speed */}
        <div className="speed-toggle">
          {([0.5, 1, 2] as SpeedMultiplier[]).map((s) => (
            <button
              key={s}
              className={`speed-btn ${speed === s ? 'active' : ''}`}
              onClick={() => onSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>

        {/* Loop */}
        <button
          className={`loop-btn ${loop ? 'active' : ''}`}
          onClick={onToggleLoop}
          aria-label="Toggle loop"
          title={loop ? 'Loop on' : 'Loop off'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 8a6 6 0 016-6 6 6 0 016 6" />
            <path d="M14 8a6 6 0 01-6 6 6 6 0 01-6-6" />
            <polyline points="12,4 14,6 12,8" fill="currentColor" stroke="none" />
          </svg>
          Loop
        </button>
      </div>
    </div>
  );
}
