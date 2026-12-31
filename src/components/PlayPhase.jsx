import { useState, useCallback, useEffect, useRef } from 'react';
import { WORLDS } from '../data/worldsData';
import { narrate, stopNarration, sounds } from '../utils/audio';
import { playWorldAndFirstQuestion, playReadQuestion, playReadHint } from '../utils/narration';
import QuestionRenderer from './QuestionRenderer';

function calcXP(attempt, streak) {
  const base = attempt === 1 ? 10 : 5;
  return base + (streak >= 5 ? 5 : 0);
}

function calcStars(correct, total) {
  if (!total) return 0;
  const pct = correct / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export default function PlayPhase({ onComplete, audioEnabled }) {
  const [currentWorld, setCurrentWorld] = useState(-1);
  const [worldResults, setWorldResults] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [xpPopup, setXpPopup] = useState(null);
  const [worldComplete, setWorldComplete] = useState(false);

  const narrationRef = useRef(null);
  const timersRef = useRef([]);
  const justEnteredWorldRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [clearAllTimers]);

  const activeWorld = currentWorld >= 0 ? WORLDS[currentWorld] : null;
  const worldQuestions = activeWorld ? activeWorld.questions : [];
  const q = worldQuestions[qIndex];

  useEffect(() => {
    if (!q || currentWorld < 0 || worldComplete) return;
    if (!audioEnabled) {
      narrationRef.current?.cancel();
      stopNarration();
      return;
    }

    narrationRef.current?.cancel();
    if (justEnteredWorldRef.current && qIndex === 0) {
      justEnteredWorldRef.current = false;
      narrationRef.current = narrate(playWorldAndFirstQuestion(activeWorld, q), true);
    } else {
      justEnteredWorldRef.current = false;
      narrationRef.current = narrate(playReadQuestion(q), true);
    }

    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [q, activeWorld, currentWorld, qIndex, worldComplete, audioEnabled]);

  const startWorld = useCallback((worldId) => {
    clearAllTimers();
    narrationRef.current?.cancel();
    stopNarration();
    justEnteredWorldRef.current = true;
    setCurrentWorld(worldId);
    setQIndex(0);
    setScore(0);
    setLives(3);
    setStreak(0);
    setWorldComplete(false);
    setFeedback(null);
    setAnswered(false);
    setShowHint(false);
    setXpPopup(null);
  }, [clearAllTimers]);

  const backToMap = useCallback(() => {
    clearAllTimers();
    narrationRef.current?.cancel();
    stopNarration();
    setCurrentWorld(-1);
    setWorldComplete(false);
    setFeedback(null);
    setAnswered(false);
    setShowHint(false);
    setXpPopup(null);
  }, [clearAllTimers]);

  const finishWorldWithScore = useCallback((finalScore) => {
    clearAllTimers();
    narrationRef.current?.cancel();
    stopNarration();
    const w = WORLDS[currentWorld];
    if (!w) return;
    const stars = calcStars(finalScore, w.questions.length);
    sounds.badge();
    setWorldResults((prev) => ({
      ...prev,
      [currentWorld]: {
        score: Math.max(prev[currentWorld]?.score ?? 0, finalScore),
        total: w.questions.length,
        stars: Math.max(prev[currentWorld]?.stars ?? 0, stars),
        lastScore: finalScore,
      },
    }));
    setFeedback(null);
    setWorldComplete(true);
  }, [currentWorld, clearAllTimers]);

  const handleAllComplete = useCallback(() => {
    clearAllTimers();
    narrationRef.current?.cancel();
    stopNarration();
    const results = { ...worldResults };
    const totalScore = Object.values(results).reduce((a, r) => a + r.score, 0);
    const totalQ = Object.values(results).reduce((a, r) => a + r.total, 0);
    onComplete({
      score: totalScore,
      xp: totalXP,
      maxStreak,
      totalAnswered: totalQ,
      worldResults: results,
    });
  }, [worldResults, totalXP, maxStreak, onComplete, clearAllTimers]);

  const handleAnswer = useCallback((isCorrect) => {
    if (answered || !q) return;
    setAnswered(true);
    narrationRef.current?.cancel();
    stopNarration();

    if (isCorrect) {
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      const earned = calcXP(1, nextStreak);
      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak((ms) => Math.max(ms, nextStreak));
      setTotalXP((x) => x + earned);
      sounds.correct();
      if (nextStreak >= 5 && nextStreak % 5 === 0) sounds.streak();
      setXpPopup(`+${earned} XP`);
      schedule(() => setXpPopup(null), 1300);
      setFeedback({
        type: 'correct',
        message: nextStreak >= 5 ? `🔥 ${nextStreak} Streak!` : 'Correct! 🎉',
        sub: q.explanation,
      });

      schedule(() => {
        setFeedback(null);
        setAnswered(false);
        setShowHint(false);
        if (qIndex + 1 < worldQuestions.length) setQIndex((i) => i + 1);
        else finishWorldWithScore(nextScore);
      }, 1450);
    } else {
      const nextLives = lives - 1;
      setStreak(0);
      setLives(nextLives);
      sounds.wrong();
      setFeedback({
        type: 'wrong',
        message: 'Not quite!',
        sub: q.explanation,
      });

      schedule(() => {
        setFeedback(null);
        setAnswered(false);
        setShowHint(false);
        if (nextLives <= 0 || qIndex + 1 >= worldQuestions.length) finishWorldWithScore(score);
        else setQIndex((i) => i + 1);
      }, 1750);
    }
  }, [answered, q, score, streak, lives, qIndex, worldQuestions.length, schedule, finishWorldWithScore]);

  const handleToggleHint = useCallback(() => {
    if (!q) return;
    const nextShow = !showHint;
    setShowHint(nextShow);
    if (nextShow && audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(playReadHint(q), true);
    }
  }, [q, showHint, audioEnabled]);

  const handleReadQuestion = useCallback(() => {
    if (!q || !audioEnabled) return;
    narrationRef.current?.cancel();
    narrationRef.current = narrate(playReadQuestion(q), true);
  }, [q, audioEnabled]);

  if (currentWorld < 0) {
    const completedCount = Object.keys(worldResults).length;
    const allDone = completedCount === WORLDS.length;

    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎮 Practice — 10 Worlds!</h2>
          <p className="play-subtitle">
            100 fun questions across 10 worlds! Earn stars, hints, and XP.
          </p>
          <div className="play-stats-row">
            <span className="play-xp-badge">🗺️ {completedCount}/{WORLDS.length} Worlds</span>
            <span className="play-xp-badge">⭐ {totalXP} XP</span>
          </div>
        </div>

        <div className="world-map-grid">
          {WORLDS.map((w, i) => {
            const completed = worldResults[i];
            const isNext = !completed && (i === 0 || Boolean(worldResults[i - 1]));
            return (
              <button
                key={w.id}
                type="button"
                className={`world-card unlocked ${completed ? 'completed' : ''} ${isNext ? 'recommended' : ''}`}
                onClick={() => startWorld(i)}
                style={{ '--world-color': w.color }}
              >
                <div className="world-number-pill">World {i + 1}</div>
                <div className="world-icon" aria-hidden="true">{w.icon}</div>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{w.desc} · 10 Qs</div>
                {completed ? (
                  <div className="world-stars">
                    {[1, 2, 3].map((s) => (
                      <span key={s} style={{ opacity: s <= completed.stars ? 1 : 0.2 }}>⭐</span>
                    ))}
                    <span className="world-score">{completed.score}/{completed.total}</span>
                  </div>
                ) : (
                  <div className="world-play-btn">▶ START</div>
                )}
              </button>
            );
          })}
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            className="btn btn-green btn-lg"
            onClick={handleAllComplete}
            style={{ marginTop: 28 }}
          >
            {allDone ? '🏆 Finish & Get Certificate!' : '📓 Go to Reflect →'}
          </button>
        )}
      </div>
    );
  }

  if (worldComplete && activeWorld) {
    const stars = calcStars(score, activeWorld.questions.length);
    const isLastWorld = currentWorld === WORLDS.length - 1;
    const passed = stars >= 1;

    return (
      <div className="play-phase">
        <div className="world-complete-card">
          <div className="world-complete-icon" aria-hidden="true">{activeWorld.icon}</div>
          <h2 className="world-complete-title">
            {passed ? `${activeWorld.name} Complete!` : `Good Try in ${activeWorld.name}!`}
          </h2>
          <div className="world-complete-score">{score}/{activeWorld.questions.length}</div>
          <div className="world-complete-stars">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`world-star ${s <= stars ? 'earned' : ''}`}
                style={{ animationDelay: `${s * 0.15}s` }}
              >
                ⭐
              </span>
            ))}
          </div>
          <div className="world-complete-xp">⭐ {totalXP} total XP</div>
          <div className="world-complete-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={backToMap}>
              ← World Map
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => startWorld(currentWorld)}>
              ↺ Replay
            </button>
            {isLastWorld ? (
              <button type="button" className="btn btn-green" onClick={handleAllComplete}>
                🏆 Finish!
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => startWorld(currentWorld + 1)}>
                Next World →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!q || !activeWorld) return null;
  const pct = Math.round((qIndex / worldQuestions.length) * 100);

  return (
    <div className="play-phase">
      <div className="play-top-row">
        <button type="button" className="back-chip-btn" onClick={backToMap}>
          ← Worlds
        </button>
        <div className="play-world-badge" style={{ background: activeWorld.color }}>
          {activeWorld.icon} World {currentWorld + 1}: {activeWorld.name}
        </div>
      </div>

      <div className="hud">
        <div className="hud-item">⭐ {totalXP} XP</div>
        <div className="hearts" aria-label={`${lives} lives left`}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} style={{ opacity: i < lives ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
        <div className={`hud-item ${streak >= 5 ? 'streak-fire' : ''}`}>🔥 {streak}x</div>
      </div>

      <div className="play-progress-wrap">
        <div className="progress-bar-container">
          <div className="progress-bar-label">
            <span>Question {qIndex + 1} / {worldQuestions.length}</span>
            <span>{pct}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="question-card" key={q.id}>
        <div className="question-audio-bar">
          {audioEnabled && (
            <button
              type="button"
              className="listen-pill-btn"
              onClick={handleReadQuestion}
              aria-label="Hear question again"
            >
              🔊 Read Question
            </button>
          )}
          <button
            type="button"
            className="listen-pill-btn hint-pill-btn"
            onClick={handleToggleHint}
            aria-expanded={showHint}
          >
            💡 {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
        </div>

        {showHint && (
          <div className="hint-banner" role="note">
            <span>💡 {q.hint}</span>
          </div>
        )}

        <QuestionRenderer key={q.id} question={q} onAnswer={handleAnswer} disabled={answered} />
      </div>

      {xpPopup && <div className="xp-popup">{xpPopup}</div>}

      {feedback && (
        <div className="feedback-overlay">
          <div className={`feedback-content ${feedback.type}`}>
            <div className="feedback-emoji">{feedback.type === 'correct' ? '🎉' : '💪'}</div>
            <div className="feedback-message">{feedback.message}</div>
            <div className="feedback-sub">{feedback.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}
