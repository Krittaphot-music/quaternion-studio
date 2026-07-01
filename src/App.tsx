import { Suspense, useState } from 'react';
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
  const [mobileTab, setMobileTab] = useState<'setup' | 'data'>('setup');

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
        {/* Left / Top: viewer + controls */}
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

        {/* Right / Bottom: panel */}
        <div className="panel-column">

          {/* Mobile-only tab bar */}
          <div className="mobile-tab-bar" role="tablist" aria-label="Panel tabs">
            <button
              role="tab"
              aria-selected={mobileTab === 'setup'}
              className={`mobile-tab-btn ${mobileTab === 'setup' ? 'active' : ''}`}
              onClick={() => setMobileTab('setup')}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="8" cy="5" r="2.5" />
                <path d="M2 13c0-3 2.5-5 6-5s6 2 6 5" />
              </svg>
              Setup
            </button>
            <button
              role="tab"
              aria-selected={mobileTab === 'data'}
              className={`mobile-tab-btn ${mobileTab === 'data' ? 'active' : ''}`}
              onClick={() => setMobileTab('data')}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="2" y="2" width="5" height="5" rx="1" />
                <rect x="9" y="2" width="5" height="5" rx="1" />
                <rect x="2" y="9" width="5" height="5" rx="1" />
                <rect x="9" y="9" width="5" height="5" rx="1" />
              </svg>
              Data
            </button>
          </div>

          {/* Scrollable content — on desktop, display:contents makes it transparent */}
          <div className="panel-content">

            {/* Setup section */}
            <div className={`panel-section panel-setup ${mobileTab === 'setup' ? 'active' : ''}`}>
              <div className="presets-section">
                <span className="section-label">Presets</span>
                <div className="presets-grid">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      className="preset-btn"
                      onClick={() => {
                        studio.applyPreset(p.start, p.target);
                      }}
                      title={p.description}
                    >
                      {p.label}
                      <span className="preset-btn__desc">{p.description}</span>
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

              {/* Mobile angle summary card — quick compare without switching tabs */}
              <div className="angle-summary">
                <div className="angle-card angle-card--short">
                  <span className="angle-card__label">Shortest</span>
                  <span className="angle-card__value mono">
                    {(2 * Math.acos(Math.abs(Math.max(-1, Math.min(1, studio.startQ[0]*studio.targetQ[0]+studio.startQ[1]*studio.targetQ[1]+studio.startQ[2]*studio.targetQ[2]+studio.startQ[3]*studio.targetQ[3])))) * 180 / Math.PI).toFixed(1)}°
                  </span>
                </div>
                <span className="angle-summary__vs">vs</span>
                <div className="angle-card angle-card--long">
                  <span className="angle-card__label">Longest</span>
                  <span className="angle-card__value mono">
                    {(360 - 2 * Math.acos(Math.abs(Math.max(-1, Math.min(1, studio.startQ[0]*studio.targetQ[0]+studio.startQ[1]*studio.targetQ[1]+studio.startQ[2]*studio.targetQ[2]+studio.startQ[3]*studio.targetQ[3])))) * 180 / Math.PI).toFixed(1)}°
                  </span>
                </div>
              </div>
            </div>

            {/* Data section */}
            <div className={`panel-section panel-data ${mobileTab === 'data' ? 'active' : ''}`}>
              <DataPanel
                q1={studio.startQ}
                q2={studio.targetQ}
                t={studio.t}
                pathMode={studio.pathMode}
              />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
