import { useState, useCallback, useEffect, useRef } from 'react';
import { numberToWord } from '../utils/numberWords';
import { WORLDS } from '../data/worldsData';
import { speak, narrate, stopNarration, sounds } from '../utils/audio';
import {
  reflectQuestionNarration,
  reflectCorrectNarration,
  reflectTryAgainNarration,
  reflectConfidenceNarration,
  reflectCertificateNarration,
} from '../utils/narration';

const REFLECT_QUESTIONS = [
  {
    q: 'What number comes after 29?',
    options: [
      { text: '30', correct: true, emoji: '✅' },
      { text: '28', correct: false, emoji: '🔢' },
      { text: '39', correct: false, emoji: '🔄' },
    ],
  },
  {
    q: 'Count by 5s: 5, 10, 15, ___. What comes next?',
    options: [
      { text: '16', correct: false, emoji: '🔢' },
      { text: '20', correct: true, emoji: '✅' },
      { text: '25', correct: false, emoji: '🔄' },
    ],
  },
  {
    q: 'Which is more: 47 or 74?',
    options: [
      { text: '47', correct: false, emoji: '📉' },
      { text: '74', correct: true, emoji: '📈' },
      { text: 'They are the same', correct: false, emoji: '⚖️' },
    ],
  },
];

const CONFIDENCE_LEVELS = [
  { emoji: '😊', label: "I'm great at counting!", color: '#4caf50' },
  { emoji: '🙂', label: 'I can count most numbers!', color: '#ff9800' },
  { emoji: '😐', label: "I'm still learning to count", color: '#42a5f5' },
];

export default function ReflectPhase({ stats, onRestart, onGoHome, onGoPractice, audioEnabled }) {
  const [step, setStep] = useState(0);
  const [teachIdx, setTeachIdx] = useState(0);
  const [selectedOptIdx, setSelectedOptIdx] = useState(null);
  const [teachCorrect, setTeachCorrect] = useState(0);
  const [favNum, setFavNum] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState([]);

  const narrationRef = useRef(null);
  const timerRef = useRef(null);

  const { score = 0, totalAnswered = 0, xp = 0, maxStreak = 0, worldResults = {} } = stats || {};
  const pct = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
  const totalStars = Object.values(worldResults).reduce((a, r) => a + (r.stars || 0), 0);
  const maxStars = Object.keys(worldResults).length * 3;
  const overallStarCount = maxStars > 0 ? Math.round((totalStars / maxStars) * 3) : 0;

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, []);

  useEffect(() => {
    if (!audioEnabled) {
      narrationRef.current?.cancel();
      stopNarration();
      return;
    }

    narrationRef.current?.cancel();
    if (step === 0) narrationRef.current = narrate(reflectQuestionNarration(REFLECT_QUESTIONS[teachIdx].q), true);
    else if (step === 2) narrationRef.current = narrate(reflectConfidenceNarration(), true);
    else if (step === 3) narrationRef.current = narrate(reflectCertificateNarration(pct), true);

    return () => {
      narrationRef.current?.cancel();
    };
  }, [step, teachIdx, pct, audioEnabled]);

  const handleTeachAnswer = useCallback((option, optIdx) => {
    if (selectedOptIdx !== null) return;
    setSelectedOptIdx(optIdx);
    clearTimeout(timerRef.current);
    narrationRef.current?.cancel();

    if (option.correct) {
      setTeachCorrect((c) => c + 1);
      sounds.correct();
      if (audioEnabled) narrationRef.current = narrate(reflectCorrectNarration(), true);
    } else {
      sounds.wrong();
      if (audioEnabled) narrationRef.current = narrate(reflectTryAgainNarration(), true);
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSelectedOptIdx(null);
      if (teachIdx + 1 < REFLECT_QUESTIONS.length) setTeachIdx((i) => i + 1);
      else setStep(1);
    }, 1500);
  }, [selectedOptIdx, teachIdx, audioEnabled]);

  const handleJumpTeach = (idx) => {
    clearTimeout(timerRef.current);
    narrationRef.current?.cancel();
    stopNarration();
    setSelectedOptIdx(null);
    setTeachIdx(idx);
  };

  const handleFavSelect = useCallback((num) => {
    setFavNum(num);
    sounds.click();
    narrationRef.current?.cancel();
    if (audioEnabled) speak(`${num}, ${numberToWord(num)}`, true);
  }, [audioEnabled]);

  const handleConfidenceSelect = useCallback((idx) => {
    if (confidence !== null) return;
    setConfidence(idx);
    sounds.badge();
    const pieces = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 1.5,
      color: ['#ffc107', '#e91e63', '#4caf50', '#2196f3', '#ff5722', '#9c27b0'][i % 6],
      size: 6 + Math.random() * 10,
      duration: 2 + Math.random() * 3,
    }));
    setConfettiPieces(pieces);
    setShowConfetti(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setStep(3);
    }, 900);
  }, [confidence]);

  if (step === 0) {
    const rq = REFLECT_QUESTIONS[teachIdx];
    const teachAnswered = selectedOptIdx !== null;
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <h3 className="reflect-label">📓 Reflect</h3>
          <p className="reflect-sublabel">Teach the mascot what you learned!</p>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot thinking reflect-mascot-avatar" aria-hidden="true">🐻</div>
            <div className="speech-bubble reflect-bubble">Can you help me? {rq.q}</div>
          </div>
          {audioEnabled && (
            <button
              type="button"
              className="listen-pill-btn"
              style={{ marginBottom: 12 }}
              onClick={() => {
                narrationRef.current?.cancel();
                narrationRef.current = narrate(reflectQuestionNarration(rq.q), true);
              }}
            >
              🔊 Hear Question
            </button>
          )}
          <div className="reflect-options">
            {rq.options.map((opt, i) => {
              let cls = 'reflect-option';
              if (teachAnswered) {
                if (opt.correct) cls += ' correct';
                else if (i === selectedOptIdx) cls += ' wrong';
                else cls += ' muted';
              }
              return (
                <button
                  key={opt.text}
                  type="button"
                  className={cls}
                  onClick={() => handleTeachAnswer(opt, i)}
                  disabled={teachAnswered}
                >
                  <span className="reflect-option-emoji" aria-hidden="true">{opt.emoji}</span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>
          <div className="reflect-progress">
            {REFLECT_QUESTIONS.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`reflect-dot ${i === teachIdx ? 'active' : i < teachIdx ? 'done' : ''}`}
                onClick={() => handleJumpTeach(i)}
                aria-label={`Go to reflection question ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    const favNums = [7, 10, 25, 42, 55, 77, 88, 99, 100];
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">📝 My Number Journal</h3>
          <p className="station-desc" style={{ marginBottom: 18 }}>Pick your favorite number!</p>
          <div className="fav-num-grid">
            {favNums.map((n) => (
              <button
                key={n}
                type="button"
                className={`fav-num-btn ${favNum === n ? 'selected' : ''}`}
                onClick={() => handleFavSelect(n)}
                aria-pressed={favNum === n}
              >
                {n}
              </button>
            ))}
          </div>
          {favNum !== null && (
            <div className="fav-num-display">
              <div className="fav-num-big">{favNum}</div>
              <div className="fav-num-word">{numberToWord(favNum)}</div>
              <div className="fav-num-decomp">
                {favNum === 100
                  ? '10 tens (1 hundred)!'
                  : favNum >= 10
                    ? `${Math.floor(favNum / 10)} tens and ${favNum % 10} ones`
                    : `${favNum} ones`}
              </div>
              <div className="fav-num-blocks">
                {Array.from({ length: Math.floor(favNum / 10) }, (_, i) => (
                  <div key={`t${i}`} className="ten-stick journal-stick" />
                ))}
                {Array.from({ length: favNum % 10 }, (_, i) => (
                  <div key={`o${i}`} className="unit-cube journal-cube" />
                ))}
              </div>
            </div>
          )}
          {favNum !== null && (
            <button type="button" className="btn btn-primary" onClick={() => setStep(2)} style={{ marginTop: 20 }}>
              Continue →
            </button>
          )}
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">How do you feel about counting?</h3>
          <p className="station-desc" style={{ marginBottom: 22 }}>Be honest — every answer is great!</p>
          <div className="confidence-grid">
            {CONFIDENCE_LEVELS.map((c, i) => (
              <button
                key={c.label}
                type="button"
                className={`confidence-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect(i)}
                style={{ '--conf-color': c.color }}
              >
                <span className="confidence-emoji" aria-hidden="true">{c.emoji}</span>
                <span className="confidence-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const playedWorlds = Object.entries(worldResults).filter(([id]) => WORLDS[Number(id)]);

  return (
    <div className="reflect-phase">
      {showConfetti && (
        <div className="confetti-container" aria-hidden="true">
          {confettiPieces.map((p) => (
            <div
              key={p.id}
              className="confetti-piece"
              style={{
                left: `${p.x}%`,
                animationDelay: `${p.delay}s`,
                backgroundColor: p.color,
                width: p.size,
                height: p.size,
                animationDuration: `${p.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="certificate-card">
        <div className="cert-badge" aria-hidden="true">🏆</div>
        <h2 className="cert-title">Journey Complete!</h2>
        <p className="cert-subtitle">You finished all 5 phases!</p>

        <div className="score-circle">
          <span className="score-number">{totalAnswered > 0 ? `${pct}%` : '—'}</span>
          <span className="score-label">
            {totalAnswered > 0 ? `${score}/${totalAnswered}` : 'Not played'}
          </span>
        </div>

        <div className="cert-stars-row">
          {[1, 2, 3].map((i) => (
            <span key={i} style={{ opacity: i <= overallStarCount ? 1 : 0.2 }}>⭐</span>
          ))}
        </div>

        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{xp}</div>
            <div className="cert-stat-label">XP Earned</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--coral)' }}>🔥 {maxStreak}</div>
            <div className="cert-stat-label">Max Streak</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--green-light)' }}>{teachCorrect}/{REFLECT_QUESTIONS.length}</div>
            <div className="cert-stat-label">Teaching</div>
          </div>
        </div>

        {playedWorlds.length > 0 ? (
          <div className="cert-worlds">
            {playedWorlds.map(([id, r]) => {
              const world = WORLDS[Number(id)];
              return (
                <div key={id} className="cert-world-item">
                  <span>{world.icon} {world.name}</span>
                  <span>{r.score}/{r.total}</span>
                  <span>{Array.from({ length: 3 }, (_, i) => (i < r.stars ? '⭐' : '☆')).join('')}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="station-helper" style={{ marginBottom: 14 }}>
            Want to earn stars in all 10 Practice Worlds?
            {onGoPractice && (
              <>
                {' '}
                <button type="button" className="skip-link" onClick={onGoPractice}>
                  Play Practice Now
                </button>
              </>
            )}
          </p>
        )}

        <div className="mascot-container" style={{ marginTop: 14 }}>
          <div className="mascot happy reflect-mascot-avatar" aria-hidden="true">🐻</div>
          <div className="speech-bubble">
            {totalAnswered === 0
              ? 'Awesome reflection! Try the 10 worlds too! 🚀'
              : pct >= 80
                ? 'Incredible! You are a Counting Master! 🏆'
                : pct >= 50
                  ? 'Great effort! Keep counting! 💪'
                  : 'Good start! Try again to improve! 📚'}
          </div>
        </div>

        <div className="cert-actions">
          <button type="button" className="btn btn-primary" onClick={onRestart}>🔄 Practice Again</button>
          <button type="button" className="btn btn-secondary" onClick={onGoHome}>🏠 Home</button>
        </div>
      </div>
    </div>
  );
}
