import { UI } from '../../data/thaiText'

export default function FeedbackBanner({ correct, correctIndex, onNext, onShowExplanation, showExplanationBtn = true }) {
  return (
    <div className={`feedback-banner ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>
      <div className="feedback-icon">{correct ? '🎉' : '❌'}</div>
      <div className="feedback-text">
        <strong>{correct ? UI.correct : UI.wrong}</strong>
        {!correct && (
          <span className="feedback-hint">
            {' '}{UI.correctAnswer} {String.fromCharCode(65 + correctIndex)}
          </span>
        )}
      </div>
      <div className="feedback-actions">
        {showExplanationBtn && (
          <button className="btn btn-secondary" onClick={onShowExplanation}>
            {UI.explanation}
          </button>
        )}
        <button className="btn btn-primary" onClick={onNext}>
          {UI.next}
        </button>
      </div>
    </div>
  )
}
