<script setup lang="ts">
import {
  personalizationMap,
  sampleProfile,
  type GoalDetails,
  type QuizAnswers,
  type UserProfileLog,
} from '@/data/profile'
import {
  quizSteps,
  stepDefs,
  StepType,
  type QuizDef,
  type QuizName,
  type StepDef,
} from '@/data/steps'
import { EventName, logger } from '@/utils/logger'
import { fetchVariant } from '@/utils/variant'
import { computed, ref, type ComputedRef } from 'vue'
import SingleSelectQuizComponent from './SingleSelectQuizComponent.vue'
import TitleStepComponent from './TitleStepComponent.vue'

const step = ref(0)
const profile = ref({ ...sampleProfile })
const answers = ref<QuizAnswers>({})
const variant = fetchVariant(profile.value.id)

function next(): void {
  // record start of flow when moving off the welcome screen (step 0)
  if (step.value === 0) {
    logger(EventName.STARTING_WELCOME_BACK_FLOW, step.value, {
      variant,
      start_location: 'welcome_screen',
      user_id: profile.value.id,
    })
  }

  // generic action event for clicks on the "Next" (action) button
  logger(EventName.ACTION, step.value, {
    variant,
    action: 'next',
    current_step: step.value,
    profile: mergeProfile(),
  })

  step.value++
  logger(EventName.SCREEN_VIEW, step.value, {
    variant,
    profile: mergeProfile(),
  })
}

function prev(): void {
  // Log a generic action for the Back button (helps measure backward navigation)
  logger(EventName.ACTION, step.value, {
    variant,
    action: 'back',
    current_step: step.value,
    profile: mergeProfile(),
  })

  if (step.value > 0) {
    step.value--
    // Log the screen_view for the destination step after navigating back
    logger(EventName.SCREEN_VIEW, step.value, {
      variant,
      profile: mergeProfile(),
    })
  }
}

function mergeProfile(): UserProfileLog {
  const p: UserProfileLog = { id: profile.value.id, goal: profile.value.goal }
  return { ...p, ...answers.value }
}

function onCtaClick(): void {
  // completed flow event (records variant and user_id)
  logger(EventName.COMPLETED_WELCOME_BACK_FLOW, 'FinalStep', {
    variant,
    user_id: profile.value.id,
  })

  // existing CTA click event (keeps previous payload)
  logger(EventName.CTA_CLICK, 'FinalStep', {
    variant,
    profile: mergeProfile(),
  })
  alert('Congratulations! You are now a Pro user! 🎉')
}

const personalized: ComputedRef<GoalDetails> = computed(() => {
  const p = personalizationMap[profile.value.goal]
  if (!p) {
    return { headline: 'Discover personalized insights', bullets: [] }
  }
  return p
})

const personalizedSubText: ComputedRef<Array<string>> = computed(() => {
  const result = [...personalized.value.bullets]
  if (answers.value.activity) result.push(answers.value.activity + ' intervals workouts')
  if (answers.value.preference) result.push(answers.value.preference + ' based plans')
  return result
})

// compute currentStep by checking stepDefs first (index 0) then quizSteps
const currentStep = computed<StepDef | QuizDef | undefined>(() => {
  if (Object.prototype.hasOwnProperty.call(stepDefs, step.value)) {
    return stepDefs[step.value as number]
  }
  if (Object.prototype.hasOwnProperty.call(quizSteps, step.value)) {
    return quizSteps[step.value as number]
  }
  return undefined
})

const maxStepIndex = computed(() => {
  // max index is number of quizSteps + stepDefs entries
  const quizMax = Math.max(...Object.keys(quizSteps).map((k) => Number(k)))
  const defsMax = Math.max(...Object.keys(stepDefs).map((k) => Number(k)))
  return Math.max(quizMax, defsMax)
})

function isQuizStepDef(s: StepDef | QuizDef | undefined): s is QuizDef {
  return s?.type === StepType.Quiz
}

const isQuizStep = computed(() => isQuizStepDef(currentStep.value))

const stepTitle = computed<string | undefined>(() => {
  const s = currentStep.value
  if (!s) return undefined
  return s.type === StepType.Step ? s.title : s.title
})

const modelRefs: Record<QuizName, { value: string | undefined }> = {
  goal: computed({
    get: () => profile.value.goal,
    set: (v: string) => {
      profile.value.goal = v
    },
  }),
  activity: computed({
    get: () => answers.value.activity,
    set: (v: string) => {
      answers.value.activity = v
    },
  }),
  preference: computed({
    get: () => answers.value.preference,
    set: (v: string) => {
      answers.value.preference = v
    },
  }),
}

function getModelValueForCurrent(): string | undefined {
  const s = currentStep.value
  if (!isQuizStepDef(s)) return undefined
  return modelRefs[s.name as QuizName]?.value
}

function setModelValueForCurrent(v: string) {
  const s = currentStep.value
  if (!isQuizStepDef(s)) return
  const ref = modelRefs[s.name as QuizName]
  if (ref) ref.value = v
}

// initial screen view
logger(EventName.SCREEN_VIEW, step.value, {
  variant,
  id: profile.value.id,
  preselected_goal: profile.value.goal,
})
</script>

<template>
  <div class="welcome-flow">
    <h1>Welcome back, {{ profile.name }} 👋</h1>

    <div class="step">
      <template v-if="currentStep && step <= maxStepIndex">
        <div v-if="!isQuizStep">
          <TitleStepComponent :title="stepTitle" />
        </div>
        <SingleSelectQuizComponent
          v-else
          :title="(currentStep as QuizDef).title"
          :question="(currentStep as QuizDef).question"
          :options="(currentStep as QuizDef).options"
          :name="(currentStep as QuizDef).name"
          :modelValue="getModelValueForCurrent()"
          @update:modelValue="setModelValueForCurrent"
        />
      </template>

      <div v-if="step > maxStepIndex">
        <h3 v-if="variant === 'A'">Unlock benefits with Yazio</h3>
        <div v-else>
          <h3>{{ personalized.headline }}</h3>
          <ul class="step-options">
            <li v-for="b in personalizedSubText" :key="b">{{ b }}</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="buttons">
      <button v-if="step >= 1" @click="prev">Back</button>
      <button v-if="step <= 3" @click="next">Next</button>
      <button v-else class="submit-btn" @click="onCtaClick">Get Pro</button>
    </div>
  </div>
</template>

<style scoped>
.welcome-flow {
  display: flex;
  justify-self: center;
  flex-direction: column;
  gap: 0.5rem;
}
.step {
  min-height: 12rem;
}
.step-options {
  display: flex;
  flex-direction: column;
  margin-top: 0.75rem;
  gap: 0.5rem;
  > label {
    cursor: pointer;
  }
}
.buttons {
  display: flex;
  justify-content: end;
}
button {
  margin: 0.75rem;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 5px;
}
button:last-child {
  margin-left: auto;
}
.submit-btn {
  background-color: #4caf50;
  color: white;
  border: none;
}
</style>
