import { Link } from 'react-router-dom'
import useGameStore from '../store/useGameStore'
import { UI } from '../data/thaiText'

export default function Home() {
  const { scores, attempts, resetScores } = useGameStore()

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0)
  const totalAttempts = Object.values(attempts).reduce((a, b) => a + b, 0)

  return (
    <div className="home-page">
      <div className="home-hero">
        <h1>{UI.appTitle}</h1>
        <p className="home-subtitle">{UI.appSubtitle}</p>
        {totalAttempts > 0 && (
          <div className="total-score">
            {UI.totalScore}: <strong>{UI.score(totalScore, totalAttempts)}</strong>
          </div>
        )}
      </div>

      <div className="part-grid">
        {[1, 2, 3, 4].map(part => (
          <Link key={part} to={`/part/${part}`} className="part-card">
            <div className="part-card-num">Part {part}</div>
            <div className="part-card-name">{UI.parts[part - 1]}</div>
            <div className="part-card-desc">{UI.partDescriptions[part - 1]}</div>
            <div className="part-card-score">
              {attempts[part] > 0 ? UI.score(scores[part], attempts[part]) : 'ยังไม่ได้ฝึก'}
            </div>
            <div className="part-card-btn">{UI.startPractice} →</div>
          </Link>
        ))}
      </div>

      {totalAttempts > 0 && (
        <button className="btn btn-ghost reset-btn" onClick={resetScores}>
          {UI.resetScore}
        </button>
      )}
    </div>
  )
}
