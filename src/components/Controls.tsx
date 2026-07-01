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

      {/* Row 1: Path mode — full width */}
      <div className="controls__row controls__row--path">
        <span className="controls__label" aria-hidden="true">Path</span>
        <div className="path-toggle" role="group" aria-label="Rotation path">
          {(['shortest', 'longest', 'compare'] as PathMode[]).map((mode) => (
            <button
              key={mode}
              className={`path-btn ${pathMode === mode ? 'active' : ''} path-btn--${mode}`}
              onClick={() => onPathMode(mode)}
              aria-pressed={pathMode === mode}
            >
              {mode === 'shortest' ? (
                <>
                  <span className="path-btn__icon">↗</span>
                  <span>Shortest</span>
                </>
              ) : mode === 'longest' ? (
                <>
                  <span className="path-btn__icon">↻</span>
                  <span>Longest</span>
                </>
              ) : (
                <>
                  <span className="path-btn__icon">⊕</span>
                  <span>Compare</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: Playback */}
      <div className="controls__row controls__row--playback">
        {/* Play/Pause */}
        <button
          className="play-btn"
          onClick={onTogglePlay}
          aria-label={playing ? 'Pause animation' : 'Play animation'}
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 2l10 6-10 6V2z" />
            </svg>
          )}
          <span className="play-btn__label">{playing ? 'Pause' : 'Play'}</span>
        </button>

        {/* Timeline scrubber */}
        <div className="scrubber-wrap">
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={t}
            onChange={(e) => onT(Number(e.target.value))}
            className="scrubber"
            aria-label="Animation timeline"
          />
          <span className="mono scrubber-val" aria-live="polite" aria-atomic="true">
            {t.toFixed(3)}
          </span>
        </div>

        {/* Speed */}
        <div className="speed-toggle" role="group" aria-label="Playback speed">
          {([0.5, 1, 2] as SpeedMultiplier[]).map((s) => (
            <button
              key={s}
              className={`speed-btn ${speed === s ? 'active' : ''}`}
              onClick={() => onSpeed(s)}
              aria-pressed={speed === s}
            >
              {s}×
            </button>
          ))}
        </div>

        {/* Loop */}
        <button
          className={`loop-btn ${loop ? 'active' : ''}`}
          onClick={onToggleLoop}
          aria-pressed={loop}
          aria-label={loop ? 'Loop on — click to disable' : 'Loop off — click to enable'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 8a6 6 0 016-6 6 6 0 016 6" />
            <path d="M14 8a6 6 0 01-6 6 6 6 0 01-6-6" />
            <polyline points="12,4 14,6 12,8" fill="currentColor" stroke="none" />
          </svg>
          <span className="loop-btn__label">Loop</span>
        </button>
      </div>

    </div>
  );
}
