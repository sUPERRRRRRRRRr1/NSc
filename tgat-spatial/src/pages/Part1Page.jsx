import { useEffect, useState, useRef } from 'react'
import useGameStore from '../store/useGameStore'
import { generatePart1Question } from '../generators/part1Generator'
import { UI } from '../data/thaiText'
import PartNav from '../components/ui/PartNav'
import AnswerOption from '../components/ui/AnswerOption'
import FeedbackBanner from '../components/ui/FeedbackBanner'
import SceneWrapper from '../components/three/SceneWrapper'
import NetDisplay from '../components/three/NetDisplay'
import FoldedAnswerCube from '../components/three/FoldedAnswerCube'
import FoldingCube, { getFoldDuration } from '../components/three/FoldingCube'
import ManualFoldingCube from '../components/three/ManualFoldingCube'

export default function Part1Page() {
  const {
    currentQuestion,
    selectedAnswer,
    phase,
    submitAnswer,
    setQuestion,
    difficulty,
    setDifficulty,
    patternMode,
    setPatternMode,
  } = useGameStore()
  const [showFolding, setShowFolding] = useState(false)
  const [foldProgress, setFoldProgress] = useState(0)  // 0–100
  const [isPlaying, setIsPlaying] = useState(false)
  const animRef = useRef(null)

  // Manual-fold mode state ─────────────────────────────────────────────────
  const [foldMode, setFoldMode] = useState('auto')          // 'auto' | 'manual'
  const [manualRootIdx, setManualRootIdx] = useState(null)  // 0..5 | null
  const [manualFolded, setManualFolded] = useState({})      // { [faceIdx]: true }

  // Hint state: which net face index is currently highlighted (null = no hint)
  const [hintFaceIdx, setHintFaceIdx] = useState(null)

  useEffect(() => {
    loadQuestion()
  }, [])

  // Auto-show fold animation as soon as the user submits an answer
  useEffect(() => {
    if (phase === 'explanation' && !showFolding) {
      setShowFolding(true)
      setFoldProgress(0)
      setIsPlaying(true)
    }
  }, [phase])

  // requestAnimationFrame loop driving the scrubber when "Play" is pressed
  useEffect(() => {
    if (!isPlaying) return
    if (!currentQuestion?.net) return
    const durationMs = getFoldDuration(currentQuestion.net) * 1000
    let start = null

    function tick(ts) {
      if (!start) start = ts
      const elapsed = ts - start
      const pct = Math.min((elapsed / durationMs) * 100, 100)
      setFoldProgress(pct)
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
  }, [isPlaying, currentQuestion])

  function loadQuestion() {
    const q = generatePart1Question({ difficulty, patternMode })
    setQuestion(q)
    setShowFolding(false)
    setFoldProgress(0)
    setIsPlaying(false)
    // Reset manual-mode state + hint for the new question
    setFoldMode('auto')
    setManualRootIdx(null)
    setManualFolded({})
    setHintFaceIdx(null)
  }

  function handleNext() {
    loadQuestion()
  }

  function handleShowExplanation() {
    setShowFolding(true)
    setFoldProgress(0)
    setIsPlaying(true)
  }

  function handlePlay() {
    setFoldProgress(0)
    setIsPlaying(true)
  }

  function handleScrub(e) {
    setIsPlaying(false)
    if (animRef.current) cancelAnimationFrame(animRef.current)
    setFoldProgress(+e.target.value)
  }

  // Manual-mode handlers ───────────────────────────────────────────────────
  function handleSelectMode(mode) {
    if (mode === foldMode) return
    setFoldMode(mode)
    if (mode === 'manual') {
      // Pause the auto playback so the two scenes don't fight
      setIsPlaying(false)
      if (animRef.current) cancelAnimationFrame(animRef.current)
    } else {
      // Returning to auto — replay from the beginning
      setFoldProgress(0)
      setIsPlaying(true)
    }
  }

  function handleManualFaceClick(faceIdx) {
    if (manualRootIdx == null) {
      // First click in manual mode picks the base face
      setManualRootIdx(faceIdx)
      return
    }
    if (faceIdx === manualRootIdx) return  // root can't be folded
    setManualFolded(s => ({ ...s, [faceIdx]: !s[faceIdx] }))
  }

  function handleManualReset() {
    setManualRootIdx(null)
    setManualFolded({})
  }

  // Difficulty / pattern-mode handlers — reload a fresh question on change
  function handleDifficulty(d) {
    if (d === difficulty) return
    setDifficulty(d)
    setTimeout(() => loadQuestion(), 0)
  }
  function handlePatternMode(m) {
    if (m === patternMode) return
    setPatternMode(m)
    setTimeout(() => loadQuestion(), 0)
  }

  // Hint: pick a random face index, avoiding the currently highlighted one
  function handleHint() {
    const choices = [0, 1, 2, 3, 4, 5].filter(i => i !== hintFaceIdx)
    setHintFaceIdx(choices[Math.floor(Math.random() * choices.length)])
  }

  if (!currentQuestion || !currentQuestion.net) return <div className="loading">กำลังโหลด...</div>

  const { net, facePatterns, answers, correctIndex } = currentQuestion

  const manualHint =
    manualRootIdx == null ? UI.manualSelectRoot : UI.manualClickToFold

  // Translate the hinted net face into a cube direction so each answer cube
  // can highlight the corresponding face. cubeFaceMapping is what was
  // computed/validated for this net.
  const hintDirection =
    hintFaceIdx != null && net.cubeFaceMapping
      ? net.cubeFaceMapping[hintFaceIdx]
      : null

  return (
    <div className="page-layout">
      <PartNav />

      <main className="part-main">
        <div className="question-header">
          <span className="part-badge">Part 1</span>
          <p className="question-text">{UI.questionPrompt[1]}</p>
        </div>

        {/* Difficulty + pattern-mode toggles */}
        <div className="setting-bar">
          <div className="setting-group">
            <span className="setting-label">{UI.difficultyLabel}:</span>
            {[
              { key: 'easy', label: UI.difficultyEasy },
              { key: 'medium', label: UI.difficultyMedium },
              { key: 'hard', label: UI.difficultyHard },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`btn btn-small ${difficulty === key ? 'btn-active' : 'btn-ghost'}`}
                onClick={() => handleDifficulty(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="setting-group">
            <span className="setting-label">{UI.patternModeLabel}:</span>
            {[
              { key: 'color', label: UI.patternModeColor },
              { key: 'tgat', label: UI.patternModeTgat },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`btn btn-small ${patternMode === key ? 'btn-active' : 'btn-ghost'}`}
                onClick={() => handlePatternMode(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Step banner for manual fold mode */}
        {showFolding && foldMode === 'manual' && (
          <div className="manual-step-banner">
            {manualRootIdx == null ? UI.manualStep1 : UI.manualStep2}
          </div>
        )}

        {/* Question + Explanation side-by-side */}
        <div className="question-scene-area">
          {/* Always show the net from top — this is the question */}
          <div className="question-scene">
            <SceneWrapper cameraPosition={[0, 5, 0.001]} enableOrbit={false}>
              <NetDisplay
                cells={net.cells}
                facePatterns={facePatterns}
                hintFaceIdx={hintFaceIdx}
              />
            </SceneWrapper>
            <p className="scene-hint">ภาพคลี่กล่อง (net)</p>
          </div>

          {/* Explanation scene — auto-fold OR manual-fold */}
          {showFolding && foldMode === 'auto' && (
            <div className="question-scene">
              <SceneWrapper cameraPosition={[3, 3, 3]} enableOrbit={true}>
                <FoldingCube
                  net={net}
                  facePatterns={facePatterns}
                  progress={foldProgress / 100}
                />
              </SceneWrapper>
              <p className="scene-hint">
                {foldProgress >= 99 ? 'พับเสร็จแล้ว — ลากเพื่อหมุนดู' : 'การพับ — ลากเพื่อหมุนดูได้ตลอด'}
              </p>
            </div>
          )}
          {showFolding && foldMode === 'manual' && (
            <div className="question-scene">
              <SceneWrapper cameraPosition={[3, 3, 3]} enableOrbit={true}>
                <ManualFoldingCube
                  net={net}
                  facePatterns={facePatterns}
                  rootFaceIdx={manualRootIdx}
                  faceFolded={manualFolded}
                  onFaceClick={handleManualFaceClick}
                />
              </SceneWrapper>
              <p className="scene-hint">{manualHint}</p>
            </div>
          )}
        </div>

        {/* Mode toggle + per-mode controls */}
        {showFolding && (
          <div className="scrubber-container">
            <div className="mode-toggle">
              <button
                className={`btn btn-small ${foldMode === 'auto' ? 'btn-active' : 'btn-ghost'}`}
                onClick={() => handleSelectMode('auto')}
              >
                {UI.foldModeAuto}
              </button>
              <button
                className={`btn btn-small ${foldMode === 'manual' ? 'btn-active' : 'btn-ghost'}`}
                onClick={() => handleSelectMode('manual')}
              >
                {UI.foldModeManual}
              </button>
              <button className="btn btn-small btn-hint" onClick={handleHint}>
                {hintFaceIdx == null ? UI.hintBtn : UI.hintBtnReroll}
              </button>
            </div>

            {foldMode === 'auto' && (
              <>
                <label className="scrubber-label">{UI.scrubberLabel || 'เลื่อนดูการพับ'}</label>
                <div className="scrubber-row">
                  <button className="btn btn-small" onClick={handlePlay}>
                    ▶ เล่นใหม่
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={foldProgress}
                    onChange={handleScrub}
                    className="scrubber"
                  />
                  <span className="scrubber-pct">{Math.round(foldProgress)}%</span>
                </div>
              </>
            )}

            {foldMode === 'manual' && (
              <div className="scrubber-row">
                <button className="btn btn-small" onClick={handleManualReset}>
                  ↺ {UI.manualReset}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Answer options */}
        <div className="answer-grid-5">
          {answers.map((faceMap, i) => (
            <AnswerOption
              key={i}
              index={i}
              selected={selectedAnswer === i}
              correct={phase === 'explanation' ? i === correctIndex : null}
              onSelect={() => phase === 'question' && submitAnswer(1, i)}
            >
              <FoldedAnswerCube net={net} faceMap={faceMap} hintDirection={hintDirection} />
            </AnswerOption>
          ))}
        </div>

        {phase === 'explanation' && (
          <FeedbackBanner
            correct={selectedAnswer === correctIndex}
            correctIndex={correctIndex}
            onNext={handleNext}
            onShowExplanation={handleShowExplanation}
            showExplanationBtn={false}
          />
        )}
      </main>
    </div>
  )
}
