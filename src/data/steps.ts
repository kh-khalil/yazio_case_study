export enum StepType {
  Step = 'step',
  Quiz = 'quiz',
}

export type StepDef = {
  type: StepType.Step
  id: number | 'FinalStep'
  title: string
}

export type QuizDef = Omit<StepDef, 'type'> & {
  type: StepType.Quiz
  question: string
  name: string
  options: Array<{ label: string; value: string }>
}

export type QuizName = 'goal' | 'activity' | 'preference'

export const stepDefs: Record<number, StepDef> = {
  0: { type: StepType.Step, id: 0, title: 'Continue where you left off?' },
}

export const quizSteps: Record<number, QuizDef> = {
  1: {
    type: StepType.Quiz,
    id: 1,
    title: 'Confirm your goal',
    question: 'Goal',
    name: 'goal',
    options: [
      { label: 'Lose weight', value: 'Lose weight' },
      { label: 'Build muscle', value: 'Build muscle' },
      { label: 'Maintain', value: 'Maintain' },
    ],
  },
  2: {
    type: StepType.Quiz,
    id: 2,
    title: 'Two quick questions (Optional)',
    question: 'Activity level',
    name: 'activity',
    options: [
      { label: 'Low', value: 'Low' },
      { label: 'Medium', value: 'Medium' },
      { label: 'High', value: 'High' },
    ],
  },
  3: {
    type: StepType.Quiz,
    id: 3,
    title: 'Two quick questions (Optional)',
    question: 'Workout Preferences',
    name: 'preference',
    options: [
      { label: 'GYM', value: 'GYM' },
      { label: 'HIT', value: 'HIT' },
      { label: 'CARDIO', value: 'CARDIO' },
    ],
  },
} as const
