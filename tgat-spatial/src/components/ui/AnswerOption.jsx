import SceneWrapper from '../three/SceneWrapper'

// Generic answer option wrapper — children are Three.js objects
// Uses a transparent overlay to capture clicks over the WebGL canvas
export default function AnswerOption({
  index,
  selected,
  correct, // null | true | false (only set after submit)
  onSelect,
  children,
  cameraPosition = [2, 2, 2],
}) {
  const isAnswered = correct !== null && correct !== undefined
  let borderClass = ''
  if (selected && correct === true) borderClass = 'correct'
  else if (selected && correct === false) borderClass = 'wrong'
  else if (!selected && correct === true) borderClass = 'correct-unselected'
  else if (selected) borderClass = 'selected'

  return (
    <div className={`answer-option ${borderClass}`}>
      <div className="answer-canvas" style={{ position: 'relative' }}>
        <SceneWrapper
          cameraPosition={cameraPosition}
          enableOrbit={false}
          style={{ width: '100%', height: '100%' }}
        >
          {children}
        </SceneWrapper>
        {/* Transparent overlay captures clicks when not yet answered */}
        {!isAnswered && (
          <div
            onClick={onSelect}
            style={{
              position: 'absolute',
              inset: 0,
              cursor: 'pointer',
              zIndex: 2,
            }}
          />
        )}
      </div>
      <div className="answer-label">
        {correct === true && selected && '✓ '}
        {correct === false && selected && '✗ '}
        {correct === true && !selected && '✓ '}
        {String.fromCharCode(65 + index)}
      </div>
    </div>
  )
}
