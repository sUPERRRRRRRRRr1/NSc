import { create } from 'zustand'

const useGameStore = create((set, get) => ({
  scores: { 1: 0, 2: 0, 3: 0, 4: 0 },
  attempts: { 1: 0, 2: 0, 3: 0, 4: 0 },
  currentQuestion: null,
  selectedAnswer: null,
  phase: 'question', // 'question' | 'explanation'
  difficulty: 'medium', // 'easy' | 'medium' | 'hard'
  patternMode: 'color', // 'color' | 'tgat'

  setDifficulty: (d) => set({ difficulty: d }),
  setPatternMode: (m) => set({ patternMode: m }),

  submitAnswer: (partId, selectedIndex) => {
    const { currentQuestion } = get()
    if (!currentQuestion) return
    const correct = selectedIndex === currentQuestion.correctIndex
    set(state => ({
      selectedAnswer: selectedIndex,
      phase: 'explanation',
      scores: correct
        ? { ...state.scores, [partId]: state.scores[partId] + 1 }
        : state.scores,
      attempts: { ...state.attempts, [partId]: state.attempts[partId] + 1 },
    }))
  },

  setQuestion: (question) => set({
    currentQuestion: question,
    selectedAnswer: null,
    phase: 'question',
  }),

  resetScores: () => set({
    scores: { 1: 0, 2: 0, 3: 0, 4: 0 },
    attempts: { 1: 0, 2: 0, 3: 0, 4: 0 },
  }),
}))

export default useGameStore
