import { useState, useCallback, useEffect } from 'react';
import { stopNarration, setSoundEffectsEnabled } from './utils/audio';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PlayPhase from './components/PlayPhase';
import ReflectPhase from './components/ReflectPhase';
import FloatingNumbers from './components/FloatingNumbers';

const PHASES = [
  { id: 'wonder', label: 'Wonder', icon: '🔍', num: '01' },
  { id: 'story', label: 'Story', icon: '📖', num: '02' },
  { id: 'simulate', label: 'Simulate', icon: '🧪', num: '03' },
  { id: 'play', label: 'Practice', icon: '🎮', num: '04' },
  { id: 'reflect', label: 'Reflect', icon: '📓', num: '05' },
];

const STORAGE_KEY = 'intellia_counting_numbers_v1';

function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, timestamp: Date.now() }));
  } catch { /* ignore storage quota/access errors */ }
}

function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
}

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [playStats, setPlayStats] = useState(null);

  useEffect(() => {
    setSoundEffectsEnabled(audioEnabled);
    if (!audioEnabled) stopNarration();
  }, [audioEnabled]);

  const navigateTo = useCallback((targetPhase) => {
    stopNarration();
    setPhase(targetPhase);
  }, []);

  const goHome = useCallback(() => navigateTo('intro'), [navigateTo]);
  const handleWonderComplete = useCallback(() => navigateTo('story'), [navigateTo]);
  const handleStoryComplete = useCallback(() => navigateTo('simulate'), [navigateTo]);
  const handleSimulateComplete = useCallback(() => navigateTo('play'), [navigateTo]);

  const handlePlayComplete = useCallback((stats) => {
    stopNarration();
    setPlayStats(stats);
    saveProgress({ phase: 'reflect', stats });
    setPhase('reflect');
  }, []);

  const handleRestart = useCallback(() => {
    clearProgress();
    setPlayStats(null);
    navigateTo('intro');
  }, [navigateTo]);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      if (!next) stopNarration();
      return next;
    });
  }, []);

  const currentPhaseIndex = PHASES.findIndex((p) => p.id === phase);

  return (
    <>
      <FloatingNumbers />
      <div className="app-container">
        {phase !== 'intro' && (
          <header className="journey-bar" role="navigation" aria-label="Learning phases">
            <button type="button" className="home-btn-nav" onClick={goHome} aria-label="Go home">
              <span aria-hidden="true">🏠</span>
              <span className="home-btn-text">Home</span>
            </button>

            <div className="journey-steps-container">
              {PHASES.map((p, i) => (
                <div key={p.id} className="journey-step-group">
                  <button
                    type="button"
                    className={`journey-step ${p.id === phase ? 'active' : i < currentPhaseIndex ? 'completed' : ''}`}
                    onClick={() => navigateTo(p.id)}
                    aria-label={`Go to ${p.label} phase`}
                    aria-current={p.id === phase ? 'step' : undefined}
                  >
                    <span className="journey-step-dot">
                      {i < currentPhaseIndex ? '✓' : p.num}
                    </span>
                    <span className="journey-step-label">{p.icon} {p.label}</span>
                  </button>
                  {i < PHASES.length - 1 && (
                    <div className={`journey-connector ${i < currentPhaseIndex ? 'filled' : ''}`} aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleAudio}
              className="audio-toggle-btn-nav"
              aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
              aria-pressed={!audioEnabled}
              title={audioEnabled ? 'Mute audio' : 'Unmute audio'}
            >
              {audioEnabled ? '🔊' : '🔇'}
            </button>
          </header>
        )}

        <main className="phase-main">
          {phase === 'intro' && (
            <IntroScreen
              onStart={() => navigateTo('wonder')}
              audioEnabled={audioEnabled}
              onToggleAudio={toggleAudio}
            />
          )}
          {phase === 'wonder' && (
            <WonderPhase onComplete={handleWonderComplete} audioEnabled={audioEnabled} />
          )}
          {phase === 'story' && (
            <StoryPhase onComplete={handleStoryComplete} audioEnabled={audioEnabled} />
          )}
          {phase === 'simulate' && (
            <SimulatePhase onComplete={handleSimulateComplete} audioEnabled={audioEnabled} />
          )}
          {phase === 'play' && (
            <PlayPhase onComplete={handlePlayComplete} audioEnabled={audioEnabled} />
          )}
          {phase === 'reflect' && (
            <ReflectPhase
              stats={playStats}
              onRestart={handleRestart}
              onGoHome={goHome}
              onGoPractice={() => navigateTo('play')}
              audioEnabled={audioEnabled}
            />
          )}
        </main>
      </div>
    </>
  );
}
