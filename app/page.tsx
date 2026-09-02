'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { lessons } from './lesson-data';

type Mode = 'cards' | 'quiz';

function Arrow({ direction }: { direction: 'left' | 'right' }) {
  return <span aria-hidden="true">{direction === 'left' ? '←' : '→'}</span>;
}

export default function Home() {
  const [lessonIndex, setLessonIndex] = useState(0);
  const [mode, setMode] = useState<Mode>('cards');
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const touchStart = useRef<number | null>(null);

  const lesson = lessons[lessonIndex];
  const card = lesson.cards[cardIndex];
  const question = lesson.questions[questionIndex];

  const moveCard = useCallback((direction: number) => {
    setCardIndex((current) =>
      Math.min(Math.max(current + direction, 0), lesson.cards.length - 1),
    );
    setRevealed(false);
  }, [lesson.cards.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (mode !== 'cards') return;
      if (event.key === 'ArrowRight') moveCard(1);
      if (event.key === 'ArrowLeft') moveCard(-1);
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        setRevealed((current) => !current);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, moveCard]);

  function chooseAnswer(optionIndex: number) {
    if (answer !== null) return;
    setAnswer(optionIndex);
    if (optionIndex === question.answer) setScore((current) => current + 1);
  }

  function nextQuestion() {
    if (questionIndex === lesson.questions.length - 1) {
      setQuizFinished(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setAnswer(null);
  }

  function restartQuiz() {
    setQuestionIndex(0);
    setAnswer(null);
    setScore(0);
    setQuizFinished(false);
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setRevealed(false);
  }

  function selectLesson(nextIndex: number) {
    setLessonIndex(nextIndex);
    setCardIndex(0);
    setQuestionIndex(0);
    setAnswer(null);
    setScore(0);
    setQuizFinished(false);
    setRevealed(false);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="Pipewise Learn">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>Pipewise</span>
        </div>
        <nav className="mode-switcher" aria-label="Learning mode">
          <button className={mode === 'cards' ? 'active' : ''} onClick={() => switchMode('cards')}>Learn</button>
          <button className={mode === 'quiz' ? 'active' : ''} onClick={() => switchMode('quiz')}>Test</button>
        </nav>
        <div className="lesson-count" aria-label={`${lessons.length} lessons available`}>
          <span>{String(lessons.length).padStart(2, '0')}</span><span className="lesson-count-label">lessons</span>
        </div>
      </header>

      <section className="workspace">
        <aside className="lesson-panel">
          <div>
            <p className="eyebrow">Lesson {String(lessonIndex + 1).padStart(2, '0')} · {lesson.category}</p>
            <h1>{lesson.title}</h1>
            <p className="lesson-summary">{lesson.summary}</p>
          </div>
          <div className="lesson-footer">
            <div className="lesson-picker" aria-label="Choose a lesson">
              {lessons.map((item, index) => (
                <button
                  key={item.title}
                  className={index === lessonIndex ? 'active' : ''}
                  onClick={() => selectLesson(index)}
                  aria-label={`Lesson ${index + 1}: ${item.title}`}
                  aria-current={index === lessonIndex ? 'page' : undefined}
                >
                  {String(index + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
            <div className="reference-pill">
              <span className="heat-dot" aria-hidden="true" />
              <span><strong>{lesson.referenceTitle}</strong><small>{lesson.referenceDetail}</small></span>
            </div>
          </div>
        </aside>

        {mode === 'cards' ? (
          <section className="study-area" aria-label="Flashcards">
            <div className="study-meta">
              <span>{String(cardIndex + 1).padStart(2, '0')} / {String(lesson.cards.length).padStart(2, '0')}</span>
              <div className="progress-track" aria-label={`${cardIndex + 1} of ${lesson.cards.length} cards`}>
                <span style={{ width: `${((cardIndex + 1) / lesson.cards.length) * 100}%` }} />
              </div>
              <span>{revealed ? 'Answer' : 'Prompt'}</span>
            </div>
            <button
              className={`flashcard ${revealed ? 'revealed' : ''}`}
              onClick={() => setRevealed((current) => !current)}
              onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
              onTouchEnd={(event) => {
                if (touchStart.current === null) return;
                const distance = event.changedTouches[0].clientX - touchStart.current;
                if (Math.abs(distance) > 55) moveCard(distance < 0 ? 1 : -1);
                touchStart.current = null;
              }}
              aria-label={revealed ? 'Show the question' : 'Reveal the answer'}
            >
              <span className="card-kicker">{revealed ? 'Answer' : card.label}</span>
              <span className="card-copy">{revealed ? card.answer : card.prompt}</span>
              <span className="tap-hint">{revealed ? 'Tap to see prompt' : 'Tap to reveal'}</span>
            </button>
            <div className="study-controls">
              <button className="icon-button" onClick={() => moveCard(-1)} disabled={cardIndex === 0} aria-label="Previous card"><Arrow direction="left" /></button>
              <span>Swipe or use arrow keys</span>
              <button className="icon-button" onClick={() => moveCard(1)} disabled={cardIndex === lesson.cards.length - 1} aria-label="Next card"><Arrow direction="right" /></button>
            </div>
          </section>
        ) : (
          <section className="study-area quiz-area" aria-label="Multiple choice test">
            {quizFinished ? (
              <div className="quiz-finish" role="status">
                <span className="score-ring">{score}/{lesson.questions.length}</span>
                <div>
                  <p className="eyebrow">Test complete</p>
                  <h2>{score === lesson.questions.length ? 'Perfect recall.' : score >= Math.ceil(lesson.questions.length * .6) ? 'Solid work.' : 'Worth one more pass.'}</h2>
                  <p>Your score stays in this browser session only.</p>
                </div>
                <button className="primary-button" onClick={restartQuiz}>Try again</button>
              </div>
            ) : (
              <>
                <div className="study-meta">
                  <span>Question {questionIndex + 1} of {lesson.questions.length}</span>
                  <div className="progress-track"><span style={{ width: `${((questionIndex + 1) / lesson.questions.length) * 100}%` }} /></div>
                  <span>{score} correct</span>
                </div>
                <div className="quiz-card">
                  <h2>{question.prompt}</h2>
                  <div className="options">
                    {question.options.map((option, optionIndex) => {
                      const isCorrect = optionIndex === question.answer;
                      const isChosen = optionIndex === answer;
                      const state = answer === null ? '' : isCorrect ? 'correct' : isChosen ? 'incorrect' : 'muted';
                      return (
                        <button key={option} className={state} onClick={() => chooseAnswer(optionIndex)} disabled={answer !== null}>
                          <span>{String.fromCharCode(65 + optionIndex)}</span>{option}
                        </button>
                      );
                    })}
                  </div>
                  {answer !== null && (
                    <div className="answer-row" role="status">
                      <p><strong>{answer === question.answer ? 'Correct.' : 'Not quite.'}</strong> {question.explanation}</p>
                      <button className="primary-button" onClick={nextQuestion}>{questionIndex === lesson.questions.length - 1 ? 'See score' : 'Next'} <Arrow direction="right" /></button>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
