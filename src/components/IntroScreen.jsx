import { useEffect, useRef } from 'react';
import { narrate, stopNarration } from '../utils/audio';
import { introNarration } from '../utils/narration';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder', desc: 'Spark curiosity' },
  { icon: '📖', label: 'Story', desc: 'Hear the tale' },
  { icon: '🧪', label: 'Simulate', desc: 'Explore & learn' },
  { icon: '🎮', label: 'Practice', desc: '10 game worlds' },
  { icon: '📓', label: 'Reflect', desc: 'Review & celebrate' },
];

export default function IntroScreen({ onStart, audioEnabled, onToggleAudio }) {
  const narrationRef = useRef(null);

  useEffect(() => {
    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, []);

  const handleListen = () => {
    if (!audioEnabled) return;
    narrationRef.current?.cancel();
    narrationRef.current = narrate(introNarration(), true);
  };

  const handleStart = () => {
    narrationRef.current?.cancel();
    stopNarration();
    onStart();
  };

  return (
    <div className="intro-screen">
      <button
        type="button"
        onClick={onToggleAudio}
        className="audio-toggle-btn-intro"
        aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
        aria-pressed={!audioEnabled}
        title={audioEnabled ? 'Mute audio' : 'Unmute audio'}
      >
        {audioEnabled ? '🔊' : '🔇'}
      </button>

      <div className="intro-badge">
        ✨ MOE Curriculum · Grade 1
      </div>

      <h1 className="intro-title">
        Counting of{' '}
        <span style={{ color: 'var(--gold)' }}>Numbers</span>
      </h1>

      <div className="mascot-container">
        <div className="mascot" aria-hidden="true">🐻</div>
        <div className="speech-bubble">
          Ready for a counting adventure? 🎉
        </div>
      </div>

      <p className="intro-desc">
        Join Karan on a journey to count numbers 0–100 through stories, simulations, and fun games!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={p.label} className="intro-journey-step">
              <div className="intro-journey-icon" aria-hidden="true">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && (
                <div className="intro-journey-arrow" aria-hidden="true">→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="intro-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={handleStart}
          id="start-journey-btn"
        >
          🚀 Begin Your Journey!
        </button>
        {audioEnabled && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleListen}
            aria-label="Play welcome narration"
          >
            🔊 Hear Intro
          </button>
        )}
      </div>

      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon" aria-hidden="true">🔢</div>
          <div className="feature-card-label">Count & Skip</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon" aria-hidden="true">🧱</div>
          <div className="feature-card-label">4 Simulations</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon" aria-hidden="true">🏆</div>
          <div className="feature-card-label">10 Game Worlds</div>
        </div>
      </div>
    </div>
  );
}
