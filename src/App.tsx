import { Suspense } from 'react';
import { useStudio } from './useStudio';
import { Viewer3D } from './components/Viewer3D';
import { EulerInput } from './components/EulerInput';
import { Controls } from './components/Controls';
import { DataPanel } from './components/DataPanel';
import { PRESETS } from './presets';
import type { SpeedMultiplier } from './types';
import './App.css';

export default function App() {
  const studio = useStudio();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__icon" aria-hidden="true">⊛</span>
          <span className="app-header__title">Quaternion Rotation Studio</span>
        </div>
        <div className="app-header__subtitle">
          Visualize shortest &amp; longest SLERP paths in 3D
        </div>
      </header>

      <main className="app-main">
        {/* Left: viewer + controls */}
        <div className="viewer-column">
          <div className="viewer-wrap">
            <Suspense fallback={<div className="viewer-loading">Loading 3D…</div>}>
              <Viewer3D
                q1={studio.startQ}
                q2={studio.targetQ}
                t={studio.t}
                pathMode={studio.pathMode}
              />
            </Suspense>
            <div className="viewer-legend">
              <span className="legend-item">
                <span className="dot" style={{ background: '#8899aa' }} />Start
              </span>
              <span className="legend-item">
                <span className="dot" style={{ background: '#e07080' }} />Target
              </span>
              {(studio.pathMode === 'shortest' || studio.pathMode === 'compare') && (
                <span className="legend-item">
                  <span className="dot" style={{ background: '#2563eb' }} />Shortest
                </span>
              )}
              {(studio.pathMode === 'longest' || studio.pathMode === 'compare') && (
                <span className="legend-item">
                  <span className="dot" style={{ background: '#ea580c' }} />Longest
                </span>
              )}
            </div>
          </div>

          <Controls
            pathMode={studio.pathMode}
            onPathMode={studio.setPathMode}
            t={studio.t}
            onT={studio.setT}
            playing={studio.playing}
            onTogglePlay={studio.togglePlay}
            speed={studio.speed}
            onSpeed={(s) => studio.setSpeed(s as SpeedMultiplier)}
            loop={studio.loop}
            onToggleLoop={studio.toggleLoop}
          />
        </div>

        {/* Right: inputs + data */}
        <div className="panel-column">
          <div className="presets-section">
            <span className="section-label">Presets</span>
            <div className="presets-grid">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  className="preset-btn"
                  onClick={() => studio.applyPreset(p.start, p.target)}
                  title={p.description}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="inputs-section">
            <EulerInput
              label="Start"
              values={studio.start}
              onChange={studio.setStart}
              accentColor="#8899aa"
            />
            <div className="input-actions">
              <button className="action-btn" onClick={studio.swap} aria-label="Swap Start and Target">
                ⇅ Swap
              </button>
              <button className="action-btn" onClick={studio.reset} aria-label="Reset to defaults">
                Reset
              </button>
            </div>
            <EulerInput
              label="Target"
              values={studio.target}
              onChange={studio.setTarget}
              accentColor="#2563eb"
            />
          </div>

          <DataPanel
            q1={studio.startQ}
            q2={studio.targetQ}
            t={studio.t}
            pathMode={studio.pathMode}
          />
        </div>
      </main>
    </div>
  );
}
