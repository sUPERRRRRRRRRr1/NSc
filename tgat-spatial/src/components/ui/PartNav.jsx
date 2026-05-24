import { Link, useLocation } from 'react-router-dom'
import useGameStore from '../../store/useGameStore'
import { UI } from '../../data/thaiText'

export default function PartNav() {
  const { scores, attempts } = useGameStore()
  const location = useLocation()

  return (
    <nav className="part-nav">
      <Link to="/" className="nav-logo">{UI.appTitle}</Link>
      <div className="nav-parts">
        {[1, 2, 3, 4].map(part => {
          const active = location.pathname === `/part/${part}`
          return (
            <Link
              key={part}
              to={`/part/${part}`}
              className={`nav-part ${active ? 'active' : ''}`}
            >
              <span className="part-label">{UI.parts[part - 1]}</span>
              <span className="part-score">{UI.score(scores[part], attempts[part])}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
