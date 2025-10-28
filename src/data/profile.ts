export type UserProfile = {
  id: string
  name: string
  goal: Goal
  QuizAnswers?: QuizAnswers
}

export const sampleProfile: UserProfile = {
  id: 'user_2222',
  name: 'Alex',
  goal: 'Lose weight',
}

export type UserProfileLog = Omit<UserProfile, 'name'>
export type Goal = string
export type GoalDetails = { headline: string; bullets: string[] }
export type QuizAnswers = { activity?: string; preference?: string }

export const personalizationMap: Record<Goal, GoalDetails> = {
  'Lose weight': {
    headline: 'Get back on track to lose weight',
    bullets: ['Personalized meal plans for weight loss', 'Fat burning workouts'],
  },
  'Build muscle': {
    headline: 'Build strength with a focused plan',
    bullets: ['Strength-first workouts', 'Protein-forward meal guidance'],
  },
  Maintain: {
    headline: 'Maintain your progress easily',
    bullets: ['Balanced macros', 'Sustainable routines'],
  },
}
