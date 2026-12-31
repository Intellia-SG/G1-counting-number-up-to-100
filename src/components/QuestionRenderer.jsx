import { useState, useCallback, useEffect, useRef } from 'react';
import { sounds } from '../utils/audio';

const ITEM_IMAGES = {
  apples: '/images/items/apples.jpg',
  marbles: '/images/items/marbles.jpg',
  crayons: '/images/items/crayons.jpg',
  stars: '/images/items/stars.jpg',
  books: '/images/items/books.jpg',
  toys: '/images/items/toys.jpg',
  coins: '/images/items/coins.jpg',
  shells: '/images/items/shells.jpg',
  flowers: '/images/items/flowers.jpg',
  stickers: '/images/items/stickers.svg',
};

const ITEM_SINGULAR = {
  apples: 'apple',
  marbles: 'marble',
  crayons: 'crayon',
  stars: 'star',
  books: 'book',
  toys: 'teddy bear',
  coins: 'coin',
  shells: 'shell',
  flowers: 'flower',
  stickers: 'sticker',
};

function CountableObjectsVisual({ objectName, count }) {
  const [markedIndices, setMarkedIndices] = useState([]);
  const imgSrc = ITEM_IMAGES[objectName] || ITEM_IMAGES.stars;
  const label = ITEM_SINGULAR[objectName] || 'item';

  const toggleMark = (idx) => {
    sounds.click();
    setMarkedIndices((prev) => {
      if (prev.includes(idx)) return prev.filter((item) => item !== idx);
      return [...prev, idx];
    });
  };

  if (count === 0) {
    return (
      <div className="objects-empty-box" aria-label={`Empty box with 0 ${objectName}`}>
        <span className="objects-empty-text">Empty box!</span>
      </div>
    );
  }

  const showGrouped = count > 10;
  const firstGroupCount = showGrouped ? 10 : count;
  const extraCount = showGrouped ? count - 10 : 0;

  const renderBadge = (idx) => {
    const orderNum = markedIndices.indexOf(idx);
    const isMarked = orderNum !== -1;
    return (
      <button
        key={idx}
        type="button"
        className={`item-sticker-btn ${isMarked ? 'counted' : ''}`}
        onClick={() => toggleMark(idx)}
        aria-label={`${label} ${idx + 1}${isMarked ? `, counted as ${orderNum + 1}` : ''}`}
        aria-pressed={isMarked}
      >
        <img src={imgSrc} alt="" className="item-sticker-img" draggable={false} />
        {isMarked && <span className="item-count-badge">{orderNum + 1}</span>}
      </button>
    );
  };

  return (
    <div className="objects-visual-wrap">
      {showGrouped ? (
        <div className="objects-grouped-layout">
          <div className="objects-group-card">
            <div className="objects-group-label">Group of 10</div>
            <div className="objects-grid objects-grid-five">
              {Array.from({ length: firstGroupCount }, (_, i) => renderBadge(i))}
            </div>
          </div>
          <div className="objects-group-card">
            <div className="objects-group-label">Extra ({extraCount})</div>
            <div className="objects-grid objects-grid-extra">
              {Array.from({ length: extraCount }, (_, i) => renderBadge(10 + i))}
            </div>
          </div>
        </div>
      ) : (
        <div className="objects-group-card">
          <div className={`objects-grid ${count <= 5 ? 'objects-grid-single' : 'objects-grid-five'}`}>
            {Array.from({ length: count }, (_, i) => renderBadge(i))}
          </div>
        </div>
      )}
      <div className="objects-tap-hint">
        Tap items to count! {markedIndices.length > 0 && <strong>Counted: {markedIndices.length}</strong>}
        {markedIndices.length > 0 && (
          <button type="button" className="clear-marks-btn" onClick={() => setMarkedIndices([])}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function Visual({ question }) {
  if (!question.visual) return null;

  if (question.visual === 'tenframe') {
    return (
      <div className="ten-frame visual-static" aria-label={`Ten frame with ${question.visualCount} stars`}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className={`ten-frame-cell static-cell ${i < question.visualCount ? 'filled' : ''}`}>
            {i < question.visualCount ? '⭐' : ''}
          </div>
        ))}
      </div>
    );
  }

  if (question.visual === 'blocks') {
    return (
      <div className="blocks-area visual-blocks-area" aria-label={`${question.visualTens || 0} tens and ${question.visualOnes || 0} ones`}>
        <div className="tens-column">
          <div className="column-label">Tens ({question.visualTens || 0})</div>
          <div className="tens-sticks-row">
            {Array.from({ length: question.visualTens || 0 }, (_, i) => (
              <div key={i} className="ten-stick compact-stick" />
            ))}
          </div>
        </div>
        {(question.visualOnes || 0) > 0 && (
          <div className="ones-column">
            <div className="column-label">Ones ({question.visualOnes})</div>
            <div className="ones-cubes-grid">
              {Array.from({ length: question.visualOnes }, (_, i) => (
                <div key={i} className="unit-cube compact-cube" />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (question.visual === 'objects') {
    return (
      <CountableObjectsVisual
        key={question.id}
        objectName={question.visualObject}
        count={question.visualCount}
      />
    );
  }

  return null;
}

function OrderingRenderer({ question, onAnswer, disabled }) {
  const [order, setOrder] = useState(() => [...question.orderNumbers]);
  const [pickedIdx, setPickedIdx] = useState(null);

  const handleCardClick = (i) => {
    if (disabled) return;
    sounds.click();
    if (pickedIdx === null) {
      setPickedIdx(i);
      return;
    }
    if (pickedIdx === i) {
      setPickedIdx(null);
      return;
    }
    const next = [...order];
    [next[pickedIdx], next[i]] = [next[i], next[pickedIdx]];
    setOrder(next);
    setPickedIdx(null);
  };

  const checkAnswer = () => {
    if (disabled) return;
    onAnswer(order.join(',') === question.correctAnswer);
  };

  return (
    <div className="ordering-wrap">
      <div className="ordering-row">
        {order.map((num, i) => (
          <button
            key={`${num}-${i}`}
            type="button"
            className={`option-btn ordering-tile ${pickedIdx === i ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
            onClick={() => handleCardClick(i)}
            disabled={disabled}
            aria-label={`Position ${i + 1}: number ${num}`}
            aria-pressed={pickedIdx === i}
          >
            {num}
          </button>
        ))}
      </div>
      <p className="ordering-hint">
        Tap two numbers to swap them. Put the <strong>smallest</strong> on the left and <strong>largest</strong> on the right!
      </p>
      <div className="sim-btn-row">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            setOrder([...question.orderNumbers]);
            setPickedIdx(null);
          }}
          disabled={disabled}
        >
          ↺ Reset
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={checkAnswer}
          disabled={disabled}
        >
          Check Order ✓
        </button>
      </div>
    </div>
  );
}

export default function QuestionRenderer({ question, onAnswer, disabled }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const answerTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(answerTimerRef.current);
    };
  }, []);

  const handleOptionClick = useCallback((option) => {
    if (disabled || selectedOption !== null) return;
    setSelectedOption(option);
    const isCorrect = option === question.correctAnswer;
    answerTimerRef.current = setTimeout(() => {
      answerTimerRef.current = null;
      onAnswer(isCorrect);
    }, 450);
  }, [disabled, selectedOption, question.correctAnswer, onAnswer]);

  if (question.type === 'ordering') {
    return (
      <div>
        <p className="question-text">{question.questionText}</p>
        <OrderingRenderer
          key={question.id}
          question={question}
          onAnswer={onAnswer}
          disabled={disabled}
        />
      </div>
    );
  }

  const isLocked = disabled || selectedOption !== null;
  const twoCol = question.options && question.options.length === 2;

  return (
    <div>
      <p className="question-text">{question.questionText}</p>
      <Visual question={question} />
      {question.options && (
        <div className={`options-grid ${twoCol ? 'options-two' : ''}`}>
          {question.options.map((opt) => {
            let cls = 'option-btn';
            if (isLocked) cls += ' disabled';
            if (selectedOption === opt) {
              cls += opt === question.correctAnswer ? ' correct' : ' wrong';
            } else if (disabled && opt === question.correctAnswer) {
              cls += ' correct';
            }
            return (
              <button
                key={opt}
                type="button"
                className={cls}
                onClick={() => handleOptionClick(opt)}
                disabled={isLocked}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
