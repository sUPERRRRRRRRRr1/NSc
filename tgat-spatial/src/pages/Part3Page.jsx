import { useEffect, useState, useRef } from 'react'
import useGameStore from '../store/useGameStore'
import { generatePart3Question } from '../generators/part3Generator'
import { UI } from '../data/thaiText'
import PartNav from '../components/ui/PartNav'
import AnswerOption from '../components/ui/AnswerOption'
import FeedbackBanner from '../components/ui/FeedbackBanner'
import SceneWrapper from '../components/three/SceneWrapper'
import BlockStructure from '../components/three/BlockStructure'
import RotationAnimation from '../components/three/RotationAnimation'

export default function Part3Page() {
  const { currentQuestion, selectedAnswer, phase, submitAnswer, setQuestion } = useGameStore()
  const [scrubValue, setScrubValue] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const animRef = useRef(null)

  useEffect(() => {
    loadQuestion()
  }, [])

  useEffect(() => {
    if (!isPlaying) return
    let start = null
    const duration = 1500 // ms

    function tick(ts) {
      if (!start) start = ts
      const elapsed = ts - start
      const pct = Math.min((elapsed / duration) * 100, 100)
      setScrubValue(pct)
      if (pct < 100) {
        animRef.current = requestAnimationFrame(tick)
      } else {
        setIsPlaying(false)
      }
    }

    animRef.current = requestAnimationFrame(tick)
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [isPlaying])

  function loadQuestion() {
    setQuestion(generatePart3Question())
    setScrubValue(0)
    setIsPlaying(false)
    setShowExplanation(false)
  }

  function handleShowExplanation() {
    setShowExplanation(true)
    setScrubValue(0)
  }

  if (!currentQuestion || !currentQuestion.structure) return <div className="loading">กำลังโหลด...</div>

  const { structure, sourceQuaternion, answers, correctIndex } = currentQuestion

  return (
    <div className="page-layout">
      <PartNav />

      <main className="part-main">
        <div className="question-header">
          <span className="part-badge">Part 3</span>
          <p className="question-text">{UI.questionPrompt[3]}</p>
        </div>

        {/* Question: source orientation */}
        <div className="question-scene-area">
          <div className="question-scene">
            <SceneWrapper cameraPosition={[4, 3, 4]} enableOrbit={false}>
              <BlockStructure voxels={structure} quaternion={sourceQuaternion} />
            </SceneWrapper>
            <p className="scene-hint">มุมมองต้นฉบับ</p>
          </div>

          {showExplanation && (
            <div className="explanation-scene">
              <div className="question-scene">
                <SceneWrapper cameraPosition={[4, 3, 4]} enableOrbit={false}>
                  <RotationAnimation
                    voxels={structure}
                    fromQ={sourceQuaternion}
                    toQ={answers[correctIndex].quaternion}
                    scrubValue={scrubValue}
                  />
                </SceneWrapper>
                <p className="scene-hint">การหมุน</p>
              </div>

              {/* Scrubber controls */}
              <div className="scrubber-container">
                <label className="scrubber-label">{UI.scrubberLabel}</label>
                <div className="scrubber-row">
                  <button
                    className="btn btn-small"
                    onClick={() => { setScrubValue(0); setIsPlaying(true) }}
                  >
                    {UI.play}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={scrubValue}
                    onChange={e => {
                      setIsPlaying(false)
                      if (animRef.current) cancelAnimationFrame(animRef.current)
                      setScrubValue(+e.target.value)
                    }}
                    className="scrubber"
                  />
                  <span className="scrubber-pct">{Math.round(scrubValue)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Answer options */}
        <div className="answer-grid-5 answer-grid-large">
          {answers.map((ans, i) => (
            <AnswerOption
              key={i}
              index={i}
              selected={selectedAnswer === i}
              correct={phase === 'explanation' ? i === correctIndex : null}
              onSelect={() => phase === 'question' && submitAnswer(3, i)}
              cameraPosition={[4, 3, 4]}
            >
              <BlockStructure voxels={ans.voxels} quaternion={ans.quaternion} />
            </AnswerOption>
          ))}
        </div>

        {phase === 'explanation' && (
          <FeedbackBanner
            correct={selectedAnswer === correctIndex}
            correctIndex={correctIndex}
            onNext={loadQuestion}
            onShowExplanation={handleShowExplanation}
            showExplanationBtn={!showExplanation}
          />
        )}
      </main>
    </div>
  )
}
