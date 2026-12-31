import { useState, useEffect, useCallback, useRef } from 'react';
import { narrate, stopNarration } from '../utils/audio';
import { wonderNarration, wonderDiscoverNarration } from '../utils/narration';

const WONDER_QUESTIONS = [
  {
    question: 'If you had a jar full of marbles, how would you count them super fast?',
    subtext: "What if there's a magical trick using groups of ten?",
    emoji: '🔮',
    bgEmojis: ['🔮', '✨', '🌟', '💫'],
  },
  {
    question: 'What comes after ninety-nine? Can you count that high?',
    subtext: "The biggest number we'll explore today has a very special name!",
    emoji: '💯',
    bgEmojis: ['💯', '🏆', '🎉', '🌈'],
  },
  {
    question: 'Can you count by twos? 2, 4, 6... what comes next?',
    subtext: 'Skip counting is like taking big jumps on a number line!',
    emoji: '🦘',
    bgEmojis: ['🦘', '🔢', '⭐', '🎯'],
  },
  {
    question: 'How many fingers do you have on both hands? Can you count by fives to 100?',
    subtext: 'Your fingers are the best counting tool ever!',
    emoji: '🖐️',
    bgEmojis: ['🖐️', '✋', '🤚', '🎪'],
  },
  {
    question: 'If you count backwards from 10, what happens when you reach zero?',
    subtext: 'Counting backwards is like a rocket countdown — 3, 2, 1, blast off!',
    emoji: '🚀',
    bgEmojis: ['🚀', '🌟', '💥', '🔥'],
  },
];

export default function WonderPhase({ onComplete, audioEnabled }) {
  const [wonder] = useState(() => WONDER_QUESTIONS[Math.floor(Math.random() * WONDER_QUESTIONS.length)]);
  const [stage, setStage] = useState(0);
  const narrationRef = useRef(null);
  const discoverTimerRef = useRef(null);
  const [particles] = useState(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: i,
      emoji: wonder.bgEmojis[i % wonder.bgEmojis.length],
      x: Math.random() * 94 + 3,
      y: Math.random() * 90 + 5,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 10,
      size: 1.1 + Math.random() * 1.2,
    }))
  );

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 100);
    const t2 = setTimeout(() => setStage(2), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(discoverTimerRef.current);
      narrationRef.current?.cancel();
      stopNarration();
    };
  }, []);

  useEffect(() => {
    if (stage >= 1 && audioEnabled) {
      narrationRef.current?.cancel();
      narrationRef.current = narrate(wonderNarration(wonder.question, wonder.subtext), true);
    } else if (!audioEnabled) {
      narrationRef.current?.cancel();
      stopNarration();
    }
    return () => {
      narrationRef.current?.cancel();
    };
  }, [stage >= 1, wonder.question, wonder.subtext, audioEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDiscover = useCallback(() => {
    if (discoverTimerRef.current) return;
    narrationRef.current?.cancel();
    stopNarration();
    if (audioEnabled) {
      narrationRef.current = narrate(wonderDiscoverNarration(), true);
      discoverTimerRef.current = setTimeout(() => {
        discoverTimerRef.current = null;
        onComplete();
      }, 950);
    } else {
      onComplete();
    }
  }, [onComplete, audioEnabled]);

  const handleReplay = useCallback(() => {
    if (!audioEnabled) return;
    narrationRef.current?.cancel();
    narrationRef.current = narrate(wonderNarration(wonder.question, wonder.subtext), true);
  }, [audioEnabled, wonder.question, wonder.subtext]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="wonder-particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              fontSize: `${p.size}rem`,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`} aria-hidden="true">
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>

        <div className={`wonder-mascot mascot-container ${stage >= 1 ? 'visible' : ''}`}>
          <div className="mascot thinking" aria-hidden="true">🐻</div>
          <div className="speech-bubble wonder-bubble">
            Hmm... I wonder... 🤔
          </div>
        </div>

        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji" aria-hidden="true">{wonder.emoji}</div>
          <h2 className="wonder-question-text">{wonder.question}</h2>
          <p className="wonder-subtext">{wonder.subtext}</p>
          {audioEnabled && (
            <button
              type="button"
              className="listen-pill-btn"
              onClick={handleReplay}
              aria-label="Replay question narration"
            >
              🔊 Hear Again
            </button>
          )}
        </div>

        <button
          type="button"
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
        >
          <span className="wonder-btn-sparkle" aria-hidden="true">✨</span>
          Let&apos;s Discover!
          <span className="wonder-btn-sparkle" aria-hidden="true">✨</span>
        </button>
      </div>
    </div>
  );
}
