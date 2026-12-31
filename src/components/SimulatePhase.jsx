import { useState, useCallback, useRef, useEffect } from 'react';
import { numberToWord } from '../utils/numberWords';
import { speak, narrate, stopNarration, sounds } from '../utils/audio';
import {
  simulateStation1Intro,
  simulateStation2Intro,
  simulateStation3Intro,
  simulateStation4Intro,
} from '../utils/narration';

const STATIONS = [
  { id: 0, title: 'Count 0–10', subtitle: 'Ten-Frame Counting', icon: '🔢' },
  { id: 1, title: 'Count 11–20', subtitle: 'Teen Numbers', icon: '🔟' },
  { id: 2, title: 'Skip Counting', subtitle: 'Count by 2s, 5s, 10s', icon: '🦘' },
  { id: 3, title: 'Hundred Chart', subtitle: 'Explore 1–100', icon: '📊' },
];

function Station1({ audioEnabled, onNext }) {
  const [filled, setFilled] = useState(0);
  const [goal, setGoal] = useState(null);
  const narrationRef = useRef(null);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(simulateStation1Intro(), true);
    } else {
      narrationRef.current?.cancel();
      stopNarration();
    }
    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [audioEnabled]);

  const setCount = (count) => {
    const clamped = Math.min(10, Math.max(0, count));
    setFilled(clamped);
    sounds.click();
    narrationRef.current?.cancel();
    if (audioEnabled) speak(numberToWord(clamped), true);
  };

  const toggle = (i) => {
    const next = i + 1 === filled ? i : i + 1;
    setCount(next);
  };

  const pickGoal = () => {
    const nextGoal = Math.floor(Math.random() * 10) + 1;
    setGoal(nextGoal);
    setFilled(0);
    if (audioEnabled) {
      narrationRef.current?.cancel();
      speak(`Can you fill ${numberToWord(nextGoal)} stars?`, true, 'encouragement');
    }
  };

  const goalMet = goal !== null && filled === goal;

  return (
    <div className="station-panel">
      <div className="station-header"><h2>🔢 Counting 0 to 10</h2></div>
      <p className="station-desc">
        Click the squares to count. Each filled square = <strong className="gold-text">1</strong>!
      </p>
      <div className="simulate-tip">
        {goal === null
          ? '💡 Try counting to different numbers! There are no wrong answers.'
          : goalMet
            ? `🎉 Yay! You filled exactly ${goal} (${numberToWord(goal)}) stars!`
            : `🎯 Challenge: Fill ${goal} stars in the ten-frame!`}
      </div>

      <div className="number-display">
        <span className="big-number">{filled}</span>
        <span className="number-word">{numberToWord(filled)}</span>
      </div>

      <div className="ten-frame">
        {Array.from({ length: 10 }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`ten-frame-cell ${i < filled ? 'filled' : ''}`}
            onClick={() => toggle(i)}
            aria-label={`Square ${i + 1}, ${i < filled ? 'filled' : 'empty'}`}
            aria-pressed={i < filled}
          >
            {i < filled ? '⭐' : ''}
          </button>
        ))}
      </div>

      <p className="station-helper">
        {filled === 10
          ? 'Full ten-frame! 10 stars make 1 ten!'
          : `${filled} filled · ${10 - filled} empty spot${10 - filled === 1 ? '' : 's'} left to make 10`}
      </p>

      <div className="sim-btn-row">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setCount(0)}>↺ Clear</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={pickGoal}>🎯 Random Goal</button>
        {audioEnabled && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              narrationRef.current?.cancel();
              speak(numberToWord(filled), true);
            }}
          >
            🔊 Hear {filled}
          </button>
        )}
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station2({ audioEnabled, onNext }) {
  const [ones, setOnes] = useState(1);
  const num = 10 + ones;
  const isTwenty = num === 20;
  const narrationRef = useRef(null);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(simulateStation2Intro(), true);
    } else {
      narrationRef.current?.cancel();
      stopNarration();
    }
    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [audioEnabled]);

  const updateOnes = (val) => {
    const next = Math.min(10, Math.max(1, val));
    setOnes(next);
    sounds.click();
    narrationRef.current?.cancel();
    if (audioEnabled) speak(numberToWord(10 + next), true);
  };

  return (
    <div className="station-panel">
      <div className="station-header"><h2>🔟 Counting 11 to 20</h2></div>
      <p className="station-desc">
        {isTwenty ? (
          <>
            <strong className="gold-text">10 + 10</strong> becomes <strong className="gold-text">2 tens and 0 ones</strong> = 20!
          </>
        ) : (
          <>
            <strong className="gold-text">1 ten</strong> and <strong className="gold-text">{ones} one{ones !== 1 ? 's' : ''}</strong> = {num}
          </>
        )}
      </p>
      <div className="simulate-tip">💡 Slide the control or tap − / + to build numbers 11 to 20!</div>

      <div className="number-display">
        <span className="big-number">{num}</span>
        <span className="number-word">{numberToWord(num)}</span>
      </div>

      <div className="teen-frames-row">
        <div className="teen-frame-group">
          <div className="column-label">1 Ten (10)</div>
          <div className="ten-frame ten-frame-compact">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="ten-frame-cell filled static-cell">⭐</div>
            ))}
          </div>
        </div>
        <div className="teen-plus" aria-hidden="true">+</div>
        <div className="teen-frame-group">
          <div className="column-label">
            {isTwenty ? 'Another Ten (10)' : `${ones} One${ones !== 1 ? 's' : ''}`}
          </div>
          <div className="ten-frame ten-frame-compact">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className={`ten-frame-cell static-cell ${i < ones ? 'filled ones-filled' : ''}`}>
                {i < ones ? '⭐' : ''}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="slider-wrap">
        <label htmlFor="teen-slider" className="sr-only">Ones to add to ten</label>
        <input
          id="teen-slider"
          type="range"
          min={1}
          max={10}
          step={1}
          value={ones}
          onChange={(e) => updateOnes(Number(e.target.value))}
          className="sim-slider"
        />
        <div className="slider-labels">
          <span>11</span><span>15</span><span>20</span>
        </div>
      </div>

      <div className="blocks-controls">
        <button
          type="button"
          className="block-control-btn"
          onClick={() => updateOnes(ones - 1)}
          disabled={ones <= 1}
          aria-label="Decrease number"
        >
          −
        </button>
        <span className="blocks-readout">{num}</span>
        <button
          type="button"
          className="block-control-btn"
          onClick={() => updateOnes(ones + 1)}
          disabled={ones >= 10}
          aria-label="Increase number"
        >
          +
        </button>
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station3({ audioEnabled, onNext }) {
  const [skipBy, setSkipBy] = useState(5);
  const [highlighted, setHighlighted] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const runTokenRef = useRef(0);
  const stepTimerRef = useRef(null);
  const narrationRef = useRef(null);

  const stopSequence = useCallback(() => {
    runTokenRef.current += 1;
    clearTimeout(stepTimerRef.current);
    stepTimerRef.current = null;
    setIsPlaying(false);
    narrationRef.current?.cancel();
    stopNarration();
  }, []);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(simulateStation3Intro(), true);
    } else {
      narrationRef.current?.cancel();
      stopNarration();
    }
    return () => {
      runTokenRef.current += 1;
      clearTimeout(stepTimerRef.current);
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [audioEnabled]);

  const startSequence = useCallback(async (by) => {
    stopSequence();
    const myToken = runTokenRef.current;
    setSkipBy(by);
    setHighlighted([]);
    setIsPlaying(true);

    const seq = [];
    for (let i = by; i <= 100; i += by) seq.push(i);

    for (let i = 0; i < seq.length; i++) {
      if (runTokenRef.current !== myToken) return;
      const n = seq[i];
      setHighlighted((prev) => [...prev, n]);

      if (audioEnabled && !fastMode) {
        await speak(String(n), true);
        if (runTokenRef.current !== myToken) return;
        await new Promise((r) => {
          stepTimerRef.current = setTimeout(r, 140);
        });
      } else {
        await new Promise((r) => {
          stepTimerRef.current = setTimeout(r, fastMode ? 120 : 320);
        });
      }
    }

    if (runTokenRef.current === myToken) {
      setIsPlaying(false);
    }
  }, [audioEnabled, fastMode, stopSequence]);

  const handleSelectSkip = (by) => {
    stopSequence();
    setSkipBy(by);
    setHighlighted([]);
    sounds.click();
  };

  const handleShowAll = () => {
    stopSequence();
    const seq = [];
    for (let i = skipBy; i <= 100; i += skipBy) seq.push(i);
    setHighlighted(seq);
  };

  const latest = highlighted[highlighted.length - 1] ?? null;

  return (
    <div className="station-panel">
      <div className="station-header"><h2>🦘 Skip Counting</h2></div>
      <p className="station-desc">
        Count by <strong className="gold-text">{skipBy}s</strong> — watch each jump light up cleanly in order!
      </p>
      <div className="simulate-tip">💡 Pick 2s, 5s, or 10s, then press Start Jumping!</div>

      <div className="sim-btn-row" style={{ marginBottom: 12 }}>
        {[2, 5, 10].map((by) => (
          <button
            key={by}
            type="button"
            className={`sim-chip-btn ${skipBy === by ? 'active' : ''}`}
            onClick={() => handleSelectSkip(by)}
          >
            {by}s
          </button>
        ))}
      </div>

      <div className="sim-btn-row" style={{ marginBottom: 14 }}>
        {!isPlaying ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => startSequence(skipBy)}>
            ▶ Start Jumping
          </button>
        ) : (
          <button type="button" className="btn btn-outline btn-sm" onClick={stopSequence}>
            ⏸ Stop
          </button>
        )}
        <button type="button" className="btn btn-outline btn-sm" onClick={handleShowAll}>
          ✨ Show Pattern
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSelectSkip(skipBy)}>
          ↺ Reset
        </button>
        <button
          type="button"
          className={`sim-chip-btn small ${fastMode ? 'active' : ''}`}
          onClick={() => setFastMode((f) => !f)}
          aria-pressed={fastMode}
        >
          {fastMode ? '⚡ Fast' : '🐢 With Voice'}
        </button>
      </div>

      <div className="skip-sequence-strip" aria-live="polite">
        {highlighted.length === 0 ? (
          <span className="skip-strip-placeholder">
            Pattern preview: {skipBy}, {skipBy * 2}, {skipBy * 3}, {skipBy * 4}... 100
          </span>
        ) : (
          highlighted.slice(-10).map((n) => (
            <span key={n} className={`skip-pill ${n === latest ? 'latest' : ''}`}>{n}</span>
          ))
        )}
      </div>

      <div className="hundred-chart-grid">
        {Array.from({ length: 100 }, (_, i) => {
          const n = i + 1;
          const isHit = highlighted.includes(n);
          const isCurrent = n === latest;
          return (
            <div
              key={n}
              className={`hundred-cell ${isHit ? 'hit' : ''} ${isCurrent ? 'current' : ''}`}
            >
              {n}
            </div>
          );
        })}
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station4({ audioEnabled, onComplete }) {
  const [selected, setSelected] = useState(null);
  const [pattern, setPattern] = useState(null);
  const narrationRef = useRef(null);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(simulateStation4Intro(), true);
    } else {
      narrationRef.current?.cancel();
      stopNarration();
    }
    return () => {
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, [audioEnabled]);

  const handleClick = (n) => {
    setSelected(n);
    sounds.click();
    narrationRef.current?.cancel();
    if (audioEnabled) speak(numberToWord(n), true);
  };

  const selectedRow = selected ? Math.floor((selected - 1) / 10) : -1;
  const selectedCol = selected ? (selected - 1) % 10 : -1;

  return (
    <div className="station-panel">
      <div className="station-header"><h2>📊 Hundred Chart Explorer</h2></div>
      <p className="station-desc">Click any number to hear it! Explore rows, columns, and skip-count patterns.</p>
      <div className="simulate-tip">💡 Notice how every row ends with a number ending in 0!</div>

      <div className="sim-btn-row" style={{ marginBottom: 12 }}>
        {[2, 5, 10].map((p) => (
          <button
            key={p}
            type="button"
            className={`sim-chip-btn small ${pattern === p ? 'active' : ''}`}
            onClick={() => setPattern((prev) => (prev === p ? null : p))}
          >
            Highlight {p}s
          </button>
        ))}
        {pattern !== null && (
          <button type="button" className="sim-chip-btn small" onClick={() => setPattern(null)}>
            Clear
          </button>
        )}
      </div>

      {selected !== null && (
        <div className="chart-selected-banner">
          <div className="chart-selected-num">{selected}</div>
          <div className="chart-selected-info">
            <div className="chart-selected-word">{numberToWord(selected)}</div>
            <div className="chart-selected-pv">
              {selected === 100
                ? '10 tens (1 hundred)'
                : selected >= 10
                  ? `${Math.floor(selected / 10)} ten${Math.floor(selected / 10) === 1 ? '' : 's'} and ${selected % 10} one${selected % 10 === 1 ? '' : 's'}`
                  : `${selected} one${selected === 1 ? '' : 's'}`}
            </div>
          </div>
          {audioEnabled && (
            <button
              type="button"
              className="listen-pill-btn"
              onClick={() => {
                narrationRef.current?.cancel();
                speak(numberToWord(selected), true);
              }}
            >
              🔊 Hear
            </button>
          )}
        </div>
      )}

      <div className="hundred-chart-grid">
        {Array.from({ length: 100 }, (_, i) => {
          const n = i + 1;
          const row = Math.floor(i / 10);
          const col = i % 10;
          const isSelected = selected === n;
          const isPattern = pattern !== null && n % pattern === 0;
          const isGuide = selected !== null && !isSelected && (row === selectedRow || col === selectedCol);
          return (
            <button
              key={n}
              type="button"
              onClick={() => handleClick(n)}
              className={`hundred-cell interactive ${isSelected ? 'current hit' : isPattern ? 'pattern' : isGuide ? 'guide' : ''}`}
              aria-label={`Number ${n}`}
              aria-pressed={isSelected}
            >
              {n}
            </button>
          );
        })}
      </div>

      <button type="button" className="btn btn-green btn-lg station-next-btn" onClick={onComplete}>
        🎉 Complete Simulation!
      </button>
    </div>
  );
}

export default function SimulatePhase({ onComplete, audioEnabled }) {
  const [station, setStation] = useState(0);
  const nextStation = useCallback(() => {
    stopNarration();
    setStation((s) => Math.min(3, s + 1));
  }, []);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">🧪 Simulate</h3>
        <p className="simulate-sublabel">Explore and discover — no wrong answers!</p>
      </div>

      <div className="progress-dots simulate-station-tabs" role="tablist" aria-label="Simulation stations">
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === station}
            className={`simulate-dot-wrapper ${i === station ? 'active' : ''}`}
            onClick={() => {
              stopNarration();
              setStation(i);
            }}
            title={s.subtitle}
          >
            <span className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`} />
            <span className="simulate-dot-label">{s.icon} {s.title}</span>
          </button>
        ))}
      </div>

      <div className="glass-card simulate-card">
        {station === 0 && <Station1 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 1 && <Station2 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 2 && <Station3 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 3 && <Station4 audioEnabled={audioEnabled} onComplete={onComplete} />}
      </div>
    </div>
  );
}
