<script setup lang="ts">
import {
  personalizationMap,
  sampleProfile,
  type GoalDetails,
  type QuizAnswers,
  type UserProfileLog,
} from '@/data/profile'
import { steps, StepType, type QuizDef, type StepDef } from '@/data/steps'
import { EventName, logger } from '@/utils/logger'
import { fetchVariant } from '@/utils/variant'
import { computed, ref, type ComputedRef } from 'vue'
import StepComponent from './StepComponent.vue'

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

// TODO: handle case where step index is out of bounds
const currentStep = computed<StepDef | QuizDef | undefined>(() => {
  const found = steps[step.value]
  return found ?? steps[0]
})

function isQuizStepDef(s: StepDef | QuizDef | undefined): s is QuizDef {
  return s?.type === StepType.Quiz
}

const isQuizStep = computed(() => isQuizStepDef(currentStep.value))

function getModelValueForCurrent(): string | undefined {
  const s = currentStep.value
  if (!isQuizStepDef(s)) return undefined
  if (s.name === 'goal') return profile.value.goal
  if (s.name === 'activity') return answers.value.activity
  if (s.name === 'preference') return answers.value.preference
  return undefined
}

function setModelValueForCurrent(v: string) {
  const s = currentStep.value
  if (!isQuizStepDef(s)) return
  if (s.name === 'goal') profile.value.goal = v
  if (s.name === 'activity') answers.value.activity = v
  if (s.name === 'preference') answers.value.preference = v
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
      <template v-if="currentStep && step < 4">
        <div v-if="!isQuizStep">
          <h3>{{ (currentStep as StepDef).title }}</h3>
        </div>
        <StepComponent
          v-else
          :title="(currentStep as any).title"
          :question="(currentStep as QuizDef).question"
          :options="(currentStep as QuizDef).options"
          :name="(currentStep as QuizDef).name"
          :modelValue="getModelValueForCurrent()"
          @update:modelValue="setModelValueForCurrent"
        />
      </template>

      <div v-if="step >= 4">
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
