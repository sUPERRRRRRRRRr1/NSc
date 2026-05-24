import { useEffect } from 'react'
import useGameStore from '../store/useGameStore'
import { generatePart2Question } from '../generators/part2Generator'
import { UI } from '../data/thaiText'
import PartNav from '../components/ui/PartNav'
import AnswerOption from '../components/ui/AnswerOption'
import FeedbackBanner from '../components/ui/FeedbackBanner'
import BlockStructure from '../components/three/BlockStructure'

export default function Part2Page() {
  const { currentQuestion, selectedAnswer, phase, submitAnswer, setQuestion } = useGameStore()

  useEffect(() => {
    loadQuestion()
  }, [])

  function loadQuestion() {
    setQuestion(generatePart2Question())
  }

  if (!currentQuestion || !currentQuestion.options) return <div className="loading">กำลังโหลด...</div>

  const { options, correctIndex } = currentQuestion

  return (
    <div className="page-layout">
      <PartNav />

      <main className="part-main">
        <div className="question-header">
          <span className="part-badge">Part 2</span>
          <p className="question-text">{UI.questionPrompt[2]}</p>
        </div>

        <div className="answer-grid-5 answer-grid-large">
          {options.map((voxels, i) => (
            <AnswerOption
              key={i}
              index={i}
              selected={selectedAnswer === i}
              correct={phase === 'explanation' ? i === correctIndex : null}
              onSelect={() => phase === 'question' && submitAnswer(2, i)}
              cameraPosition={[4, 3, 4]}
            >
              <BlockStructure
                voxels={voxels}
                highlight={phase === 'explanation' && i === correctIndex}
              />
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
