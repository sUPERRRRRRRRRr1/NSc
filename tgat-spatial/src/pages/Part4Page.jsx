import { useEffect } from 'react'
import useGameStore from '../store/useGameStore'
import { generatePart4Question } from '../generators/part4Generator'
import { UI } from '../data/thaiText'
import PartNav from '../components/ui/PartNav'
import AnswerOption from '../components/ui/AnswerOption'
import FeedbackBanner from '../components/ui/FeedbackBanner'
import SceneWrapper from '../components/three/SceneWrapper'
import BlockStructure from '../components/three/BlockStructure'

export default function Part4Page() {
  const { currentQuestion, selectedAnswer, phase, submitAnswer, setQuestion } = useGameStore()

  useEffect(() => {
    loadQuestion()
  }, [])

  function loadQuestion() {
    setQuestion(generatePart4Question())
  }

  if (!currentQuestion || !currentQuestion.segments) return <div className="loading">กำลังโหลด...</div>

  const { segments, answers, correctIndex } = currentQuestion

  return (
    <div className="page-layout">
      <PartNav />

      <main className="part-main">
        <div className="question-header">
          <span className="part-badge">Part 4</span>
          <p className="question-text">{UI.questionPrompt[4]}</p>
        </div>

        {/* Show the target segments */}
        <div className="question-scene-area">
          <div className="question-scene">
            <SceneWrapper cameraPosition={[4, 3, 4]}>
              <BlockStructure voxels={segments} />
            </SceneWrapper>
            <p className="scene-hint">ชิ้นส่วน (ลากเพื่อหมุน)</p>
          </div>
        </div>

        {/* Answer options */}
        <div className="answer-grid-5 answer-grid-large">
          {answers.map((voxels, i) => (
            <AnswerOption
              key={i}
              index={i}
              selected={selectedAnswer === i}
              correct={phase === 'explanation' ? i === correctIndex : null}
              onSelect={() => phase === 'question' && submitAnswer(4, i)}
              cameraPosition={[4, 3, 4]}
            >
              <BlockStructure voxels={voxels} />
            </AnswerOption>
          ))}
        </div>

        {phase === 'explanation' && (
          <FeedbackBanner
            correct={selectedAnswer === correctIndex}
            correctIndex={correctIndex}
            onNext={loadQuestion}
            showExplanationBtn={false}
          />
        )}
      </main>
    </div>
  )
}
